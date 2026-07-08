import { SaveRelationshipDraftFieldUseCase } from './SaveRelationshipDraftFieldUseCase';

export class LeaveRelationshipDraftFieldOpenUseCase {
  constructor(private saveUseCase: SaveRelationshipDraftFieldUseCase) {}

  async execute(
    projectId: string,
    userId: string,
    draftId: string,
    sectionKey: string,
    perspective: string,
    clientActionId: string,
    data: {
      content: string;
      baseFieldVersionId: string | null;
      provenance: string;
    }
  ) {
    return await this.saveUseCase.execute(
      projectId,
      userId,
      draftId,
      sectionKey,
      perspective,
      clientActionId,
      {
        content: data.content,
        answerStatus: 'open',
        interactionMode: 'leave_open',
        baseFieldVersionId: data.baseFieldVersionId,
        provenance: data.provenance,
      }
    );
  }
}
