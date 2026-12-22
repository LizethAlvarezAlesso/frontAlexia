import { z } from 'zod';
import { MESSAGE_MAX_LENGTH } from '../constants';

/** Solicitud provisional (`POST /ai/chat`). El contexto es una referencia, nunca una autorización. */
export const assistantRequestSchema = z.object({
  conversationId: z.string().min(1).max(200).optional(),
  message: z.string().trim().min(1).max(MESSAGE_MAX_LENGTH),
  context: z
    .object({
      module: z.string().max(200).optional(),
      locale: z.string().max(20).optional(),
    })
    .optional(),
});
export type AssistantRequest = z.infer<typeof assistantRequestSchema>;

/**
 * Eventos del stream (provisionales hasta que el equipo de IA publique su contrato). Todo lo que
 * llega se valida: un evento desconocido o mal formado se descarta.
 */
export const assistantEventSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('conversation.started'), conversationId: z.string().min(1).max(200) }),
  z.object({ type: z.literal('message.delta'), messageId: z.string().min(1).max(200), delta: z.string().max(20_000) }),
  z.object({ type: z.literal('message.completed'), messageId: z.string().min(1).max(200) }),
  z.object({ type: z.literal('message.error'), code: z.string().max(100) }),
]);
export type AssistantEvent = z.infer<typeof assistantEventSchema>;
