export type ExplorationQuestionKey = 
  | 'logline'
  | 'storyline'
  | 'argument_synopsis'
  | 'universe'
  | 'point_of_view'
  | 'desire'
  | 'conflict'
  | 'risk'
  | 'themes'
  | 'format'
  | 'genre'
  | 'references'
  | 'final_feeling';

export interface ExplorationQuestion {
  key: ExplorationQuestionKey;
  label: string;
  description: string;
  order: number;
}

export const STORY_PLAN_EXPLORATION_V1: ExplorationQuestion[] = [
  { key: 'universe', label: 'Universo', description: 'Las reglas, época y lugar donde transcurre la historia.', order: 1 },
  { key: 'genre', label: 'Género', description: 'El género principal y subgéneros.', order: 2 },
  { key: 'format', label: 'Formato', description: 'Duración, estructura de episodios o medio (ej. Largometraje, Serie 8x60).', order: 3 },
  { key: 'point_of_view', label: 'Punto de Vista', description: '¿Desde qué perspectiva se narra la historia?', order: 4 },
  { key: 'references', label: 'Referencias', description: 'Obras similares en tono, estilo o temática.', order: 5 },
  { key: 'final_feeling', label: 'Sensación Final', description: 'El impacto emocional que se busca dejar en la audiencia.', order: 6 },
  { key: 'desire', label: 'Deseo', description: 'El objetivo consciente o inconsciente del protagonista.', order: 7 },
  { key: 'conflict', label: 'Conflicto', description: 'Las fuerzas antagonistas que se oponen al deseo.', order: 8 },
  { key: 'risk', label: 'Riesgo', description: '¿Qué está en juego si el protagonista fracasa?', order: 9 },
  { key: 'logline', label: 'Logline', description: 'La premisa central en una o dos oraciones.', order: 10 },
  { key: 'storyline', label: 'Storyline', description: 'El resumen estructurado con detonante, desarrollo y resolución.', order: 11 },
  { key: 'argument_synopsis', label: 'Síntesis Argumental', description: 'Un resumen más detallado de la trama principal.', order: 12 },
  { key: 'themes', label: 'Temáticas', description: 'Los temas profundos o mensajes subyacentes.', order: 13 },
];

export const QUESTIONNAIRE_KEY = 'story-plan-exploration';
export const QUESTIONNAIRE_VERSION = 'v1';
