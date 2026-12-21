import type { AssistantSuggestion } from './types';

/**
 * Permisos de experiencia (el servicio vuelve a autorizar cada solicitud). En el backend son
 * `ai_assistant.access` y `ai_assistant.chat` (migración 0005); por defecto los tiene el rol
 * Administrador TI y se asignan a otros roles desde Permisos por rol.
 */
export const AI_ASSISTANT_PERMISSIONS = {
  access: 'ai_assistant:access',
  chat: 'ai_assistant:chat',
} as const;

/** Límite del mensaje en el navegador; el definitivo lo fija el servicio. */
export const MESSAGE_MAX_LENGTH = 4000;

/** Sugerencias iniciales: solo completan el campo; no prometen acceso a datos de ningún módulo. */
export const DEFAULT_SUGGESTIONS: readonly AssistantSuggestion[] = [
  { id: 'analyze', label: 'Analizar información', prompt: 'Ayúdame a analizar esta información: ', icon: 'analyze' },
  { id: 'summary', label: 'Generar un resumen', prompt: 'Genera un resumen de: ', icon: 'summary' },
  { id: 'question', label: 'Resolver una consulta', prompt: 'Tengo una consulta: ', icon: 'question' },
];

export const PANEL_WIDTH = { docked: 440, expanded: 880 } as const;
