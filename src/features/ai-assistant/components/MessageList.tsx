import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import ArrowDownwardRounded from '@mui/icons-material/ArrowDownwardRounded';
import Box from '@mui/material/Box';
import Fab from '@mui/material/Fab';
import type { AssistantMessage } from '../types';
import { MessageItem } from './MessageItem';

/** Distancia al final (px) bajo la cual se considera que la persona sigue la respuesta. */
const STICK_THRESHOLD = 48;

/**
 * Lista de mensajes. Desplaza al final solo si la persona ya estaba abajo: si subió a leer, no se
 * le mueve el contenido y aparece «Ir al final».
 */
export function MessageList({ messages, children }: { messages: AssistantMessage[]; children?: React.ReactNode }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const stickRef = useRef(true);
  const [showJump, setShowJump] = useState(false);
  const last = messages.at(-1);
  const signature = `${String(messages.length)}:${String(last?.content.length ?? 0)}`;

  const scrollToEnd = () => {
    const node = scrollRef.current;
    if (!node) return;
    node.scrollTop = node.scrollHeight;
    stickRef.current = true;
    setShowJump(false);
  };

  // Un mensaje nuevo de la persona siempre lleva al final.
  useEffect(() => {
    if (last?.role === 'user') stickRef.current = true;
  }, [last?.id, last?.role]);

  useLayoutEffect(() => {
    if (stickRef.current) {
      const node = scrollRef.current;
      if (node) node.scrollTop = node.scrollHeight;
    } else setShowJump(true);
  }, [signature]);

  return (
    <Box sx={{ position: 'relative', flex: 1, minHeight: 0, display: 'flex' }}>
      <Box
        ref={scrollRef}
        role="log"
        aria-label="Conversación con Alexia AI"
        aria-live="off"
        tabIndex={0}
        onScroll={(event) => {
          const node = event.currentTarget;
          const atEnd = node.scrollHeight - node.scrollTop - node.clientHeight < STICK_THRESHOLD;
          stickRef.current = atEnd;
          if (atEnd) setShowJump(false);
        }}
        sx={{
          flex: 1,
          overflowY: 'auto',
          overscrollBehavior: 'contain',
          px: { xs: 2, sm: 2.5 },
          py: 2,
          '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: -2 },
        }}
      >
        <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          {messages.map((message) => (
            <MessageItem key={message.id} message={message} />
          ))}
        </Box>
        {children}
      </Box>
      {showJump && (
        <Fab
          size="small"
          color="default"
          aria-label="Ir al mensaje más reciente"
          onClick={scrollToEnd}
          sx={{ position: 'absolute', bottom: 12, left: '50%', transform: 'translateX(-50%)' }}
        >
          <ArrowDownwardRounded fontSize="small" />
        </Fab>
      )}
    </Box>
  );
}
