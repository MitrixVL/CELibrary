// Temporary page body used until Dev 1 builds each page. Delete once no page uses it.
import { Layout } from '../components/layout';
import { SITE_NAME } from '../config';
import { t } from '../i18n';

export default function PlaceholderPage({ name }: { name: string }) {
  return (
    <Layout title={name}>
      <div className="mx-auto max-w-6xl px-4 py-16">
        <p className="inline-flex rounded-full bg-[#F5EFEA] px-3 py-1 text-xs font-semibold text-[#111111] dark:bg-[#262320] dark:text-[#F7F4F1]">
          {SITE_NAME}
        </p>
        <h1 className="mt-3 text-2xl font-semibold text-[#111111] dark:text-[#F7F4F1]">{name}</h1>
        <p className="mt-2 text-sm text-[#6C6560] dark:text-[#A8A099]">
          {t('placeholder.subtitle')}
        </p>
      </div>
    </Layout>
  );
}
