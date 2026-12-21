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
      top: btn.offsetTop + btn.offsetHeight - 1.5,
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
    <div className="my-6 min-w-0">
      <div
        ref={listRef}
        className="no-scrollbar relative flex flex-nowrap gap-5 overflow-x-auto border-b border-fd-border"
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
              className={`relative z-10 shrink-0 cursor-pointer whitespace-nowrap py-2.5 text-[13px] transition-colors duration-150 ${
                isActive
                  ? 'font-semibold text-fd-foreground'
                  : 'font-medium text-fd-muted-foreground hover:text-fd-foreground'
              }`}
            >
              {label}
            </button>
          );
        })}
        {/* Sliding 1.5px warm rust underline */}
        {indicator.ready && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 z-20 h-[1.5px] rounded-full bg-[#f97316] transition-[transform,width] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] dark:bg-[#fb923c]"
            style={{
              width: `${indicator.width}px`,
              transform: `translate(${indicator.left}px, ${indicator.top}px)`,
            }}
          />
        )}
      </div>
      <div
        key={`${active}-${items[active] ?? ''}`}
        className="animate-tab-panel min-w-0 pt-4 text-sm [&_pre]:!my-2"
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
