// /admin/suggestions: what students sent from /suggest, newest first. Add opens the resource
// form prefilled and marks the suggestion added; Reject marks it rejected. The tab is in the URL.
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import {
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Inbox,
  RotateCcw,
  User,
  X,
} from 'lucide-react';
import { AdminPageHeader } from '../../components/admin/AdminUi';
import { INK, MUTED } from '../../components/admin/adminStyles';
import ResourceFormModal from '../../components/admin/ResourceFormModal';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Spinner,
  Tabs,
  TypeBadge,
  useToast,
} from '../../components/ui';
import {
  SUGGESTIONS_PAGE_SIZE,
  listCourses,
  listSuggestions,
  setSuggestionStatus,
  type AdminCourse,
  type InboxSuggestion,
  type SuggestionStatus,
} from '../../lib/admin';
import { detectResourceType } from '../../lib/media';

type Tab = SuggestionStatus | 'all';
const TABS: { id: Tab; label: string }[] = [
  { id: 'new', label: 'New' },
  { id: 'added', label: 'Added' },
  { id: 'rejected', label: 'Rejected' },
  { id: 'all', label: 'All' },
];
const STATUS_BADGE: Record<SuggestionStatus, { tone: 'amber' | 'teal' | 'slate'; label: string }> =
  {
    new: { tone: 'amber', label: 'New' },
    added: { tone: 'teal', label: 'Added' },
    rejected: { tone: 'slate', label: 'Rejected' },
  };

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

interface Loaded {
  key: string;
  items: InboxSuggestion[];
  total: number;
  error: string | null;
}

