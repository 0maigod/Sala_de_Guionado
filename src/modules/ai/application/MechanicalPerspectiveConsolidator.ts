import { SpecialistPerspective } from '../contracts/showrunner';

export interface ConsolidatorInput {
  impactReport: {
    id: string;
    items: Array<{
      sourceEntityId?: string | null;
      affectedEntityId?: string | null;
      impactType: string;
      severity: string;
      evidence: string;
      provenance: string;
    }>;
  };
  perspectives: SpecialistPerspective[];
}

export interface ConsolidatedPerspectives {
  reportSummary: {
    totalItems: number;
    highSeverityItems: number;
    affectedEntities: string[];
  };
  specialistPerspectives: {
    [profile: string]: {
      focusArea: string;
      findings: string[];
      risks: string[];
      suggestions: string[];
    };
  };
}

export class MechanicalPerspectiveConsolidator {
  execute(input: ConsolidatorInput): ConsolidatedPerspectives {
    const { impactReport, perspectives } = input;
    
    // Mechanical extraction of impact report summary
    const totalItems = impactReport.items.length;
    const highSeverityItems = impactReport.items.filter(
      (i) => i.severity === 'high' || i.severity === 'critical'
    ).length;
    
    const entities = new Set<string>();
    for (const item of impactReport.items) {
      if (item.affectedEntityId) entities.add(item.affectedEntityId);
    }

    // Organize perspectives without resolving conflicts
    const organizedPerspectives: Record<string, any> = {};
    for (const p of perspectives) {
      if (!organizedPerspectives[p.agentProfile]) {
        organizedPerspectives[p.agentProfile] = {
          focusArea: p.focusArea,
          findings: [...p.findings],
          risks: [...p.risks],
          suggestions: [...p.suggestions],
        };
      } else {
        // Aggregate if multiple perspectives from the same profile type
        organizedPerspectives[p.agentProfile].findings.push(...p.findings);
        organizedPerspectives[p.agentProfile].risks.push(...p.risks);
        organizedPerspectives[p.agentProfile].suggestions.push(...p.suggestions);
      }
    }

    return {
      reportSummary: {
        totalItems,
        highSeverityItems,
        affectedEntities: Array.from(entities),
      },
      specialistPerspectives: organizedPerspectives,
    };
  }
}
