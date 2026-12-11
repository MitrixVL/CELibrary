// /admin/courses: every course by stage and semester. Add, edit, reorder, publish, delete.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from 'lucide-react';
import { SEMESTERS, STAGES } from '../../config';
import CourseFormModal from '../../components/admin/CourseFormModal';
import { AdminPageHeader } from '../../components/admin/AdminUi';
import { Badge, Button, Card, Modal, Spinner, useToast } from '../../components/ui';
import {
  deleteCourse,
  listCourses,
  reorderCourses,
  setCoursePublished,
  type AdminCourse,
} from '../../lib/admin';
import type { Stage } from '../../types';

const MUTED = 'text-[#6C6560] dark:text-[#B5AEA8]';

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

type Editing = { course: AdminCourse | null; stage: Stage; semester: 1 | 2 };

export default function CoursesPage() {
  const { showToast } = useToast();
  const [courses, setCourses] = useState<AdminCourse[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [editing, setEditing] = useState<Editing | null>(null);
  const [deleting, setDeleting] = useState<AdminCourse | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(() => {
    listCourses()
      .then((list) => {
        setCourses(list);
        setLoadError(null);
      })
      .catch((e: Error) => setLoadError(e.message));
  }, []);

  useEffect(load, [load]);

  const groups = useMemo(
    () =>
      STAGES.flatMap((stage) =>
        SEMESTERS.map((semester) => ({
          stage: stage.value,
          semester,
          title: `${stage.name} · Semester ${semester}`,
          courses: (courses ?? []).filter(
            (c) => c.stage === stage.value && c.semester === semester,
          ),
        })),
      ),
    [courses],
  );

  const nextSortOrder = useCallback(
    (stage: Stage, semester: 1 | 2) =>
      Math.max(
        0,
        ...(courses ?? [])
          .filter((c) => c.stage === stage && c.semester === semester)
          .map((c) => c.sortOrder),
      ) + 1,
    [courses],
  );

  /** Runs one change, then reloads the list; errors become a toast. */
  async function run(key: string, action: () => Promise<void>, success: string) {
    setBusy(key);
    try {
      await action();
      showToast(success, 'success');
    } catch (e) {
      showToast((e as Error).message, 'error', 8000);
    } finally {
      setBusy(null);
      load();
    }
  }

  function move(group: AdminCourse[], index: number, by: -1 | 1) {
    const order = group.map((c) => c.id);
    [order[index], order[index + by]] = [order[index + by], order[index]];
    // Show the new order at once; the reload after saving confirms it.
    setCourses((list) =>
      (list ?? [])
        .map((c) => (order.includes(c.id) ? { ...c, sortOrder: order.indexOf(c.id) + 1 } : c))
        .sort((a, b) => a.stage - b.stage || a.semester - b.semester || a.sortOrder - b.sortOrder),
    );
    void run(`move-${group[index].id}`, () => reorderCourses(order), 'Order saved.');
  }

  if (loadError) {
    return (
      <div className="space-y-3" role="alert">
        <p className="text-sm text-rose-700 dark:text-rose-400">
          Could not load the courses: {loadError}
        </p>
        <Button variant="secondary" onClick={load}>
          Try again
        </Button>
      </div>
    );
  }

  if (!courses) return <Spinner label="Loading courses" />;

  return (
    <div>
      <AdminPageHeader
        title="Courses"
        actions={
          <Button
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => setEditing({ course: null, stage: 1, semester: 1 })}
          >
            Add course
          </Button>
        }
      />
      <p className={`-mt-4 mb-6 text-sm ${MUTED}`}>
        {plural(courses.length, 'course', 'courses')},{' '}
        {courses.filter((c) => !c.isPublished).length} unpublished. Students only see published
        courses.
      </p>

      <div className="space-y-8">
        {groups.map((group) => (
          <section key={group.title} aria-labelledby={`g-${group.stage}-${group.semester}`}>
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 id={`g-${group.stage}-${group.semester}`} className="text-base font-semibold">
                {group.title}
              </h2>
              <Button
                variant="ghost"
                leftIcon={<Plus className="h-4 w-4" />}
                onClick={() =>
                  setEditing({ course: null, stage: group.stage, semester: group.semester })
                }
              >
                Add here
              </Button>
            </div>

            {group.courses.length === 0 ? (
              <p className={`text-sm ${MUTED}`}>No courses yet.</p>
            ) : (
              <ul className="space-y-2">
                {group.courses.map((c, i) => (
                  <li key={c.id}>
                    <Card
                      accent={c.color}
                      padding="sm"
                      className="flex flex-col gap-3 lg:flex-row lg:items-center"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium">{c.title}</span>
                          {c.code && <Badge>{c.code}</Badge>}
                          {!c.isPublished && <Badge tone="amber">Unpublished</Badge>}
                        </div>
                        <p className={`mt-0.5 break-words text-sm lg:truncate ${MUTED}`}>
                          /course/{c.slug} · {plural(c.counts.video, 'video', 'videos')},{' '}
                          {plural(c.counts.pdf, 'PDF', 'PDFs')},{' '}
                          {plural(c.counts.link, 'link', 'links')}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-1">
                        <Button
                          variant="ghost"
                          aria-label={`Move ${c.title} up`}
                          className="w-11 px-0!"
                          disabled={i === 0 || !!busy}
                          onClick={() => move(group.courses, i, -1)}
                        >
                          <ArrowUp className="h-4 w-4" aria-hidden="true" />
                        </Button>
                        <Button
                          variant="ghost"
                          aria-label={`Move ${c.title} down`}
                          className="w-11 px-0!"
                          disabled={i === group.courses.length - 1 || !!busy}
                          onClick={() => move(group.courses, i, 1)}
                        >
                          <ArrowDown className="h-4 w-4" aria-hidden="true" />
                        </Button>
                        <Button
                          variant="secondary"
                          loading={busy === `publish-${c.id}`}
                          disabled={!!busy}
                          onClick={() =>
                            void run(
                              `publish-${c.id}`,
                              () => setCoursePublished(c.id, !c.isPublished),
                              c.isPublished
                                ? `"${c.title}" is hidden from students.`
                                : `"${c.title}" is visible to students.`,
                            )
                          }
                        >
                          {c.isPublished ? 'Unpublish' : 'Publish'}
                        </Button>
                        <Button
                          variant="secondary"
                          leftIcon={<Pencil className="h-4 w-4" />}
                          className="max-sm:w-11 max-sm:px-0! max-sm:gap-0!"
                          onClick={() =>
                            setEditing({ course: c, stage: c.stage, semester: c.semester })
                          }
                        >
                          <span className="sr-only sm:not-sr-only">Edit</span>
                        </Button>
                        <Button
                          variant="ghost"
                          aria-label={`Delete ${c.title}`}
                          className="w-11 px-0!"
                          disabled={!!busy}
                          onClick={() => setDeleting(c)}
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </Button>
                      </div>
                    </Card>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      {editing && (
        <CourseFormModal
          course={editing.course}
          defaults={{ stage: editing.stage, semester: editing.semester }}
          nextSortOrder={nextSortOrder}
          onClose={() => setEditing(null)}
          onSaved={(message) => {
            setEditing(null);
            showToast(message, 'success');
            load();
          }}
        />
      )}

      {deleting && (
        <DeleteCourseModal
          course={deleting}
          busy={!!busy}
          onClose={() => setDeleting(null)}
          onDelete={() =>
            void run(
              `delete-${deleting.id}`,
              () => deleteCourse(deleting.id),
              `Deleted "${deleting.title}".`,
            ).then(() => setDeleting(null))
          }
          onUnpublish={() =>
            void run(
              `publish-${deleting.id}`,
              () => setCoursePublished(deleting.id, false),
              `"${deleting.title}" is hidden from students.`,
            ).then(() => setDeleting(null))
          }
        />
      )}
    </div>
  );
}

function DeleteCourseModal({
  course,
  busy,
  onClose,
  onDelete,
  onUnpublish,
}: {
  course: AdminCourse;
  busy: boolean;
  onClose: () => void;
  onDelete: () => void;
  onUnpublish: () => void;
}) {
  const blocked = course.counts.total > 0;
  return (
    <Modal
      open
      onClose={onClose}
      title={blocked ? `${course.title} can't be deleted` : `Delete ${course.title}?`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {blocked ? 'Close' : 'Cancel'}
          </Button>
          {blocked ? (
            course.isPublished && (
              <Button loading={busy} onClick={onUnpublish}>
                Unpublish instead
              </Button>
            )
          ) : (
            <Button loading={busy} onClick={onDelete}>
              Delete course
            </Button>
          )}
        </>
      }
    >
      <p className="text-sm">
        {blocked
          ? `It still has ${plural(course.counts.total, 'resource', 'resources')}. Move or delete them on the Resources page first${
              course.isPublished ? ', or unpublish the course so students no longer see it.' : '.'
            }`
          : 'This removes the course for good. It cannot be undone.'}
      </p>
    </Modal>
  );
}
