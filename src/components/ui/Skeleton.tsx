export interface SkeletonProps {
  variant?: 'text' | 'rect' | 'circle';
  lines?: number;
  className?: string;
}

export function Skeleton({ variant = 'rect', lines = 3, className = '' }: SkeletonProps) {
  if (variant === 'text') {
    return (
      <div className={`space-y-2.5 ${className}`.trim()} aria-hidden="true">
        {Array.from({ length: lines }).map((_, idx) => (
          <div
            key={idx}
            className={[
              'h-3.5 animate-pulse rounded-full bg-[#EAE2DC] dark:bg-[#2B2724]',
              idx === lines - 1 && lines > 1 ? 'w-2/3' : 'w-full',
            ].join(' ')}
          />
        ))}
      </div>
    );
  }

  if (variant === 'circle') {
    return (
      <div
        aria-hidden="true"
        className={[
          'h-10 w-10 animate-pulse rounded-full bg-[#EAE2DC] dark:bg-[#2B2724]',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className={['h-24 w-full animate-pulse rounded-2xl bg-[#EAE2DC] dark:bg-[#2B2724]', className]
        .filter(Boolean)
        .join(' ')}
    />
  );
}
