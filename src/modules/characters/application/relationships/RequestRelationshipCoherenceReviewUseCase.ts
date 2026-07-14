import { db } from '@/db';
import { projectMembers } from '@/db/schema/core';
import { characterRelationshipDrafts } from '@/db/schema/character_relationships';
import { narrativeArtifacts } from '@/db/schema/artifacts';
import { eq, and } from 'drizzle-orm';
import { RelationshipExplorationContextBuilder } from './RelationshipExplorationContextBuilder';
import { WorkflowEventPublisher } from '@/modules/ai/application/WorkflowEventPublisher';
import { createOpenClawExecutor } from '@/modules/ai/infrastructure/createOpenClawExecutor';
import { RelationshipCoherenceReviewSchema, RelationshipCoherenceReviewLLMOutputSchema } from '@/lib/contracts/relationship-candidates';
import { RunIsolatedSpecialistsUseCase } from '@/modules/ai/application/RunIsolatedSpecialistsUseCase';
import { projectAgentAssignments, externalAgentConnections } from '@/db/schema/agents';
import { agentRuns } from '@/db/schema/impact';
import { randomUUID } from 'crypto';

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
    signal?: AbortSignal,
    selectedAssignmentIds?: string[]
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

    this.runGeneration(writer, projectId, draft, clientActionId, executionMode, signal, selectedAssignmentIds).catch(err => {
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
    signal?: AbortSignal,
    selectedAssignmentIds?: string[]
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

    let sourceRunIds: string[] = [];
    let perspectiveSessionId: string | undefined = undefined;
    let mechanicalBundleId: string | undefined = undefined;
    let participatingAgentAssignmentIds: string[] = [];
    let mechanicalBundleJson: string | null = null;

    if (executionMode === 'writers_room') {
      const runIsolated = new RunIsolatedSpecialistsUseCase();
      perspectiveSessionId = randomUUID();
      
      const sessionResult = await runIsolated.execute({
        perspectiveSessionId,
        projectId,
        baseRevisionId: 'default-revision', // TODO: fetch from project
        requestText: `Realizar revisión de coherencia de la relación.`,
        userId: draft.createdBy,
        selectedAssignmentIds,
        signal,
        onEvent: async (ev) => {
          if (ev.type === 'specialist_started' || ev.type === 'specialist_completed') {
            await this.writeEvent(writer, ev.type, {
               agentLabel: ev.externalAgentId,
               status: ev.status
            });
          }
        }
      });

      if (signal?.aborted) return this.abort(writer, artifactRecord.id);

      // Collect runs and bundle
      if (sessionResult.bundle) {
        mechanicalBundleId = (sessionResult.bundle as any).id || (sessionResult as any).bundleId || 'temp';
        mechanicalBundleJson = JSON.stringify(sessionResult.bundle.perspectives, null, 2);
        
        // Fetch runs to link them
        const perspectives = await db.query.specialistPerspectives.findMany({
          where: (p, { eq }) => eq(p.perspectiveSessionId, perspectiveSessionId!)
        });
        sourceRunIds = perspectives.map(p => p.agentRunId);
        participatingAgentAssignmentIds = perspectives.map(p => p.assignmentId);
      }
    }

    if (signal?.aborted) return this.abort(writer, artifactRecord.id);

    await this.writeEvent(writer, 'showrunner_started', { profile: 'VONCLO' });
    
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

    const systemPrompt = `INSTRUCCIONES OPERATIVAS:
Eres VONCLO. Analiza la coherencia narrativa de esta relación.
Detecta contradicciones entre el vínculo visible y el real, filtraciones de conocimiento, u otras fallas narrativas.
NO escribas campos, sólo produce hallazgos (findings) estructurados.
RESPONDE EXCLUSIVAMENTE EN ESPAÑOL DE ARGENTINA.

CONTRATO DE SALIDA:
Estructura JSON requerida:
${schemaString}`;

    let inputText = `SOLICITUD DEL USUARIO:
Realiza la revisión de coherencia de la relación.`;

    if (executionMode === 'writers_room' && mechanicalBundleJson) {
      inputText += `\n\nPERSPECTIVAS DE LA SALA (BUNDLE MECANICO):\n${mechanicalBundleJson}`;
    }

    inputText += `\n\nSNAPSHOT NARRATIVO:\n${context.formattedContext}`;

    const showrunnerRunId = randomUUID();
    const run = await this.executor.execute({
        agentId: 'VONCLO',
        sessionKey: `agent:VONCLO:rel-coherence-${draft.id}-${Date.now()}`,
        input: inputText,
        systemPrompt: systemPrompt,
        expectJson: true,
        signal,
    });
    
    // Log VONCLO run to DB to comply with persistence requirements
    await db.insert(agentRuns).values({
      id: showrunnerRunId,
      projectId,
      taskType: 'showrunner_rel_coherence',
      profile: 'VONCLO',
      orchestrator: 'OpenClaw',
      provider: run.provider || 'unknown',
      model: run.model || 'unknown',
      promptVersion: 'v1',
      schemaVersion: '1.0',
      contextBuilderVersion: context.metadata.contextBuilderVersion,
      contextHash: context.contextSnapshotHash,
      requestPayload: { input: inputText, systemPrompt },
      rawResponse: run.rawOutput,
      validationStatus: 'success',
      durationMs: run.durationMs,
      explorationSessionId: perspectiveSessionId
    });

    if (signal?.aborted) return this.abort(writer, artifactRecord.id);

    sourceRunIds.push(showrunnerRunId);

    let cleanOutput = run.rawOutput.trim();
    if (cleanOutput.startsWith('\`\`\`')) {
      cleanOutput = cleanOutput.replace(/^\`\`\`(?:json)?\n?/, '').replace(/\n?\`\`\`$/, '');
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
        perspectiveSessionId,
        mechanicalBundleId,
        showrunnerRunId,
        participatingAgentAssignmentIds,
        findings: parsed?.findings || [],
        unresolvedQuestions: parsed?.unresolvedQuestions || [],
        agentId: 'VONCLO',
        sourceRunIds,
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
