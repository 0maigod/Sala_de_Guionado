import { SaveRelationshipDraftFieldUseCase } from './SaveRelationshipDraftFieldUseCase';
import { RelationshipFieldCandidate, relationshipFieldCandidateSchema } from '@/lib/questionnaires/relationship-field-candidate';

export class ApplyRelationshipFieldCandidateUseCase {
  constructor(private saveUseCase: SaveRelationshipDraftFieldUseCase) {}

  async execute(
    projectId: string,
    userId: string,
    draftId: string,
    sectionKey: string,
    perspective: string,
    clientActionId: string,
    candidate: any, // Expecting the raw candidate object
    baseFieldVersionId: string | null
  ) {
    // 1. Validate Candidate Structure
    const parsedCandidate = relationshipFieldCandidateSchema.parse(candidate);

    // 2. Cross-verify candidate against request parameters to prevent applying a candidate to the wrong relationship
    if (parsedCandidate.projectId !== projectId) throw new Error("Candidate project mismatch");
    if (parsedCandidate.relationshipDraftId !== draftId) throw new Error("Candidate relationship mismatch");
    if (parsedCandidate.sectionKey !== sectionKey) throw new Error("Candidate section mismatch");
    if (parsedCandidate.perspective !== perspective) throw new Error("Candidate perspective mismatch");

    // 3. Delegate to save
    return await this.saveUseCase.execute(
      projectId,
      userId,
      draftId,
      sectionKey,
      perspective,
      clientActionId,
      {
        content: parsedCandidate.content,
        answerStatus: 'needs_review',
        interactionMode: 'apply_candidate',
        baseFieldVersionId,
        provenance: 'vonclo', // Or 'specialist' depending on the agentId if we map it
        sourceMessageIds: parsedCandidate.sourceMessageIds || null,
        // We could also pass sourceArtifactId if we had it in the candidate or client request
      }
    );
  }
}
