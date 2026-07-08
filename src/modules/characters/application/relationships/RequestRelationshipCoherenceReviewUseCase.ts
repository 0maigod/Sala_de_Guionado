import { db } from '@/db';
import { projectMembers } from '@/db/schema/core';
import { characterRelationshipDrafts } from '@/db/schema/character_relationships';
import { narrativeArtifacts } from '@/db/schema/artifacts';
import { eq, and } from 'drizzle-orm';
import { RelationshipExplorationContextBuilder } from './RelationshipExplorationContextBuilder';
import { WorkflowEventPublisher } from '@/modules/ai/application/WorkflowEventPublisher';
import { createOpenClawExecutor } from '@/modules/ai/infrastructure/createOpenClawExecutor';
import { RelationshipCoherenceReviewSchema, RelationshipCoherenceReviewLLMOutputSchema } from '@/lib/contracts/relationship-candidates';

export class RequestRelationshipCoherenceReviewUseCase {
  private publisher = new WorkflowEventPublisher();
  private executor = createOpenClawExecutor();

  private createStream() {
    const { readable, writable } = new TransformStream();
    const writer = writable.getWriter();
    return { stream: readable, writer };
  }

  private async writeEvent(writer: WritableStreamDefaultWriter, type: string, payload?: any) {
    const encoder = new TextEncoder();
    await writer.write(encoder.encode(JSON.stringify({ type, payload }) + '\n'));
  }
  
  async execute(
    projectId: string,
    userId: string,
    draftId: string,
    clientActionId: string,
    executionMode: 'quick' | 'writers_room',
    signal?: AbortSignal
  ) {
    const [existing] = await db.select()
      .from(narrativeArtifacts)
      .where(
        and(
          eq(narrativeArtifacts.projectId, projectId),
          eq(narrativeArtifacts.targetId, draftId),
          eq(narrativeArtifacts.artifactType, 'relationship_coherence_review'),
          eq(narrativeArtifacts.clientActionId, clientActionId)
        )
      );

    if (existing) {
       const { stream, writer } = this.createStream();
       this.writeEvent(writer, 'artifact_ready', {
         artifactId: existing.id,
         artifactType: existing.artifactType,
         status: existing.status
       }).then(() => writer.close().catch(() => {}));
       return stream;
    }

    const [membership] = await db.select()
      .from(projectMembers)
      .where(and(eq(projectMembers.projectId, projectId), eq(projectMembers.userId, userId)));
      
    if (!membership && process.env.NODE_ENV === 'production') {
      throw new Error('User is not a member of this project');
    }

    const [draft] = await db.select()
      .from(characterRelationshipDrafts)
      .where(and(eq(characterRelationshipDrafts.id, draftId), eq(characterRelationshipDrafts.projectId, projectId)));

    if (!draft) throw new Error('Draft not found');

    // Setup Stream
    const { stream, writer } = this.createStream();

    this.runGeneration(writer, projectId, draft, clientActionId, executionMode, signal).catch(err => {
       console.error("Generation failed", err);
       this.writeEvent(writer, 'generation_failed', { error: err.message });
       writer.close().catch(() => {});
    });

    return stream;
  }

