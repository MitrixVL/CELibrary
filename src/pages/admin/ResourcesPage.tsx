// /admin/resources: every resource, searchable and filtered, 25 per page. Add, edit, preview,
// publish and delete. Filters live in the URL so a filtered list survives a reload.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  FileText,
  Pencil,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import { CATEGORIES, RESOURCE_TYPES } from '../../config';
import { AdminPageHeader, AdminSelect, CourseOptions } from '../../components/admin/AdminUi';
import { FOCUS_RING, INK, MUTED } from '../../components/admin/adminStyles';
import ResourceFormModal from '../../components/admin/ResourceFormModal';
import { ResourceViewerModal } from '../../components/resource';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Modal,
  SearchInput,
  Spinner,
  TypeBadge,
  useToast,
} from '../../components/ui';
import {
  RESOURCES_PAGE_SIZE,
  deleteResource,
  listCourses,
  listResources,
  setResourcePublished,
  type AdminCourse,
  type AdminResource,
  type AdminResourceQuery,
} from '../../lib/admin';
import { CATEGORY_LABELS, TYPE_LABELS, fileNameFromPath } from '../../lib/resourceForm';
import type { Category, ResourceType } from '../../types';

const FILTER_KEYS = ['q', 'course', 'type', 'category', 'published'] as const;

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

type Loaded =
  { key: string; rows: AdminResource[]; total: number } | { key: string; error: string };

/** Editing: a resource, or null for a new one. */
type Editing = { resource: AdminResource | null };

