import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { Compass } from 'lucide-react';
import { Layout } from '../components/layout';
import { Badge, Button, SearchInput } from '../components/ui';
import { t } from '../i18n';

export default function NotFoundPage() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = query.trim();
    navigate(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : '/search');
  };

  return (
    <Layout title={t('notFound.pageTitle')}>
      <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-16 text-center sm:py-24">
        <div className="mb-4 flex items-center gap-2.5">
          <span
            className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F5EFEA] text-[#111111] dark:bg-[#262320] dark:text-[#F5EFEA]"
            aria-hidden="true"
          >
            <Compass className="h-5 w-5" />
          </span>
          <Badge tone="rose">{t('notFound.badge')}</Badge>
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-[#111111] sm:text-3xl dark:text-[#F7F4F1]">
          {t('notFound.title')}
        </h1>

        <p className="mt-2.5 text-sm leading-relaxed text-[#6C6560] dark:text-[#A8A099]">
          {t('notFound.description')}
        </p>

        <form onSubmit={handleSubmit} role="search" className="mt-6 w-full">
          <SearchInput
            value={query}
            onValueChange={setQuery}
            placeholder={t('notFound.searchPlaceholder')}
          />
        </form>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Button variant="primary" onClick={() => navigate('/')}>
            {t('notFound.backHome')}
          </Button>
          <Button variant="secondary" onClick={() => navigate('/general')}>
            {t('notFound.browseGeneral')}
          </Button>
        </div>
      </div>
    </Layout>
  );
}
