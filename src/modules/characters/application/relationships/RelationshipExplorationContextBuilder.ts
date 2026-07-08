import { db } from '@/db';
import { characterRelationshipDrafts, characterRelationshipDraftFields, characterRelationshipDraftFieldVersions } from '@/db/schema/character_relationships';
import { characterDrafts, characterDraftAnswers, characterDraftAnswerVersions } from '@/db/schema/character_drafts';
import { storyExplorationSessions, explorationAnswers, explorationAnswerVersions } from '@/db/schema/story_plan';
import { eq, desc, inArray, and, or } from 'drizzle-orm';
import crypto from 'crypto';
import { RELATIONSHIP_EXPLORATION_V1 } from '@/lib/questionnaires/relationship-exploration-v1';

export class RelationshipExplorationContextBuilder {
  async buildContext(projectId: string, draftId: string, options: { includeExplicitlyOpen?: boolean } = {}) {
    // 1. Fetch Draft
    const [draft] = await db.select()
      .from(characterRelationshipDrafts)
      .where(and(eq(characterRelationshipDrafts.id, draftId), eq(characterRelationshipDrafts.projectId, projectId)));

    if (!draft) {
      throw new Error(`Relationship draft ${draftId} not found`);
    }

    // Initialize versions trackers
    const storyPlanVersionIds: string[] = [];
    const characterDraftVersionIds: string[] = [];
    const relationshipFieldVersionIds: string[] = [];
    const relatedRelationshipFieldVersionIds: string[] = [];
    
    let formattedContext = '';

    // === 2. Story Plan Context ===
    formattedContext += `=== STORY PLAN ===\n`;
    const sessions = await db.select()
      .from(storyExplorationSessions)
      .where(eq(storyExplorationSessions.projectId, projectId));
      
    if (sessions.length > 0) {
      const sessionIds = sessions.map(s => s.id);
      const answers = await db.select()
        .from(explorationAnswers)
        .where(inArray(explorationAnswers.sessionId, sessionIds));
        
      if (answers.length > 0) {
        const answerIds = answers.map(a => a.id);
        const allVersions = await db.select()
          .from(explorationAnswerVersions)
          .where(inArray(explorationAnswerVersions.answerId, answerIds))
          .orderBy(desc(explorationAnswerVersions.createdAt));
          
        const latestVersionsMap: Record<string, any> = {};
        for (const v of allVersions) {
          if (!latestVersionsMap[v.answerId]) {
            latestVersionsMap[v.answerId] = v;
            storyPlanVersionIds.push(v.id);
          }
        }
        
        for (const a of answers) {
          const v = latestVersionsMap[a.id];
          if (v && v.status !== 'open' && v.interactionMode !== 'leave_open') {
             formattedContext += `**${a.questionKey.toUpperCase()}** (${v.status}):\n${v.content}\n\n`;
          }
        }
      } else {
        formattedContext += `(No hay respuestas del Story Plan)\n\n`;
      }
    } else {
      formattedContext += `(No hay Story Plan)\n\n`;
    }

    // === 3. Characters Context ===
    const [charA, charB] = await Promise.all([
      db.select().from(characterDrafts).where(eq(characterDrafts.id, draft.firstCharacterDraftId)).limit(1),
      db.select().from(characterDrafts).where(eq(characterDrafts.id, draft.secondCharacterDraftId)).limit(1)
    ]);

    const nameA = charA[0]?.provisionalName || 'Personaje A';
    const nameB = charB[0]?.provisionalName || 'Personaje B';

    const buildCharacterContext = async (charId: string, name: string) => {
      let ctx = `=== PERSONAJE: ${name.toUpperCase()} ===\n`;
      const answers = await db.select()
        .from(characterDraftAnswers)
        .where(eq(characterDraftAnswers.characterDraftId, charId));
        
      if (answers.length > 0) {
        const answerIds = answers.map(a => a.id);
        const allVersions = await db.select()
          .from(characterDraftAnswerVersions)
          .where(inArray(characterDraftAnswerVersions.answerId, answerIds))
          .orderBy(desc(characterDraftAnswerVersions.createdAt));
          
        const latestVersionsMap: Record<string, any> = {};
        for (const v of allVersions) {
          if (!latestVersionsMap[v.answerId]) {
            latestVersionsMap[v.answerId] = v;
            characterDraftVersionIds.push(v.id);
          }
        }
        
        for (const a of answers) {
          const v = latestVersionsMap[a.id];
          if (v && v.status !== 'open' && v.interactionMode !== 'leave_open') {
             ctx += `**${a.questionKey.toUpperCase()}**:\n${v.content}\n\n`;
          }
        }
      } else {
        ctx += `(Sin explorar)\n\n`;
      }
      return ctx;
    };

    formattedContext += await buildCharacterContext(draft.firstCharacterDraftId, nameA);
    formattedContext += await buildCharacterContext(draft.secondCharacterDraftId, nameB);

    // === 4. Active Relationship Context ===
    formattedContext += `=== RELACIÓN ACTIVA: ${nameA.toUpperCase()} Y ${nameB.toUpperCase()} ===\n\n`;
    
    const fields = await db.select()
      .from(characterRelationshipDraftFields)
      .where(eq(characterRelationshipDraftFields.relationshipDraftId, draftId));

    const versionsMap: Record<string, any> = {};

    if (fields.length > 0) {
      const fieldIds = fields.map(f => f.id);
      const allVersions = await db.select()
        .from(characterRelationshipDraftFieldVersions)
        .where(inArray(characterRelationshipDraftFieldVersions.fieldId, fieldIds))
        .orderBy(desc(characterRelationshipDraftFieldVersions.createdAt));

      for (const v of allVersions) {
        if (!versionsMap[v.fieldId]) {
          versionsMap[v.fieldId] = v;
          relationshipFieldVersionIds.push(v.id);
        }
      }
    }

    const categories = {
      agreed: [] as string[],
      drafts: [] as string[],
      needs_review: [] as string[],
      open: [] as string[]
    };

    const activeFieldMap: Record<string, string> = {}; // "sectionKey:perspective" -> fieldVersionId

    const pushToCategory = (status: string, interactionMode: string, content: string, sectionKey: string, perspective: string, versionId: string) => {
      activeFieldMap[`${sectionKey}:${perspective}`] = versionId;
      if (status === 'open') {
        if (interactionMode === 'leave_open') {
          if (options.includeExplicitlyOpen) {
            categories.agreed.push(`[ACORDADO DEJAR ABIERTO] ${content}`);
          }
        } else {
          categories.open.push(content);
        }
      } else if (status === 'agreed_for_exploration') {
        categories.agreed.push(content);
      } else if (status === 'needs_review') {
        categories.needs_review.push(content);
      } else {
        categories.drafts.push(content);
      }
    };

    for (const section of RELATIONSHIP_EXPLORATION_V1) {
      if (section.type === 'shared') {
         const field = fields.find(f => f.sectionKey === section.key && f.perspective === 'shared');
         const label = section.label.toUpperCase();
         if (field && versionsMap[field.id]) {
           const v = versionsMap[field.id];
           pushToCategory(v.answerStatus, v.interactionMode, `**${label}**:\n${v.content}`, section.key, 'shared', v.id);
         } else if (options.includeExplicitlyOpen) {
           categories.open.push(`**${label}**: (Vacío)`);
         }
      } else {
         const atob = fields.find(f => f.sectionKey === section.key && f.perspective === 'a_to_b');
         const btoa = fields.find(f => f.sectionKey === section.key && f.perspective === 'b_to_a');
         
         const labelAtoB = `${section.label.toUpperCase()} (${nameA} -> ${nameB})`;
         if (atob && versionsMap[atob.id]) {
           const v = versionsMap[atob.id];
           pushToCategory(v.answerStatus, v.interactionMode, `**${labelAtoB}**:\n${v.content}`, section.key, 'a_to_b', v.id);
         } else if (options.includeExplicitlyOpen) {
           categories.open.push(`**${labelAtoB}**: (Vacío)`);
         }
         
         const labelBtoA = `${section.label.toUpperCase()} (${nameB} -> ${nameA})`;
         if (btoa && versionsMap[btoa.id]) {
           const v = versionsMap[btoa.id];
           pushToCategory(v.answerStatus, v.interactionMode, `**${labelBtoA}**:\n${v.content}`, section.key, 'b_to_a', v.id);
         } else if (options.includeExplicitlyOpen) {
           categories.open.push(`**${labelBtoA}**: (Vacío)`);
         }
      }
    }

    formattedContext += `--- HECHOS ACORDADOS ---\n`;
    formattedContext += categories.agreed.length ? categories.agreed.join('\n\n') + '\n\n' : '(Ninguno)\n\n';

    formattedContext += `--- BORRADORES (Trabajo en curso) ---\n`;
    formattedContext += categories.drafts.length ? categories.drafts.join('\n\n') + '\n\n' : '(Ninguno)\n\n';

    formattedContext += `--- CAMPOS EN REVISIÓN (Propuestas IA o Especialistas) ---\n`;
    formattedContext += categories.needs_review.length ? categories.needs_review.join('\n\n') + '\n\n' : '(Ninguno)\n\n';

    formattedContext += `--- CAMPOS ABIERTOS ---\n`;
    formattedContext += categories.open.length ? categories.open.join('\n\n') + '\n\n' : '(Ninguno)\n\n';


    // === 5. Other Relevant Relationships ===
    const relatedDrafts = await db.select()
      .from(characterRelationshipDrafts)
      .where(
        and(
          eq(characterRelationshipDrafts.projectId, projectId),
          or(
            eq(characterRelationshipDrafts.firstCharacterDraftId, draft.firstCharacterDraftId),
            eq(characterRelationshipDrafts.secondCharacterDraftId, draft.firstCharacterDraftId),
            eq(characterRelationshipDrafts.firstCharacterDraftId, draft.secondCharacterDraftId),
            eq(characterRelationshipDrafts.secondCharacterDraftId, draft.secondCharacterDraftId)
          )
        )
      );

    const otherDrafts = relatedDrafts.filter(d => d.id !== draftId && !d.archivedAt);
    
    // Record selections
    const includedRelationships: Array<{
       relationshipDraftId: string;
       fieldVersionIds: string[];
       selectionReason: string;
    }> = [];

    if (otherDrafts.length > 0) {
      formattedContext += `=== OTRAS RELACIONES RELEVANTES ===\n\n`;
      const otherDraftIds = otherDrafts.map(d => d.id);
      
      const otherFields = await db.select()
        .from(characterRelationshipDraftFields)
        .where(
          and(
            inArray(characterRelationshipDraftFields.relationshipDraftId, otherDraftIds),
            inArray(characterRelationshipDraftFields.sectionKey, ['visible_link', 'real_link', 'connection', 'secrets', 'beliefs'])
          )
        );

      if (otherFields.length > 0) {
        const otherFieldIds = otherFields.map(f => f.id);
        const otherVersions = await db.select()
          .from(characterRelationshipDraftFieldVersions)
          .where(inArray(characterRelationshipDraftFieldVersions.fieldId, otherFieldIds))
          .orderBy(desc(characterRelationshipDraftFieldVersions.createdAt));
          
        const otherLatestMap: Record<string, any> = {};
        for (const v of otherVersions) {
          if (!otherLatestMap[v.fieldId]) {
             otherLatestMap[v.fieldId] = v;
             relatedRelationshipFieldVersionIds.push(v.id);
          }
        }
        
        // Group by relationship
        const fieldsByRel: Record<string, any[]> = {};
        for (const f of otherFields) {
          if (!fieldsByRel[f.relationshipDraftId]) fieldsByRel[f.relationshipDraftId] = [];
          if (otherLatestMap[f.id]) {
            fieldsByRel[f.relationshipDraftId].push({ field: f, version: otherLatestMap[f.id] });
          }
        }
        
        // Let's resolve names for other drafts
        const allCharIds = new Set<string>();
        otherDrafts.forEach(d => { allCharIds.add(d.firstCharacterDraftId); allCharIds.add(d.secondCharacterDraftId); });
        
        const allChars = await db.select()
          .from(characterDrafts)
          .where(inArray(characterDrafts.id, Array.from(allCharIds)));
          
        const charNameMap: Record<string, string> = {};
        allChars.forEach(c => charNameMap[c.id] = c.provisionalName);

        for (const [relId, fieldVerList] of Object.entries(fieldsByRel)) {
          const relDraft = otherDrafts.find(d => d.id === relId);
          if (!relDraft) continue;
          const nA = charNameMap[relDraft.firstCharacterDraftId] || 'Desconocido';
          const nB = charNameMap[relDraft.secondCharacterDraftId] || 'Desconocido';
          
          let reason = '';
          if (relDraft.firstCharacterDraftId === draft.firstCharacterDraftId || relDraft.secondCharacterDraftId === draft.firstCharacterDraftId) {
             reason = 'direct_relationship_with_A';
          } else {
             reason = 'direct_relationship_with_B';
          }

          const usedFieldVersions: string[] = [];
          let hasContent = false;
          let relContext = `--- RELACIÓN: ${nA.toUpperCase()} Y ${nB.toUpperCase()} ---\n`;
          for (const item of fieldVerList) {
             const f = item.field;
             const v = item.version;
             if (v.status === 'open' && v.interactionMode === 'leave_open') continue;
             if (v.status === 'open') continue; // skip completely unresolved
             
             let label = f.sectionKey.toUpperCase();
             if (f.perspective === 'a_to_b') label += ` (${nA} -> ${nB})`;
             if (f.perspective === 'b_to_a') label += ` (${nB} -> ${nA})`;
             
             relContext += `[${v.answerStatus.toUpperCase()}] **${label}**:\n${v.content}\n\n`;
             usedFieldVersions.push(v.id);
             hasContent = true;
          }
          
          if (hasContent) {
            formattedContext += relContext;
            includedRelationships.push({
               relationshipDraftId: relId,
               fieldVersionIds: usedFieldVersions,
               selectionReason: reason
            });
          }
        }
      }
    }


    // === 6. Generate Hash ===
    const hashData = JSON.stringify({
      version: '1.1',
      draftId,
      storyPlanVersionIds: storyPlanVersionIds.sort(),
      characterDraftVersionIds: characterDraftVersionIds.sort(),
      relationshipFieldVersionIds: relationshipFieldVersionIds.sort(),
      relatedRelationshipFieldVersionIds: relatedRelationshipFieldVersionIds.sort(),
      includedRelationships,
    });
    
    const contextSnapshotHash = crypto.createHash('sha256').update(hashData).digest('hex');

    return {
      formattedContext,
      contextSnapshotHash,
      metadata: {
        contextBuilderVersion: '1.1',
        storyPlanVersionIds,
        characterDraftVersionIds,
        relationshipFieldVersionIds,
        relatedRelationshipFieldVersionIds,
        activeFieldMap,
        includedRelationships,
      }
    };
  }
}
