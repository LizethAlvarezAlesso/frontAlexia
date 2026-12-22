/** Estado de la solicitud activa. Uno a la vez: evita combinaciones inconsistentes. */
export type AssistantStatus = 'idle' | 'connecting' | 'processing' | 'streaming' | 'completed' | 'cancelled' | 'error';

/** Por qué falló la última solicitud (texto propio para cada caso; nunca el del servidor). */
export type AssistantErrorKind = 'connection' | 'unavailable' | 'interrupted' | 'forbidden';

export type AssistantDisplayMode = 'docked' | 'expanded';

export interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  /** `partial`: la recepción se cortó o se canceló; el contenido está incompleto. */
  state: 'complete' | 'streaming' | 'partial';
  /** La respuesta viene del transporte simulado (desarrollo), no de Alexia AI. */
  simulated?: boolean;
}

export interface AssistantSuggestion {
  id: string;
  label: string;
  prompt: string;
  icon: 'analyze' | 'summary' | 'question';
}
