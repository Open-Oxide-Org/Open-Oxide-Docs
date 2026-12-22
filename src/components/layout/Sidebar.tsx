import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, ChevronDown, Filter, X } from 'lucide-react';
import { DISCORD_URL, DOC_TABS, getAllNavGroups, REPO_URL, SITE_URL } from '../../data/navigation';
import type { DocNavItem, DocTabId } from '../../types/docs';

interface SidebarProps {
  activePage: DocNavItem;
  activeTab: DocTabId;
  onSelectTab: (tab: DocTabId) => void;
  onNavigate: (path: string) => void;
  collapsed: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

interface SidebarGroupProps {
  category: string;
  isGroupTabActive: boolean;
  items: DocNavItem[];
  activePageId: string;
  isClosed: boolean;
  forceOpen: boolean;
  onToggle: () => void;
  onNavigate: (path: string) => void;
  onCloseMobile: () => void;
}

function SidebarGroup({
  category,
  isGroupTabActive,
  items,
  activePageId,
  isClosed,
  forceOpen,
  onToggle,
  onNavigate,
  onCloseMobile,
}: SidebarGroupProps) {
  const listRef = useRef<HTMLUListElement>(null);
  const itemRefs = useRef<Record<string, HTMLLIElement | null>>({});
  const effectiveClosed = forceOpen ? false : isClosed;
  const hasActive = items.some((i) => i.id === activePageId);
  const [bar, setBar] = useState<{ top: number; height: number; ready: boolean }>({
    top: 0,
    height: 0,
    ready: false,
  });

  const updateBar = useCallback(() => {
    if (!hasActive || effectiveClosed) {
      setBar((prev) => (prev.ready ? { ...prev, ready: false } : prev));
      return;
    }
    const li = itemRefs.current[activePageId];
    if (!li) return;
    setBar({
      top: li.offsetTop + 5,
      height: Math.max(li.offsetHeight - 10, 14),
      ready: true,
    });
  }, [activePageId, hasActive, effectiveClosed]);

  useEffect(() => {
    updateBar();
  }, [updateBar, items.length]);

  return (
    <div>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={!effectiveClosed}
        className="group mb-1.5 flex w-full cursor-pointer items-center justify-between rounded-md px-1.5 py-1 text-left transition-colors"
      >
        <span
          className={`font-mono text-[10.5px] font-medium uppercase tracking-[0.09em] transition-colors ${
            isGroupTabActive || hasActive
              ? 'text-fd-foreground'
              : 'text-fd-muted-foreground/85 group-hover:text-fd-foreground'
          }`}
        >
          {category}
        </span>
        <ChevronDown
          className={`h-3 w-3 text-fd-muted-foreground/70 transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            effectiveClosed ? '-rotate-90' : 'rotate-0'
          }`}
        />
      </button>

      <div
        className={`grid transition-[grid-template-rows,opacity] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          effectiveClosed ? 'grid-rows-[0fr] opacity-0' : 'grid-rows-[1fr] opacity-100'
        }`}
        aria-hidden={effectiveClosed}
      >
        <div className="overflow-hidden">
          <ul
            ref={listRef}
            className="relative ml-1.5 space-y-0.5 border-l border-fd-border pl-3"
          >
            {/* Sliding 2px --rust-2 active indicator bar */}
            {bar.ready && (
              <span
                aria-hidden="true"
                className="animate-indicator-in pointer-events-none absolute -left-px top-0 w-[2px] rounded-full bg-[#fb923c] shadow-[0_0_10px_rgba(251,146,60,0.45)] transition-[transform,height] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  transform: `translateY(${bar.top}px)`,
                  height: `${bar.height}px`,
                }}
              />
            )}

