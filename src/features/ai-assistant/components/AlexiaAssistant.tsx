import { useEffect, useId, useRef } from 'react';
import Box from '@mui/material/Box';
import Drawer from '@mui/material/Drawer';
import Slide from '@mui/material/Slide';
import useMediaQuery from '@mui/material/useMediaQuery';
import type { Theme } from '@mui/material/styles';
import { useAuth } from '@features/auth';
import { assistantTransport } from '../api/assistant.api';
import { DEFAULT_SUGGESTIONS, PANEL_WIDTH } from '../constants';
import { useAssistantSessionGuard } from '../hooks/useAssistantAccess';
import { assistantController } from '../store/assistant.controller';
import { assistantUi, isBusy, useAssistantStore } from '../store/assistant.store';
import type { AssistantSuggestion } from '../types';
import { glassPanel } from '../utils/assistant-theme.utils';
import { AssistantAmbientBackground } from './AssistantAmbientBackground';
import { AssistantComposer } from './AssistantComposer';
import { AssistantHeader } from './AssistantHeader';
import { AssistantStatusLine } from './AssistantStatusLine';
import { ASSISTANT_PANEL_ID } from './AssistantTrigger';
import { AssistantWelcome } from './AssistantWelcome';
import { MessageList } from './MessageList';

const focusComposer = () => document.getElementById(ASSISTANT_PANEL_ID)?.querySelector('textarea')?.focus();

/** Separación del panel flotante respecto a los bordes de la ventana (px). */
const PANEL_GAP = 12;

interface AlexiaAssistantProps {
  suggestions?: readonly AssistantSuggestion[];
}

/**
 * Asistente transversal. Se monta una vez en el layout autenticado: la conversación sobrevive al
 * cambiar de módulo, de tema o al cerrar el panel. En escritorio el panel no es modal; en tableta
 * y móvil se superpone (en móvil a pantalla completa).
 */
export function AlexiaAssistant({ suggestions = DEFAULT_SUGGESTIONS }: AlexiaAssistantProps) {
  const { canAccess, canChat } = useAssistantSessionGuard();
  const open = useAssistantStore((state) => state.open);
  const mode = useAssistantStore((state) => state.mode);
  const isDesktop = useMediaQuery((theme: Theme) => theme.breakpoints.up('lg'));
  const isMobile = useMediaQuery((theme: Theme) => theme.breakpoints.down('sm'));

  // Escape cierra el panel aunque no sea modal (en tableta y móvil lo hace el Drawer).
  useEffect(() => {
    if (!open || !isDesktop) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.defaultPrevented) assistantUi.setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, isDesktop]);

  if (!canAccess) return null;

  const content = <AssistantPanelContent canChat={canChat} canExpand={isDesktop} suggestions={suggestions} />;

  if (isDesktop) {
    return (
      <Slide direction="left" in={open} mountOnEnter unmountOnExit>
        <Box
          id={ASSISTANT_PANEL_ID}
          role="complementary"
          aria-label="Alexia AI"
          sx={(theme) => ({
            ...glassPanel(theme, 'floating'),
            // Flota bajo el encabezado, separado de los bordes: la página sigue usable a la izquierda.
            position: 'fixed',
            top: theme.alexia.layout.headerHeight + PANEL_GAP,
            right: PANEL_GAP,
            bottom: PANEL_GAP,
            zIndex: theme.zIndex.drawer,
            width: mode === 'expanded' ? `min(${String(PANEL_WIDTH.expanded)}px, 70vw)` : PANEL_WIDTH.docked,
            maxWidth: `calc(100vw - ${String(PANEL_GAP * 2)}px)`,
            display: 'flex',
            flexDirection: 'column',
            borderRadius: '20px',
            transition: theme.transitions.create('width', { duration: theme.transitions.duration.shorter }),
          })}
        >
          {content}
        </Box>
      </Slide>
    );
  }

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={() => assistantUi.setOpen(false)}
      slotProps={{
        // El Drawer enfoca su contenedor al abrir; al terminar de entrar, el foco pasa al campo.
        transition: { onEntered: focusComposer },
        paper: {
          id: ASSISTANT_PANEL_ID,
          'aria-label': 'Alexia AI',
          sx: (theme) => ({
            ...glassPanel(theme, isMobile ? 'fullscreen' : 'sheet'),
            position: 'fixed',
            // En móvil cubre toda la pantalla, aunque la página de abajo desborde.
            width: isMobile ? '100%' : PANEL_WIDTH.docked,
            maxWidth: '100%',
            height: '100%',
            pt: 'env(safe-area-inset-top)',
            display: 'flex',
            flexDirection: 'column',
            borderRadius: isMobile ? 0 : '20px 0 0 20px',
            borderRight: 0,
          }),
        },
      }}
    >
      {content}
    </Drawer>
  );
}

function AssistantPanelContent({
  canChat,
  canExpand,
  suggestions,
}: {
  canChat: boolean;
  canExpand: boolean;
  suggestions: readonly AssistantSuggestion[];
}) {
  const titleId = useId();
  const { user } = useAuth();
  const composerRef = useRef<HTMLTextAreaElement>(null);
  const mode = useAssistantStore((state) => state.mode);
  const messages = useAssistantStore((state) => state.messages);
  const draft = useAssistantStore((state) => state.draft);
  const status = useAssistantStore((state) => state.status);
  const error = useAssistantStore((state) => state.error);
  const lastPrompt = useAssistantStore((state) => state.lastPrompt);
  const busy = isBusy(status);
  const panelOpen = useAssistantStore((state) => state.open);
  const firstName = user?.name.split(' ')[0] ?? null;

  // Al abrir, el foco va al campo de escritura; al cerrar vuelve a donde estaba.
  useEffect(() => {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const frame = requestAnimationFrame(() => composerRef.current?.focus());
    return () => {
      cancelAnimationFrame(frame);
      if (previous?.isConnected) previous.focus();
    };
  }, []);

  const applySuggestion = (suggestion: AssistantSuggestion) => {
    assistantUi.setDraft(suggestion.prompt);
    composerRef.current?.focus();
  };

  return (
    <Box
      aria-labelledby={titleId}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        flex: 1,
        minHeight: 0,
        // Todo el contenido por encima de la luz ambiental.
        '& > :not([aria-hidden])': { position: 'relative', zIndex: 1 },
      }}
    >
      <AssistantAmbientBackground energized={panelOpen && status === 'streaming'} />
      <AssistantHeader
        titleId={titleId}
        mode={mode}
        status={status}
        canExpand={canExpand}
        canStartNew={messages.length > 0 || draft !== ''}
        simulated={assistantTransport.simulated}
        onNewConversation={() => {
          assistantController.newConversation();
          composerRef.current?.focus();
        }}
        onToggleMode={assistantUi.toggleMode}
        onClose={() => assistantUi.setOpen(false)}
      />
      {messages.length === 0 ? (
        <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
          <AssistantWelcome
            name={firstName}
            status={status}
            active
            suggestions={canChat ? suggestions : []}
            disabled={busy}
            onSuggestion={applySuggestion}
          />
        </Box>
      ) : (
        <MessageList messages={messages}>
          <AssistantStatusLine
            status={status}
            error={error}
            active
            canRetry={canChat && lastPrompt !== null}
            onRetry={assistantController.retry}
          />
        </MessageList>
      )}
      <AssistantComposer
        ref={composerRef}
        value={draft}
        busy={busy}
        readOnly={!canChat}
        onChange={assistantUi.setDraft}
        onSend={() => assistantController.send()}
        onStop={assistantController.cancel}
      />
    </Box>
  );
}
