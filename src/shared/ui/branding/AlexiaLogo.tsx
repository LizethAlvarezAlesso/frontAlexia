import { useId } from 'react';
import Box from '@mui/material/Box';
import type { SxProps, Theme } from '@mui/material/styles';

const MARK_SIZES = { sm: 28, md: 36, lg: 44 } as const;
const WORDMARK_RATIO = 0.6;
const GAP_RATIO = 0.3;

export type AlexiaLogoSize = keyof typeof MARK_SIZES | number;

export interface AlexiaLogoProps {
  /** Fondo sobre el que se muestra el logo. */
  tone?: 'onLight' | 'onDark';
  size?: AlexiaLogoSize;
  /** Muestra el nombre junto al isotipo. */
  showWordmark?: boolean;
  sx?: SxProps<Theme>;
}

/**
 * Logotipo provisional de Alexia: isotipo con una "A" geométrica y un nodo,
 * sobre un degradado violeta. Reemplazar por el logotipo oficial cuando exista.
 */
export function AlexiaLogo({ tone = 'onLight', size = 'md', showWordmark = true, sx }: AlexiaLogoProps) {
  const markSize = typeof size === 'number' ? size : MARK_SIZES[size];
  const gradientId = `alexia-mark-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;

  return (
    <Box
      role="img"
      aria-label="Alexia"
      sx={[
        { display: 'inline-flex', alignItems: 'center', gap: `${Math.round(markSize * GAP_RATIO)}px` },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      <svg width={markSize} height={markSize} viewBox="0 0 40 40" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#A78BFA" />
            <stop offset="0.55" stopColor="#6B4EFF" />
            <stop offset="1" stopColor="#4C1D95" />
          </linearGradient>
        </defs>
        <rect width="40" height="40" rx="11" fill={`url(#${gradientId})`} />
        <path d="M20 8.5 31 31h-5.1L20 18.7 14.1 31H9L20 8.5Z" fill="#FFFFFF" />
        <circle cx="20" cy="26.6" r="2.6" fill="#FFFFFF" fillOpacity="0.85" />
      </svg>
      {showWordmark && (
        <Box
          component="span"
          aria-hidden="true"
          sx={{
            fontSize: `${Math.round(markSize * WORDMARK_RATIO)}px`,
            fontWeight: 700,
            letterSpacing: '-0.03em',
            lineHeight: 1,
            color: tone === 'onDark' ? 'common.white' : 'text.primary',
          }}
        >
          Alexia
        </Box>
      )}
    </Box>
  );
}
