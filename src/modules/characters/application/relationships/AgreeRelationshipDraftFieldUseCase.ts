import { SaveRelationshipDraftFieldUseCase } from './SaveRelationshipDraftFieldUseCase';

export class AgreeRelationshipDraftFieldUseCase {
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
      sourceMessageIds?: any;
      sourceArtifactId?: string;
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
        answerStatus: 'agreed_for_exploration',
        interactionMode: 'manual',
        baseFieldVersionId: data.baseFieldVersionId,
        provenance: data.provenance,
        sourceMessageIds: data.sourceMessageIds,
        sourceArtifactId: data.sourceArtifactId
      }
    );
  }
}
