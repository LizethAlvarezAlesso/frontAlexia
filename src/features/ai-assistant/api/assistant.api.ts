import { env } from '@shared/config';
import { assistantMock } from './assistant.mock';
import { assistantPending } from './assistant.pending';
import type { AssistantTransport } from './assistant.transport';

/**
 * Elige el transporte. El simulado solo se usa si se pide explícitamente: una falla del servicio
 * real nunca cambia a respuestas simuladas.
 */
export const assistantTransport: AssistantTransport =
  env.aiAssistantTransport === 'mock' ? assistantMock : assistantPending;
