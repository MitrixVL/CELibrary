// /suggest: students send a link for the admins to review (api.submitSuggestion).
// ?course=<slug> picks the course in advance (the "Suggest" button on an empty course page).
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router';
import { CheckCircle2, Info, Send } from 'lucide-react';
import { STAGES } from '../config';
import { t } from '../i18n';
import { ApiError, getCourses, submitSuggestion } from '../lib/api';
import {
  OTHER_COURSE,
  SUGGESTION_LIMITS,
  emptySuggestion,
  validateSuggestion,
  type SuggestionErrors,
  type SuggestionInput,
} from '../lib/suggestionForm';
import type { Course } from '../types';
import { Breadcrumb, Layout } from '../components/layout';
import { Button, Card, Input, Select, Textarea } from '../components/ui';

export default function SuggestPage() {
  const [searchParams] = useSearchParams();
  const wantedSlug = searchParams.get('course');
  const [courses, setCourses] = useState<Course[]>([]);
  const [values, setValues] = useState<SuggestionInput>(emptySuggestion);
  const [honeypot, setHoneypot] = useState('');
  const [errors, setErrors] = useState<SuggestionErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    let active = true;
    getCourses()
      .then((list) => {
        if (!active) return;
        setCourses(list);
        const wanted = wantedSlug ? list.find((c) => c.slug === wantedSlug) : undefined;
        if (wanted) setValues((v) => (v.course ? v : { ...v, course: wanted.id }));
      })
      .catch(() => active && setCourses([]));
    return () => {
      active = false;
    };
  }, [wantedSlug]);

  useEffect(() => {
    if (sent) successRef.current?.focus();
  }, [sent]);

  function set<K extends keyof SuggestionInput>(key: K, value: SuggestionInput[K]) {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    const found = validateSuggestion(values);
    if (Object.values(found).some(Boolean)) {
      setErrors(found);
      setFormError(t('suggest.errorFix'));
      // Move to the first field that needs fixing.
      requestAnimationFrame(() =>
        formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(),
      );
      return;
    }
    setSending(true);
    try {
      const isCourse = values.course && values.course !== OTHER_COURSE;
      await submitSuggestion({
        name: values.name,
        courseId: isCourse ? values.course : undefined,
        courseText: values.course === OTHER_COURSE ? values.courseText : undefined,
        title: values.title,
        url: values.url,
        note: values.note,
        website: honeypot,
      });
      setSent(true);
    } catch (err) {
      setFormError(t(err instanceof ApiError ? err.key : 'errors.generic'));
    } finally {
      setSending(false);
    }
  }

  function startAgain() {
    setValues(emptySuggestion(values.course === OTHER_COURSE ? '' : values.course));
    setErrors({});
    setFormError(null);
    setSent(false);
  }

  const err = (key: keyof SuggestionInput) => (errors[key] ? t(errors[key]) : undefined);
  const noteLength = values.note.trim().length;

  return (
    <Layout title={t('suggest.pageTitle')} description={t('suggest.subtitle')}>
      <div className="mx-auto max-w-2xl space-y-6 px-4 py-8 sm:py-10">
        <Breadcrumb items={[{ label: t('nav.home'), to: '/' }, { label: t('suggest.title') }]} />

        {sent ? (
          <Card padding="lg" className="space-y-4 text-center">
            <CheckCircle2
              className="mx-auto h-12 w-12 text-[#145B43] dark:text-[#6EE7B7]"
              aria-hidden="true"
            />
            <h1
              ref={successRef}
              tabIndex={-1}
              className="text-2xl font-bold tracking-tight text-[#111111] focus:outline-none dark:text-[#F7F4F1]"
            >
              {t('suggest.successTitle')}
            </h1>
            <p className="text-sm leading-relaxed text-[#6C6560] dark:text-[#B5AEA8]">
              {t('suggest.successDescription')}
            </p>
            <div className="flex flex-wrap justify-center gap-2 pt-2">
              <Button onClick={startAgain}>{t('suggest.another')}</Button>
              <Link
                to="/"
                className="inline-flex min-h-11 items-center justify-center rounded-full border border-[#E7DDD5] bg-[#F5EFEA] px-5 text-sm font-medium text-[#111111] transition-colors hover:bg-[#ECE3DB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] dark:border-[#38332F] dark:bg-[#262320] dark:text-[#F7F4F1] dark:hover:bg-[#322E2A] dark:focus-visible:ring-[#F5EFEA]"
              >
                {t('suggest.backHome')}
              </Link>
            </div>
          </Card>
        ) : (
          <>
            <header className="space-y-2">
              <h1 className="text-2xl font-bold tracking-tight text-[#111111] sm:text-3xl dark:text-[#F7F4F1]">
                {t('suggest.title')}
              </h1>
              <p className="text-sm leading-relaxed text-[#6C6560] dark:text-[#B5AEA8]">
                {t('suggest.subtitle')}
              </p>
            </header>

            <Card padding="lg">
              <form
                ref={formRef}
                onSubmit={onSubmit}
                noValidate
                aria-label={t('suggest.formLabel')}
                className="space-y-5"
              >
                <Input
                  label={t('suggest.titleLabel')}
                  required
                  maxLength={SUGGESTION_LIMITS.title}
                  placeholder={t('suggest.titlePlaceholder')}
                  value={values.title}
                  error={err('title')}
                  onChange={(e) => set('title', e.target.value)}
                />
                <Input
                  label={t('suggest.urlLabel')}
                  required
                  type="url"
                  inputMode="url"
                  dir="ltr"
                  placeholder="https://"
                  maxLength={SUGGESTION_LIMITS.url}
                  value={values.url}
                  error={err('url')}
                  hint={t('suggest.urlHint')}
                  onChange={(e) => set('url', e.target.value)}
                />
                <Select
                  label={t('suggest.courseLabel')}
                  hint={t('suggest.courseHint')}
                  value={values.course}
                  onChange={(e) => set('course', e.target.value)}
                >
                  <option value="">{t('suggest.courseNone')}</option>
                  {STAGES.map((stage) => {
                    const group = courses.filter((c) => c.stage === stage.value);
                    if (!group.length) return null;
                    return (
                      <optgroup key={stage.value} label={t(`stages.${stage.value}`)}>
                        {group.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.title}
                          </option>
                        ))}
                      </optgroup>
                    );
                  })}
                  <option value={OTHER_COURSE}>{t('suggest.courseOther')}</option>
                </Select>
                {values.course === OTHER_COURSE && (
                  <Input
                    label={t('suggest.courseTextLabel')}
                    maxLength={SUGGESTION_LIMITS.courseText}
                    placeholder={t('suggest.courseTextPlaceholder')}
                    value={values.courseText}
                    error={err('courseText')}
                    onChange={(e) => set('courseText', e.target.value)}
                  />
                )}
                <Textarea
                  label={t('suggest.noteLabel')}
                  hint={t('suggest.noteHint')}
                  value={values.note}
                  error={err('note')}
                  aside={
                    <span
                      className={`text-xs tabular-nums ${
                        noteLength > SUGGESTION_LIMITS.note
                          ? 'font-semibold text-rose-700 dark:text-rose-400'
                          : 'text-[#6C6560] dark:text-[#A8A099]'
                      }`}
                    >
                      {t('suggest.noteCount', { count: noteLength, max: SUGGESTION_LIMITS.note })}
                    </span>
                  }
                  onChange={(e) => set('note', e.target.value)}
                />
                <Input
                  label={t('suggest.nameLabel')}
                  hint={t('suggest.nameHint')}
                  autoComplete="name"
                  maxLength={SUGGESTION_LIMITS.name}
                  value={values.name}
                  error={err('name')}
                  onChange={(e) => set('name', e.target.value)}
                />

                {/* Honeypot: hidden from people, filled in by bots. */}
                <div
                  aria-hidden="true"
                  className="absolute -start-[9999px] h-px w-px overflow-hidden"
                >
                  <label htmlFor="suggest-website">{t('suggest.honeypotLabel')}</label>
                  <input
                    id="suggest-website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </div>

                <p className="flex items-start gap-2 rounded-2xl bg-[#F5EFEA] p-3 text-xs leading-relaxed text-[#57514C] dark:bg-[#262320] dark:text-[#B5AEA8]">
                  <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  {t('suggest.copyrightNote')}
                </p>

                {formError && (
                  <p role="alert" className="text-sm font-medium text-rose-700 dark:text-rose-400">
                    {formError}
                  </p>
                )}

                <Button
                  type="submit"
                  fullWidth
                  loading={sending}
                  leftIcon={<Send className="h-4 w-4" />}
                >
                  {t('suggest.submit')}
                </Button>
              </form>
            </Card>
          </>
        )}
      </div>
    </Layout>
  );
}
