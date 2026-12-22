import { create } from 'zustand';
import type { AssistantDisplayMode, AssistantErrorKind, AssistantMessage, AssistantStatus } from '../types';

/**
 * Estado compartido del asistente (Navbar y panel). Solo en memoria: nunca se persiste. Las
 * conexiones y su cancelación viven en `assistant.controller`, no aquí.
 */
export interface AssistantState {
  open: boolean;
  mode: AssistantDisplayMode;
  conversationId: string | null;
  messages: AssistantMessage[];
  draft: string;
  status: AssistantStatus;
  error: AssistantErrorKind | null;
  /** Llegó una respuesta con el panel cerrado y aún no se consulta. */
  unread: boolean;
  /** Último mensaje enviado, para reintentar sin volver a escribirlo. */
  lastPrompt: string | null;
}

export const initialAssistantState: AssistantState = {
  open: false,
  mode: 'docked',
  conversationId: null,
  messages: [],
  draft: '',
  status: 'idle',
  error: null,
  unread: false,
  lastPrompt: null,
};

export const useAssistantStore = create<AssistantState>()(() => initialAssistantState);

/** Acciones de interfaz (las de envío están en el controlador). */
export const assistantUi = {
  setOpen: (open: boolean) =>
    useAssistantStore.setState((state) => ({ open, unread: open ? false : state.unread })),
  toggle: () => assistantUi.setOpen(!useAssistantStore.getState().open),
  toggleMode: () =>
    useAssistantStore.setState((state) => ({ mode: state.mode === 'docked' ? 'expanded' : 'docked' })),
  setDraft: (draft: string) => useAssistantStore.setState({ draft }),
};

/** ¿Hay una solicitud en curso? */
export const isBusy = (status: AssistantStatus) =>
  status === 'connecting' || status === 'processing' || status === 'streaming';
