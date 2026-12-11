import { useRef, type KeyboardEvent } from 'react';

export interface TabItem {
  id: string;
  label: string;
  count?: number;
  disabled?: boolean;
}

export interface TabsProps {
  items: TabItem[];
  value: string;
  onChange: (id: string) => void;
  ariaLabel: string;
  className?: string;
}

export function Tabs({ items, value, onChange, ariaLabel, className = '' }: TabsProps) {
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const focusTab = (index: number) => {
    const item = items[index];
    if (!item || item.disabled) return;
    tabRefs.current[index]?.focus();
    onChange(item.id);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
    const enabledIndices = items
      .map((item, idx) => (item.disabled ? -1 : idx))
      .filter((idx) => idx !== -1);
    if (enabledIndices.length === 0) return;

    const currentPos = enabledIndices.indexOf(currentIndex);
    if (currentPos === -1) return;

    let nextIndex: number | null = null;
    if (e.key === 'ArrowRight') {
      nextIndex = enabledIndices[(currentPos + 1) % enabledIndices.length];
    } else if (e.key === 'ArrowLeft') {
      nextIndex = enabledIndices[(currentPos - 1 + enabledIndices.length) % enabledIndices.length];
    } else if (e.key === 'Home') {
      nextIndex = enabledIndices[0];
    } else if (e.key === 'End') {
      nextIndex = enabledIndices[enabledIndices.length - 1];
    }

    if (nextIndex !== null) {
      e.preventDefault();
      focusTab(nextIndex);
    }
  };

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={[
        'inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-full bg-[#F5EFEA] p-1 dark:bg-[#262320]',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {items.map((item, idx) => {
        const isSelected = item.id === value;
        return (
          <button
            key={item.id}
            ref={(el) => {
              tabRefs.current[idx] = el;
            }}
            type="button"
            role="tab"
            aria-selected={isSelected}
            tabIndex={isSelected ? 0 : -1}
            disabled={item.disabled}
            onClick={() => onChange(item.id)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={[
              'relative inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium transition-all cursor-pointer',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] dark:focus-visible:ring-[#F5EFEA]',
              'disabled:opacity-50 disabled:pointer-events-none',
              isSelected
                ? 'bg-[#111111] text-white shadow-[0_4px_12px_rgba(17,17,17,0.14)] dark:bg-[#F5EFEA] dark:text-[#111111]'
                : 'text-[#57514C] hover:text-[#111111] dark:text-[#B5AEA8] dark:hover:text-[#F7F4F1]',
            ].join(' ')}
          >
            <span>{item.label}</span>
            {item.count !== undefined && (
              <span
                className={[
                  'rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums',
                  isSelected
                    ? 'bg-white/20 text-white dark:bg-[#111111]/15 dark:text-[#111111]'
                    : 'bg-white text-[#111111] dark:bg-[#141312] dark:text-[#F7F4F1]',
                ].join(' ')}
              >
                {item.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
