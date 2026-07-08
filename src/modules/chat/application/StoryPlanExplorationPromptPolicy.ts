import { ExplorationStructuredData } from '@/lib/questionnaires/story-plan-v2';

export interface ExplorationPrerequisites {
  requiredFields: string[];
  recommendedFields: string[];
}

export class StoryPlanExplorationPromptPolicy {
  
  static getPrerequisitesFor(questionKey: string): ExplorationPrerequisites {
    switch (questionKey) {
      case 'logline':
        return {
          requiredFields: ['universe', 'genre', 'point_of_view', 'desire', 'conflict'],
          recommendedFields: ['risk']
        };
      case 'storyline':
        return {
          requiredFields: ['universe', 'genre', 'point_of_view', 'desire', 'conflict', 'risk', 'logline'],
          recommendedFields: []
        };
      default:
        // By default, earlier questions in the V2 sequence might be useful but not strictly required
        return {
          requiredFields: [],
          recommendedFields: []
        };
    }
  }

  static checkPrerequisites(questionKey: string, availableFields: Record<string, any>): { isPremature: boolean, missingPrerequisites: string[] } {
    const { requiredFields } = this.getPrerequisitesFor(questionKey);
    const missingPrerequisites = requiredFields.filter(field => {
      const fieldData = availableFields[field];
      if (!fieldData || !fieldData.content || fieldData.content.trim().length === 0) {
        // Special case for universe: if content is empty but structuredData.realityRegister exists, we consider it partially defined?
        // User rule: "universe/reality register" is required. 
        if (field === 'universe' && fieldData?.structuredData?.realityRegister && fieldData.structuredData.realityRegister !== 'undefined') {
           return false; // Reality register is at least defined
        }
        return true;
      }
      return false;
    });

    return {
      isPremature: missingPrerequisites.length > 0,
      missingPrerequisites
    };
  }

  static getCorePromptDirectives(): string {
    return `REGLAS NARRATIVAS ESTRICTAS PARA LA EXPLORACIÓN:
1. NO introduzcas elementos sobrenaturales, mágicos, futuristas o especulativos a menos que estén explícitamente presentes en el contexto (Semilla, respuestas del usuario, campos acordados o referencias).
2. Si un campo no tiene contenido ("Abierto"), se considera INDEFINIDO. NO es una invitación a inventarlo.
3. Si el "Universo", "Género" o "Registro de realidad" están abiertos o indefinidos, DEBES mantener una lógica REALISTA Y NEUTRAL. Señala la indefinición en tu propuesta y pide aclaración si es necesario, o presenta alternativas.
4. Una referencia de obra fantástica NO puede sobrescribir un Registro de realidad explícitamente marcado como "Realista".
5. Nunca presentes un campo abierto como un hecho ya definido.
6. PRECEDENCIA DE FUENTES (de mayor a menor autoridad): 
   1º Decisiones Acordadas ("Acordado para esta exploración")
   2º Borradores del usuario ("Borrador provisional del autor")
   3º Semilla (Idea original)
   4º Referencias aprobadas
   5º Campos abiertos (No inventar)`;
  }
}
