// /admin: counts, the last 10 resources added and the newest suggestions.
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { AdminButton, AdminPanel } from '../../components/admin/AdminUi';
import { getDashboard, type Dashboard } from '../../lib/admin';

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});
const formatDate = (iso: string) => dateFormat.format(new Date(iso));

type State =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; data: Dashboard };

export default function DashboardPage() {
  const [state, setState] = useState<State>({ status: 'loading' });

  const load = useCallback(() => {
    getDashboard()
      .then((data) => setState({ status: 'ready', data }))
      .catch((e: Error) => setState({ status: 'error', message: e.message }));
  }, []);

  useEffect(load, [load]);

  if (state.status === 'loading') {
    return (
      <p className="text-sm text-slate-600" role="status">
        Loading…
      </p>
    );
  }

  if (state.status === 'error') {
    return (
      <div className="space-y-3" role="alert">
        <p className="text-sm text-red-700">Could not load the dashboard: {state.message}</p>
        <AdminButton
          variant="plain"
          onClick={() => {
            setState({ status: 'loading' });
            load();
          }}
        >
          Try again
        </AdminButton>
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
      <h1 className="text-xl font-semibold">Dashboard</h1>

      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {tiles.map((t) => (
          <li key={t.label}>
            <Link
              to={t.to}
              className="block rounded-lg border border-slate-200 bg-white p-4 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-slate-900"
            >
              <span className="block text-2xl font-semibold tabular-nums">{t.value}</span>
              <span className="block text-sm text-slate-600">{t.label}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="grid gap-6 lg:grid-cols-2">
        <AdminPanel title="Last 10 resources added">
          {recent.length === 0 ? (
            <p className="text-sm text-slate-600">No resources yet.</p>
          ) : (
            <ul className="divide-y divide-slate-200">
              {recent.map((r) => (
                <li key={r.id} className="flex items-start gap-3 py-2 text-sm">
                  <span className="w-12 shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-center text-xs font-medium uppercase text-slate-700">
                    {r.type}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{r.title}</span>
                    <span className="block text-slate-600">
                      {r.courseTitle ?? 'General library'} · {formatDate(r.createdAt)}
                      {!r.isPublished && ' · Unpublished'}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </AdminPanel>

        <AdminPanel title="New suggestions">
          {newSuggestions.length === 0 ? (
            <p className="text-sm text-slate-600">No new suggestions.</p>
          ) : (
            <ul className="divide-y divide-slate-200">
              {newSuggestions.map((s) => (
                <li key={s.id} className="py-2 text-sm">
                  <span className="block truncate font-medium">{s.title}</span>
                  <span className="block truncate text-slate-600">
                    {s.courseText ?? 'No course given'} · {s.name ?? 'Anonymous'} ·{' '}
                    {formatDate(s.createdAt)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </AdminPanel>
      </div>
    </div>
  );
}