  private async runGeneration(
    writer: WritableStreamDefaultWriter,
    projectId: string,
    draft: any,
    clientActionId: string,
    executionMode: 'quick' | 'writers_room',
    signal?: AbortSignal
  ) {
    const [artifactRecord] = await db.insert(narrativeArtifacts).values({
       projectId,
       targetId: draft.id,
       artifactType: 'relationship_coherence_review',
       schemaVersion: '1.0',
       status: 'running',
       clientActionId,
       createdBy: draft.createdBy,
    }).returning({ id: narrativeArtifacts.id });

    if (signal?.aborted) return this.abort(writer, artifactRecord.id);
    
    await this.writeEvent(writer, 'generation_started', { executionMode });

    // 2. Build Context
    const builder = new RelationshipExplorationContextBuilder();
    const context = await builder.buildContext(projectId, draft.id, {
      includeExplicitlyOpen: true
    });
    
    await this.writeEvent(writer, 'context_prepared', { contextSize: Object.keys(context.metadata.relationshipFieldVersionIds).length });

    if (signal?.aborted) return this.abort(writer, artifactRecord.id);

    if (executionMode === 'quick') {
      await this.writeEvent(writer, 'showrunner_started', { profile: 'VONCLO' });
      
      const systemPrompt = `Eres VONCLO. Analiza la coherencia narrativa de esta relación.
Detecta contradicciones entre el vínculo visible y el real, filtraciones de conocimiento, u otras fallas narrativas.
NO escribas campos, sólo produce hallazgos (findings) estructurados.
RESPONDE EXCLUSIVAMENTE EN ESPAÑOL DE ARGENTINA.
Contexto:
${context.formattedContext}`;

      const schemaString = `{
  "findings": [
    {
      "category": "canon_contradiction" | "tone_inconsistency" | "logical_gap" | "missing_context" | "redundancy",
      "severity": "critical" | "warning" | "info",
      "summary": "string",
      "explanation": "string",
      "affectedSections": ["string"],
      "proposedAction": "string"
    }
  ],
  "unresolvedQuestions": ["string"]
}`;

      const run = await this.executor.execute({
         agentId: 'VONCLO',
         sessionKey: `agent:VONCLO:rel-coherence-${draft.id}-${Date.now()}`,
         input: `Realiza la revisión de coherencia de la relación.\n\nEstructura JSON requerida:\n${schemaString}`,
         systemPrompt: systemPrompt,
         expectJson: true,
      });
      
      let cleanOutput = run.rawOutput.trim();
      if (cleanOutput.startsWith('```')) {
        cleanOutput = cleanOutput.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
      }
      const parsed = JSON.parse(cleanOutput);
      
      if (parsed && typeof parsed === 'object') {
        if (!Array.isArray(parsed.findings)) parsed.findings = [];
        if (!Array.isArray(parsed.unresolvedQuestions)) parsed.unresolvedQuestions = [];
        parsed.findings.forEach((f: any) => {
          if (!Array.isArray(f.affectedSections)) f.affectedSections = [];
        });
      }

      const artifactPayload = {
         projectId,
         relationshipDraftId: draft.id,
         firstCharacterDraftId: draft.firstCharacterDraftId,
         secondCharacterDraftId: draft.secondCharacterDraftId,
         questionnaireKey: "relationship-exploration-v1",
         questionnaireVersion: "1.0",
         executionMode,
         contextBuilderVersion: context.metadata.contextBuilderVersion,
         contextSnapshotHash: context.contextSnapshotHash,
         contextVersionIds: {
           storyPlanAnswerVersionIds: context.metadata.storyPlanVersionIds,
           characterDraftAnswerVersionIds: context.metadata.characterDraftVersionIds,
           relationshipFieldVersionIds: context.metadata.relationshipFieldVersionIds,
           relatedRelationshipFieldVersionIds: context.metadata.relatedRelationshipFieldVersionIds,
         },
         findings: parsed?.findings || [],
         unresolvedQuestions: parsed?.unresolvedQuestions || [],
         agentId: 'VONCLO',
         sourceRunIds: [],
         createdAt: new Date().toISOString()
      };

      const validated = RelationshipCoherenceReviewSchema.parse(artifactPayload);

      await db.update(narrativeArtifacts).set({
         status: 'completed',
         payload: validated,
         completedAt: new Date()
      }).where(eq(narrativeArtifacts.id, artifactRecord.id));

      await this.writeEvent(writer, 'artifact_ready', { 
        artifactId: artifactRecord.id,
        artifactType: 'relationship_coherence_review',
        status: 'completed'
      });

      await writer.close();
    } else {
       await this.writeEvent(writer, 'generation_failed', { error: 'writers_room mode not implemented yet' });
       await writer.close();
    }
  }

  private async abort(writer: WritableStreamDefaultWriter, artifactId: string) {
     await db.update(narrativeArtifacts).set({
        status: 'cancelled',
        cancelledAt: new Date()
     }).where(eq(narrativeArtifacts.id, artifactId));

     await this.writeEvent(writer, 'generation_failed', { error: 'Aborted by user' });
     await writer.close().catch(() => {});
  }
}
