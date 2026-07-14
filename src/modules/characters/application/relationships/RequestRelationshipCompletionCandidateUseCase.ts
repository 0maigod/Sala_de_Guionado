import { db } from '@/db';
import { projectMembers, projects } from '@/db/schema/core';
import { characterRelationshipDrafts } from '@/db/schema/character_relationships';
import { narrativeArtifacts } from '@/db/schema/artifacts';
import { eq, and } from 'drizzle-orm';
import { RelationshipExplorationContextBuilder } from './RelationshipExplorationContextBuilder';
import { WorkflowEventPublisher } from '@/modules/ai/application/WorkflowEventPublisher';
import { createOpenClawExecutor } from '@/modules/ai/infrastructure/createOpenClawExecutor';
import { RelationshipCompletionCandidateSchema, RelationshipCompletionLLMOutputSchema } from '@/lib/contracts/relationship-candidates';
import { RunIsolatedSpecialistsUseCase } from '@/modules/ai/application/RunIsolatedSpecialistsUseCase';
import { projectAgentAssignments, externalAgentConnections } from '@/db/schema/agents';
import { agentRuns } from '@/db/schema/impact';
import { randomUUID } from 'crypto';

export class RequestRelationshipCompletionCandidateUseCase {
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
    mode: 'missing_fields' | 'complete_relationship',
    executionMode: 'quick' | 'writers_room',
    signal?: AbortSignal,
    includeExplicitlyOpen?: boolean,
    selectedAssignmentIds?: string[]
  ) {
    // Idempotency check
    const [existing] = await db.select()
      .from(narrativeArtifacts)
      .where(
        and(
          eq(narrativeArtifacts.projectId, projectId),
          eq(narrativeArtifacts.targetId, draftId),
          eq(narrativeArtifacts.artifactType, 'relationship_completion_candidate'),
          eq(narrativeArtifacts.clientActionId, clientActionId)
        )
      );

    if (existing) {
       // If it's already there, just return a fake stream that emits artifact_ready
       const { stream, writer } = this.createStream();
       this.writeEvent(writer, 'artifact_ready', {
         artifactId: existing.id,
         artifactType: existing.artifactType,
         status: existing.status
       }).then(() => writer.close().catch(() => {}));
       return stream;
    }

    // 1. Validations
    const [membership] = await db.select()
      .from(projectMembers)
      .where(and(eq(projectMembers.projectId, projectId), eq(projectMembers.userId, userId)));
      
    if (!membership && process.env.NODE_ENV === 'production') {
      throw new Error('User is not a member of this project');
    }

    const [draft] = await db.select()
      .from(characterRelationshipDrafts)
      .where(and(eq(characterRelationshipDrafts.id, draftId), eq(characterRelationshipDrafts.projectId, projectId)));

    const [project] = await db.select().from(projects).where(eq(projects.id, projectId));
    if (!project) throw new Error("Project not found");

    if (!draft) throw new Error('Draft not found');
    if (draft.archivedAt) throw new Error('Cannot run generation on archived relationship');

    // Setup Stream
    const { stream, writer } = this.createStream();

    if (!project.currentRevisionId) throw new Error("No base revision found for project");

    // Fire and forget execution to allow stream return immediately
    this.runGeneration(writer, projectId, userId, project.currentRevisionId, draft, clientActionId, mode, executionMode, selectedAssignmentIds, signal, includeExplicitlyOpen).catch(err => {
       console.error("Generation failed", err);
       this.writeEvent(writer, 'generation_failed', { error: err.message });
       writer.close().catch(() => {});
    });

    return stream;
  }

  private async runGeneration(
    writer: WritableStreamDefaultWriter,
    projectId: string,
    userId: string,
    baseRevisionId: string,
    draft: any,
    clientActionId: string,
    mode: 'missing_fields' | 'complete_relationship',
    executionMode: 'quick' | 'writers_room',
    selectedAssignmentIds?: string[],
    signal?: AbortSignal,
    includeExplicitlyOpen?: boolean
  ) {
    // Insert initial 'running' record
    const [artifactRecord] = await db.insert(narrativeArtifacts).values({
       projectId,
       targetId: draft.id,
       artifactType: 'relationship_completion_candidate',
       schemaVersion: '1.0',
       status: 'running',
       clientActionId,
       createdBy: draft.createdBy, // Or user id if available
    }).returning({ id: narrativeArtifacts.id });

    if (signal?.aborted) return this.abort(writer, artifactRecord.id);
    
    await this.writeEvent(writer, 'generation_started', { mode, executionMode });

    // 2. Prepare Context
    const builder = new RelationshipExplorationContextBuilder();
    const context = await builder.buildContext(projectId, draft.id, {
      includeExplicitlyOpen
    });

    if (signal?.aborted) return this.abort(writer, artifactRecord.id);
    await this.writeEvent(writer, 'context_prepared', {
      contextSize: Object.keys(context.metadata.relationshipFieldVersionIds).length
    });

    // 3. Generation Logic based on mode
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
        baseRevisionId,
        requestText: `Revisar estado de la relación y proponer contenido para los vacíos. Modo: ${mode}`,
        userId,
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

    await this.writeEvent(writer, 'showrunner_started', { provider: 'openclaw', profile: 'VONCLO' });
    
    const schemaString = `{
  "fields": [
    {
      "sectionKey": "visible_link" | "real_link" | "connection" | "crossing_risk" | "feelings" | "needs" | "beliefs" | "secrets",
      "perspective": "shared" | "a_to_b" | "b_to_a",
      "outcome": "proposed" | "unresolved",
      "content": "texto o null",
      "isPremature": false,
      "missingPrerequisites": ["string"],
      "rationale": "string",
      "evidenceReferences": ["string"]
    }
  ],
  "warnings": ["string"]
}`;

    const systemPrompt = `INSTRUCCIONES OPERATIVAS:
Eres VONCLO, Showrunner de la sala de guionistas.
Tu tarea es proponer el contenido narrativo de la relación entre los personajes analizando el contexto provisto.

Reglas:
- Solo genera el contenido validable según el schema JSON.
- No inventes parentescos, incestos ni asesinatos si no están sugeridos en el contexto.
- Distingue hechos (real_link) de percepciones (visible_link, beliefs).
- Si no hay información suficiente para un campo, marca su outcome como "unresolved".
- Tu prioridad es CREAR NARRATIVA para los vacíos. INVENTA o deduce contenido creativo y lógico si es necesario. Evita "unresolved" salvo caso extremo.
- RESPONDE EXCLUSIVAMENTE EN ESPAÑOL DE ARGENTINA.

CONTRATO DE SALIDA:
Estructura JSON requerida:
${schemaString}`;

    let inputText = `SOLICITUD DEL USUARIO:
Genera la propuesta estructurada para la relación. El modo es "${mode}". Si es "missing_fields", completa los vacíos y respeta lo existente.`;

    if (executionMode === 'writers_room' && mechanicalBundleJson) {
      inputText += `\n\nPERSPECTIVAS DE LA SALA (BUNDLE MECANICO):\n${mechanicalBundleJson}`;
    }

    inputText += `\n\nSNAPSHOT NARRATIVO:\n${context.formattedContext}`;

    const showrunnerRunId = randomUUID();
    const run = await this.executor.execute({
        agentId: 'VONCLO',
        sessionKey: `agent:VONCLO:rel-comp-${draft.id}-${Date.now()}`,
        input: inputText,
        systemPrompt: systemPrompt,
        expectJson: true,
        signal,
    });
    
    // Log VONCLO run to DB to comply with persistence requirements
    await db.insert(agentRuns).values({
      id: showrunnerRunId,
      projectId,
      taskType: 'showrunner_rel_completion',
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

    sourceRunIds.push(showrunnerRunId); // Log VONCLO run

    let cleanOutput = run.rawOutput.trim();
    if (cleanOutput.startsWith('\`\`\`')) {
      cleanOutput = cleanOutput.replace(/^\`\`\`(?:json)?\n?/, '').replace(/\n?\`\`\`$/, '');
    }
    const parsed = JSON.parse(cleanOutput);
    
    // Inject baseFieldVersionId from the activeFieldMap
    if (parsed && typeof parsed === 'object') {
      if (!Array.isArray(parsed.fields)) {
        parsed.fields = [];
      }
      parsed.fields.forEach((f: any) => {
          f.baseFieldVersionId = context.metadata.activeFieldMap[`${f.sectionKey}:${f.perspective}`] || null;
          // Defensiveness against LLM skipping defaultable fields
          if (typeof f.isPremature !== 'boolean') f.isPremature = false;
          if (!Array.isArray(f.missingPrerequisites)) f.missingPrerequisites = [];
          if (!Array.isArray(f.evidenceReferences)) f.evidenceReferences = [];
      });
    }

    const artifactPayload = {
        projectId,
        relationshipDraftId: draft.id,
        firstCharacterDraftId: draft.firstCharacterDraftId,
        secondCharacterDraftId: draft.secondCharacterDraftId,
        questionnaireKey: "relationship-exploration-v1",
        questionnaireVersion: "1.0",
        generationMode: mode,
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
        fields: parsed?.fields || [],
        warnings: parsed?.warnings || [],
        agentId: 'VONCLO',
        sourceRunIds,
        createdAt: new Date().toISOString()
    };

    const validated = RelationshipCompletionCandidateSchema.parse(artifactPayload);

    // 4. Update narrative_artifacts      
    await db.update(narrativeArtifacts).set({
        status: 'completed',
        payload: validated,
        completedAt: new Date()
    }).where(eq(narrativeArtifacts.id, artifactRecord.id));

    await this.writeEvent(writer, 'artifact_ready', {
        artifactId: artifactRecord.id,
        artifactType: 'relationship_completion_candidate',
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
