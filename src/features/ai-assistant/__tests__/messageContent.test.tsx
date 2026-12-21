import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MessageContent, splitBlocks } from '../components/MessageContent';

describe('MessageContent', () => {
  it('muestra el HTML como texto: no crea elementos, imágenes ni enlaces', () => {
    const html = '<img src="https://evil.test/x.png" onerror="alert(1)"><a href="javascript:alert(1)">clic</a><script>alert(1)</script>';
    const { container } = render(<MessageContent text={html} />);
    expect(container.querySelector('img, a, script')).toBeNull();
    expect(screen.getByText(html)).toBeInTheDocument();
  });

  it('separa los bloques de código y descarta la etiqueta del lenguaje', () => {
    expect(splitBlocks('Antes\n```ts\nconst a = 1;\n```\nDespués')).toEqual([
      { kind: 'text', value: 'Antes' },
      { kind: 'code', value: 'const a = 1;\n' },
      { kind: 'text', value: 'Después' },
    ]);
  });

  it('un bloque de código sin cerrar (respuesta en curso) se muestra como código', () => {
    const { container } = render(<MessageContent text={'Ejemplo:\n```js\nlet x'} />);
    expect(container.querySelector('pre code')?.textContent).toBe('let x');
  });
});
