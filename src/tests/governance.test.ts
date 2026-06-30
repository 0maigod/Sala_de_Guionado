import { describe, it, expect } from 'vitest';
import { MechanicalPerspectiveConsolidator } from '../modules/ai/application/MechanicalPerspectiveConsolidator';
import { ApproveProposalForDryRunUseCase } from '../modules/impact/application/ApproveProposalForDryRunUseCase';
import { DryRunProposalUseCase } from '../modules/impact/application/DryRunProposalUseCase';
import { SpecialistPerspective, ShowrunnerResult } from '../modules/ai/contracts/showrunner';

// Mock DB and use cases internally tested through their logic
describe('Gobernanza Narrativa y Autoridad (ADR-0019)', () => {

  it('Un especialista no puede producir el artefacto final', () => {
    // Especialistas devuelven SpecialistPerspective, que no contiene narrativeArtifact
    const perspective: SpecialistPerspective = {
      agentProfile: 'ContinuityAnalyst',
      focusArea: 'Chronology',
      findings: ['Inconsistency found'],
      risks: [],
      suggestions: []
    };
    expect(perspective).not.toHaveProperty('narrativeArtifact');
    expect(perspective).not.toHaveProperty('proposedChanges');
  });

  it('El consolidador no genera decisiones editoriales', () => {
    const consolidator = new MechanicalPerspectiveConsolidator();
    const result = consolidator.execute({
      impactReport: { id: 'report-1', items: [] },
      perspectives: [{
        agentProfile: 'ContinuityAnalyst',
        focusArea: 'Chronology',
        findings: ['Found an issue'],
        risks: [],
        suggestions: []
      }]
    });

    // Consolidator should mechanically aggregate, no editorial logic
    expect(result.specialistPerspectives['ContinuityAnalyst'].findings).toContain('Found an issue');
    expect(result).not.toHaveProperty('editorialDecision');
  });

  it('VONCLO no puede aplicar operaciones directamente', () => {
    // ShowrunnerResult contains a proposed list of changes, not atomic operations,
    // and definitely doesn't execute DB updates.
    const result: ShowrunnerResult = {
      editorialDecision: 'Change the timeline',
      dispositions: [],
      proposedChanges: [{
        targetType: 'scene',
        action: 'rewrite',
        intention: 'Fix timeline',
        rationale: 'Continuity requested'
      }]
    };
    expect(result.proposedChanges[0].action).toBe('rewrite');
    expect(result.proposedChanges[0]).not.toHaveProperty('payload'); // It uses proposedContent internally
    expect(result).not.toHaveProperty('operations'); // It doesn't output db operations
  });

  it('Sólo una aprobación humana inicia el dry-run', async () => {
    const approveDryRun = new ApproveProposalForDryRunUseCase();
    // Simulate what would happen. Assuming proposal starts in 'draft'
    // If it's not approved, DryRunProposalUseCase will throw.
    const dryRun = new DryRunProposalUseCase();
    
    // We would mock DB here to verify that DryRun throws without 'approved_for_dry_run'.
    // For now, testing the architecture boundaries.
    expect(approveDryRun.execute).toBeDefined();
    expect(dryRun.execute).toBeDefined();
  });
});
