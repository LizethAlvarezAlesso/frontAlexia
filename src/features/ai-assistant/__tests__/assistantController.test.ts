import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AssistantTransportError, type AssistantTransport, type TransportCallbacks } from '../api/assistant.transport';
import type { AssistantRequest } from '../schemas/assistant.schema';
import { assistantController, setAssistantTransportForTests } from '../store/assistant.controller';
import { initialAssistantState, useAssistantStore } from '../store/assistant.store';

/** Transporte manual: cada prueba decide cuándo conecta, qué emite y cómo termina. */
function manualTransport() {
  const calls: {
    request: AssistantRequest;
    callbacks: TransportCallbacks;
    signal: AbortSignal;
    resolve: () => void;
    reject: (error: unknown) => void;
  }[] = [];
  const transport: AssistantTransport = {
    simulated: false,
    send: (request, callbacks, signal) =>
      new Promise<void>((resolve, reject) => {
        calls.push({ request, callbacks, signal, resolve, reject });
      }),
  };
  return { transport, calls, last: () => calls[calls.length - 1] };
}

const state = () => useAssistantStore.getState();
const flush = () => new Promise((resolve) => setTimeout(resolve, 0));
const assistantText = () => state().messages.filter((message) => message.role === 'assistant').map((message) => message.content);

let fake: ReturnType<typeof manualTransport>;

beforeEach(() => {
  useAssistantStore.setState(initialAssistantState);
  fake = manualTransport();
  setAssistantTransportForTests(fake.transport);
});
afterEach(() => assistantController.reset());

describe('assistantController', () => {
  it('pasa de conectando a procesando y acumula los fragmentos hasta completar', async () => {
    assistantController.send('Hola');
    expect(state().status).toBe('connecting');
    const call = fake.last();
    expect(call?.request.message).toBe('Hola');
    call?.callbacks.onOpen();
    expect(state().status).toBe('processing');
    call?.callbacks.onEvent({ type: 'conversation.started', conversationId: 'c-1' });
    call?.callbacks.onEvent({ type: 'message.delta', messageId: 'm-1', delta: 'Hola, ' });
    expect(state().status).toBe('streaming');
    call?.callbacks.onEvent({ type: 'message.delta', messageId: 'm-1', delta: '¿cómo estás?' });
    call?.callbacks.onEvent({ type: 'message.completed', messageId: 'm-1' });
    call?.resolve();
    await flush();
    expect(state().status).toBe('completed');
    expect(state().conversationId).toBe('c-1');
    expect(assistantText()).toEqual(['Hola, ¿cómo estás?']);
    expect(state().messages.at(-1)?.state).toBe('complete');
  });

  it('continúa la misma conversación en el siguiente mensaje', async () => {
    assistantController.send('Uno');
    fake.last()?.callbacks.onEvent({ type: 'conversation.started', conversationId: 'c-9' });
    fake.last()?.callbacks.onEvent({ type: 'message.completed', messageId: 'm' });
    fake.last()?.resolve();
    await flush();
    assistantController.send('Dos');
    expect(fake.last()?.request.conversationId).toBe('c-9');
  });

  it('descarta eventos mal formados o desconocidos', async () => {
    assistantController.send('Hola');
    const call = fake.last();
    call?.callbacks.onEvent({ type: 'message.delta', delta: 5 });
    call?.callbacks.onEvent({ type: 'tool.call', name: 'borrar' });
    call?.callbacks.onEvent('<script>alert(1)</script>');
    call?.callbacks.onEvent({ type: 'message.delta', messageId: 'm', delta: 'ok' });
    call?.callbacks.onEvent({ type: 'message.completed', messageId: 'm' });
    call?.resolve();
    await flush();
    expect(assistantText()).toEqual(['ok']);
  });

  it('permite una sola solicitud activa a la vez', () => {
    assistantController.send('Uno');
    assistantController.send('Dos');
    expect(fake.calls).toHaveLength(1);
    expect(state().messages.filter((message) => message.role === 'user')).toHaveLength(1);
  });

  it('ignora mensajes vacíos', () => {
    assistantController.send('   ');
    expect(fake.calls).toHaveLength(0);
  });

  it('al cancelar aborta, conserva lo recibido como incompleto e ignora lo que llegue después', async () => {
    assistantController.send('Hola');
    const call = fake.last();
    call?.callbacks.onEvent({ type: 'message.delta', messageId: 'm', delta: 'Parte' });
    assistantController.cancel();
    expect(call?.signal.aborted).toBe(true);
    expect(state().status).toBe('cancelled');
    call?.callbacks.onEvent({ type: 'message.delta', messageId: 'm', delta: ' tardía' });
    call?.reject(new DOMException('Aborted', 'AbortError'));
    await flush();
    expect(state().status).toBe('cancelled');
    expect(assistantText()).toEqual(['Parte']);
    expect(state().messages.at(-1)?.state).toBe('partial');
  });

  it('cancelar antes de recibir texto no deja una burbuja vacía', () => {
    assistantController.send('Hola');
    assistantController.cancel();
    expect(assistantText()).toEqual([]);
  });

  it.each([
    ['connection', 'connection'],
    ['unavailable', 'unavailable'],
    ['forbidden', 'forbidden'],
  ] as const)('distingue el error %s', async (kind, expected) => {
    assistantController.send('Hola');
    fake.last()?.reject(new AssistantTransportError(kind));
    await flush();
    expect(state().status).toBe('error');
    expect(state().error).toBe(expected);
  });

  it('un error desconocido se trata como falla de conexión (sin mostrar su texto)', async () => {
    assistantController.send('Hola');
    fake.last()?.reject(new Error('ECONNRESET at 10.0.0.4'));
    await flush();
    expect(state().error).toBe('connection');
  });

  it('si el stream termina sin «completed», la respuesta queda interrumpida', async () => {
    assistantController.send('Hola');
    fake.last()?.callbacks.onEvent({ type: 'message.delta', messageId: 'm', delta: 'Mitad' });
    fake.last()?.resolve();
    await flush();
    expect(state().error).toBe('interrupted');
    expect(state().messages.at(-1)?.state).toBe('partial');
  });

  it('reintenta solo a pedido, con la misma consulta y sin duplicar el mensaje', async () => {
    assistantController.send('Hola');
    fake.last()?.reject(new AssistantTransportError('connection'));
    await flush();
    expect(fake.calls).toHaveLength(1);
    assistantController.retry();
    expect(fake.calls).toHaveLength(2);
    expect(fake.last()?.request.message).toBe('Hola');
    expect(state().messages.filter((message) => message.role === 'user')).toHaveLength(1);
  });

  it('marca la respuesta como no leída si llega con el panel cerrado', async () => {
    assistantController.send('Hola');
    fake.last()?.callbacks.onEvent({ type: 'message.completed', messageId: 'm' });
    fake.last()?.resolve();
    await flush();
    expect(state().unread).toBe(true);
  });

  it('reset cancela lo que esté en curso y borra todo', () => {
    useAssistantStore.setState({ open: true, draft: 'borrador' });
    assistantController.send('Hola');
    const call = fake.last();
    assistantController.reset();
    expect(call?.signal.aborted).toBe(true);
    expect(state()).toEqual(initialAssistantState);
  });
});
