import { Link } from 'react-router';
import { DEPARTMENT, STAGES, UNIVERSITY } from '../../config';
import { t } from '../../i18n';
import { Logo } from './Logo';

export function Footer() {
  const linkClass =
    'inline-flex min-h-11 items-center text-sm text-[#57514C] transition-colors hover:text-[#111111] dark:text-[#A8A099] dark:hover:text-[#F7F4F1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] dark:focus-visible:ring-[#F5EFEA] rounded-full px-1';

  return (
    <footer className="border-t border-[#EAE2DC] bg-[#F5EFEA] dark:border-[#2E2A27] dark:bg-[#1E1C1A]">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:py-10">
        <div className="grid gap-8 md:grid-cols-3">
          <div className="space-y-3">
            <Logo />
            <p className="max-w-sm text-sm text-[#57514C] dark:text-[#A8A099]">
              {t('footer.aboutLine')}
            </p>
            <p className="text-xs font-semibold text-[#6C6560] dark:text-[#9D958E]">
              {UNIVERSITY} · {DEPARTMENT}
            </p>
          </div>

          <nav aria-label={t('footer.stagesHeading')} className="space-y-1">
            <p className="px-1 text-xs font-semibold uppercase tracking-wider text-[#111111] dark:text-[#F7F4F1]">
              {t('footer.stagesHeading')}
            </p>
            <ul className="grid grid-cols-2 gap-x-4 md:grid-cols-1">
              {STAGES.map((stage) => (
                <li key={stage.value}>
                  <Link to={`/stage/${stage.value}`} className={linkClass}>
                    {t(`stages.${stage.value}`)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label={t('footer.navigationLabel')} className="space-y-1">
            <p className="px-1 text-xs font-semibold uppercase tracking-wider text-[#111111] dark:text-[#F7F4F1]">
              {t('footer.linksHeading')}
            </p>
            <ul className="space-y-0.5">
              <li>
                <Link to="/general" className={linkClass}>
                  {t('nav.general')}
                </Link>
              </li>
              <li>
                <Link to="/about" className={linkClass}>
                  {t('nav.about')}
                </Link>
              </li>
              {import.meta.env.DEV && (
                <li>
                  <Link to="/styleguide" className={linkClass}>
                    {t('nav.styleguide')}
                  </Link>
                </li>
              )}
              <li className="pt-2">
                <Link
                  to="/suggest"
                  className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#111111] px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#2a2725] dark:bg-[#F5EFEA] dark:text-[#111111] dark:hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5EFEA] dark:focus-visible:ring-[#F5EFEA] dark:focus-visible:ring-offset-[#1E1C1A]"
                >
                  {t('footer.suggestCta')}
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}
