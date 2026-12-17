// Add or edit a course (/admin/courses). Opened fresh each time, so it starts from its props.
import { useState, type FormEvent } from 'react';
import { COURSE_COLORS, STAGES, type CourseColor } from '../../config';
import type { AdminCourse } from '../../lib/admin';
import { createCourse, isSlugTaken, updateCourse } from '../../lib/admin';
import {
  emptyCourse,
  slugify,
  validateCourse,
  type CourseErrors,
  type CourseInput,
} from '../../lib/courseForm';
import type { Stage } from '../../types';
import { Badge, Button, Input, Modal } from '../ui';
import { AdminCheckbox, AdminSelect, AdminTextarea } from './AdminUi';

interface Props {
  /** The course to edit; null to add a new one. */
  course: AdminCourse | null;
  /** Stage and semester for a new course. */
  defaults: { stage: Stage; semester: 1 | 2 };
  /** The sort_order a course gets when it joins the end of a semester. */
  nextSortOrder: (stage: Stage, semester: 1 | 2) => number;
  onClose: () => void;
  onSaved: (message: string) => void;
}

function fromCourse(c: AdminCourse): CourseInput {
  return {
    title: c.title,
    slug: c.slug,
    code: c.code ?? '',
    stage: c.stage,
    semester: c.semester,
    description: c.description,
    instructor: c.instructor ?? '',
    prefinal: c.prefinalWeight === null ? '' : String(c.prefinalWeight),
    color: c.color,
    isPublished: c.isPublished,
  };
}

const FORM_ID = 'course-form';

export default function CourseFormModal({
  course,
  defaults,
  nextSortOrder,
  onClose,
  onSaved,
}: Props) {
  const [values, setValues] = useState<CourseInput>(() =>
    course ? fromCourse(course) : emptyCourse(defaults.stage, defaults.semester),
  );
  // A new course's slug follows its title until the admin edits the slug.
  const [slugTouched, setSlugTouched] = useState(!!course);
  const [errors, setErrors] = useState<CourseErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  /** Changes fields and clears their old error messages. */
  function update(changes: Partial<CourseInput>) {
    setValues((v) => ({ ...v, ...changes }));
    setErrors((e) => {
      const next = { ...e };
      for (const key of Object.keys(changes)) delete next[key as keyof CourseInput];
      return next;
    });
  }

  const set = <K extends keyof CourseInput>(key: K, value: CourseInput[K]) =>
    update({ [key]: value } as Partial<CourseInput>);

  function onTitle(title: string) {
    update(slugTouched ? { title } : { title, slug: slugify(title) });
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    const found = validateCourse(values);
    setErrors(found);
    if (Object.keys(found).length) return;

    setSaving(true);
    try {
      if (await isSlugTaken(values.slug, course?.id)) {
        setErrors({ slug: 'Another course already uses this slug.' });
        return;
      }
      if (course) {
        const moved = course.stage !== values.stage || course.semester !== values.semester;
        await updateCourse(
          course.id,
          values,
          moved ? nextSortOrder(values.stage, values.semester) : undefined,
        );
        onSaved(`Saved "${values.title.trim()}".`);
      } else {
        await createCourse(values, nextSortOrder(values.stage, values.semester));
        onSaved(`Added "${values.title.trim()}".`);
      }
    } catch (err) {
      setFormError((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title={course ? `Edit ${course.title}` : 'Add a course'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form={FORM_ID} loading={saving}>
            {course ? 'Save changes' : 'Add course'}
          </Button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={onSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Input
            label="Title"
            required
            value={values.title}
            error={errors.title}
            maxLength={150}
            onChange={(e) => onTitle(e.target.value)}
          />
        </div>
        <Input
          label="Slug"
          required
          value={values.slug}
          error={errors.slug}
          hint={`Web address: /course/${values.slug || '…'}`}
          maxLength={80}
          autoCapitalize="none"
          spellCheck={false}
          onChange={(e) => {
            setSlugTouched(true);
            set('slug', e.target.value.toLowerCase().replace(/\s+/g, '-'));
          }}
        />
        <Input
          label="Course code"
          value={values.code}
          error={errors.code}
          hint="Optional, as the department writes it."
          maxLength={30}
          onChange={(e) => set('code', e.target.value)}
        />
        <AdminSelect
          label="Stage"
          value={values.stage}
          error={errors.stage}
          onChange={(e) => set('stage', Number(e.target.value) as Stage)}
        >
          {STAGES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.name}
            </option>
          ))}
        </AdminSelect>
        <AdminSelect
          label="Semester"
          value={values.semester}
          error={errors.semester}
          onChange={(e) => set('semester', Number(e.target.value) as 1 | 2)}
        >
          <option value={1}>Semester 1</option>
          <option value={2}>Semester 2</option>
        </AdminSelect>
        <Input
          label="Instructor"
          value={values.instructor}
          error={errors.instructor}
          hint="Optional."
          maxLength={100}
          onChange={(e) => set('instructor', e.target.value)}
        />
        <Input
          label="Pre-final %"
          inputMode="numeric"
          value={values.prefinal}
          error={errors.prefinal}
          hint={
            /^\d{1,3}$/.test(values.prefinal.trim()) && Number(values.prefinal) <= 100
              ? `Final exam: ${100 - Number(values.prefinal)}%.`
              : 'Share of the grade before the final exam, e.g. 50. Empty if not known.'
          }
          maxLength={3}
          onChange={(e) => set('prefinal', e.target.value)}
        />
        <div className="space-y-2">
          <AdminSelect
            label="Colour"
            value={values.color}
            error={errors.color}
            onChange={(e) => set('color', e.target.value as CourseColor)}
          >
            {COURSE_COLORS.map((c) => (
              <option key={c} value={c}>
                {c[0].toUpperCase() + c.slice(1)}
              </option>
            ))}
          </AdminSelect>
          <Badge tone={values.color}>Preview: {values.title.trim() || 'Course'}</Badge>
        </div>
        <div className="sm:col-span-2">
          <AdminTextarea
            label="Description"
            value={values.description}
            error={errors.description}
            hint="One or two sentences students see on the course page."
            maxLength={2000}
            rows={3}
            onChange={(e) => set('description', e.target.value)}
          />
        </div>
        <div className="sm:col-span-2">
          <AdminCheckbox
            label="Published"
            hint="Students see published courses only."
            checked={values.isPublished}
            onChange={(e) => set('isPublished', e.target.checked)}
          />
        </div>
        {formError && (
          <p
            role="alert"
            className="text-sm font-medium text-rose-700 sm:col-span-2 dark:text-rose-400"
          >
            {formError}
          </p>
        )}
      </form>
    </Modal>
  );
}
