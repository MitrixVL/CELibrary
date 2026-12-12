import { useEffect } from 'react';
import { SITE_NAME } from '../../config';
import { t } from '../../i18n';

/** Sets the tab title and the description meta tag (search engines read both). */
export function usePageTitle(title?: string, description?: string): void {
  useEffect(() => {
    document.title = title ? `${title} · ${SITE_NAME}` : SITE_NAME;
    return () => {
      document.title = SITE_NAME;
    };
  }, [title]);

  useEffect(() => {
    let meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'description';
      document.head.appendChild(meta);
    }
    meta.content = (description?.trim() || t('home.heroSubtitle')).slice(0, 300);
  }, [description]);
}
