export const QUESTIONNAIRE_VERSION_RELATIONSHIP_V1 = 'v1';

export type RelationshipPerspectiveType = 'shared' | 'a_to_b' | 'b_to_a';

export interface RelationshipExplorationSection {
  key: string;
  label: string;
  description: string;
  order: number;
  type: 'shared' | 'directional';
  allowedPerspectives: RelationshipPerspectiveType[];
}

export const RELATIONSHIP_EXPLORATION_V1: RelationshipExplorationSection[] = [
  {
    key: 'visible_link',
    label: 'Vínculo Visible',
    description: 'Describe qué relación creen tener los personajes o qué vínculo perciben los demás desde afuera.',
    order: 1,
    type: 'shared',
    allowedPerspectives: ['shared']
  },
  {
    key: 'real_link',
    label: 'Vínculo Real',
    description: 'Describe cuál es la verdadera naturaleza de la relación, incluso cuando los personajes o el resto del mundo no la conocen.',
    order: 2,
    type: 'shared',
    allowedPerspectives: ['shared']
  },
  {
    key: 'feelings',
    label: 'Sentimientos, Afectos o Pasiones',
    description: 'Describe qué siente cada personaje por el otro. Puede incluir sentimientos contradictorios. No asumas reciprocidad.',
    order: 3,
    type: 'directional',
    allowedPerspectives: ['a_to_b', 'b_to_a']
  },
  {
    key: 'needs',
    label: 'Necesidades',
    description: 'Describe qué necesita cada personaje del otro (emocional, práctica, simbólica, inconsciente, etc).',
    order: 4,
    type: 'directional',
    allowedPerspectives: ['a_to_b', 'b_to_a']
  },
  {
    key: 'beliefs',
    label: 'Creencias y Percepciones',
    description: 'Describe qué cree cada personaje acerca del otro (correctas, falsas, idealizadas o prejuiciosas).',
    order: 5,
    type: 'directional',
    allowedPerspectives: ['a_to_b', 'b_to_a']
  },
  {
    key: 'secrets',
    label: 'Secretos y Ocultamientos',
    description: 'Describe qué le oculta cada personaje al otro (información, identidad, pasado, deseo, traición).',
    order: 6,
    type: 'directional',
    allowedPerspectives: ['a_to_b', 'b_to_a']
  },
  {
    key: 'connection',
    label: 'Qué los conecta',
    description: 'Describe la fuerza, hecho, historia, objetivo o circunstancia que mantiene unidos a los dos personajes.',
    order: 7,
    type: 'shared',
    allowedPerspectives: ['shared']
  },
  {
    key: 'crossing_risk',
    label: 'Riesgo del Cruce',
    description: 'Describe qué puede ocurrir dramáticamente si sus deseos, objetivos, secretos o caminos se cruzan.',
    order: 8,
    type: 'shared',
    allowedPerspectives: ['shared']
  }
];

export function getRelationshipSection(sectionKey: string): RelationshipExplorationSection | undefined {
  return RELATIONSHIP_EXPLORATION_V1.find(s => s.key === sectionKey);
}

export function isValidPerspectiveForSection(sectionKey: string, perspective: RelationshipPerspectiveType): boolean {
  const section = getRelationshipSection(sectionKey);
  if (!section) return false;
  return section.allowedPerspectives.includes(perspective);
}

export function normalizeCharacterPair(charA: string, charB: string): { first: string, second: string } {
  if (!charA || !charB) throw new Error("Both character IDs must be provided");
  const aLower = charA.toLowerCase();
  const bLower = charB.toLowerCase();
  if (aLower === bLower) throw new Error("Characters cannot be related to themselves");
  
  if (aLower < bLower) {
    return { first: aLower, second: bLower };
  } else {
    return { first: bLower, second: aLower };
  }
}