            {items.map((item) => {
              const isActive = item.id === activePageId;
              const Icon = item.icon;
              return (
                <li
                  key={item.id}
                  ref={(el) => {
                    itemRefs.current[item.id] = el;
                  }}
                >
                  <a
                    href={item.path}
                    aria-current={isActive ? 'page' : undefined}
                    tabIndex={effectiveClosed ? -1 : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(item.path);
                      onCloseMobile();
                    }}
                    className={`group relative flex items-center gap-2.5 py-1.5 text-[13.5px] transition-colors duration-150 ${
                      isActive
                        ? 'font-medium text-fd-foreground'
                        : 'text-fd-muted-foreground hover:text-fd-foreground'
                    }`}
                  >
                    <Icon
                      className={`h-3.5 w-3.5 shrink-0 transition-colors duration-150 ${
                        isActive
                          ? 'text-[#fb923c]'
                          : 'text-fd-muted-foreground/60 group-hover:text-fd-foreground/85'
                      }`}
                    />
                    <span className="truncate">{item.title}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}

export function Sidebar({
  activePage,
  activeTab,
  onSelectTab,
  onNavigate,
  collapsed,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const allGroups = useMemo(() => getAllNavGroups(), []);
  const [closedGroups, setClosedGroups] = useState<Record<string, boolean>>({});
  const [filterText, setFilterText] = useState('');

  const trimmedFilter = filterText.trim().toLowerCase();

  const filteredGroups = useMemo(() => {
    if (!trimmedFilter) return allGroups;
    return allGroups
      .map((group) => {
        const items = group.items.filter((item) => {
          return (
            item.title.toLowerCase().includes(trimmedFilter) ||
            item.category.toLowerCase().includes(trimmedFilter) ||
            item.description.toLowerCase().includes(trimmedFilter) ||
            item.keywords.some((k) => k.toLowerCase().includes(trimmedFilter))
          );
        });
        return { ...group, items };
      })
      .filter((group) => group.items.length > 0);
  }, [allGroups, trimmedFilter]);

  const toggleGroup = (category: string) => {
    setClosedGroups((prev) => ({ ...prev, [category]: !prev[category] }));
  };

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseMobile();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen, onCloseMobile]);

  const navContent = (
    <div className="flex h-full flex-col">
      {/* Mobile section tab switcher */}
      <div className="grid grid-cols-2 gap-1.5 border-b border-fd-border p-3 md:hidden">
        {DOC_TABS.map((tab) => {
          const isCurrent = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                onSelectTab(tab.id);
                onCloseMobile();
              }}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                isCurrent
                  ? 'border-[#f97316]/35 bg-fd-accent text-fd-accent-foreground'
                  : 'border-fd-border bg-fd-background text-fd-muted-foreground hover:text-fd-foreground'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Quick filter docs mini input */}
      <div className="px-4 pt-5 pb-1">
        <div className="group flex items-center gap-2 rounded-lg border border-fd-border bg-black/[0.02] px-2.5 py-1.5 transition-colors focus-within:border-[#f97316]/45 dark:bg-white/[0.02]">
          <Filter className="h-3 w-3 shrink-0 text-fd-muted-foreground/70 transition-colors group-focus-within:text-[#fb923c]" />
          <input
            type="text"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder="Filter docs…"
            aria-label="Filter documentation pages"
            className="w-full min-w-0 bg-transparent text-xs text-fd-foreground placeholder:text-fd-muted-foreground/70 focus:outline-none"
          />
          {filterText && (
            <button
              type="button"
              onClick={() => setFilterText('')}
              aria-label="Clear filter"
              className="cursor-pointer rounded p-0.5 text-fd-muted-foreground transition-colors hover:text-fd-foreground"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>

      {/* Category groups */}
      <nav aria-label="Sidebar" className="flex-1 space-y-5 overflow-y-auto px-4 py-4">
        {filteredGroups.length === 0 ? (
          <p className="px-1.5 py-4 text-xs text-fd-muted-foreground">
            No pages matching <span className="text-fd-foreground">"{filterText}"</span>.
          </p>
        ) : (
          filteredGroups.map((group) => (
            <SidebarGroup
              key={group.category}
              category={group.category}
              isGroupTabActive={group.tab === activeTab}
              items={group.items}
              activePageId={activePage.id}
              isClosed={!!closedGroups[group.category]}
              forceOpen={!!trimmedFilter}
              onToggle={() => toggleGroup(group.category)}
              onNavigate={onNavigate}
              onCloseMobile={onCloseMobile}
            />
          ))
        )}
      </nav>

      {/* Minimal card-free footer links */}
      <div className="border-t border-fd-border/70 px-5 py-3.5">
        <div className="flex items-center justify-between text-xs text-fd-muted-foreground">
          <a
            href={SITE_URL}
            target="_blank"
            rel="noreferrer"
            className="group inline-flex items-center gap-1 transition-colors hover:text-fd-foreground"
          >
            <span>openoxide.in</span>
            <ArrowUpRight className="h-3 w-3 opacity-60 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
          </a>
          <a
            href={DISCORD_URL}
            target="_blank"
            rel="noreferrer"
            className="group inline-flex items-center gap-1 transition-colors hover:text-[#5865F2]"
          >
            <span>Discord</span>
            <ArrowUpRight className="h-3 w-3 opacity-60 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
          </a>
          <a
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
            className="group inline-flex items-center gap-1 transition-colors hover:text-[#fb923c]"
          >
            <span>GitHub</span>
            <ArrowUpRight className="h-3 w-3 opacity-60 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
          </a>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside
        className={`hidden shrink-0 border-r border-fd-border/70 bg-[var(--fd-sidebar-bg)] backdrop-blur-xs transition-[width,opacity] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] lg:sticky lg:top-16 lg:block lg:h-[calc(100vh-4rem)] ${
          collapsed
            ? 'lg:w-0 lg:overflow-hidden lg:border-r-0 lg:opacity-0'
            : 'lg:w-[232px] xl:w-[250px] 2xl:w-[258px] lg:opacity-100'
        }`}
      >
        <div className="h-full w-[232px] xl:w-[250px] 2xl:w-[258px]">{navContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Documentation navigation"
        >
          <div
            className="animate-modal-backdrop fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="animate-drawer-enter fixed inset-y-0 left-0 flex w-[285px] max-w-[85vw] flex-col border-r border-fd-border bg-fd-background shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-fd-border px-4">
              <span className="text-sm font-semibold tracking-tight text-fd-foreground">
                Documentation
              </span>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close menu"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-fd-muted-foreground transition-colors hover:bg-fd-muted hover:text-fd-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="min-h-0 flex-1">{navContent}</div>
          </aside>
        </div>
      )}
    </>
  );
}
