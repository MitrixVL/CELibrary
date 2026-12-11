import { Card, Skeleton } from '../ui';

export function CourseCardSkeleton() {
  return (
    <Card className="flex h-full flex-col justify-between gap-4">
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Skeleton className="h-5 w-20 rounded-lg" />
          <Skeleton className="h-5 w-16 rounded-lg" />
        </div>
        <Skeleton className="h-5 w-3/4 rounded" />
        <Skeleton variant="text" lines={2} />
      </div>

      <div className="flex items-center gap-4 border-t border-slate-100 pt-3 dark:border-slate-800/80">
        <Skeleton className="h-3.5 w-12 rounded" />
        <Skeleton className="h-3.5 w-12 rounded" />
        <Skeleton className="h-3.5 w-12 rounded" />
      </div>
    </Card>
  );
}
