// Temporary page body used until Dev 1 builds each page. Delete once no page uses it.
import { Layout } from '../components/layout';
import { SITE_NAME } from '../config';
import { t } from '../i18n';

export default function PlaceholderPage({ name }: { name: string }) {
  return (
    <Layout title={name}>
      <div className="mx-auto max-w-6xl px-4 py-16">
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{SITE_NAME}</p>
        <h1 className="mt-1 text-2xl font-semibold text-slate-900 dark:text-slate-100">{name}</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          {t('placeholder.subtitle')}
        </p>
      </div>
    </Layout>
  );
}
