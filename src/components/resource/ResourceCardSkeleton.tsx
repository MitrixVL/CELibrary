import { Card, Skeleton } from '../ui';

export function ResourceCardSkeleton() {
  return (
    <Card className="flex h-full flex-col justify-between gap-4">
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Skeleton className="h-5 w-16 rounded-lg" />
          <Skeleton className="h-5 w-16 rounded-lg" />
          <Skeleton className="h-5 w-14 rounded-lg" />
        </div>
        <Skeleton variant="text" lines={2} />
      </div>

      <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 dark:border-slate-800/80">
        <Skeleton className="h-3.5 w-24 rounded" />
        <Skeleton className="h-3.5 w-20 rounded" />
      </div>
    </Card>
  );
}
