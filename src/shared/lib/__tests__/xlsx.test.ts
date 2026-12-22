import { describe, expect, it } from 'vitest';
import { crc32, createXlsx, createZip, XLSX_MIME_TYPE } from '../xlsx';

/** Lee las entradas de un ZIP sin compresión a partir de su directorio central. */
function readZip(bytes: Uint8Array): Map<string, string> {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const end = bytes.length - 22;
  expect(view.getUint32(end, true)).toBe(0x06054b50);
  const count = view.getUint16(end + 10, true);
  let pointer = view.getUint32(end + 16, true);
  const decoder = new TextDecoder();
  const files = new Map<string, string>();
  for (let i = 0; i < count; i++) {
    expect(view.getUint32(pointer, true)).toBe(0x02014b50);
    const crc = view.getUint32(pointer + 16, true);
    const size = view.getUint32(pointer + 20, true);
    const nameLength = view.getUint16(pointer + 28, true);
    const offset = view.getUint32(pointer + 42, true);
    const name = decoder.decode(bytes.subarray(pointer + 46, pointer + 46 + nameLength));
    const localNameLength = view.getUint16(offset + 26, true);
    const data = bytes.subarray(offset + 30 + localNameLength, offset + 30 + localNameLength + size);
    expect(crc32(data)).toBe(crc);
    files.set(name, decoder.decode(data));
    pointer += 46 + nameLength;
  }
  return files;
}

describe('crc32', () => {
  it('coincide con el valor de referencia', () => {
    expect(crc32(new TextEncoder().encode('123456789'))).toBe(0xcbf43926);
  });
});

describe('createXlsx', () => {
  it('arma un libro válido con encabezado en negritas y texto escapado', async () => {
    const blob = createXlsx({
      name: 'Usuarios',
      columns: ['Nombre', 'Edad'],
      rows: [
        ['Ana <López> & "Cía"', 30],
        ['=HYPERLINK("x")', null],
        ['con\u0001control', Number.NaN],
      ],
    });
    expect(blob.type).toBe(XLSX_MIME_TYPE);

    const files = readZip(new Uint8Array(await blob.arrayBuffer()));
    expect([...files.keys()]).toEqual([
      '[Content_Types].xml',
      '_rels/.rels',
      'xl/workbook.xml',
      'xl/_rels/workbook.xml.rels',
      'xl/styles.xml',
      'xl/worksheets/sheet1.xml',
    ]);
    const sheet = files.get('xl/worksheets/sheet1.xml') ?? '';
    expect(sheet).toContain('<c r="A1" t="inlineStr" s="1"><is><t xml:space="preserve">Nombre</t></is></c>');
    expect(sheet).toContain('Ana &lt;López&gt; &amp; &quot;Cía&quot;');
    expect(sheet).toContain('<c r="B2"><v>30</v></c>');
    // Un texto que parece fórmula sigue siendo texto.
    expect(sheet).toContain('<t xml:space="preserve">=HYPERLINK(&quot;x&quot;)</t>');
    expect(sheet).not.toContain('<f>');
    expect(sheet).toContain('concontrol');
    expect(sheet).not.toContain('<c r="B3"');
    expect(sheet).toContain('<autoFilter ref="A1:B4"/>');
    expect(files.get('xl/workbook.xml')).toContain('<sheet name="Usuarios"');
  });

  it('el ZIP vacío solo tiene el cierre', () => {
    expect(createZip([])).toHaveLength(22);
  });
});
