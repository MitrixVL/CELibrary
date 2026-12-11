import { describe, expect, it } from 'vitest';
import { buildRows, csvTemplate, parseCsv, parsePasted, recheckRow, splitCsv } from './bulkImport';

const defaults = {
  courseId: 'c1',
  category: 'lecture' as const,
  language: 'en' as const,
  isPublished: true,
};

describe('parsePasted', () => {
  it('reads "Title | URL", "URL | Title" and bare links, skipping blanks and comments', () => {
    const rows = parsePasted(
      'Notes | https://a.com/n\n\n# skip\nhttps://b.com | Book\nhttps://youtu.be/abcdefghijk\nA | B | https://c.com',
    );
    expect(rows).toEqual([
      { line: 1, title: 'Notes', url: 'https://a.com/n' },
      { line: 4, title: 'Book', url: 'https://b.com' },
      { line: 5, title: '', url: 'https://youtu.be/abcdefghijk' },
      { line: 6, title: 'A | B', url: 'https://c.com' },
    ]);
  });
});

describe('splitCsv / parseCsv', () => {
  it('handles quotes, commas, doubled quotes and CRLF', () => {
    expect(splitCsv('a,"b, c","say ""hi"""\r\n1,2,3\r\n')).toEqual([
      ['a', 'b, c', 'say "hi"'],
      ['1', '2', '3'],
    ]);
  });

  it('maps columns by the header, in any order', () => {
    const { rows, error } = parseCsv('url,Title,tags\nhttps://a.com,A,"x;y"\n');
    expect(error).toBeNull();
    expect(rows[0]).toMatchObject({
      line: 2,
      title: 'A',
      url: 'https://a.com',
      tags: 'x;y',
      type: '',
    });
  });

  it('needs title and url columns', () => {
    expect(parseCsv('name,link\na,b').error).toMatch(/title and url are required/);
  });

  it('reads its own template', () => {
    const { rows, error } = parseCsv(csvTemplate());
    expect(error).toBeNull();
    expect(buildRows(rows, defaults).every((r) => r.errors.length === 0)).toBe(true);
  });
});

describe('buildRows', () => {
  it('detects the type and fills defaults', () => {
    const [video, pdf, link] = buildRows(
      [
        { line: 1, title: 'V', url: 'https://www.youtube.com/watch?v=abcdefghijk' },
        { line: 2, title: 'P', url: 'https://a.com/x.pdf' },
        { line: 3, title: 'L', url: 'https://a.com', category: 'TOOL', tags: 'A; b' },
      ],
      defaults,
    );
    expect(video.input.type).toBe('video');
    expect(pdf.input.type).toBe('pdf');
    expect(link.input).toMatchObject({
      type: 'link',
      category: 'tool',
      courseId: 'c1',
      tags: ['a', 'b'],
    });
  });

  it('reports bad links, missing titles, unknown values and repeats', () => {
    const rows = buildRows(
      [
        { line: 1, title: 'A', url: 'a.com' },
        { line: 2, title: '', url: 'https://b.com' },
        { line: 3, title: 'C', url: 'https://c.com', type: 'book' },
        { line: 4, title: 'C again', url: 'https://C.com' },
      ],
      defaults,
    );
    expect(rows[0].errors[0]).toMatch(/http/);
    expect(rows[1].errors[0]).toMatch(/No title/);
    expect(rows[2].errors[0]).toMatch(/Unknown type/);
    expect(rows[3].errors).toEqual(['Same link as line 3.']);
  });

  it('leaves a bare YouTube link waiting for its title instead of failing', () => {
    const [row] = buildRows(
      [{ line: 1, title: '', url: 'https://youtu.be/abcdefghijk' }],
      defaults,
    );
    expect(row).toMatchObject({ needsTitle: true, errors: [] });
    const [playlist] = buildRows(
      [{ line: 1, title: '', url: 'https://www.youtube.com/playlist?list=PLF797E961509B4EB5' }],
      defaults,
    );
    expect(playlist).toMatchObject({ needsTitle: true, errors: [] });
  });

  it('recheckRow clears the title error once a title is set', () => {
    const [row] = buildRows([{ line: 1, title: '', url: 'https://b.com' }], defaults);
    const fixed = recheckRow({ ...row, input: { ...row.input, title: 'Better' } }, [row]);
    expect(fixed.errors).toEqual([]);
  });
});
