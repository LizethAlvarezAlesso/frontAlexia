import { assistantTransport } from '../api/assistant.api';
import { AssistantTransportError, type AssistantTransport } from '../api/assistant.transport';
import { MESSAGE_MAX_LENGTH } from '../constants';
import { assistantEventSchema } from '../schemas/assistant.schema';
import type { AssistantErrorKind, AssistantMessage } from '../types';
import { initialAssistantState, isBusy, useAssistantStore } from './assistant.store';

/**
 * Ciclo de vida de las solicitudes, fuera de React: sigue vivo al cerrar el panel o cambiar de
 * módulo. Una solicitud activa a la vez; cada una tiene un número y los eventos de una anterior
 * (cancelada, o de otra sesión) se descartan.
 */
let transport: AssistantTransport = assistantTransport;
let controller: AbortController | null = null;
let requestSeq = 0;
let localIds = 0;
/** Cuenta dueña de la conversación en memoria. */
let owner: number | null = null;

const nextId = (prefix: string) => {
  localIds += 1;
  return `${prefix}-${String(localIds)}`;
};

const set = useAssistantStore.setState;
const get = useAssistantStore.getState;

const updateAssistantMessage = (id: string, change: (message: AssistantMessage) => AssistantMessage) =>
  set((state) => ({ messages: state.messages.map((message) => (message.id === id ? change(message) : message)) }));

/** Marca como incompleta la respuesta en curso, si tiene algo; si está vacía, la quita. */
function closePartial(id: string) {
  set((state) => ({
    messages: state.messages.flatMap((message) => {
      if (message.id !== id || message.state !== 'streaming') return [message];
      return message.content === '' ? [] : [{ ...message, state: 'partial' as const }];
    }),
  }));
}

function finish(kind: AssistantErrorKind | null, assistantId: string) {
  closePartial(assistantId);
  set((state) => ({
    status: kind === null ? 'completed' : 'error',
    error: kind,
    // Con el panel cerrado, el Navbar avisa que hay algo que consultar.
    unread: state.open ? state.unread : true,
  }));
}

async function run(prompt: string) {
  requestSeq += 1;
  const seq = requestSeq;
  const own = new AbortController();
  controller = own;
  const assistantId = nextId('assistant');
  set((state) => ({
    status: 'connecting',
    error: null,
    lastPrompt: prompt,
    messages: [
      ...state.messages,
      { id: assistantId, role: 'assistant', content: '', state: 'streaming', simulated: transport.simulated },
    ],
  }));
  const current = () => seq === requestSeq && !own.signal.aborted;

  try {
    await transport.send(
      {
        message: prompt,
        ...(get().conversationId ? { conversationId: get().conversationId ?? undefined } : {}),
        context: { locale: 'es-MX' },
      },
      {
        // Conectado y sin eventos todavía: el servicio procesa (no se inventa ningún avance).
        onOpen: () => {
          if (current() && get().status === 'connecting') set({ status: 'processing' });
        },
        onEvent: (raw) => {
          if (!current()) return;
          const parsed = assistantEventSchema.safeParse(raw);
          if (!parsed.success) return;
          const event = parsed.data;
          if (event.type === 'conversation.started') set({ conversationId: event.conversationId });
          else if (event.type === 'message.delta') {
            if (get().status !== 'streaming') set({ status: 'streaming' });
            updateAssistantMessage(assistantId, (message) => ({ ...message, content: message.content + event.delta }));
          } else if (event.type === 'message.completed') {
            updateAssistantMessage(assistantId, (message) => ({ ...message, state: 'complete' }));
          } else {
            throw new AssistantTransportError('interrupted');
          }
        },
      },
      own.signal,
    );
    if (!current()) return;
    const message = get().messages.find((candidate) => candidate.id === assistantId);
    finish(message?.state === 'complete' ? null : 'interrupted', assistantId);
  } catch (error) {
    if (!current()) return;
    finish(error instanceof AssistantTransportError ? error.kind : 'connection', assistantId);
  } finally {
    if (controller === own) controller = null;
  }
}

export const assistantController = {
  /** Envía el borrador (o `text`). Ignora mensajes vacíos o si ya hay una solicitud activa. */
  send(text?: string) {
    const prompt = (text ?? get().draft).trim();
    if (prompt === '' || prompt.length > MESSAGE_MAX_LENGTH || isBusy(get().status)) return;
    set((state) => ({
      draft: text === undefined ? '' : state.draft,
      messages: [...state.messages, { id: nextId('user'), role: 'user', content: prompt, state: 'complete' }],
    }));
    void run(prompt);
  },

  /** Repite la última consulta fallida. Solo a pedido de la persona: nunca automático. */
  retry() {
    const { lastPrompt, status } = get();
    if (lastPrompt === null || status !== 'error') return;
    void run(lastPrompt);
  },

  /** Deja de recibir la respuesta en el cliente. Lo recibido se conserva como incompleto. */
  cancel() {
    if (!controller) return;
    controller.abort();
    controller = null;
    requestSeq += 1;
    const pending = get().messages.find((message) => message.state === 'streaming');
    if (pending) closePartial(pending.id);
    set({ status: 'cancelled', error: null });
  },

  /** Nueva conversación: cancela lo que esté en curso y limpia los mensajes; el panel sigue igual. */
  newConversation() {
    assistantController.cancel();
    set({ conversationId: null, messages: [], draft: '', status: 'idle', error: null, unread: false, lastPrompt: null });
  },

  /** Asocia la conversación a la cuenta activa; si es otra, borra la anterior. */
  claim(userId: number | null) {
    if (owner === userId) return;
    owner = userId;
    assistantController.reset();
  },

  /** Cierre de sesión, cambio de identidad o permiso revocado: cancela y borra todo. */
  reset() {
    assistantController.cancel();
    set(initialAssistantState);
  },
};

/** Solo para pruebas: sustituye el transporte. */
export function setAssistantTransportForTests(next: AssistantTransport) {
  transport = next;
}