export default function ResourcesPage() {
  const { showToast } = useToast();
  const [params, setParams] = useSearchParams();
  const [courses, setCourses] = useState<AdminCourse[]>([]);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [reloads, setReloads] = useState(0);
  const [qText, setQText] = useState(params.get('q') ?? '');
  const [editing, setEditing] = useState<Editing | null>(null);
  const [previewing, setPreviewing] = useState<AdminResource | null>(null);
  const [deleting, setDeleting] = useState<AdminResource | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const query: AdminResourceQuery = useMemo(
    () => ({
      q: params.get('q') ?? '',
      course: params.get('course') ?? '',
      type: (params.get('type') ?? '') as ResourceType | '',
      category: (params.get('category') ?? '') as Category | '',
      published: (params.get('published') ?? '') as '' | 'yes' | 'no',
      page: Math.max(1, Number(params.get('page')) || 1),
    }),
    [params],
  );
  const loadKey = `${params.toString()}#${reloads}`;

  useEffect(() => {
    listCourses()
      .then(setCourses)
      .catch(() => setCourses([]));
  }, []);

  useEffect(() => {
    let alive = true;
    listResources(query)
      .then(({ rows, total }) => alive && setLoaded({ key: loadKey, rows, total }))
      .catch((e: Error) => alive && setLoaded({ key: loadKey, error: e.message }));
    return () => {
      alive = false;
    };
  }, [query, loadKey]);

  const reload = useCallback(() => setReloads((n) => n + 1), []);

  /** Sets filters (and goes back to page 1 unless the page itself changes). */
  const setFilters = useCallback(
    (changes: Record<string, string>) => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          for (const [key, value] of Object.entries(changes)) {
            if (value) next.set(key, value);
            else next.delete(key);
          }
          if (!('page' in changes)) next.delete('page');
          return next;
        },
        { replace: true },
      );
    },
    [setParams],
  );

  // Search as you type, a moment after the last key press.
  useEffect(() => {
    if (qText.trim() === (params.get('q') ?? '')) return;
    const timer = window.setTimeout(() => setFilters({ q: qText.trim() }), 300);
    return () => window.clearTimeout(timer);
  }, [qText, params, setFilters]);

  const hasFilters = FILTER_KEYS.some((key) => params.get(key));
  const isLoading = !loaded || loaded.key !== loadKey;
  const rows = loaded && 'rows' in loaded ? loaded.rows : [];
  const total = loaded && 'rows' in loaded ? loaded.total : 0;
  const pages = Math.max(1, Math.ceil(total / RESOURCES_PAGE_SIZE));
  const page = Math.min(query.page ?? 1, pages);
  const first = total ? (page - 1) * RESOURCES_PAGE_SIZE + 1 : 0;
  const last = Math.min(page * RESOURCES_PAGE_SIZE, total);

  async function run(key: string, action: () => Promise<void>) {
    setBusy(key);
    try {
      await action();
      reload();
    } catch (e) {
      showToast((e as Error).message, 'error', 6000);
    } finally {
      setBusy(null);
    }
  }

  function togglePublished(r: AdminResource) {
    void run(`publish-${r.id}`, async () => {
      await setResourcePublished(r.id, !r.isPublished);
      showToast(r.isPublished ? `Unpublished “${r.title}”.` : `Published “${r.title}”.`, 'success');
    });
  }

  function confirmDelete(r: AdminResource) {
    void run(`delete-${r.id}`, async () => {
      const fileRemoved = await deleteResource(r);
      setDeleting(null);
      showToast(
        fileRemoved
          ? `Deleted “${r.title}”.`
          : `Deleted “${r.title}”, but its PDF could not be removed from storage.`,
        fileRemoved ? 'success' : 'error',
        fileRemoved ? 4000 : 8000,
      );
    });
  }

  function clearFilters() {
    setQText('');
    setParams(new URLSearchParams(), { replace: true });
  }

  const actions = (r: AdminResource) => (
    <div className="flex flex-wrap items-center justify-end gap-1.5">
      <Button
        variant="ghost"
        size="sm"
        className="w-9 px-0!"
        aria-label={`Preview “${r.title}”`}
        title="Preview"
        onClick={() => setPreviewing(r)}
      >
        <Eye className="h-4 w-4" aria-hidden="true" />
      </Button>
      <Button
        variant="secondary"
        size="sm"
        loading={busy === `publish-${r.id}`}
        disabled={!!busy}
        onClick={() => togglePublished(r)}
      >
        {r.isPublished ? 'Unpublish' : 'Publish'}
      </Button>
      <Button
        variant="secondary"
        size="sm"
        className="w-9 px-0!"
        aria-label={`Edit “${r.title}”`}
        title="Edit"
        disabled={!!busy}
        onClick={() => setEditing({ resource: r })}
      >
        <Pencil className="h-4 w-4" aria-hidden="true" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        className="w-9 px-0!"
        aria-label={`Delete “${r.title}”`}
        title="Delete"
        disabled={!!busy}
        onClick={() => setDeleting(r)}
      >
        <Trash2 className="h-4 w-4" aria-hidden="true" />
      </Button>
    </div>
  );

  const detail = (r: AdminResource) =>
    [r.source, r.filePath ? fileNameFromPath(r.filePath) : null].filter(Boolean).join(' · ');

  return (
    <>
      <AdminPageHeader
        title="Resources"
        description={
          isLoading
            ? 'Loading…'
            : `${total} ${total === 1 ? 'resource' : 'resources'}${hasFilters ? ' match the filters' : ''}.`
        }
        actions={
          <>
            <Link
              to="/admin/resources/bulk"
              className={`inline-flex min-h-11 items-center gap-2 rounded-full border border-[#E7DDD5] bg-[#F5EFEA] px-4 text-sm font-medium transition-colors hover:bg-[#ECE3DB] dark:border-[#38332F] dark:bg-[#262320] dark:hover:bg-[#322E2A] ${INK} ${FOCUS_RING}`}
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              Bulk import
            </Link>
            <Button
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={() => setEditing({ resource: null })}
            >
              Add resource
            </Button>
          </>
        }
      />

      <Card padding="md" className="mb-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="sm:col-span-2 lg:col-span-2 lg:self-end">
            <SearchInput
              label="Search resources"
              placeholder="Search title, source, link…"
              value={qText}
              onValueChange={setQText}
              onClear={() => setQText('')}
            />
          </div>
          <div className="lg:col-span-1">
            <AdminSelect
              label="Course"
              value={query.course}
              onChange={(e) => setFilters({ course: e.target.value })}
            >
              <option value="">All courses</option>
              <option value="general">General library</option>
              <CourseOptions courses={courses} />
            </AdminSelect>
          </div>
          <AdminSelect
            label="Type"
            value={query.type}
            onChange={(e) => setFilters({ type: e.target.value })}
          >
            <option value="">All types</option>
            {RESOURCE_TYPES.map((t) => (
              <option key={t} value={t}>
                {TYPE_LABELS[t]}
              </option>
            ))}
          </AdminSelect>
          <AdminSelect
            label="Category"
            value={query.category}
            onChange={(e) => setFilters({ category: e.target.value })}
          >
            <option value="">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {CATEGORY_LABELS[c]}
              </option>
            ))}
          </AdminSelect>
          <AdminSelect
            label="Status"
            value={query.published}
            onChange={(e) => setFilters({ published: e.target.value })}
          >
            <option value="">Any status</option>
            <option value="yes">Published</option>
            <option value="no">Unpublished</option>
          </AdminSelect>
        </div>
        {hasFilters && (
          <div className="mt-3 flex justify-end">
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              Clear filters
            </Button>
          </div>
        )}
      </Card>

      {loaded && 'error' in loaded && loaded.key === loadKey ? (
        <Card padding="lg" className="space-y-3 text-center">
          <p className="text-sm text-rose-700 dark:text-rose-400">
            Could not load resources: {loaded.error}
          </p>
          <Button variant="secondary" onClick={reload}>
            Try again
          </Button>
        </Card>
      ) : isLoading && !rows.length ? (
        <div className="flex justify-center py-16">
          <Spinner label="Loading resources" />
        </div>
      ) : !rows.length ? (
        <EmptyState
          icon={<FileText className="h-6 w-6" />}
          title={hasFilters ? 'No resources match' : 'No resources yet'}
          description={
            hasFilters
              ? 'Try another search or clear the filters.'
              : 'Add the first video, PDF or link.'
          }
          action={
            hasFilters ? (
              <Button variant="secondary" onClick={clearFilters}>
                Clear filters
              </Button>
            ) : (
              <Button onClick={() => setEditing({ resource: null })}>Add resource</Button>
            )
          }
        />
      ) : (
        <div className={isLoading ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
          {/* Wide screens: a table. */}
          <Card padding="none" className="hidden overflow-hidden md:block">
            <table className="w-full text-start text-sm">
              <thead>
                <tr
                  className={`border-b border-[#ECE4DD] text-xs font-semibold dark:border-[#2E2A27] ${MUTED}`}
                >
                  <th scope="col" className="px-4 py-3 text-start">
                    Resource
                  </th>
                  <th scope="col" className="px-4 py-3 text-start">
                    Course
                  </th>
                  <th scope="col" className="hidden px-4 py-3 text-start lg:table-cell">
                    Added
                  </th>
                  <th scope="col" className="px-4 py-3 text-end">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECE4DD] dark:divide-[#2E2A27]">
                {rows.map((r) => (
                  <tr key={r.id} className="align-middle">
                    <td className="max-w-0 px-4 py-3">
                      <div className="mb-1 flex flex-wrap items-center gap-1.5">
                        <TypeBadge type={r.type} />
                        <Badge tone="slate">{CATEGORY_LABELS[r.category]}</Badge>
                        {!r.isPublished && <Badge tone="amber">Unpublished</Badge>}
                      </div>
                      <p className={`truncate font-medium ${INK}`} title={r.title}>
                        {r.title}
                      </p>
                      {detail(r) && <p className={`truncate text-xs ${MUTED}`}>{detail(r)}</p>}
                    </td>
                    <td className={`w-48 px-4 py-3 ${MUTED}`}>
                      <span className="line-clamp-2">{r.courseTitle ?? 'General library'}</span>
                    </td>
                    <td
                      className={`hidden w-32 whitespace-nowrap px-4 py-3 lg:table-cell ${MUTED}`}
                    >
                      {dateFormat.format(new Date(r.createdAt))}
                    </td>
                    <td className="w-64 px-4 py-3">{actions(r)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>

          {/* Phones: a list of cards. */}
          <ul className="space-y-3 md:hidden">
            {rows.map((r) => (
              <li key={r.id}>
                <Card padding="md" className="space-y-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <TypeBadge type={r.type} />
                    <Badge tone="slate">{CATEGORY_LABELS[r.category]}</Badge>
                    {!r.isPublished && <Badge tone="amber">Unpublished</Badge>}
                  </div>
                  <p className={`font-medium ${INK}`}>{r.title}</p>
                  <p className={`text-xs ${MUTED}`}>
                    {[r.courseTitle ?? 'General library', detail(r)].filter(Boolean).join(' · ')}
                  </p>
                  {actions(r)}
                </Card>
              </li>
            ))}
          </ul>

          <nav
            aria-label="Pages"
            className="mt-4 flex flex-wrap items-center justify-between gap-3"
          >
            <p className={`text-sm ${MUTED}`}>
              {first}–{last} of {total}
            </p>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={page <= 1 || isLoading}
                leftIcon={<ChevronLeft className="h-4 w-4" />}
                onClick={() => setFilters({ page: String(page - 1) })}
              >
                Previous
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={page >= pages || isLoading}
                onClick={() => setFilters({ page: String(page + 1) })}
              >
                Next
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </nav>
        </div>
      )}

      {editing && (
        <ResourceFormModal
          resource={editing.resource}
          courses={courses}
          initial={
            editing.resource
              ? undefined
              : {
                  courseId: query.course && query.course !== 'general' ? query.course : null,
                }
          }
          onClose={() => setEditing(null)}
          onSaved={(message) => {
            showToast(message, 'success');
            reload();
          }}
        />
      )}

      <ResourceViewerModal resource={previewing} onClose={() => setPreviewing(null)} />

      <Modal
        open={!!deleting}
        onClose={() => setDeleting(null)}
        title="Delete this resource?"
        footer={
          deleting && (
            <>
              <Button variant="ghost" onClick={() => setDeleting(null)} disabled={!!busy}>
                Cancel
              </Button>
              {deleting.isPublished && (
                <Button
                  variant="secondary"
                  disabled={!!busy}
                  onClick={() => {
                    togglePublished(deleting);
                    setDeleting(null);
                  }}
                >
                  Unpublish instead
                </Button>
              )}
              <Button
                loading={busy === `delete-${deleting.id}`}
                disabled={!!busy}
                onClick={() => confirmDelete(deleting)}
              >
                Delete
              </Button>
            </>
          )
        }
      >
        {deleting && (
          <div className={`space-y-3 text-sm ${MUTED}`}>
            <p>
              <span className={`font-medium ${INK}`}>{deleting.title}</span>
              {deleting.filePath
                ? ' and its uploaded PDF will be deleted for good.'
                : ' will be deleted for good.'}{' '}
              This can’t be undone.
            </p>
            <p>Unpublishing hides it from students and keeps it here.</p>
          </div>
        )}
      </Modal>
    </>
  );
}
