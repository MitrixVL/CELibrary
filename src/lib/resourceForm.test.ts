import { describe, expect, it } from 'vitest';
import {
  addTags,
  checkPdfFile,
  emptyResource,
  formatBytes,
  normalizeTag,
  parseOEmbed,
  pdfPath,
  safeFileName,
  validateResource,
} from './resourceForm';

describe('validateResource', () => {
  const valid = { ...emptyResource(), title: 'Calculus 1', url: 'https://example.com/a' };

  it('accepts a link', () => {
    expect(validateResource(valid)).toEqual({});
  });

  it('needs a link or a file', () => {
    expect(validateResource({ ...valid, url: '' }).url).toBeDefined();
    expect(validateResource({ ...valid, url: '', filePath: 'x/y.pdf', type: 'pdf' })).toEqual({});
  });

  it('refuses links that are not http(s)', () => {
    expect(validateResource({ ...valid, url: 'javascript:alert(1)' }).url).toBeDefined();
    expect(validateResource({ ...valid, url: 'example.com' }).url).toBeDefined();
  });

  it('keeps uploads typed as pdf and checks lengths', () => {
    expect(validateResource({ ...valid, filePath: 'a.pdf', type: 'video' }).type).toBeDefined();
    expect(validateResource({ ...valid, title: 'x' }).title).toBeDefined();
    expect(validateResource({ ...valid, source: 'x'.repeat(151) }).source).toBeDefined();
  });
});

describe('tags', () => {
  it('normalizes and skips duplicates', () => {
    expect(normalizeTag('  Data   Structures ')).toBe('data structures');
    expect(addTags(['python'], 'Python, loops, ,  OOP ')).toEqual(['python', 'loops', 'oop']);
  });
});

describe('PDF files', () => {
  it('accepts PDFs up to the size limit', () => {
    expect(checkPdfFile({ name: 'a.pdf', type: 'application/pdf', size: 1000 })).toBeNull();
    expect(checkPdfFile({ name: 'a.docx', type: 'application/msword', size: 1000 })).toMatch(/PDF/);
    expect(
      checkPdfFile({ name: 'a.pdf', type: 'application/pdf', size: 51 * 1024 * 1024 }),
    ).toMatch(/MB/);
  });

  it('makes safe storage paths', () => {
    expect(safeFileName('Lecture 3 – Trees (final).PDF')).toBe('lecture-3-trees-final.pdf');
    expect(safeFileName('وانەی یەکەم.pdf')).toBe('file.pdf');
    expect(pdfPath('calculus-1', 'abc', 'Notes.pdf')).toBe('calculus-1/abc-notes.pdf');
    expect(pdfPath(null, 'abc', 'Notes.pdf')).toBe('general/abc-notes.pdf');
  });

  it('formats sizes', () => {
    expect(formatBytes(1536 * 1024)).toBe('1.5 MB');
    expect(formatBytes(2048)).toBe('2 KB');
  });
});

describe('parseOEmbed', () => {
  it('reads title and channel', () => {
    expect(parseOEmbed({ title: ' Calculus 1 ', author_name: 'Professor Leonard' })).toEqual({
      title: 'Calculus 1',
      source: 'Professor Leonard',
    });
    expect(parseOEmbed({ error: 'nope' })).toBeNull();
    expect(parseOEmbed(null)).toBeNull();
  });
});

describe('file names', () => {
  it('suggests a title and reads names back from paths', async () => {
    const { titleFromFileName, fileNameFromPath } = await import('./resourceForm');
    expect(titleFromFileName('lecture_03-trees.pdf')).toBe('lecture 03 trees');
    expect(fileNameFromPath('calculus-1/0f8fad5b-d9cb-469f-a165-70867728950e-notes.pdf')).toBe(
      'notes.pdf',
    );
  });
});
