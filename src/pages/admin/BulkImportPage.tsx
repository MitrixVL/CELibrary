// /admin/resources/bulk: paste "Title | URL" lines or upload a CSV, preview the rows with their
// detected type and problems, then insert every row that is ready.
import { useEffect, useState, type ChangeEvent } from 'react';
import { Link } from 'react-router';
import { CheckCircle2, Download, FileUp, ListChecks, Trash2, Upload } from 'lucide-react';
import { CATEGORIES } from '../../config';
import {
  AdminCheckbox,
  AdminPageHeader,
  AdminSelect,
  AdminTextarea,
  CourseOptions,
} from '../../components/admin/AdminUi';
import { FIELD_CLASSES, FOCUS_RING, INK, MUTED } from '../../components/admin/adminStyles';
import { Badge, Button, Card, Spinner, Tabs, TypeBadge, useToast } from '../../components/ui';
import {
  createResources,
  fetchYouTubeInfo,
  findExistingUrls,
  listCourses,
  type AdminCourse,
} from '../../lib/admin';
import {
  BULK_MAX_ROWS,
  buildRows,
  csvTemplate,
  parseCsv,
  parsePasted,
  recheckRow,
  type BulkDefaults,
  type BulkRow,
  type RawRow,
} from '../../lib/bulkImport';
import { detectResourceType } from '../../lib/media';
import { CATEGORY_LABELS, LANGUAGES } from '../../lib/resourceForm';
import type { Category, Lang } from '../../types';

const ALREADY = 'Already in the library.';
const PASTE_EXAMPLE = `Calculus 1 (full course) | https://www.youtube.com/playlist?list=PLF797E961509B4EB5
https://www.youtube.com/watch?v=WUvTyaaNkzM
Past exam 2024 | https://example.com/exam-2024.pdf`;

/** Runs `work` on every item, at most `limit` at a time. */
async function eachLimited<T>(items: T[], limit: number, work: (item: T) => Promise<void>) {
  let next = 0;
  const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) await work(items[next++]);
  });
  await Promise.all(runners);
}

