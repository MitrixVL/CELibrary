// Home / … / current page. The last item is the current page and is not a link.
import { Fragment } from 'react';
import { Link } from 'react-router';
import { ChevronRight } from 'lucide-react';
import { t } from '../../i18n';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

const LINK_CLASSES =
  'inline-flex min-h-11 items-center rounded-full px-1.5 font-medium transition-colors hover:text-[#111111] dark:hover:text-[#F7F4F1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] dark:focus-visible:ring-[#F5EFEA]';

export function Breadcrumb({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav
      aria-label={t('stage.breadcrumbLabel')}
      className="flex flex-wrap items-center gap-1.5 text-sm text-[#6C6560] dark:text-[#A8A099]"
    >
      {items.map((item, i) => (
        <Fragment key={`${item.label}-${i}`}>
          {i > 0 && (
            <ChevronRight className="h-4 w-4 text-[#9D958E] rtl:rotate-180" aria-hidden="true" />
          )}
          {item.to && i < items.length - 1 ? (
            <Link to={item.to} className={LINK_CLASSES}>
              {item.label}
            </Link>
          ) : (
            <span aria-current="page" className="font-semibold text-[#111111] dark:text-[#F7F4F1]">
              {item.label}
            </span>
          )}
        </Fragment>
      ))}
    </nav>
  );
}
