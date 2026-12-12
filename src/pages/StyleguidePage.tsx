import { useState, type ReactNode } from 'react';
import { BookOpen, Monitor, Moon, Plus, Search, Sun } from 'lucide-react';
import { CATEGORIES, COURSE_COLORS, RESOURCE_TYPES, SEMESTERS, SITE_NAME } from '../config';
import { t } from '../i18n';
import { useTheme, type ThemeMode } from '../styles/theme';
import { Layout } from '../components/layout';
import {
  Badge,
  Button,
  Card,
  Chip,
  EmptyState,
  Input,
  Modal,
  SearchInput,
  Skeleton,
  Spinner,
  Tabs,
  Toast,
  TypeBadge,
  useToast,
} from '../components/ui';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-4">
      <h2 className="border-b border-[#EAE2DC] pb-2 text-lg font-semibold text-[#111111] dark:border-[#2E2A27] dark:text-[#F7F4F1]">
        {title}
      </h2>
      {children}
    </section>
  );
}

function ComparisonSample({ title, dark = false }: { title: string; dark?: boolean }) {
  const [chipSelected, setChipSelected] = useState(true);
  const [sampleText, setSampleText] = useState('');

  return (
    <div className={dark ? 'dark' : ''}>
      <div className="rounded-[26px] border border-[#EAE2DC] bg-[#F5EFEA] p-5 text-[#111111] dark:border-[#2E2A27] dark:bg-[#141312] dark:text-[#F7F4F1]">
        <div className="mb-4 flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wide text-[#6C6560] dark:text-[#A8A099]">
            {title}
          </span>
          <TypeBadge type="video" />
        </div>

        <Card interactive accent="rose" className="space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="space-y-1">
              <h3 className="text-base font-semibold text-[#111111] dark:text-[#F7F4F1]">
                {t('styleguide.comparison.sampleCourse')}
              </h3>
              <p className="text-sm text-[#1D1B1A]/75 dark:text-[#C4BCB5]">
                {t('styleguide.comparison.sampleCourseDesc')}
              </p>
            </div>
            <Badge tone="neutral">{t('stages.2')}</Badge>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Chip
              selected={chipSelected}
              count={12}
              onClick={() => setChipSelected((prev) => !prev)}
            >
              {t('styleguide.comparison.sampleChip')}
            </Chip>
            {RESOURCE_TYPES.map((type) => (
              <TypeBadge key={type} type={type} />
            ))}
          </div>

          <Input
            label={t('styleguide.comparison.sampleInputLabel')}
            placeholder={t('styleguide.comparison.sampleInputPlaceholder')}
            value={sampleText}
            onChange={(e) => setSampleText(e.target.value)}
          />

          <div className="flex flex-wrap items-center gap-2">
            <Button variant="primary" size="sm">
              {t('styleguide.buttons.primary')}
            </Button>
            <Button variant="secondary" size="sm">
              {t('styleguide.buttons.secondary')}
            </Button>
            <Button variant="ghost" size="sm">
              {t('styleguide.buttons.ghost')}
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}

function StyleguideContent() {
  const { mode, setMode } = useTheme();
  const { showToast } = useToast();

  const [searchValue, setSearchValue] = useState('');
  const [selectedChip, setSelectedChip] = useState<string>('all');
  const [activeTab, setActiveTab] = useState<string>('1');
  const [modalOpen, setModalOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState('');

  const themeOptions: { id: ThemeMode; label: string; icon: ReactNode }[] = [
    { id: 'light', label: t('theme.light'), icon: <Sun className="h-4 w-4" /> },
    { id: 'dark', label: t('theme.dark'), icon: <Moon className="h-4 w-4" /> },
    { id: 'system', label: t('theme.system'), icon: <Monitor className="h-4 w-4" /> },
  ];

  const tabItems = SEMESTERS.map((semester) => ({
    id: String(semester),
    label: t(`semesters.${semester}`),
    count: semester === 1 ? 6 : 5,
  }));

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-8 sm:py-12">
      {/* Header */}
      <header className="flex flex-col gap-4 border-b border-[#EAE2DC] pb-6 sm:flex-row sm:items-center sm:justify-between dark:border-[#2E2A27]">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <Badge tone="teal">{SITE_NAME}</Badge>
            <Badge tone="slate">{t('styleguide.badge')}</Badge>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111111] sm:text-3xl dark:text-[#F7F4F1]">
            {t('styleguide.title')}
          </h1>
          <p className="max-w-2xl text-sm text-[#6C6560] dark:text-[#A8A099]">
            {t('styleguide.subtitle')}
          </p>
        </div>

        <div
          role="group"
          aria-label={t('theme.label')}
          className="flex flex-wrap items-center gap-2"
        >
          {themeOptions.map((option) => (
            <Chip
              key={option.id}
              selected={mode === option.id}
              icon={option.icon}
              onClick={() => setMode(option.id)}
            >
              {option.label}
            </Chip>
          ))}
        </div>
      </header>

      {/* 1. Theme, Typography & Colours */}
      <Section title={t('styleguide.sections.tokens')}>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Card className="space-y-4">
            <h3 className="text-sm font-semibold text-[#111111] dark:text-[#F7F4F1]">
              {t('styleguide.tokens.fonts')}
            </h3>
            <p className="text-base font-medium text-[#111111] dark:text-[#F7F4F1]">
              {t('styleguide.tokens.englishSample')}
            </p>
            <p dir="rtl" className="text-base font-medium text-[#111111] dark:text-[#F7F4F1]">
              {t('styleguide.tokens.kurdishSample')}
            </p>
          </Card>

          <Card className="space-y-4">
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-[#111111] dark:text-[#F7F4F1]">
                {t('styleguide.tokens.accentLabel')}
              </h3>
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-[#111111] dark:bg-[#F5EFEA]" />
                <div className="h-9 w-9 rounded-full border border-[#E7DDD5] bg-[#F5EFEA] dark:border-[#38332F] dark:bg-[#262320]" />
                <span className="font-mono text-sm text-[#6C6560] dark:text-[#A8A099]">
                  #111111 / #F5EFEA
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-[#111111] dark:text-[#F7F4F1]">
                {t('styleguide.tokens.coursePaletteLabel')}
              </h3>
              <div className="flex flex-wrap gap-2">
                {COURSE_COLORS.map((color) => (
                  <Badge key={color} tone={color}>
                    {t(`colors.${color}`)}
                  </Badge>
                ))}
              </div>
            </div>
          </Card>
        </div>
      </Section>

      {/* 2. Side-by-Side Light & Dark Comparison */}
      <Section title={t('styleguide.sections.comparison')}>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <ComparisonSample title={t('styleguide.comparison.lightTitle')} />
          <ComparisonSample title={t('styleguide.comparison.darkTitle')} dark />
        </div>
      </Section>

      {/* 3. Buttons */}
      <Section title={t('styleguide.sections.buttons')}>
        <Card className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="primary" size="md">
              {t('styleguide.buttons.primary')} ({t('styleguide.buttons.medium')})
            </Button>
            <Button variant="secondary" size="md">
              {t('styleguide.buttons.secondary')} ({t('styleguide.buttons.medium')})
            </Button>
            <Button variant="ghost" size="md">
              {t('styleguide.buttons.ghost')} ({t('styleguide.buttons.medium')})
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button variant="primary" size="sm">
              {t('styleguide.buttons.primary')} ({t('styleguide.buttons.small')})
            </Button>
            <Button variant="secondary" size="sm" leftIcon={<Plus className="h-4 w-4" />}>
              {t('styleguide.buttons.withIcon')}
            </Button>
            <Button variant="primary" size="md" loading>
              {t('styleguide.buttons.loading')}
            </Button>
            <Button variant="secondary" size="md" disabled>
              {t('styleguide.buttons.disabled')}
            </Button>
          </div>
        </Card>
      </Section>

      {/* 4. Badges & TypeBadges */}
      <Section title={t('styleguide.sections.badges')}>
        <Card className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {RESOURCE_TYPES.map((type) => (
              <TypeBadge key={type} type={type} />
            ))}
            {RESOURCE_TYPES.map((type) => (
              <TypeBadge key={`${type}-icon`} type={type} showLabel={false} />
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="neutral">{t('styleguide.badges.neutral')}</Badge>
            {COURSE_COLORS.map((color) => (
              <Badge key={color} tone={color}>
                {t(`colors.${color}`)}
              </Badge>
            ))}
          </div>
        </Card>
      </Section>

      {/* 5. Cards */}
      <Section title={t('styleguide.sections.cards')}>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Card>
            <h3 className="text-base font-semibold text-[#111111] dark:text-[#F7F4F1]">
              {t('styleguide.cards.defaultTitle')}
            </h3>
            <p className="mt-1 text-sm text-[#6C6560] dark:text-[#A8A099]">
              {t('styleguide.cards.defaultBody')}
            </p>
          </Card>

          <Card interactive>
            <h3 className="text-base font-semibold text-[#111111] dark:text-[#F7F4F1]">
              {t('styleguide.cards.interactiveTitle')}
            </h3>
            <p className="mt-1 text-sm text-[#6C6560] dark:text-[#A8A099]">
              {t('styleguide.cards.interactiveBody')}
            </p>
          </Card>

          <Card accent="teal">
            <h3 className="text-base font-semibold text-[#111111] dark:text-[#F7F4F1]">
              {t('styleguide.cards.accentTitle')}
            </h3>
            <p className="mt-1 text-sm text-[#1D1B1A]/75 dark:text-[#C4BCB5]">
              {t('styleguide.cards.accentBody')}
            </p>
          </Card>
        </div>
      </Section>

      {/* 6. Inputs & SearchInput */}
      <Section title={t('styleguide.sections.inputs')}>
        <Card className="space-y-5">
          <div className="space-y-2">
            <SearchInput value={searchValue} onValueChange={setSearchValue} />
            {searchValue && (
              <p className="text-xs text-[#6C6560] dark:text-[#A8A099]">
                {t('styleguide.inputs.searchQuery', { query: searchValue })}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Input
              label={t('styleguide.inputs.emailLabel')}
              placeholder={t('styleguide.inputs.emailPlaceholder')}
              hint={t('styleguide.inputs.emailHint')}
            />
            <Input
              label={t('styleguide.inputs.urlLabel')}
              defaultValue={t('styleguide.inputs.urlValue')}
              error={t('styleguide.inputs.urlError')}
              required
            />
            <Input
              label={t('styleguide.inputs.disabledLabel')}
              placeholder={t('styleguide.inputs.disabledPlaceholder')}
              disabled
            />
          </div>
        </Card>
      </Section>

      {/* 7. Chips & Tabs */}
      <Section title={t('styleguide.sections.chipsTabs')}>
        <Card className="space-y-6">
          <div className="space-y-2">
            <div className="flex flex-wrap gap-2">
              <Chip selected={selectedChip === 'all'} onClick={() => setSelectedChip('all')}>
                {t('styleguide.chips.all')}
              </Chip>
              {CATEGORIES.map((category) => (
                <Chip
                  key={category}
                  selected={selectedChip === category}
                  onClick={() => setSelectedChip(category)}
                >
                  {t(`categories.${category}`)}
                </Chip>
              ))}
            </div>
            <p className="text-xs text-[#6C6560] dark:text-[#A8A099]">
              {t('styleguide.chips.selectedLabel', {
                name:
                  selectedChip === 'all'
                    ? t('styleguide.chips.all')
                    : t(`categories.${selectedChip}`),
              })}
            </p>
          </div>

          <div className="space-y-2">
            <Tabs
              items={tabItems}
              value={activeTab}
              onChange={setActiveTab}
              ariaLabel={t('styleguide.tabs.ariaLabel')}
            />
            <p className="text-xs text-[#6C6560] dark:text-[#A8A099]">
              {t('styleguide.tabs.activeLabel', { name: t(`semesters.${activeTab}`) })}
            </p>
          </div>
        </Card>
      </Section>

      {/* 8. Loading & Empty States */}
      <Section title={t('styleguide.sections.states')}>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Card className="space-y-5">
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-[#111111] dark:text-[#F7F4F1]">
                {t('styleguide.states.spinners')}
              </h3>
              <div className="flex items-center gap-4">
                <Spinner size="sm" />
                <Spinner size="md" />
                <Spinner size="lg" />
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-[#111111] dark:text-[#F7F4F1]">
                {t('styleguide.states.skeletons')}
              </h3>
              <div className="flex items-center gap-3">
                <Skeleton variant="circle" />
                <div className="flex-1">
                  <Skeleton variant="text" lines={2} />
                </div>
              </div>
              <Skeleton variant="rect" className="h-16" />
            </div>
          </Card>

          <EmptyState
            icon={<Search className="h-5 w-5" />}
            action={
              <Button variant="secondary" size="sm" leftIcon={<BookOpen className="h-4 w-4" />}>
                {t('styleguide.states.emptyAction')}
              </Button>
            }
          />
        </div>
      </Section>

      {/* 9. Modal & Toasts */}
      <Section title={t('styleguide.sections.overlays')}>
        <Card className="space-y-5">
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="primary" onClick={() => setModalOpen(true)}>
              {t('styleguide.overlays.openModal')}
            </Button>
            <Button
              variant="secondary"
              onClick={() => showToast(t('styleguide.overlays.infoMessage'), 'info')}
            >
              {t('styleguide.overlays.triggerInfo')}
            </Button>
            <Button
              variant="secondary"
              onClick={() => showToast(t('styleguide.overlays.successMessage'), 'success')}
            >
              {t('styleguide.overlays.triggerSuccess')}
            </Button>
            <Button
              variant="secondary"
              onClick={() => showToast(t('styleguide.overlays.errorMessage'), 'error')}
            >
              {t('styleguide.overlays.triggerError')}
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <Toast message={t('styleguide.overlays.infoMessage')} variant="info" />
            <Toast message={t('styleguide.overlays.successMessage')} variant="success" />
            <Toast message={t('styleguide.overlays.errorMessage')} variant="error" />
          </div>
        </Card>

        <Modal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          title={t('styleguide.overlays.modalTitle')}
          description={t('styleguide.overlays.modalDesc')}
          footer={
            <>
              <Button variant="ghost" onClick={() => setModalOpen(false)}>
                {t('common.cancel')}
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  setModalOpen(false);
                  showToast(t('styleguide.overlays.successMessage'), 'success');
                }}
              >
                {t('common.save')}
              </Button>
            </>
          }
        >
          <div className="space-y-4">
            <p className="text-sm text-[#6C6560] dark:text-[#A8A099]">
              {t('styleguide.overlays.modalBody')}
            </p>
            <Input
              label={t('styleguide.overlays.modalInputLabel')}
              placeholder={t('styleguide.overlays.modalInputPlaceholder')}
              value={modalTitle}
              onChange={(e) => setModalTitle(e.target.value)}
            />
          </div>
        </Modal>
      </Section>
    </div>
  );
}

export default function StyleguidePage() {
  return (
    <Layout title={t('styleguide.title')}>
      <StyleguideContent />
    </Layout>
  );
}
