import { useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import { fadeInUp, slideInX } from '@shared/theme';

type Direction = -1 | 0 | 1;

interface AuthTransitionProps {
  /** Identificador de la pantalla (normalmente el pathname). */
  transitionKey: string;
  /** Posición de la pantalla; define si la transición avanza o retrocede. */
  order: number;
  children: ReactNode;
}

/**
 * Anima SOLO el contenido que cambia; el layout queda montado.
 * - Primera carga: opacidad + 12 px vertical.
 * - Cambio de pantalla: opacidad + desplazamiento horizontal (24 px; 8 px en móvil),
 *   en la dirección de la navegación.
 * No hay animación de salida: la navegación nunca se retrasa. Las animaciones son CSS
 * (sin timers que limpiar) y el Theme las anula con prefers-reduced-motion.
 */
export function AuthTransition({ transitionKey, order, children }: AuthTransitionProps) {
  const [current, setCurrent] = useState<{ key: string; order: number; direction: Direction }>({
    key: transitionKey,
    order,
    direction: 0,
  });

  // Patrón "derivar estado del render anterior" recomendado por React (sin efectos).
  if (current.key !== transitionKey) {
    setCurrent({ key: transitionKey, order, direction: order >= current.order ? 1 : -1 });
  }

  const isInitial = current.direction === 0;

  return (
    <Box
      key={transitionKey}
      sx={(theme) => {
        const { duration, easing, distance } = theme.alexia.motion;
        return {
          '--alexia-enter-offset': `${distance.pageCompact}px`,
          '--alexia-slide-offset': `${distance.pageCompact}px`,
          '--alexia-slide-dir': String(current.direction || 1),
          [theme.breakpoints.up('sm')]: {
            '--alexia-enter-offset': `${distance.enter}px`,
            '--alexia-slide-offset': `${distance.page}px`,
          },
          animation: isInitial
            ? `${fadeInUp} ${duration.enter}ms ${easing.out} both`
            : `${slideInX} ${duration.page}ms ${easing.out} both`,
        };
      }}
    >
      {children}
    </Box>
  );
}
