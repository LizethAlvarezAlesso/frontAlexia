import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

/** Separa bloques de código (```) del texto. Exportado para pruebas. */
export function splitBlocks(text: string): { kind: 'text' | 'code'; value: string }[] {
  const blocks: { kind: 'text' | 'code'; value: string }[] = [];
  const parts = text.split('```');
  parts.forEach((part, index) => {
    // Las partes impares están dentro de un bloque; se descarta el lenguaje de la primera línea.
    if (index % 2 === 1) blocks.push({ kind: 'code', value: part.replace(/^[^\n]*\n/, '') });
    else if (part.trim() !== '') blocks.push({ kind: 'text', value: part.replace(/^\n+|\n+$/g, '') });
  });
  return blocks;
}

/**
 * Contenido de un mensaje como texto: React escapa todo, nunca se interpreta HTML ni se cargan
 * enlaces o imágenes. El formato enriquecido (Markdown) se decidirá con el contrato del servicio.
 */
export function MessageContent({ text }: { text: string }) {
  return (
    <>
      {splitBlocks(text).map((block, index) =>
        block.kind === 'code' ? (
          <Box
            key={index}
            component="pre"
            sx={{
              m: 0,
              p: 1.5,
              borderRadius: 1.5,
              overflowX: 'auto',
              bgcolor: 'action.hover',
              fontFamily: 'ui-monospace, SFMono-Regular, Consolas, monospace',
              fontSize: '0.8125rem',
              '&:not(:first-of-type)': { mt: 1 },
            }}
          >
            <code>{block.value}</code>
          </Box>
        ) : (
          <Typography
            key={index}
            component="div"
            variant="body2"
            sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', '&:not(:first-of-type)': { mt: 1 } }}
          >
            {block.value}
          </Typography>
        ),
      )}
    </>
  );
}
