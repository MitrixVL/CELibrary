// /about: what the library is, who runs it, how to suggest material, copyright and contact.
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Mail, MessageSquarePlus, Scale, Users } from 'lucide-react';
import { CONTACT_EMAIL } from '../config';
import { t } from '../i18n';
import { Breadcrumb, Layout } from '../components/layout';
import { Card } from '../components/ui';

function Section({
  icon,
  title,
  children,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
}) {
  return (
    <Card padding="lg" className="space-y-3">
      <div className="flex items-center gap-3">
        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#F5EFEA] text-[#111111] dark:bg-[#262320] dark:text-[#F7F4F1]"
          aria-hidden="true"
        >
          {icon}
        </span>
        <h2 className="text-lg font-semibold text-[#111111] dark:text-[#F7F4F1]">{title}</h2>
      </div>
      <div className="space-y-3 text-sm leading-relaxed text-[#57514C] dark:text-[#C4BCB5]">
        {children}
      </div>
    </Card>
  );
}

const BUTTON_LINK =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#111111] px-5 text-sm font-medium text-white transition-colors hover:bg-[#2a2725] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2 dark:bg-[#F5EFEA] dark:text-[#111111] dark:hover:bg-white dark:focus-visible:ring-[#F5EFEA] dark:focus-visible:ring-offset-[#141312]';

export default function AboutPage() {
  const steps = [t('about.suggestStep1'), t('about.suggestStep2'), t('about.suggestStep3')];

  return (
    <Layout title={t('about.pageTitle')} description={t('about.intro')}>
      <div className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:py-10">
        <Breadcrumb items={[{ label: t('nav.home'), to: '/' }, { label: t('about.pageTitle') }]} />

        <header className="space-y-3">
          <p className="inline-flex rounded-full bg-[#C7F2E2] px-3 py-1 text-xs font-semibold text-[#145B43] dark:bg-[#1A312A] dark:text-[#6EE7B7]">
            {t('site.affiliation')}
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl dark:text-[#F7F4F1]">
            {t('about.title')}
          </h1>
          <p className="text-base leading-relaxed text-[#57514C] dark:text-[#C4BCB5]">
            {t('about.intro')}
          </p>
        </header>

        <Section icon={<Users className="h-5 w-5" />} title={t('about.whoTitle')}>
          <p>{t('about.whoText')}</p>
        </Section>

        <Section icon={<MessageSquarePlus className="h-5 w-5" />} title={t('about.suggestTitle')}>
          <ol className="space-y-2">
            {steps.map((step, i) => (
              <li key={step} className="flex items-start gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#111111] text-xs font-semibold text-white tabular-nums dark:bg-[#F5EFEA] dark:text-[#111111]">
                  {i + 1}
                </span>
                <span className="pt-0.5">{step}</span>
              </li>
            ))}
          </ol>
          <div className="pt-1">
            <Link to="/suggest" className={BUTTON_LINK}>
              <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
              {t('about.suggestCta')}
            </Link>
          </div>
        </Section>

        <Section icon={<Scale className="h-5 w-5" />} title={t('about.copyrightTitle')}>
          <p>{t('about.copyrightText')}</p>
        </Section>

        <Section icon={<Mail className="h-5 w-5" />} title={t('about.contactTitle')}>
          <p>
            {t('about.contactText')}{' '}
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              dir="ltr"
              className="rounded-sm font-semibold text-[#111111] underline underline-offset-4 hover:no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2 dark:text-[#F7F4F1] dark:focus-visible:ring-[#F5EFEA] dark:focus-visible:ring-offset-[#141312]"
            >
              {CONTACT_EMAIL}
            </a>
          </p>
        </Section>
      </div>
    </Layout>
  );
}
