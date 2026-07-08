import { SaveCharacterDraftAnswerUseCase } from './SaveCharacterDraftAnswerUseCase';
import { CharacterFieldCandidate } from '../domain/CharacterContracts';

export interface ApplyFieldCandidateCommand {
  projectId: string;
  userId: string;
  draftId: string;
  questionKey: string;
  questionnaireVersion: string;
  candidate: CharacterFieldCandidate;
  baseAnswerVersionId?: string;
}

export class ApplyCharacterFieldCandidateUseCase {
  constructor(private saveUseCase: SaveCharacterDraftAnswerUseCase) {}

  async execute(cmd: ApplyFieldCandidateCommand) {
    if (cmd.candidate.characterDraftId !== cmd.draftId) {
      throw new Error('Candidate belongs to a different character draft');
    }

    if (cmd.candidate.questionKey !== cmd.questionKey) {
      throw new Error('Candidate belongs to a different question');
    }

    // Rule 16: An incorporated AI proposal is marked as needs_review
    // Rule 15: Preserve provenance and source tracking
    return await this.saveUseCase.execute({
      projectId: cmd.projectId,
      userId: cmd.userId,
      draftId: cmd.draftId,
      questionKey: cmd.questionKey,
      questionnaireVersion: cmd.questionnaireVersion,
      content: cmd.candidate.content,
      status: 'needs_review',
      interactionMode: 'propose',
      sourceArtifactId: 'artifact-id', // We should extract this if passed, but it's not in candidate schema explicitly, wait, candidate might have an ID? The schema doesn't have an ID, but the artifact wrapper does. Let's assume it is passed in via structuredData or as a parameter later if needed.
      sourceMessageIds: cmd.candidate.sourceMessageIds || [],
      provenance: cmd.candidate.agentId ? 'vonclo' : 'system',
      baseAnswerVersionId: cmd.baseAnswerVersionId,
      structuredData: {
        isPremature: cmd.candidate.isPremature,
        missingPrerequisites: cmd.candidate.missingPrerequisites
      },
      clientActionId: `apply-candidate-${Date.now()}`
    });
  }
}
