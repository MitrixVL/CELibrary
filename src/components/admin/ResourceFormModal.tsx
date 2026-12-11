// Add or edit a resource (/admin/resources). A link or an uploaded PDF; YouTube links fill in
// their title and channel. Opened fresh each time, so it starts from its props.
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Eye, Link2, Upload as UploadIcon } from 'lucide-react';
import { CATEGORIES, RESOURCE_TYPES } from '../../config';
import {
  createResource,
  fetchYouTubeInfo,
  pdfUrl,
  removePdfs,
  updateResource,
  uploadPdf,
  type AdminCourse,
  type AdminResource,
  type Upload,
} from '../../lib/admin';
import { detectResourceType } from '../../lib/media';
import {
  CATEGORY_LABELS,
  LANGUAGES,
  TYPE_LABELS,
  checkPdfFile,
  emptyResource,
  fileNameFromPath,
  pdfPath,
  titleFromFileName,
  validateResource,
  type ResourceErrors,
  type ResourceInput,
} from '../../lib/resourceForm';
import type { Category, Lang, Resource, ResourceType } from '../../types';
import { ResourceViewerModal } from '../resource';
import { Button, Chip, Input, Modal } from '../ui';
import { AdminCheckbox, AdminSelect, AdminTextarea, CourseOptions } from './AdminUi';
import { INK } from './adminStyles';
import PdfDropzone, { type UploadState } from './PdfDropzone';
import TagInput from './TagInput';

interface Props {
  /** The resource to edit; null to add a new one. */
  resource: AdminResource | null;
  courses: AdminCourse[];
  /** Starting values for a new resource (e.g. from a suggestion). */
  initial?: Partial<ResourceInput>;
  /** Hide "Save and add another" (e.g. when adding one suggestion). */
  single?: boolean;
  onClose: () => void;
  /** Called after every save; the form stays open after "Save and add another". */
  onSaved: (message: string) => void;
}

function fromResource(r: AdminResource): ResourceInput {
  return {
    courseId: r.courseId,
    title: r.title,
    url: r.url ?? '',
    filePath: r.filePath,
    type: r.type,
    category: r.category,
    language: r.language,
    tags: r.tags,
    source: r.source ?? '',
    description: r.description ?? '',
    isPublished: r.isPublished,
  };
}

const FORM_ID = 'resource-form';
const URL_FIELD_ID = 'resource-url';

