// /admin: counts, the last 10 resources added and the newest suggestions.
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { AdminPageHeader } from '../../components/admin/AdminUi';
import { Badge, Button, Card, Spinner, TypeBadge } from '../../components/ui';
import { getDashboard, type Dashboard } from '../../lib/admin';

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});
const formatDate = (iso: string) => dateFormat.format(new Date(iso));

const MUTED = 'text-[#6C6560] dark:text-[#B5AEA8]';

type State =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; data: Dashboard };

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card>
      <h2 className="mb-3 text-base font-semibold">{title}</h2>
      {children}
    </Card>
  );
}

export default function DashboardPage() {
  const [state, setState] = useState<State>({ status: 'loading' });

  const load = useCallback(() => {
    getDashboard()
      .then((data) => setState({ status: 'ready', data }))
      .catch((e: Error) => setState({ status: 'error', message: e.message }));
  }, []);

  useEffect(load, [load]);

  if (state.status === 'loading') return <Spinner label="Loading the dashboard" />;

  if (state.status === 'error') {
    return (
      <div className="space-y-3" role="alert">
        <p className="text-sm text-rose-700 dark:text-rose-400">
          Could not load the dashboard: {state.message}
        </p>
        <Button
          variant="secondary"
          onClick={() => {
            setState({ status: 'loading' });
            load();
          }}
        >
          Try again
        </Button>
      </div>
    );
  }

  const { counts, recent, newSuggestions } = state.data;
  const tiles = [
    { label: 'Courses', value: counts.courses, to: '/admin/courses' },
    { label: 'Videos', value: counts.video, to: '/admin/resources' },
    { label: 'PDFs', value: counts.pdf, to: '/admin/resources' },
    { label: 'Links', value: counts.link, to: '/admin/resources' },
    { label: 'New suggestions', value: counts.newSuggestions, to: '/admin/suggestions' },
  ];

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Dashboard" />

      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {tiles.map((t) => (
          <li key={t.label}>
            <Link
              to={t.to}
              className="block rounded-[24px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] dark:focus-visible:ring-[#F5EFEA]"
            >
              <Card interactive padding="sm">
                <span className="block text-2xl font-semibold tabular-nums">{t.value}</span>
                <span className={`block text-sm ${MUTED}`}>{t.label}</span>
              </Card>
            </Link>
          </li>
        ))}
      </ul>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Last 10 resources added">
          {recent.length === 0 ? (
            <p className={`text-sm ${MUTED}`}>No resources yet.</p>
          ) : (
            <ul className="divide-y divide-[#ECE4DD] dark:divide-[#2E2A27]">
              {recent.map((r) => (
                <li key={r.id} className="flex items-start gap-3 py-2.5 text-sm">
                  <TypeBadge type={r.type} className="w-20 shrink-0 justify-center" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{r.title}</span>
                    <span className={`block ${MUTED}`}>
                      {r.courseTitle ?? 'General library'} · {formatDate(r.createdAt)}
                    </span>
                  </span>
                  {!r.isPublished && <Badge>Unpublished</Badge>}
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="New suggestions">
          {newSuggestions.length === 0 ? (
            <p className={`text-sm ${MUTED}`}>No new suggestions.</p>
          ) : (
            <ul className="divide-y divide-[#ECE4DD] dark:divide-[#2E2A27]">
              {newSuggestions.map((s) => (
                <li key={s.id} className="py-2.5 text-sm">
                  <span className="block truncate font-medium">{s.title}</span>
                  <span className={`block truncate ${MUTED}`}>
                    {s.courseText ?? 'No course given'} · {s.name ?? 'Anonymous'} ·{' '}
                    {formatDate(s.createdAt)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}
