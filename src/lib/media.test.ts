import { describe, expect, it } from 'vitest';
import {
  detectResourceType,
  getDriveEmbedUrl,
  getYouTubeEmbedUrl,
  getYouTubeId,
  getYouTubeThumbnail,
} from './media';

const ID = 'dQw4w9WgXcQ';

describe('getYouTubeId', () => {
  it.each([
    `https://www.youtube.com/watch?v=${ID}`,
    `https://youtube.com/watch?v=${ID}&t=42s`,
    `https://m.youtube.com/watch?v=${ID}`,
    `https://youtu.be/${ID}`,
    `https://youtu.be/${ID}?si=abc`,
    `https://www.youtube.com/embed/${ID}`,
    `https://www.youtube.com/shorts/${ID}`,
    `https://www.youtube.com/live/${ID}`,
  ])('reads %s', (url) => {
    expect(getYouTubeId(url)).toBe(ID);
  });

  it.each([
    'not a url',
    'https://example.com/watch?v=dQw4w9WgXcQ',
    'https://www.youtube.com/playlist?list=PL123',
    'https://www.youtube.com/watch?v=short',
  ])('returns null for %s', (url) => {
    expect(getYouTubeId(url)).toBeNull();
  });
});

describe('getYouTubeEmbedUrl', () => {
  it('embeds a video', () => {
    expect(getYouTubeEmbedUrl(`https://youtu.be/${ID}`)).toBe(
      `https://www.youtube-nocookie.com/embed/${ID}`,
    );
  });

  it('embeds a playlist', () => {
    expect(getYouTubeEmbedUrl('https://www.youtube.com/playlist?list=PLabc_123')).toBe(
      'https://www.youtube-nocookie.com/embed/videoseries?list=PLabc_123',
    );
  });

  it('embeds a video inside a playlist', () => {
    expect(getYouTubeEmbedUrl(`https://www.youtube.com/watch?v=${ID}&list=PLabc`)).toBe(
      `https://www.youtube-nocookie.com/embed/${ID}?list=PLabc`,
    );
  });

  it('returns null for other sites', () => {
    expect(getYouTubeEmbedUrl('https://vimeo.com/123')).toBeNull();
  });
});

describe('getYouTubeThumbnail', () => {
  it('builds the thumbnail URL', () => {
    expect(getYouTubeThumbnail(`https://youtu.be/${ID}`)).toBe(
      `https://i.ytimg.com/vi/${ID}/hqdefault.jpg`,
    );
  });

  it('returns null without a video id', () => {
    expect(getYouTubeThumbnail('https://www.youtube.com/playlist?list=PL1')).toBeNull();
  });
});

describe('getDriveEmbedUrl', () => {
  it.each([
    'https://drive.google.com/file/d/1AbC_dEf-123/view?usp=sharing',
    'https://drive.google.com/file/d/1AbC_dEf-123/preview',
    'https://drive.google.com/open?id=1AbC_dEf-123',
    'https://drive.google.com/uc?id=1AbC_dEf-123&export=download',
  ])('reads %s', (url) => {
    expect(getDriveEmbedUrl(url)).toBe('https://drive.google.com/file/d/1AbC_dEf-123/preview');
  });

  it('returns null for a folder or another site', () => {
    expect(getDriveEmbedUrl('https://drive.google.com/drive/folders/abc')).toBeNull();
    expect(getDriveEmbedUrl('https://example.com/file.pdf')).toBeNull();
  });
});

describe('detectResourceType', () => {
  it.each([
    [`https://youtu.be/${ID}`, 'video'],
    ['https://www.youtube.com/playlist?list=PL1', 'video'],
    ['https://example.com/notes/lecture1.PDF', 'pdf'],
    ['https://drive.google.com/file/d/abc123/view', 'pdf'],
    ['https://developer.mozilla.org/en-US/docs/Web', 'link'],
    ['not a url', 'link'],
  ] as const)('%s -> %s', (url, type) => {
    expect(detectResourceType(url)).toBe(type);
  });
});
