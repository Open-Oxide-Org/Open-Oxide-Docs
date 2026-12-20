import { useCallback, useEffect, useRef, useState } from 'react';
import {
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
      className={`${className} shrink-0 bg-transparent object-contain invert transition-transform duration-200 group-hover/logo:scale-105 dark:invert-0`}
    />
  );
}

function GitHubIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 1.27a11 11 0 0 0-3.48 21.46c.55.1.75-.24.75-.53v-1.85c-3.06.66-3.7-1.48-3.7-1.48-.5-1.27-1.22-1.6-1.22-1.6-.99-.68.08-.67.08-.67 1.1.08 1.68 1.13 1.68 1.13.98 1.67 2.56 1.19 3.19.91.1-.71.38-1.19.7-1.46-2.44-.28-5.01-1.22-5.01-5.43 0-1.2.43-2.18 1.13-2.95-.11-.28-.49-1.4.11-2.91 0 0 .92-.3 3.02 1.12a10.5 10.5 0 0 1 5.5 0c2.1-1.42 3.02-1.12 3.02-1.12.6 1.51.22 2.63.11 2.91.7.77 1.13 1.75 1.13 2.95 0 4.22-2.58 5.15-5.03 5.42.39.34.75 1.01.75 2.04v3.02c0 .29.2.63.76.53A11 11 0 0 0 12 1.27Z" />
    </svg>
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
      left: el.offsetLeft + 10,
      width: Math.max(el.offsetWidth - 20, 12),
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
          ? 'border-fd-border bg-white/85 shadow-[0_1px_12px_-4px_rgba(0,0,0,0.06)] dark:bg-[#0a0a0b]/85 dark:shadow-[0_1px_18px_-4px_rgba(0,0,0,0.55)]'
          : 'border-fd-border/75 bg-white/75 dark:bg-[#0a0a0b]/75'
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
            className="hidden h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-fd-muted-foreground transition-colors hover:bg-black/[0.04] hover:text-fd-foreground active:scale-95 dark:hover:bg-white/[0.05] lg:inline-flex"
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
            className="group/logo flex items-center gap-2.5 whitespace-nowrap px-1 py-1 text-fd-foreground transition-opacity hover:opacity-90"
          >
            <OpenOxideLogo />
            <span className="text-[15.5px] font-semibold tracking-[-0.02em]">OpenOxide</span>
            <span className="hidden items-center gap-1.5 font-mono text-[11.5px] font-medium tracking-[0.02em] text-fd-muted-foreground sm:inline-flex">
              <span
                className="version-dot-pulse inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-[#f97316]"
                aria-hidden="true"
              />
              <span>v-0.1.20</span>
            </span>
          </a>

          {/* Section Tabs matching Landing hover-underline style + active sliding bar */}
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
                  className={`group/tab relative flex h-full cursor-pointer items-center px-3 text-[13.5px] transition-colors duration-200 ${
                    isActive
                      ? 'font-semibold text-fd-foreground'
                      : 'font-medium text-fd-muted-foreground hover:text-fd-foreground'
                  }`}
                >
                  <span>{tab.label}</span>
                  {!isActive && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-3 bottom-[14px] h-[1.5px] origin-left scale-x-0 rounded-full bg-fd-foreground/45 transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/tab:scale-x-100"
                    />
                  )}
                </button>
              );
            })}
            {indicator.ready && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 left-0 h-[2px] rounded-full bg-gradient-to-r from-[#f97316] to-[#fb923c] transition-[transform,width] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  width: `${indicator.width}px`,
                  transform: `translateX(${indicator.left}px)`,
                }}
              />
            )}
          </nav>
        </div>

        {/* Right: search + icon-only github + theme */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenSearch}
            className="group flex h-8.5 w-8.5 cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-fd-border bg-black/[0.025] px-2 text-sm text-fd-muted-foreground backdrop-blur-xs transition-all duration-150 hover:border-fd-primary/40 hover:bg-black/[0.04] hover:text-fd-foreground dark:bg-white/[0.025] dark:hover:border-white/20 dark:hover:bg-white/[0.045] sm:w-56 sm:justify-between sm:px-2.5 lg:w-64"
            aria-label="Search documentation"
          >
            <span className="flex items-center gap-2">
              <Search className="h-3.5 w-3.5 shrink-0 transition-colors group-hover:text-fd-primary" />
              <span className="hidden text-xs sm:inline">Search docs...</span>
            </span>
            <kbd className="hidden rounded border border-fd-border bg-fd-background/80 px-1.5 py-0.5 font-mono text-[10px] font-medium text-fd-muted-foreground transition-colors group-hover:border-fd-primary/30 sm:inline-flex">
              &#8984;K
            </kbd>
          </button>

          <a
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
            aria-label="OpenOxide GitHub Repository"
            title="GitHub"
            className="inline-flex h-8 w-8 items-center justify-center text-fd-muted-foreground transition-all duration-200 hover:-translate-y-px hover:text-fd-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f97316]"
          >
            <GitHubIcon size={18} />
          </a>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={dark ? 'Light mode' : 'Dark mode'}
            className="relative inline-flex h-8.5 w-8.5 cursor-pointer items-center justify-center overflow-hidden rounded-[10px] border border-fd-border bg-black/[0.02] text-fd-muted-foreground transition-all duration-150 hover:border-fd-primary/35 hover:bg-black/[0.05] hover:text-fd-foreground active:scale-95 dark:bg-white/[0.02] dark:hover:border-white/20 dark:hover:bg-white/[0.05]"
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