export default function SuggestionsPage() {
  const { showToast } = useToast();
  const [params, setParams] = useSearchParams();
  const rawTab = params.get('status');
  const tab: Tab = TABS.some((t) => t.id === rawTab) ? (rawTab as Tab) : 'new';
  const page = Math.max(1, Number(params.get('page')) || 1);

  const [reloads, setReloads] = useState(0);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [courses, setCourses] = useState<AdminCourse[]>([]);
  const [adding, setAdding] = useState<InboxSuggestion | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const key = `${tab}|${page}|${reloads}`;

  useEffect(() => {
    let active = true;
    listSuggestions(tab === 'all' ? '' : tab, page)
      .then((r) => active && setLoaded({ key, ...r, error: null }))
      .catch((e: Error) => active && setLoaded({ key, items: [], total: 0, error: e.message }));
    return () => {
      active = false;
    };
  }, [key, tab, page]);

  useEffect(() => {
    listCourses()
      .then(setCourses)
      .catch(() => setCourses([]));
  }, []);

  const isLoading = loaded?.key !== key;
  const items = loaded?.items ?? [];
  const total = loaded?.total ?? 0;
  const pages = Math.max(1, Math.ceil(total / SUGGESTIONS_PAGE_SIZE));

  function go(next: { tab?: Tab; page?: number }) {
    const p = new URLSearchParams(params);
    const t = next.tab ?? tab;
    if (t === 'new') p.delete('status');
    else p.set('status', t);
    const pg = next.page ?? (next.tab ? 1 : page);
    if (pg <= 1) p.delete('page');
    else p.set('page', String(pg));
    setParams(p, { replace: true });
  }

  async function changeStatus(s: InboxSuggestion, status: SuggestionStatus, message: string) {
    setBusyId(s.id);
    try {
      await setSuggestionStatus(s.id, status);
      showToast(message, 'success');
      // The last item of a page that empties: step back a page.
      if (items.length === 1 && page > 1 && tab !== 'all') go({ page: page - 1 });
      else setReloads((n) => n + 1);
    } catch (e) {
      showToast((e as Error).message, 'error', 6000);
    } finally {
      setBusyId(null);
    }
  }

  const knownCourse = (id: string | null) => (id && courses.some((c) => c.id === id) ? id : null);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Suggestions"
        description={
          isLoading
            ? 'Loading…'
            : `${total} ${tab === 'all' ? '' : `${tab} `}${total === 1 ? 'suggestion' : 'suggestions'}, newest first.`
        }
      />

      <Tabs
        ariaLabel="Suggestion status"
        value={tab}
        onChange={(id) => go({ tab: id as Tab })}
        items={TABS}
      />

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner label="Loading suggestions" />
        </div>
      ) : loaded?.error ? (
        <Card className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-rose-700 dark:text-rose-400">{loaded.error}</p>
          <Button variant="secondary" size="sm" onClick={() => setReloads((n) => n + 1)}>
            Try again
          </Button>
        </Card>
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Inbox className="h-5 w-5" />}
          title={tab === 'new' ? 'No new suggestions' : 'Nothing here'}
          description={
            tab === 'new'
              ? 'Suggestions students send from the Suggest page appear here.'
              : 'No suggestions have this status.'
          }
        />
      ) : (
        <ul className="space-y-3">
          {items.map((s) => {
            const busy = busyId === s.id;
            const badge = STATUS_BADGE[s.status];
            return (
              <li key={s.id}>
                <Card className="space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0 space-y-1">
                      <h2 className={`break-words text-base font-semibold ${INK}`}>{s.title}</h2>
                      <a
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer nofollow"
                        dir="ltr"
                        className={`inline-flex max-w-full items-center gap-1 break-all text-sm underline underline-offset-4 hover:no-underline ${MUTED}`}
                      >
                        {s.url}
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden />
                      </a>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <TypeBadge type={detectResourceType(s.url)} />
                      {(tab === 'all' || s.status !== tab) && (
                        <Badge tone={badge.tone}>{badge.label}</Badge>
                      )}
                    </div>
                  </div>

                  <dl className={`flex flex-wrap gap-x-5 gap-y-1 text-sm ${MUTED}`}>
                    <div className="flex items-center gap-1.5">
                      <dt>
                        <BookOpen className="h-4 w-4" aria-label="Course" />
                      </dt>
                      <dd>
                        {s.courseTitle ??
                          (s.courseText ? `Other: ${s.courseText}` : 'No course given')}
                      </dd>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <dt>
                        <User className="h-4 w-4" aria-label="From" />
                      </dt>
                      <dd>{s.name ?? 'Anonymous'}</dd>
                    </div>
                    <div>
                      <dt className="sr-only">Sent</dt>
                      <dd>
                        <time dateTime={s.createdAt}>
                          {dateFormat.format(new Date(s.createdAt))}
                        </time>
                      </dd>
                    </div>
                  </dl>

                  {s.note && (
                    <p
                      className={`whitespace-pre-wrap break-words rounded-2xl bg-[#F5EFEA] p-3 text-sm dark:bg-[#262320] ${INK}`}
                    >
                      {s.note}
                    </p>
                  )}

                  <div className="flex flex-wrap gap-2">
                    {s.status === 'new' ? (
                      <>
                        <Button
                          size="sm"
                          leftIcon={<Check className="h-4 w-4" />}
                          onClick={() => setAdding(s)}
                          disabled={busy}
                        >
                          Add
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          leftIcon={<X className="h-4 w-4" />}
                          loading={busy}
                          onClick={() => void changeStatus(s, 'rejected', `Rejected “${s.title}”.`)}
                        >
                          Reject
                        </Button>
                      </>
                    ) : (
                      <Button
                        size="sm"
                        variant="ghost"
                        leftIcon={<RotateCcw className="h-4 w-4" />}
                        loading={busy}
                        onClick={() =>
                          void changeStatus(s, 'new', `Moved “${s.title}” back to New.`)
                        }
                      >
                        Move back to New
                      </Button>
                    )}
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      )}

      {!isLoading && pages > 1 && (
        <nav className="flex items-center justify-between gap-3" aria-label="Pages">
          <Button
            variant="secondary"
            size="sm"
            disabled={page <= 1}
            onClick={() => go({ page: page - 1 })}
            leftIcon={<ChevronLeft className="h-4 w-4" />}
          >
            Newer
          </Button>
          <span className={`text-sm tabular-nums ${MUTED}`}>
            Page {page} of {pages}
          </span>
          <Button
            variant="secondary"
            size="sm"
            disabled={page >= pages}
            onClick={() => go({ page: page + 1 })}
            rightIcon={<ChevronRight className="h-4 w-4" />}
          >
            Older
          </Button>
        </nav>
      )}

      {adding && (
        <ResourceFormModal
          resource={null}
          courses={courses}
          single
          initial={{
            courseId: knownCourse(adding.courseId),
            title: adding.title.slice(0, 200),
            url: adding.url,
            type: detectResourceType(adding.url),
            description: adding.note ?? '',
          }}
          onClose={() => setAdding(null)}
          onSaved={(message) => {
            const s = adding;
            void changeStatus(s, 'added', `${message} The suggestion is marked added.`);
          }}
        />
      )}
    </div>
  );
}
