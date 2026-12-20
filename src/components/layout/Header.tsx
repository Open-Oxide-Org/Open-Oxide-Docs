import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Github,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Sun,
} from 'lucide-react';
import { DOC_TABS, REPO_URL } from '../../data/navigation';
import type { DocTabId } from '../../types/docs';

interface HeaderProps {
  activeTab: DocTabId;
  onSelectTab: (tab: DocTabId) => void;
  onNavigate: (path: string) => void;
  onOpenSearch: () => void;
  dark: boolean;
  onToggleTheme: () => void;
  sidebarCollapsed: boolean;
  onToggleSidebarCollapse: () => void;
  onOpenMobileMenu: () => void;
}

export function OpenOxideLogo({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <img
      src="/logo.png"
      alt="OpenOxide"
      className={`${className} shrink-0 rounded-lg object-cover ring-1 ring-black/10 transition-transform duration-200 group-hover/logo:scale-105 dark:ring-white/15`}
    />
  );
}

export function Header({
  activeTab,
  onSelectTab,
  onNavigate,
  onOpenSearch,
  dark,
  onToggleTheme,
  sidebarCollapsed,
  onToggleSidebarCollapse,
  onOpenMobileMenu,
}: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [indicator, setIndicator] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  });

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const updateIndicator = useCallback(() => {
    const el = tabRefs.current[activeTab];
    if (!el) return;
    setIndicator({
      left: el.offsetLeft + 8,
      width: Math.max(el.offsetWidth - 16, 12),
      ready: true,
    });
  }, [activeTab]);

  useEffect(() => {
    updateIndicator();
    const navEl = navRef.current;
    if (!navEl || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(updateIndicator);
    ro.observe(navEl);
    return () => ro.disconnect();
  }, [updateIndicator]);

  return (
    <header
      className={`sticky top-0 z-40 h-14 border-b backdrop-blur-md transition-[background-color,border-color,box-shadow] duration-200 ${
        scrolled
          ? 'border-fd-border bg-fd-background/85 shadow-[0_1px_12px_-4px_rgba(0,0,0,0.08)] dark:bg-fd-background/80 dark:shadow-[0_1px_16px_-4px_rgba(0,0,0,0.45)]'
          : 'border-fd-border/65 bg-fd-background/75 dark:bg-fd-background/70'
      }`}
    >
      <div className="mx-auto flex h-full max-w-[1600px] items-center justify-between gap-3 px-4 lg:px-5">
        {/* Left: mobile menu + collapse + logo */}
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-fd-border text-fd-muted-foreground transition-colors hover:bg-fd-muted hover:text-fd-foreground active:scale-95 lg:hidden"
          >
            <Menu className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onToggleSidebarCollapse}
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-fd-muted-foreground transition-colors hover:bg-fd-muted hover:text-fd-foreground active:scale-95 lg:inline-flex"
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>

          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="group/logo flex items-center gap-2.5 whitespace-nowrap rounded-lg px-1 py-1 text-fd-foreground transition-opacity hover:opacity-90"
          >
            <OpenOxideLogo />
            <span className="text-[15px] font-bold tracking-tight">OpenOxide</span>
            <span className="hidden rounded-md border border-fd-border bg-fd-muted px-1.5 py-0.5 font-mono text-[10px] font-medium text-fd-muted-foreground sm:inline-flex">
              v-0.1.20
            </span>
          </a>

          {/* Section Tabs (Dokploy / Fumadocs style) with sliding indicator */}
          <nav
            ref={navRef}
            aria-label="Documentation sections"
            className="relative ml-4 hidden h-14 items-center gap-1 md:flex"
          >
            {DOC_TABS.map((tab) => {
              const isActive = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabRefs.current[tab.id] = el;
                  }}
                  type="button"
                  onClick={() => onSelectTab(tab.id)}
                  className={`relative flex h-full cursor-pointer items-center px-3 text-sm font-medium transition-colors duration-150 ${
                    isActive
                      ? 'text-fd-foreground'
                      : 'text-fd-muted-foreground hover:text-fd-foreground'
                  }`}
                >
                  <span>{tab.label}</span>
                </button>
              );
            })}
            {indicator.ready && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 left-0 h-[2px] rounded-full bg-fd-primary transition-[transform,width] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  width: `${indicator.width}px`,
                  transform: `translateX(${indicator.left}px)`,
                }}
              />
            )}
          </nav>
        </div>

        {/* Right: search + github + theme */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenSearch}
            className="group flex h-8.5 w-8.5 cursor-pointer items-center justify-center gap-2 rounded-lg border border-fd-border bg-fd-card/90 px-2 text-sm text-fd-muted-foreground transition-all duration-150 hover:border-fd-primary/40 hover:bg-fd-background hover:text-fd-foreground sm:w-56 sm:justify-between sm:px-2.5 lg:w-64"
            aria-label="Search documentation"
          >
            <span className="flex items-center gap-2">
              <Search className="h-3.5 w-3.5 shrink-0 transition-colors group-hover:text-fd-primary" />
              <span className="hidden text-xs sm:inline">Search docs...</span>
            </span>
            <kbd className="hidden rounded border border-fd-border bg-fd-background px-1.5 py-0.5 font-mono text-[10px] font-medium text-fd-muted-foreground transition-colors group-hover:border-fd-primary/30 sm:inline-flex">
              &#8984;K
            </kbd>
          </button>

          <a
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
            aria-label="OpenOxide GitHub Repository"
            title="GitHub"
            className="inline-flex h-8.5 w-8.5 items-center justify-center rounded-lg border border-fd-border text-fd-muted-foreground transition-all duration-150 hover:border-fd-primary/35 hover:bg-fd-muted hover:text-fd-foreground active:scale-95"
          >
            <Github className="h-4 w-4" />
          </a>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={dark ? 'Light mode' : 'Dark mode'}
            className="relative inline-flex h-8.5 w-8.5 cursor-pointer items-center justify-center overflow-hidden rounded-lg border border-fd-border text-fd-muted-foreground transition-all duration-150 hover:border-fd-primary/35 hover:bg-fd-muted hover:text-fd-foreground active:scale-95"
          >
            <Sun
              className={`absolute h-4 w-4 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                dark
                  ? 'scale-100 rotate-0 opacity-100'
                  : 'scale-50 -rotate-90 opacity-0'
              }`}
            />
            <Moon
              className={`absolute h-4 w-4 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                dark
                  ? 'scale-50 rotate-90 opacity-0'
                  : 'scale-100 rotate-0 opacity-100'
              }`}
            />
          </button>
        </div>
      </div>
    </header>
  );
}
