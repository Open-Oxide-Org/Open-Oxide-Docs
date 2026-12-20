import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useTabsGroup } from '../../contexts/TabsContext';

interface TabsProps {
  items: string[];
  defaultIndex?: number;
  groupId?: string;
  children: React.ReactNode;
}

export function Tabs({ items, defaultIndex = 0, groupId, children }: TabsProps) {
  const { selectedLabel, onSelectLabel } = useTabsGroup(groupId);
  const [localActive, setLocalActive] = useState(defaultIndex);

  const syncedIndex = selectedLabel ? items.indexOf(selectedLabel) : -1;
  const active = syncedIndex >= 0 ? syncedIndex : Math.min(localActive, Math.max(items.length - 1, 0));

  const panels = React.Children.toArray(children);
  const listRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [indicator, setIndicator] = useState<{
    left: number;
    top: number;
    width: number;
    ready: boolean;
  }>({
    left: 0,
    top: 0,
    width: 0,
    ready: false,
  });

  const handleSelect = (idx: number, label: string) => {
    setLocalActive(idx);
    onSelectLabel?.(label);
  };

  const updateIndicator = useCallback(() => {
    const btn = btnRefs.current[active];
    if (!btn) return;
    setIndicator({
      left: btn.offsetLeft,
      top: btn.offsetTop + btn.offsetHeight - 2,
      width: btn.offsetWidth,
      ready: true,
    });
  }, [active]);

  useEffect(() => {
    updateIndicator();
    const listEl = listRef.current;
    if (!listEl || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(updateIndicator);
    ro.observe(listEl);
    return () => ro.disconnect();
  }, [updateIndicator, items.length]);

  return (
    <div className="my-5 min-w-0 overflow-hidden rounded-xl border border-fd-border bg-fd-card/75 dark:bg-[#101012]/65">
      <div
        ref={listRef}
        className="no-scrollbar relative flex flex-nowrap gap-0.5 overflow-x-auto border-b border-fd-border bg-black/[0.02] px-2 pt-1.5 dark:bg-white/[0.02]"
        role="tablist"
      >
        {items.map((label, idx) => {
          const isActive = idx === active;
          return (
            <button
              key={label}
              ref={(el) => {
                btnRefs.current[idx] = el;
              }}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => handleSelect(idx, label)}
              className={`relative z-10 shrink-0 cursor-pointer whitespace-nowrap px-3 py-2 text-xs font-medium transition-colors duration-150 sm:px-3.5 ${
                isActive
                  ? 'text-fd-foreground'
                  : 'text-fd-muted-foreground hover:text-fd-foreground'
              }`}
            >
              {label}
            </button>
          );
        })}
        {/* Sliding active warm rust underline indicator */}
        {indicator.ready && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 z-20 h-[2px] rounded-full bg-gradient-to-r from-[#f97316] to-[#fb923c] transition-[transform,width] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              width: `${indicator.width}px`,
              transform: `translate(${indicator.left}px, ${indicator.top}px)`,
            }}
          />
        )}
      </div>
      <div
        key={`${active}-${items[active] ?? ''}`}
        className="animate-tab-panel min-w-0 p-3 text-sm sm:p-4 [&_pre]:!my-2"
        role="tabpanel"
      >
        {panels[active]}
      </div>
    </div>
  );
}

interface TabProps {
  value?: string;
  children: React.ReactNode;
}

export function Tab({ children }: TabProps) {
  return <div>{children}</div>;
}
