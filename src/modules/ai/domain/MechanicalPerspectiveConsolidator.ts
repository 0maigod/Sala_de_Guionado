import { createHash } from 'crypto';

export interface SpecialistPerspectiveRow {
  id: string;
  assignmentId: string;
  discipline: string;
  summary: string;
  findings: string[];
  risks: string[];
  alternatives: string[];
  evidence: Array<{ reference: string; claim: string; excerpt?: string }>;
  unresolvedQuestions: string[];
}

export interface AssignmentRow {
  id: string;
  externalAgentId: string;
  required: boolean;
}

export interface PerspectiveReference {
  perspectiveId: string;
  agentId: string;
  discipline: string;
  summary: string;
}

export interface PerspectiveGroup {
  reference: string;
  perspectives: string[];
}

export interface PerspectiveRelation {
  sourcePerspectiveId: string;
  targetPerspectiveId: string;
  type: 'agreement' | 'tension' | 'shared_evidence';
  description: string;
}

export interface MissingAgent {
  assignmentId: string;
  externalAgentId: string;
  required: boolean;
}

export interface MechanicalPerspectiveBundle {
  perspectiveSessionId: string;
  baseRevisionId: string;
  perspectives: PerspectiveReference[];
  thematicGroups: PerspectiveGroup[];
  agreements: PerspectiveRelation[];
  tensions: PerspectiveRelation[];
  independentObservations: PerspectiveReference[];
  missingAgents: MissingAgent[];
}

export class MechanicalPerspectiveConsolidator {
  public readonly algorithmVersion = '1.0.0';

  public consolidate(
    perspectiveSessionId: string,
    baseRevisionId: string,
    perspectives: SpecialistPerspectiveRow[],
    assignments: AssignmentRow[],
    failedAssignmentIds: string[]
  ): { bundle: MechanicalPerspectiveBundle, inputHash: string } {
    
    // 1. Identify missing agents
    const missingAgents: MissingAgent[] = assignments
      .filter(a => failedAssignmentIds.includes(a.id) || !perspectives.find(p => p.assignmentId === a.id))
      .map(a => ({
        assignmentId: a.id,
        externalAgentId: a.externalAgentId,
        required: a.required
      }));

    // 2. Prepare references
    const perspectiveRefs: PerspectiveReference[] = perspectives.map(p => ({
      perspectiveId: p.id,
      agentId: assignments.find(a => a.id === p.assignmentId)?.externalAgentId || 'unknown',
      discipline: p.discipline,
      summary: p.summary
    }));

    // 3. Group by Evidence Reference
    const thematicGroupsMap = new Map<string, Set<string>>();
    
    perspectives.forEach(p => {
      p.evidence.forEach(ev => {
        const normRef = this.normalizeToken(ev.reference);
        if (!thematicGroupsMap.has(normRef)) {
          thematicGroupsMap.set(normRef, new Set());
        }
        thematicGroupsMap.get(normRef)!.add(p.id);
      });
    });

    const thematicGroups: PerspectiveGroup[] = Array.from(thematicGroupsMap.entries())
      .filter(([_, set]) => set.size > 0)
      .map(([ref, set]) => ({
        reference: ref,
        perspectives: Array.from(set)
      }));

    // 4. Agreements, Tensions & Shared Evidence
    const agreements: PerspectiveRelation[] = [];
    const tensions: PerspectiveRelation[] = [];
    const sharedEvidence: PerspectiveRelation[] = [];

    // Pairwise analysis
    for (let i = 0; i < perspectives.length; i++) {
      for (let j = i + 1; j < perspectives.length; j++) {
        const p1 = perspectives[i];
        const p2 = perspectives[j];

        // Shared evidence
        const sharedRefs = p1.evidence.filter(ev1 => 
          p2.evidence.some(ev2 => this.normalizeToken(ev1.reference) === this.normalizeToken(ev2.reference))
        );

        if (sharedRefs.length > 0) {
          sharedEvidence.push({
            sourcePerspectiveId: p1.id,
            targetPerspectiveId: p2.id,
            type: 'shared_evidence',
            description: `Ambos referencian: ${sharedRefs.map(r => r.reference).join(', ')}`
          });
        }

        // Agreements via Jaccard on findings
        const p1Tokens = new Set(p1.findings.flatMap(f => this.tokenize(f)));
        const p2Tokens = new Set(p2.findings.flatMap(f => this.tokenize(f)));
        const sim = this.jaccardSimilarity(p1Tokens, p2Tokens);

        if (sim >= 0.15) { // Threshold for v1.0.0
          agreements.push({
            sourcePerspectiveId: p1.id,
            targetPerspectiveId: p2.id,
            type: 'agreement',
            description: `Similitud semántica mecánica de hallazgos (${(sim * 100).toFixed(1)}%)`
          });
        }

        // Tensions: Explicit opposition rules on alternatives/risks
        const p1Alt = p1.alternatives.join(' ').toLowerCase();
        const p2Alt = p2.alternatives.join(' ').toLowerCase();
        
        // Simple heuristic: if one says 'eliminar' and other says 'mantener'/'agregar' on shared references
        if (sharedRefs.length > 0) {
          const opposition1 = p1Alt.includes('eliminar') || p1Alt.includes('quitar');
          const opposition2 = p2Alt.includes('mantener') || p2Alt.includes('agregar') || p2Alt.includes('sustituir');
          if ((opposition1 && opposition2) || (opposition2 && opposition1)) {
            tensions.push({
              sourcePerspectiveId: p1.id,
              targetPerspectiveId: p2.id,
              type: 'tension',
              description: 'Tensión detectada: Posibles alternativas opuestas respecto a evidencia compartida.'
            });
          }
        }
      }
    }

    // 5. Independent Observations
    // Any perspective not part of an agreement or tension is considered independent
    const connectedIds = new Set<string>();
    [...agreements, ...tensions].forEach(rel => {
      connectedIds.add(rel.sourcePerspectiveId);
      connectedIds.add(rel.targetPerspectiveId);
    });

    const independentObservations = perspectiveRefs.filter(ref => !connectedIds.has(ref.perspectiveId));

    const bundle: MechanicalPerspectiveBundle = {
      perspectiveSessionId,
      baseRevisionId,
      perspectives: perspectiveRefs,
      thematicGroups,
      agreements,
      tensions: [...tensions, ...sharedEvidence], // the UI grouping maps shared_evidence
      independentObservations,
      missingAgents
    };

    // Calculate Input Hash for reproducibility
    const inputPayload = JSON.stringify({
      version: this.algorithmVersion,
      assignments,
      perspectives: perspectives.map(p => ({ id: p.id, content: p })) // order doesn't strictly matter if deterministic but we assume stable order
    });
    
    const inputHash = createHash('sha256').update(inputPayload).digest('hex');

    return { bundle, inputHash };
  }

  private normalizeToken(str: string): string {
    return str.toLowerCase().trim().replace(/[^a-z0-9áéíóúüñ]/g, '');
  }

  private tokenize(str: string): string[] {
    return str.toLowerCase()
      .replace(/[^a-z0-9áéíóúüñ\s]/g, '')
      .split(/\s+/)
      .filter(w => w.length > 3); // Ignore stopwords roughly
  }

  private jaccardSimilarity(set1: Set<string>, set2: Set<string>): number {
    if (set1.size === 0 && set2.size === 0) return 0;
    const intersection = new Set([...set1].filter(x => set2.has(x)));
    const union = new Set([...set1, ...set2]);
    return intersection.size / union.size;
  }
}
