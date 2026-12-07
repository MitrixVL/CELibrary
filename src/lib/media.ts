// Pure helpers for YouTube and Google Drive links. Owned by Dev 2; the UI may call them.
import type { ResourceType } from '../types';

function parse(url: string): URL | null {
  try {
    return new URL(url.trim());
  } catch {
    return null;
  }
}

const YT_HOSTS = ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com'];
const ID_RE = /^[A-Za-z0-9_-]{11}$/;

function isYouTube(u: URL): boolean {
  return (
    YT_HOSTS.includes(u.hostname) ||
    u.hostname === 'youtu.be' ||
    u.hostname === 'www.youtube-nocookie.com'
  );
}

function getPlaylistId(u: URL): string | null {
  const list = u.searchParams.get('list');
  return list && /^[A-Za-z0-9_-]+$/.test(list) ? list : null;
}

/** The 11-character video id, or null (also null for a playlist-only link). */
export function getYouTubeId(url: string): string | null {
  const u = parse(url);
  if (!u || !isYouTube(u)) return null;
  let id: string | null = null;
  if (u.hostname === 'youtu.be') {
    id = u.pathname.slice(1).split('/')[0];
  } else if (u.pathname === '/watch') {
    id = u.searchParams.get('v');
  } else {
    const m = u.pathname.match(/^\/(embed|shorts|live|v)\/([^/?]+)/);
    if (m) id = m[2];
  }
  return id && ID_RE.test(id) ? id : null;
}

/** A privacy-friendly embed URL for a video or a playlist, or null. */
export function getYouTubeEmbedUrl(url: string): string | null {
  const u = parse(url);
  if (!u || !isYouTube(u)) return null;
  const id = getYouTubeId(url);
  const list = getPlaylistId(u);
  if (id && list) return `https://www.youtube-nocookie.com/embed/${id}?list=${list}`;
  if (id) return `https://www.youtube-nocookie.com/embed/${id}`;
  if (list) return `https://www.youtube-nocookie.com/embed/videoseries?list=${list}`;
  return null;
}

/** The video's thumbnail image, or null (playlists have no fixed thumbnail URL). */
export function getYouTubeThumbnail(url: string): string | null {
  const id = getYouTubeId(url);
  return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : null;
}

function getDriveFileId(u: URL): string | null {
  if (u.hostname !== 'drive.google.com') return null;
  const m = u.pathname.match(/^\/file\/d\/([A-Za-z0-9_-]+)/);
  if (m) return m[1];
  if (u.pathname === '/open' || u.pathname === '/uc') return u.searchParams.get('id');
  return null;
}

/** drive.google.com/file/d/<id>/preview for a Drive file link, or null. */
export function getDriveEmbedUrl(url: string): string | null {
  const u = parse(url);
  if (!u) return null;
  const id = getDriveFileId(u);
  return id ? `https://drive.google.com/file/d/${id}/preview` : null;
}

/** youtube -> video, .pdf or a Drive file -> pdf, anything else -> link. */
export function detectResourceType(url: string): ResourceType {
  const u = parse(url);
  if (!u) return 'link';
  if (isYouTube(u)) return 'video';
  if (u.pathname.toLowerCase().endsWith('.pdf') || getDriveFileId(u)) return 'pdf';
  return 'link';
}
