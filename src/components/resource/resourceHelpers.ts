import { trackOpen } from '../../lib/api';
import { getDriveEmbedUrl } from '../../lib/media';
import type { Resource } from '../../types';

export function getResourcePath(resource: Resource): string {
  return resource.courseSlug
    ? `/course/${resource.courseSlug}?open=${resource.id}`
    : `/general?open=${resource.id}`;
}

export function getResourceShareUrl(resource: Resource): string {
  const path = getResourcePath(resource);
  if (typeof window === 'undefined') return path;
  return `${window.location.origin}${path}`;
}

export function getResourceHref(resource: Resource): string | null {
  return resource.fileUrl ?? resource.url ?? null;
}

export function getPdfEmbedUrl(resource: Resource): string | null {
  if (resource.fileUrl) return resource.fileUrl;
  if (!resource.url) return null;

  const driveEmbed = getDriveEmbedUrl(resource.url);
  if (driveEmbed) return driveEmbed;

  try {
    const parsed = new URL(resource.url);
    if (parsed.pathname.toLowerCase().endsWith('.pdf')) {
      return resource.url;
    }
  } catch {
    return null;
  }

  return null;
}

export function buildAutoplayYouTubeUrl(embedUrl: string): string {
  const separator = embedUrl.includes('?') ? '&' : '?';
  return `${embedUrl}${separator}autoplay=1`;
}

export async function copyResourceLink(resource: Resource): Promise<boolean> {
  const shareUrl = getResourceShareUrl(resource);

  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(shareUrl);
      return true;
    } catch {
      // Fallback below
    }
  }

  if (typeof document === 'undefined') return false;

  try {
    const textarea = document.createElement('textarea');
    textarea.value = shareUrl;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const copied = document.execCommand('copy');
    document.body.removeChild(textarea);
    return copied;
  } catch {
    return false;
  }
}

export function fireTrackOpen(resourceId: string): void {
  void trackOpen(resourceId).catch(() => {
    // Tracking is fire-and-forget; ignore errors in UI.
  });
}
