export interface CharacterSummary {
  id: string;
  name: string;
  isArchived: boolean;
}

export interface VisibleLinkInfo {
  content: string;
  answerStatus: string;
  interactionMode: string;
}

export interface RelationshipViewModel {
  relationshipDraftId: string;
  firstCharacter: CharacterSummary;
  secondCharacter: CharacterSummary;
  visibleLink: VisibleLinkInfo | null;
  progressCompleted: number;
  progressTotal: number;
  narrativeStatus: 'draft' | 'in_progress' | 'ready_for_next_stage';
  isArchived: boolean;
  hasArchivedCharacter: boolean;
  isEditable: boolean;
  editorUrl: string;
  projectId: string;
}

export function buildRelationshipViewModel(
  draft: any,
  charA: any,
  charB: any,
  projectId: string,
  progressCompleted: number = 0,
  visibleLink: VisibleLinkInfo | null = null
): RelationshipViewModel {
  const isDraftArchived = draft.archivedAt !== null && draft.archivedAt !== undefined;
  const isAArchived = charA.archivedAt !== null && charA.archivedAt !== undefined;
  const isBArchived = charB.archivedAt !== null && charB.archivedAt !== undefined;
  
  const hasArchivedCharacter = isAArchived || isBArchived;
  const isEditable = !isDraftArchived && !hasArchivedCharacter;
  
  return {
    relationshipDraftId: draft.id,
    firstCharacter: {
      id: charA.id,
      name: charA.provisionalName,
      isArchived: isAArchived
    },
    secondCharacter: {
      id: charB.id,
      name: charB.provisionalName,
      isArchived: isBArchived
    },
    visibleLink,
    progressCompleted,
    progressTotal: 8,
    narrativeStatus: draft.status,
    isArchived: isDraftArchived,
    hasArchivedCharacter,
    isEditable,
    editorUrl: `/projects/${projectId}/relationships/${draft.id}`,
    projectId
  };
}