export default function ResourceFormModal({
  resource,
  courses,
  initial,
  single,
  onClose,
  onSaved,
}: Props) {
  const originalFile = resource?.filePath ?? null;
  const [values, setValues] = useState<ResourceInput>(() =>
    resource ? fromResource(resource) : { ...emptyResource(), ...initial },
  );
  const [mode, setMode] = useState<'link' | 'file'>(originalFile ? 'file' : 'link');
  const [errors, setErrors] = useState<ResourceErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [upload, setUpload] = useState<UploadState | null>(null);
  const [lookingUp, setLookingUp] = useState(false);
  const [preview, setPreview] = useState<Resource | null>(null);

  const uploadRef = useRef<Upload | null>(null);
  /** Files uploaded in this form and not saved yet: removed if the form is left without saving. */
  const pendingFiles = useRef<string[]>([]);
  const lastLookup = useRef('');

  // Leaving without saving: stop the upload and remove files nobody will link to.
  useEffect(() => {
    const pending = pendingFiles;
    const current = uploadRef;
    return () => {
      current.current?.cancel();
      if (pending.current.length) void removePdfs(pending.current).catch(() => undefined);
      pending.current = [];
    };
  }, []);

  /** Changes fields and clears their old error messages. */
  function update(changes: Partial<ResourceInput>) {
    setValues((v) => ({ ...v, ...changes }));
    setErrors((e) => {
      const next = { ...e };
      for (const key of Object.keys(changes)) delete next[key as keyof ResourceInput];
      return next;
    });
  }

  const set = <K extends keyof ResourceInput>(key: K, value: ResourceInput[K]) =>
    update({ [key]: value } as Partial<ResourceInput>);

  /** A link was pasted or typed: pick its type, and ask YouTube for the title and channel. */
  function onUrlEntered(raw: string) {
    const url = raw.trim();
    if (!url || url === lastLookup.current) return;
    lastLookup.current = url;
    const type = detectResourceType(url);
    update({ type });
    if (type !== 'video') return;
    setLookingUp(true);
    void fetchYouTubeInfo(url).then((info) => {
      if (lastLookup.current !== url) return;
      setLookingUp(false);
      if (!info) return;
      setValues((v) => ({
        ...v,
        title: v.title.trim() ? v.title : info.title,
        source: v.source.trim() ? v.source : info.source,
      }));
      setErrors((e) => ({ ...e, title: undefined }));
    });
  }

  function switchMode(next: 'link' | 'file') {
    if (next === mode) return;
    setMode(next);
    if (next === 'link') {
      uploadRef.current?.cancel();
      uploadRef.current = null;
      setUpload(null);
      update({ filePath: null, type: values.url ? detectResourceType(values.url) : 'link' });
    } else {
      update({ filePath: originalFile, type: 'pdf' });
    }
  }

  function onFile(file: File) {
    const problem = checkPdfFile(file);
    if (problem) {
      setErrors((e) => ({ ...e, filePath: problem }));
      return;
    }
    uploadRef.current?.cancel();
    const slug = courses.find((c) => c.id === values.courseId)?.slug ?? null;
    const path = pdfPath(slug, crypto.randomUUID(), file.name);
    setErrors((e) => ({ ...e, filePath: undefined }));
    setUpload({ name: file.name, size: file.size, progress: 0, status: 'uploading' });
    const job = uploadPdf(file, path, (progress) =>
      setUpload((u) => (u && u.status === 'uploading' ? { ...u, progress } : u)),
    );
    uploadRef.current = job;
    job.promise
      .then(() => {
        pendingFiles.current.push(path);
        if (uploadRef.current !== job) return;
        uploadRef.current = null;
        setUpload((u) => (u ? { ...u, progress: 1, status: 'done' } : u));
        setValues((v) => ({
          ...v,
          filePath: path,
          type: 'pdf',
          title: v.title.trim() ? v.title : titleFromFileName(file.name),
        }));
        setErrors((e) => ({ ...e, filePath: undefined, title: undefined, type: undefined }));
      })
      .catch((error: Error) => {
        if (uploadRef.current !== job) return;
        uploadRef.current = null;
        setUpload((u) => (u ? { ...u, status: 'error', error: error.message } : u));
      });
  }

  function cancelUpload() {
    uploadRef.current?.cancel();
    uploadRef.current = null;
    setUpload(null);
  }

  function removeUpload() {
    setUpload(null);
    update({ filePath: originalFile });
  }

  function currentInput(): ResourceInput {
    return mode === 'link' ? { ...values, filePath: null } : values;
  }

  function buildPreview(): Resource {
    const input = currentInput();
    const course = courses.find((c) => c.id === input.courseId) ?? null;
    return {
      id: resource?.id ?? 'preview',
      courseId: input.courseId,
      courseSlug: course?.slug ?? null,
      courseTitle: course?.title ?? null,
      type: input.filePath ? 'pdf' : input.type,
      category: input.category,
      title: input.title.trim() || 'Untitled',
      description: input.description.trim() || null,
      url: input.filePath ? null : input.url.trim() || null,
      fileUrl: input.filePath ? pdfUrl(input.filePath) : null,
      language: input.language,
      tags: input.tags,
      source: input.source.trim() || null,
      sortOrder: 0,
      isPublished: input.isPublished,
      openCount: 0,
      createdAt: new Date().toISOString(),
    };
  }

  async function submit(another: boolean) {
    setFormError(null);
    if (upload?.status === 'uploading') {
      setFormError('Wait for the upload to finish.');
      return;
    }
    const input = currentInput();
    const found = validateResource(input);
    if (mode === 'file' && !input.filePath) {
      delete found.url;
      found.filePath = 'Choose a PDF to upload.';
    }
    if (Object.keys(found).length) {
      setErrors(found);
      return;
    }
    setSaving(true);
    try {
      if (resource) await updateResource(resource.id, input);
      else await createResource(input);

      // Files replaced or abandoned in this form are no longer used by anything.
      const unused = pendingFiles.current.filter((p) => p !== input.filePath);
      if (originalFile && originalFile !== input.filePath) unused.push(originalFile);
      pendingFiles.current = [];
      if (unused.length) void removePdfs(unused).catch(() => undefined);

      const title = input.title.trim();
      onSaved(resource ? `Saved “${title}”.` : `Added “${title}”.`);
      if (another) {
        setValues({
          ...emptyResource(input.courseId, input.category),
          language: input.language,
        });
        setMode('link');
        setUpload(null);
        setErrors({});
        lastLookup.current = '';
        document.getElementById(URL_FIELD_ID)?.focus();
      } else {
        onClose();
      }
    } catch (e) {
      setFormError((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void submit(false);
  }

  const canPreview = mode === 'file' ? !!values.filePath : !!values.url.trim();
  const busy = saving || upload?.status === 'uploading';

  return (
    <>
      <Modal
        open={!preview}
        onClose={onClose}
        title={resource ? 'Edit resource' : 'Add resource'}
        size="xl"
        footer={
          <>
            <Button variant="ghost" onClick={onClose} disabled={saving}>
              Cancel
            </Button>
            <Button
              variant="secondary"
              onClick={() => setPreview(buildPreview())}
              disabled={!canPreview}
              leftIcon={<Eye className="h-4 w-4" />}
            >
              Preview
            </Button>
            {!resource && !single && (
              <Button variant="secondary" onClick={() => void submit(true)} disabled={busy}>
                Save and add another
              </Button>
            )}
            <Button type="submit" form={FORM_ID} loading={saving} disabled={busy}>
              {resource ? 'Save changes' : 'Add resource'}
            </Button>
          </>
        }
      >
        <form id={FORM_ID} onSubmit={onSubmit} noValidate className="grid gap-5 sm:grid-cols-6">
          <div className="sm:col-span-6">
            <AdminSelect
              label="Course"
              value={values.courseId ?? ''}
              onChange={(e) => set('courseId', e.target.value || null)}
            >
              <option value="">General library (no course)</option>
              <CourseOptions courses={courses} />
            </AdminSelect>
          </div>

          <fieldset className="space-y-3 sm:col-span-6">
            <legend className={`mb-1.5 text-sm font-medium ${INK}`}>Link or file</legend>
            <div className="flex flex-wrap gap-2">
              <Chip
                selected={mode === 'link'}
                onClick={() => switchMode('link')}
                icon={<Link2 className="h-4 w-4" />}
              >
                Paste a link
              </Chip>
              <Chip
                selected={mode === 'file'}
                onClick={() => switchMode('file')}
                icon={<UploadIcon className="h-4 w-4" />}
              >
                Upload a PDF
              </Chip>
            </div>
            {mode === 'link' ? (
              <Input
                id={URL_FIELD_ID}
                label="Link"
                type="url"
                inputMode="url"
                required
                placeholder="https://"
                value={values.url}
                error={errors.url}
                hint={
                  lookingUp
                    ? 'Getting the title and channel from YouTube…'
                    : 'A YouTube video or playlist, a Google Drive PDF, a .pdf link or any website.'
                }
                onChange={(e) => set('url', e.target.value)}
                onPaste={(e) => {
                  if (!values.url.trim()) onUrlEntered(e.clipboardData.getData('text'));
                }}
                onBlur={(e) => onUrlEntered(e.target.value)}
              />
            ) : (
              <PdfDropzone
                upload={upload}
                existing={
                  values.filePath
                    ? { name: fileNameFromPath(values.filePath), url: pdfUrl(values.filePath) }
                    : null
                }
                error={errors.filePath}
                onFile={onFile}
                onCancel={cancelUpload}
                onRemove={removeUpload}
              />
            )}
          </fieldset>

          <div className="sm:col-span-6">
            <Input
              label="Title"
              required
              maxLength={200}
              value={values.title}
              error={errors.title}
              onChange={(e) => set('title', e.target.value)}
            />
          </div>

          <div className="sm:col-span-2">
            <AdminSelect
              label="Type"
              value={mode === 'file' ? 'pdf' : values.type}
              disabled={mode === 'file'}
              error={errors.type}
              hint={mode === 'file' ? 'Uploads are always PDFs.' : 'Set from the link.'}
              onChange={(e) => set('type', e.target.value as ResourceType)}
            >
              {RESOURCE_TYPES.map((t) => (
                <option key={t} value={t}>
                  {TYPE_LABELS[t]}
                </option>
              ))}
            </AdminSelect>
          </div>
          <div className="sm:col-span-2">
            <AdminSelect
              label="Category"
              value={values.category}
              error={errors.category}
              onChange={(e) => set('category', e.target.value as Category)}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {CATEGORY_LABELS[c]}
                </option>
              ))}
            </AdminSelect>
          </div>
          <div className="sm:col-span-2">
            <AdminSelect
              label="Language"
              value={values.language}
              error={errors.language}
              onChange={(e) => set('language', e.target.value as Lang)}
            >
              {LANGUAGES.map((l) => (
                <option key={l.value} value={l.value}>
                  {l.name}
                </option>
              ))}
            </AdminSelect>
          </div>

          <div className="sm:col-span-3">
            <Input
              label="Source"
              maxLength={150}
              value={values.source}
              error={errors.source}
              hint="Channel, author or website, e.g. Professor Leonard."
              onChange={(e) => set('source', e.target.value)}
            />
          </div>
          <div className="sm:col-span-3">
            <TagInput
              label="Tags"
              tags={values.tags}
              error={errors.tags}
              onChange={(tags) => set('tags', tags)}
            />
          </div>

          <div className="sm:col-span-6">
            <AdminTextarea
              label="Description"
              maxLength={2000}
              value={values.description}
              error={errors.description}
              hint="Optional. What it covers, which chapters, which year."
              onChange={(e) => set('description', e.target.value)}
            />
          </div>

          <div className="sm:col-span-6">
            <AdminCheckbox
              label="Published"
              hint="Students only see published resources."
              checked={values.isPublished}
              onChange={(e) => set('isPublished', e.target.checked)}
            />
          </div>

          {formError && (
            <p
              role="alert"
              className="text-sm font-medium text-rose-700 sm:col-span-6 dark:text-rose-400"
            >
              {formError}
            </p>
          )}
        </form>
      </Modal>

      <ResourceViewerModal resource={preview} onClose={() => setPreview(null)} />
    </>
  );
}