function downloadTemplate() {
  const blob = new Blob([csvTemplate()], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'ce-library-resources-template.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export default function BulkImportPage() {
  const toast = useToast();
  const [courses, setCourses] = useState<AdminCourse[]>([]);
  const [defaults, setDefaults] = useState<BulkDefaults>({
    courseId: null,
    category: 'lecture',
    language: 'en',
    isPublished: true,
  });
  const [source, setSource] = useState<'paste' | 'csv'>('paste');
  const [pasted, setPasted] = useState('');
  const [csv, setCsv] = useState<{ name: string; text: string } | null>(null);
  const [inputError, setInputError] = useState<string | null>(null);
  const [rows, setRows] = useState<BulkRow[] | null>(null);
  const [checking, setChecking] = useState(false);
  const [importing, setImporting] = useState(false);
  const [done, setDone] = useState<{ count: number; courseId: string | null } | null>(null);

  useEffect(() => {
    listCourses()
      .then(setCourses)
      .catch((e: Error) => setInputError(e.message));
  }, []);

  // A changed setting applies to every row, so the preview has to be checked again.
  function setDefault<K extends keyof BulkDefaults>(key: K, value: BulkDefaults[K]) {
    setDefaults((d) => ({ ...d, [key]: value }));
    setRows(null);
  }

  async function onFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    setRows(null);
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setInputError('That file is over 2 MB. Split it into smaller files.');
      return;
    }
    setInputError(null);
    setCsv({ name: file.name, text: await file.text() });
  }

  async function check() {
    setInputError(null);
    setDone(null);
    let raw: RawRow[];
    if (source === 'paste') {
      raw = parsePasted(pasted);
      if (!raw.length) return setInputError('Paste at least one line.');
    } else {
      if (!csv) return setInputError('Choose a CSV file.');
      const parsed = parseCsv(csv.text);
      if (parsed.error) return setInputError(parsed.error);
      raw = parsed.rows;
      if (!raw.length) return setInputError('The file has a header row but no resources.');
    }
    if (raw.length > BULK_MAX_ROWS) {
      return setInputError(
        `That is ${raw.length} rows; import at most ${BULK_MAX_ROWS} at a time.`,
      );
    }

    setChecking(true);
    try {
      const built = buildRows(raw, defaults);
      // YouTube gives the title (when it is missing) and the channel name.
      const youtube = built.filter(
        (r) => r.errors.length === 0 && detectResourceType(r.input.url) === 'video',
      );
      await eachLimited(youtube, 4, async (row) => {
        const info = await fetchYouTubeInfo(row.input.url);
        if (info) {
          row.input.source = info.source;
          if (!row.input.title) row.input.title = info.title.slice(0, 200);
        }
      });
      const existing = await findExistingUrls(built.map((r) => r.input.url));
      setRows(
        built.map((row) => {
          const next = row.needsTitle ? recheckRow(row, built) : row;
          if (row.needsTitle && !row.input.title)
            next.errors = ['YouTube did not give a title: type one.'];
          if (existing.has(row.input.url.toLowerCase())) next.errors = [...next.errors, ALREADY];
          return { ...next, needsTitle: false };
        }),
      );
    } catch (e) {
      setInputError((e as Error).message);
    } finally {
      setChecking(false);
    }
  }

  function editTitle(line: number, title: string) {
    setRows((current) =>
      current
        ? current.map((r) =>
            r.line === line ? recheckRow({ ...r, input: { ...r.input, title } }, current) : r,
          )
        : current,
    );
  }

  function removeRow(line: number) {
    setRows((current) => current?.filter((r) => r.line !== line) ?? null);
  }

  const ready = rows?.filter((r) => r.errors.length === 0) ?? [];
  const withProblems = (rows?.length ?? 0) - ready.length;

  async function runImport() {
    if (!ready.length) return;
    setImporting(true);
    try {
      const count = await createResources(ready.map((r) => r.input));
      setDone({ count, courseId: defaults.courseId });
      setRows(null);
      setPasted('');
      setCsv(null);
      toast.showToast(`Added ${count} ${count === 1 ? 'resource' : 'resources'}.`, 'success');
    } catch (e) {
      setInputError((e as Error).message);
    } finally {
      setImporting(false);
    }
  }

  const courseName = (id: string | null) =>
    id ? (courses.find((c) => c.id === id)?.title ?? 'the course') : 'the General library';

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Bulk import"
        description="Add many resources at once: paste lines or upload a CSV, check the preview, then import."
        actions={
          <Button
            variant="secondary"
            leftIcon={<Download className="h-4 w-4" />}
            onClick={downloadTemplate}
          >
            Download CSV template
          </Button>
        }
      />

      {done && (
        <Card className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className={`flex items-center gap-2 text-sm font-medium ${INK}`}>
            <CheckCircle2 className="h-5 w-5 text-[#145B43] dark:text-[#6EE7B7]" aria-hidden />
            Added {done.count} {done.count === 1 ? 'resource' : 'resources'} to{' '}
            {courseName(done.courseId)}.
          </p>
          <Link
            to={`/admin/resources?course=${done.courseId ?? 'general'}`}
            className={`text-sm font-semibold underline underline-offset-4 hover:no-underline ${INK} ${FOCUS_RING} rounded`}
          >
            See them in Resources
          </Link>
        </Card>
      )}

      <Card className="space-y-4">
        <h2 className={`text-base font-semibold ${INK}`}>1. Where they go</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <AdminSelect
            id="bulk-course"
            label="Course"
            value={defaults.courseId ?? ''}
            onChange={(e) => setDefault('courseId', e.target.value || null)}
          >
            <option value="">General library (no course)</option>
            <CourseOptions courses={courses} />
          </AdminSelect>
          <AdminSelect
            id="bulk-category"
            label="Category"
            hint="Used when a row gives none."
            value={defaults.category}
            onChange={(e) => setDefault('category', e.target.value as Category)}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {CATEGORY_LABELS[c]}
              </option>
            ))}
          </AdminSelect>
          <AdminSelect
            id="bulk-language"
            label="Language"
            hint="Used when a row gives none."
            value={defaults.language}
            onChange={(e) => setDefault('language', e.target.value as Lang)}
          >
            {LANGUAGES.map((l) => (
              <option key={l.value} value={l.value}>
                {l.name}
              </option>
            ))}
          </AdminSelect>
          <div className="flex items-end pb-2">
            <AdminCheckbox
              id="bulk-published"
              label="Published"
              hint="Students see them right away."
              checked={defaults.isPublished}
              onChange={(e) => setDefault('isPublished', e.target.checked)}
            />
          </div>
        </div>
      </Card>

      <Card className="space-y-4">
        <h2 className={`text-base font-semibold ${INK}`}>2. The resources</h2>
        <Tabs
          ariaLabel="How to add the resources"
          value={source}
          onChange={(id) => {
            setSource(id as 'paste' | 'csv');
            setRows(null);
            setInputError(null);
          }}
          items={[
            { id: 'paste', label: 'Paste lines' },
            { id: 'csv', label: 'Upload CSV' },
          ]}
        />
        {source === 'paste' ? (
          <AdminTextarea
            id="bulk-paste"
            label="One resource per line"
            hint="“Title | URL”, or just the URL for YouTube (the title is fetched). Lines starting with # are skipped."
            rows={8}
            placeholder={PASTE_EXAMPLE}
            className="font-mono text-xs"
            value={pasted}
            onChange={(e) => {
              setPasted(e.target.value);
              setRows(null);
            }}
          />
        ) : (
          <div className="space-y-2">
            <label
              htmlFor="bulk-csv"
              className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#E7DDD5] p-6 text-center text-sm transition-colors hover:bg-[#F5EFEA] dark:border-[#38332F] dark:hover:bg-[#262320] ${INK}`}
            >
              <FileUp className="h-6 w-6" aria-hidden />
              <span className="font-medium">{csv ? csv.name : 'Choose a CSV file'}</span>
              <span className={`text-xs ${MUTED}`}>
                Columns: title, url, type, category, language, tags (tags split by ;). Title and url
                are required.
              </span>
            </label>
            <input
              id="bulk-csv"
              type="file"
              accept=".csv,text/csv"
              className="sr-only"
              onChange={(e) => void onFile(e)}
            />
          </div>
        )}
        {inputError && (
          <p role="alert" className="text-sm font-medium text-rose-700 dark:text-rose-400">
            {inputError}
          </p>
        )}
        <Button
          onClick={() => void check()}
          loading={checking}
          leftIcon={<ListChecks className="h-4 w-4" />}
        >
          Check rows
        </Button>
      </Card>

      {rows && (
        <Card className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className={`text-base font-semibold ${INK}`}>3. Preview</h2>
              <p className={`text-sm ${MUTED}`} aria-live="polite">
                {ready.length} ready
                {withProblems ? `, ${withProblems} with problems (skipped)` : ''}. They go to{' '}
                {courseName(defaults.courseId)}
                {defaults.isPublished ? ', published' : ', unpublished'}.
              </p>
            </div>
            <Button
              onClick={() => void runImport()}
              loading={importing}
              disabled={!ready.length}
              leftIcon={<Upload className="h-4 w-4" />}
            >
              Import {ready.length} {ready.length === 1 ? 'resource' : 'resources'}
            </Button>
          </div>

          {rows.length === 0 ? (
            <p className={`text-sm ${MUTED}`}>Every row was removed.</p>
          ) : (
            <ul className="divide-y divide-[#ECE4DD] dark:divide-[#2E2A27]">
              {rows.map((row) => {
                const ok = row.errors.length === 0;
                return (
                  <li
                    key={row.line}
                    className="grid gap-2 py-3 sm:grid-cols-[3.5rem_5.5rem_1fr_auto] sm:items-start"
                  >
                    <span className={`pt-2.5 text-xs tabular-nums ${MUTED}`}>Line {row.line}</span>
                    <div className="flex flex-wrap gap-1 pt-1.5 sm:block sm:space-y-1">
                      <TypeBadge type={row.input.type} />
                      <Badge tone="slate">{CATEGORY_LABELS[row.input.category]}</Badge>
                    </div>
                    <div className="min-w-0 space-y-1">
                      <input
                        aria-label={`Title, line ${row.line}`}
                        value={row.input.title}
                        placeholder="Title"
                        onChange={(e) => editTitle(row.line, e.target.value)}
                        className={`${FIELD_CLASSES} ${ok ? 'border-transparent' : 'border-rose-600 dark:border-rose-400'}`}
                      />
                      <p className={`truncate text-xs ${MUTED}`} dir="ltr" title={row.input.url}>
                        {row.input.url || '(no link)'}
                        {row.input.source && ` · ${row.input.source}`}
                      </p>
                      {ok ? (
                        <p className="text-xs font-medium text-[#145B43] dark:text-[#6EE7B7]">
                          Ready
                        </p>
                      ) : (
                        <ul className="text-xs font-medium text-rose-700 dark:text-rose-400">
                          {row.errors.map((e) => (
                            <li key={e}>{e}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={`Remove line ${row.line}`}
                      onClick={() => removeRow(row.line)}
                      leftIcon={<Trash2 className="h-4 w-4" />}
                    >
                      <span className="sm:sr-only">Remove</span>
                    </Button>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      )}

      {checking && (
        <p className={`flex items-center gap-2 text-sm ${MUTED}`}>
          <Spinner size="sm" /> Checking links and fetching YouTube titles…
        </p>
      )}
    </div>
  );
}
