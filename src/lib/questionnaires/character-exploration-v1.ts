export const QUESTIONNAIRE_VERSION_CHARACTER_V1 = 'v1';

export interface CharacterExplorationQuestion {
  key: string;
  label: string;
  description: string;
  order: number;
}

export const CHARACTER_EXPLORATION_V1: CharacterExplorationQuestion[] = [
  { 
    key: 'description', 
    label: 'Descripción', 
    description: 'Describe quién es el personaje (edad, apariencia, personalidad, ocupación, entorno, rol).', 
    order: 1 
  },
  { 
    key: 'desires', 
    label: 'Deseos', 
    description: '¿Qué quiere el personaje? Describe su deseo consciente, necesidad profunda, motivaciones e impedimentos.', 
    order: 2 
  },
  { 
    key: 'transformation_arc', 
    label: 'Arco de Transformación', 
    description: '¿De dónde parte y hacia dónde llega? Describe sus creencias iniciales, la crisis, su aprendizaje y el estado final provisional.', 
    order: 3 
  },
  { 
    key: 'backstory', 
    label: 'Backstory', 
    description: 'Información previa relevante: infancia, relaciones pasadas, experiencias decisivas o traumas que permiten comprenderlo.', 
    order: 4 
  }
];
