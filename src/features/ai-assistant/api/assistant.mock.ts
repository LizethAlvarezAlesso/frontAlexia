import type { AssistantRequest } from '../schemas/assistant.schema';
import type { AssistantTransport, TransportCallbacks } from './assistant.transport';
import { AssistantTransportError } from './assistant.transport';

const SHORT = 'Esta es una respuesta simulada de Alexia AI. Sirve para probar la interfaz mientras se integra el servicio real.';
const LONG = Array.from(
  { length: 6 },
  (_, index) =>
    `Párrafo ${index + 1}. Texto de ejemplo para revisar cómo se leen las respuestas largas, el desplazamiento automático y la acción de volver al mensaje más reciente.`,
).join('\n\n');
const LIST = 'Pasos de ejemplo:\n\n1. Revisa el módulo.\n2. Elige el periodo.\n3. Compara los resultados.\n\n- Punto A\n- Punto B';
const CODE = 'Ejemplo de bloque de código:\n\n```ts\nconst total = items.reduce((sum, item) => sum + item.amount, 0);\n```';

/** Escenarios por palabra clave, para probar cada estado sin servicio real. Ningún dato es real. */
function scenarioFor(message: string): { text: string; failAfter?: number; delayMs: number; fail?: 'connection' } {
  const text = message.toLowerCase();
  if (text.includes('#error')) return { text: '', fail: 'connection', delayMs: 600 };
  if (text.includes('#corte')) return { text: LONG, failAfter: 12, delayMs: 400 };
  if (text.includes('#lento')) return { text: SHORT, delayMs: 4000 };
  if (text.includes('#largo')) return { text: LONG, delayMs: 500 };
  if (text.includes('#lista')) return { text: LIST, delayMs: 500 };
  if (text.includes('#codigo')) return { text: CODE, delayMs: 500 };
  return { text: SHORT, delayMs: 700 };
}

const wait = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    if (signal.aborted) {
      reject(signal.reason);
      return;
    }
    const timer = setTimeout(resolve, ms);
    signal.addEventListener(
      'abort',
      () => {
        clearTimeout(timer);
        reject(signal.reason);
      },
      { once: true },
    );
  });

let sequence = 0;

/** Transporte simulado (solo con VITE_AI_ASSISTANT_TRANSPORT=mock): emite el mismo flujo de eventos que el real. */
export const assistantMock: AssistantTransport = {
  simulated: true,
  async send(request: AssistantRequest, { onOpen, onEvent }: TransportCallbacks, signal: AbortSignal) {
    const scenario = scenarioFor(request.message);
    sequence += 1;
    const conversationId = request.conversationId ?? `mock-conv-${String(sequence)}`;
    const messageId = `mock-msg-${String(sequence)}`;
    await wait(250, signal);
    if (scenario.fail) throw new AssistantTransportError(scenario.fail);
    onOpen();
    await wait(scenario.delayMs, signal);
    onEvent({ type: 'conversation.started', conversationId });
    const words = scenario.text.split(/(\s+)/);
    for (let index = 0; index < words.length; index += 2) {
      if (scenario.failAfter !== undefined && index / 2 >= scenario.failAfter) {
        throw new AssistantTransportError('interrupted');
      }
      await wait(35, signal);
      onEvent({ type: 'message.delta', messageId, delta: words.slice(index, index + 2).join('') });
    }
    onEvent({ type: 'message.completed', messageId });
  },
};
