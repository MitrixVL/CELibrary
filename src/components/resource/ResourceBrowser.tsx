// A list of resources with type and category filter chips (kept in the URL), grouped by category,
// opening each one in the viewer (?open=<id> in the URL). Used by the course and General pages.
import { useEffect, useRef, type ReactNode } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { BookOpen, FileText, FilterX, Link2, PlayCircle, Plus } from 'lucide-react';
import { CATEGORIES, RESOURCE_TYPES } from '../../config';
import { t } from '../../i18n';
import type { Category, Resource, ResourceType } from '../../types';
import { Badge, Button, Chip, EmptyState } from '../ui';
import { ResourceCard } from './ResourceCard';
import { ResourceViewerModal } from './ResourceViewerModal';
import { fireTrackOpen } from './resourceHelpers';

export interface ResourceBrowserProps {
  resources: Resource[];
  /** Show each card's course (off on a course page, where it is always the same). */
  showCourse?: boolean;
  /** Shown when there are no resources at all. */
  emptyTitle: string;
  emptyDescription: string;
  /** Where "Suggest a resource" goes when the list is empty. */
  suggestHref?: string;
}

const TYPE_ICONS: Record<ResourceType, ReactNode> = {
  video: <PlayCircle className="h-4 w-4 text-[#9F2D40] dark:text-[#FDA4AF]" />,
  pdf: <FileText className="h-4 w-4 text-[#8F5512] dark:text-[#FCD34D]" />,
  link: <Link2 className="h-4 w-4 text-[#145B43] dark:text-[#6EE7B7]" />,
};

function pick<T extends string>(value: string | null, allowed: readonly T[]): T | 'all' {
  return (allowed as readonly string[]).includes(value ?? '') ? (value as T) : 'all';
}

export function ResourceBrowser({
  resources,
  showCourse = false,
  emptyTitle,
  emptyDescription,
  suggestHref = '/suggest',
}: ResourceBrowserProps) {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const lastTrackedRef = useRef<string | null>(null);

  const openId = searchParams.get('open');
  const openedResource = openId ? (resources.find((r) => r.id === openId) ?? null) : null;

  // Count an open once, also when it came from a shared ?open= link.
  useEffect(() => {
    if (!openedResource) {
      lastTrackedRef.current = null;
      return;
    }
    if (lastTrackedRef.current !== openedResource.id) {
      lastTrackedRef.current = openedResource.id;
      fireTrackOpen(openedResource.id);
    }
  }, [openedResource]);

  const updateParams = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams);
    for (const [key, value] of Object.entries(changes)) {
      if (value === null) next.delete(key);
      else next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  };

  const activeType = pick<ResourceType>(searchParams.get('type'), RESOURCE_TYPES);
  const activeCategory = pick<Category>(searchParams.get('category'), CATEGORIES);

  const setTypeFilter = (type: ResourceType | 'all') =>
    updateParams({ type: type === 'all' ? null : type });
  const setCategoryFilter = (category: Category | 'all') =>
    updateParams({ category: category === 'all' ? null : category });
  const clearFilters = () => updateParams({ type: null, category: null });

  if (resources.length === 0) {
    return (
      <EmptyState
        icon={<BookOpen className="h-5 w-5" />}
        title={emptyTitle}
        description={emptyDescription}
        action={
          <Button
            variant="primary"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => navigate(suggestHref)}
          >
            {t('coursePage.emptySuggestCta')}
          </Button>
        }
      />
    );
  }

  const availableCategories = CATEGORIES.filter((category) =>
    resources.some((r) => r.category === category),
  );

  const typeCounts: Record<ResourceType, number> = {
    video: resources.filter((r) => r.type === 'video').length,
    pdf: resources.filter((r) => r.type === 'pdf').length,
    link: resources.filter((r) => r.type === 'link').length,
  };

  const filtered = resources.filter(
    (r) =>
      (activeType === 'all' || r.type === activeType) &&
      (activeCategory === 'all' || r.category === activeCategory),
  );

  const groups = CATEGORIES.map((category) => ({
    category,
    items: filtered
      .filter((r) => r.category === category)
      .sort((a, b) => a.sortOrder - b.sortOrder || b.createdAt.localeCompare(a.createdAt)),
  })).filter((group) => group.items.length > 0);

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <div
          role="group"
          aria-label={t('coursePage.typeFiltersLabel')}
          className="flex flex-wrap gap-2"
        >
          <Chip
            selected={activeType === 'all'}
            count={resources.length}
            onClick={() => setTypeFilter('all')}
          >
            {t('coursePage.filterAll')}
          </Chip>
          {RESOURCE_TYPES.map((type) => (
            <Chip
              key={type}
              selected={activeType === type}
              count={typeCounts[type]}
              icon={TYPE_ICONS[type]}
              onClick={() => setTypeFilter(activeType === type ? 'all' : type)}
            >
              {t(`coursePage.typePlural.${type}`)}
            </Chip>
          ))}
        </div>

        {availableCategories.length > 0 && (
          <div
            role="group"
            aria-label={t('coursePage.categoryFiltersLabel')}
            className="flex flex-wrap gap-2"
          >
            {availableCategories.map((category) => {
              const count = resources.filter(
                (r) => r.category === category && (activeType === 'all' || r.type === activeType),
              ).length;
              const isSelected = activeCategory === category;
              return (
                <Chip
                  key={category}
                  selected={isSelected}
                  count={count}
                  onClick={() => setCategoryFilter(isSelected ? 'all' : category)}
                >
                  {t(`coursePage.categoryPlural.${category}`)}
                </Chip>
              );
            })}
          </div>
        )}
      </div>

      {groups.length === 0 ? (
        <EmptyState
          icon={<FilterX className="h-5 w-5" />}
          title={t('coursePage.filteredEmptyTitle')}
          description={t('coursePage.filteredEmptyDescription')}
          action={
            <Button variant="secondary" onClick={clearFilters}>
              {t('coursePage.clearFilters')}
            </Button>
          }
        />
      ) : (
        <div className="space-y-8">
          {groups.map(({ category, items }) => (
            <section key={category} className="space-y-3">
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-semibold text-[#111111] dark:text-[#F7F4F1]">
                  {t(`coursePage.categoryPlural.${category}`)}
                </h2>
                <Badge tone="slate">{items.length}</Badge>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {items.map((resource) => (
                  <ResourceCard
                    key={resource.id}
                    resource={resource}
                    showCourse={showCourse}
                    onOpen={(r) => updateParams({ open: r.id })}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      <ResourceViewerModal resource={openedResource} onClose={() => updateParams({ open: null })} />
    </div>
  );
}
