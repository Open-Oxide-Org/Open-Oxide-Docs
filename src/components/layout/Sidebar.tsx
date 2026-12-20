import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronDown, ExternalLink, X } from 'lucide-react';
import { DOC_TABS, getAllNavGroups, REPO_URL } from '../../data/navigation';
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
  onToggle,
  onNavigate,
  onCloseMobile,
}: SidebarGroupProps) {
  const listRef = useRef<HTMLUListElement>(null);
  const itemRefs = useRef<Record<string, HTMLLIElement | null>>({});
  const hasActive = items.some((i) => i.id === activePageId);
  const [bar, setBar] = useState<{ top: number; height: number; ready: boolean }>({
    top: 0,
    height: 0,
    ready: false,
  });

  const updateBar = useCallback(() => {
    if (!hasActive || isClosed) {
      setBar((prev) => (prev.ready ? { ...prev, ready: false } : prev));
      return;
    }
    const li = itemRefs.current[activePageId];
    if (!li) return;
    setBar({
      top: li.offsetTop + 6,
      height: Math.max(li.offsetHeight - 12, 14),
      ready: true,
    });
  }, [activePageId, hasActive, isClosed]);

  useEffect(() => {
    updateBar();
  }, [updateBar]);

  return (
    <div>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={!isClosed}
        className="group mb-1.5 flex w-full cursor-pointer items-center justify-between rounded-md px-2 py-1 text-left transition-colors hover:bg-black/[0.03] dark:hover:bg-white/[0.03]"
      >
        <span
          className={`font-mono text-[10.5px] font-medium uppercase tracking-[0.09em] transition-colors ${
            isGroupTabActive
              ? 'text-fd-foreground'
              : 'text-fd-muted-foreground group-hover:text-fd-foreground'
          }`}
        >
          {category}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-fd-muted-foreground transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isClosed ? '-rotate-90' : 'rotate-0'
          }`}
        />
      </button>

      <div
        className={`grid transition-[grid-template-rows,opacity] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isClosed ? 'grid-rows-[0fr] opacity-0' : 'grid-rows-[1fr] opacity-100'
        }`}
        aria-hidden={isClosed}
      >
        <div className="overflow-hidden">
          <ul
            ref={listRef}
            className="relative ml-2 space-y-0.5 border-l border-fd-border pl-2"
          >
            {/* Animated sliding warm rust active-link bar */}
            {bar.ready && (
              <span
                aria-hidden="true"
                className="animate-indicator-in pointer-events-none absolute -left-px top-0 w-[2px] rounded-full bg-gradient-to-b from-[#f97316] to-[#fb923c] shadow-[0_0_10px_rgba(249,115,22,0.45)] transition-[transform,height] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)]"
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
                    tabIndex={isClosed ? -1 : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(item.path);
                      onCloseMobile();
                    }}
                    className={`group relative flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[13.5px] transition-all duration-150 ${
                      isActive
                        ? 'bg-fd-accent font-medium text-fd-accent-foreground'
                        : 'text-fd-muted-foreground hover:bg-black/[0.03] hover:text-fd-foreground dark:hover:bg-white/[0.035]'
                    }`}
                  >
                    <Icon
                      className={`h-3.5 w-3.5 shrink-0 transition-colors duration-150 ${
                        isActive
                          ? 'text-fd-primary'
                          : 'text-fd-muted-foreground/70 group-hover:text-fd-foreground'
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
  const allGroups = getAllNavGroups();
  const [closedGroups, setClosedGroups] = useState<Record<string, boolean>>({});

  const toggleGroup = (category: string) => {
    setClosedGroups((prev) => ({ ...prev, [category]: !prev[category] }));
  };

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
                  ? 'border-fd-primary/40 bg-fd-accent text-fd-accent-foreground'
                  : 'border-fd-border bg-fd-background text-fd-muted-foreground hover:text-fd-foreground'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Category groups */}
      <nav aria-label="Sidebar" className="flex-1 space-y-5 overflow-y-auto px-3 py-5">
        {allGroups.map((group) => (
          <SidebarGroup
            key={group.category}
            category={group.category}
            isGroupTabActive={group.tab === activeTab}
            items={group.items}
            activePageId={activePage.id}
            isClosed={!!closedGroups[group.category]}
            onToggle={() => toggleGroup(group.category)}
            onNavigate={onNavigate}
            onCloseMobile={onCloseMobile}
          />
        ))}
      </nav>

      {/* Footer info */}
      <div className="border-t border-fd-border p-3.5">
        <div className="flex items-center justify-between text-xs text-fd-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
            </span>
            <span className="font-mono text-[11px]">Rust 1.99 &middot; Apache-2.0</span>
          </span>
          <a
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 transition-colors hover:text-[#fb923c]"
          >
            <span>Repo</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside
        className={`hidden shrink-0 border-r border-fd-border bg-[var(--fd-sidebar-bg)] backdrop-blur-xs transition-[width,opacity] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] lg:sticky lg:top-14 lg:block lg:h-[calc(100vh-3.5rem)] ${
          collapsed ? 'lg:w-0 lg:overflow-hidden lg:border-r-0 lg:opacity-0' : 'lg:w-[264px] lg:opacity-100'
        }`}
      >
        <div className="h-full w-[264px]">{navContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="animate-modal-backdrop fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="animate-drawer-enter fixed inset-y-0 left-0 flex w-[285px] max-w-[85vw] flex-col border-r border-fd-border bg-fd-background shadow-2xl">
            <div className="flex h-14 items-center justify-between border-b border-fd-border px-4">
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
