import { useId } from 'react';
import SvgIcon, { type SvgIconProps } from '@mui/material/SvgIcon';

/**
 * Icono corporativo de Microsoft Excel para acciones de exportación. Es una marca externa: conserva
 * sus verdes en cualquier paleta y modo (excepción justificada a la regla de colores del Theme).
 * Decorativo: el botón que lo contiene da el nombre accesible.
 */
export function ExcelIcon(props: SvgIconProps) {
  const gradientId = `excel-icon-${useId()}`;

  return (
    <SvgIcon viewBox="500 200 1000 932" aria-hidden focusable="false" {...props}>
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#18884F" />
          <stop offset="0.5" stopColor="#117E43" />
          <stop offset="1" stopColor="#0B6631" />
        </linearGradient>
      </defs>
      {/* Hoja: franjas de la cuadrícula */}
      <path d="M744 888h734v182a40 40 0 0 1-40 40H784a40 40 0 0 1-40-40Z" fill="#185C37" />
      <path d="M744 666h378v222H744Z" fill="#185C37" />
      <path d="M1122 666h356v222h-356Z" fill="#107C41" />
      <path d="M744 444h378v222H744Z" fill="#107C41" />
      <path d="M1122 444h356v222h-356Z" fill="#21A366" />
      <path d="M784 222h338v222H744V262a40 40 0 0 1 40-40Z" fill="#21A366" />
      <path d="M1122 222h316a40 40 0 0 1 40 40v182h-356Z" fill="#33C481" />
      {/* Sombras del distintivo sobre la hoja */}
      <path d="M744 400h271a40 40 0 0 1 40 40v475a40 40 0 0 1-40 40H744Z" fill="#000000" opacity="0.1" />
      <path d="M744 422h249a40 40 0 0 1 40 40v475a40 40 0 0 1-40 40H744Z" fill="#000000" opacity="0.2" />
      <path d="M744 422h249a40 40 0 0 1 40 40v431a40 40 0 0 1-40 40H744Z" fill="#000000" opacity="0.2" />
      {/* Distintivo con la X */}
      <rect x="522" y="422" width="489" height="488" rx="40" fill={`url(#${gradientId})`} />
      <path
        d="M656 534h63l51 101c4 8 6 13 7 16 3-7 6-14 10-21l38-96h58l-80 131 82 133h-62l-50-93c-2-4-4-8-6-12-1 3-3 7-6 12l-51 93h-61l85-133Z"
        fill="#FFFFFF"
      />
    </SvgIcon>
  );
}
