import { Link } from 'react-router';
import { DEPARTMENT, STAGES, UNIVERSITY } from '../../config';
import { t } from '../../i18n';
import { Logo } from './Logo';

export function Footer() {
  const linkClass =
    'inline-flex min-h-11 items-center text-sm text-slate-600 transition-colors hover:text-blue-700 dark:text-slate-400 dark:hover:text-blue-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 dark:focus-visible:ring-blue-400 rounded';

  return (
    <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:py-10">
        <div className="grid gap-8 md:grid-cols-3">
          <div className="space-y-3">
            <Logo />
            <p className="max-w-sm text-sm text-slate-600 dark:text-slate-400">
              {t('footer.aboutLine')}
            </p>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {UNIVERSITY} · {DEPARTMENT}
            </p>
          </div>

          <nav aria-label={t('footer.stagesHeading')} className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-100">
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
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-100">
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
                  className="inline-flex min-h-11 items-center justify-center rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-800 dark:bg-blue-400 dark:text-slate-950 dark:hover:bg-blue-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-blue-400 dark:focus-visible:ring-offset-slate-950"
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
