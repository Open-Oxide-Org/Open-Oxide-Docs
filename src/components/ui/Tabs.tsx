import React, { useCallback, useEffect, useRef, useState } from 'react';

interface TabsProps {
  items: string[];
  defaultIndex?: number;
  children: React.ReactNode;
}

export function Tabs({ items, defaultIndex = 0, children }: TabsProps) {
  const [active, setActive] = useState(defaultIndex);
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
    <div className="my-5 overflow-hidden rounded-xl border border-fd-border bg-fd-card/85">
      <div
        ref={listRef}
        className="relative flex flex-wrap gap-1 border-b border-fd-border bg-black/[0.02] px-2 pt-2 dark:bg-white/[0.02]"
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
              onClick={() => setActive(idx)}
              className={`relative z-10 cursor-pointer rounded-t-lg px-3.5 py-2 text-xs font-medium transition-all duration-150 ${
                isActive
                  ? 'bg-fd-background text-fd-foreground'
                  : 'text-fd-muted-foreground hover:bg-black/[0.03] hover:text-fd-foreground dark:hover:bg-white/[0.03]'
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
        key={active}
        className="animate-tab-panel p-4 text-sm [&_pre]:!my-2"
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
