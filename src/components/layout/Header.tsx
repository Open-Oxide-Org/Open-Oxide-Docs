import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Sun,
} from 'lucide-react';
import { DISCORD_URL, DOC_TABS, DOCS_VERSION, REPO_URL, SITE_URL } from '../../data/navigation';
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

function DiscordIcon({ size = 17 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.32 4.37A19.8 19.8 0 0 0 15.43 2.85a.07.07 0 0 0-.08.04c-.21.38-.45.87-.6 1.26a18.3 18.3 0 0 0-5.5 0c-.16-.4-.4-.88-.62-1.26a.08.08 0 0 0-.08-.04c-1.7.3-3.33.82-4.88 1.52a.07.07 0 0 0-.03.03C.53 9.05-.32 13.6.1 18.1a.08.08 0 0 0 .03.06 19.9 19.9 0 0 0 6 3.03.08.08 0 0 0 .08-.03c.46-.63.87-1.3 1.22-2a.08.08 0 0 0-.04-.1 13.1 13.1 0 0 1-1.87-.9.08.08 0 0 1 0-.13l.37-.29a.07.07 0 0 1 .08-.01c3.93 1.8 8.18 1.8 12.06 0a.07.07 0 0 1 .08.01l.37.3a.08.08 0 0 1 0 .12c-.6.35-1.22.65-1.87.9a.08.08 0 0 0-.04.11c.36.7.77 1.36 1.22 1.99a.08.08 0 0 0 .08.03 19.8 19.8 0 0 0 6-3.03.08.08 0 0 0 .03-.05c.5-5.2-.84-9.72-3.55-13.73a.06.06 0 0 0-.03-.03ZM8.02 15.33c-1.18 0-2.16-1.09-2.16-2.42 0-1.33.96-2.42 2.16-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.33-.96 2.42-2.16 2.42Zm7.97 0c-1.18 0-2.16-1.09-2.16-2.42 0-1.33.95-2.42 2.16-2.42 1.2 0 2.17 1.1 2.15 2.42 0 1.33-.95 2.42-2.15 2.42Z" />
    </svg>
  );
}

function GitHubIcon({ size = 17 }: { size?: number }) {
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

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 14);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 h-16 transition-[background-color,backdrop-filter,border-color] duration-250 ${
        scrolled
          ? 'border-b border-fd-border/70 bg-white/75 backdrop-blur-xl backdrop-saturate-150 shadow-[0_1px_0_rgba(255,255,255,0.02)] dark:bg-[#0a0a0b]/72'
          : 'border-b border-fd-border/40 bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-full max-w-[1600px] items-center justify-between gap-2 px-3 sm:gap-3 sm:px-4 lg:px-6">
        {/* Left: mobile menu + collapse + logo + section tabs */}
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-fd-border text-fd-muted-foreground transition-colors hover:bg-fd-muted hover:text-fd-foreground active:scale-95 lg:hidden"
          >
            <Menu className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onToggleSidebarCollapse}
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-fd-muted-foreground transition-colors hover:bg-black/[0.04] hover:text-fd-foreground active:scale-95 dark:hover:bg-white/[0.05] lg:inline-flex"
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
            className="group/logo flex shrink-0 items-center gap-2 whitespace-nowrap px-0.5 py-1 text-fd-foreground transition-opacity hover:opacity-90 sm:gap-2.5 sm:px-1"
          >
            <OpenOxideLogo className="h-6 w-6 sm:h-7 sm:w-7" />
            <span className="text-[14.5px] font-semibold tracking-[-0.025em] sm:text-[15.5px]">
              OpenOxide
            </span>
            <span className="hidden items-center gap-1.5 font-mono text-[11px] font-medium tracking-[0.02em] text-fd-muted-foreground min-[420px]:inline-flex md:hidden lg:inline-flex">
              <span
                className="version-dot-pulse inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-[#f97316]"
                aria-hidden="true"
              />
              <span>{DOCS_VERSION}</span>
            </span>
          </a>

          {/* Landing-matched text-only section tabs: bold active + hover-only 0% -> 100% underline */}
          <nav
            aria-label="Documentation sections"
            className="ml-3 hidden shrink-0 items-center gap-3.5 md:flex lg:ml-5 lg:gap-5 xl:ml-6 xl:gap-6"
          >
            {DOC_TABS.map((tab) => {
              const isActive = tab.id === activeTab;
              return (
                <a
                  key={tab.id}
                  href={tab.defaultPath}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectTab(tab.id);
                  }}
                  className={`group/tab relative cursor-pointer whitespace-nowrap py-1.5 text-[13px] transition-colors duration-200 lg:text-[13.5px] ${
                    isActive
                      ? 'font-bold text-fd-foreground'
                      : 'font-medium text-fd-muted-foreground hover:text-fd-foreground'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] origin-left scale-x-0 rounded-full bg-fd-foreground/55 transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/tab:scale-x-100 group-focus-visible/tab:scale-x-100"
                  />
                </a>
              );
            })}
          </nav>
        </div>

        {/* Right: compact Cmd+K search + openoxide.in + GitHub icon + theme toggle */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-2 lg:gap-2.5">
          <button
            type="button"
            onClick={onOpenSearch}
            className="group flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg border border-fd-border bg-black/[0.025] px-2 text-xs text-fd-muted-foreground transition-all duration-150 hover:border-fd-border-2 hover:bg-black/[0.045] hover:text-fd-foreground dark:bg-white/[0.03] dark:hover:border-white/20 dark:hover:bg-white/[0.055] sm:w-40 sm:justify-between sm:px-2.5 md:w-32 lg:w-44 xl:w-52"
            aria-label="Search documentation"
          >
            <span className="flex min-w-0 items-center gap-1.5">
              <Search className="h-3.5 w-3.5 shrink-0 transition-colors group-hover:text-[#fb923c]" />
              <span className="hidden truncate sm:inline">Search…</span>
            </span>
            <kbd className="hidden shrink-0 rounded border border-fd-border bg-black/[0.03] px-1.5 py-px font-mono text-[10px] font-medium text-fd-muted-foreground/80 dark:bg-white/[0.04] sm:inline-flex md:hidden lg:inline-flex">
              &#8984;K
            </kbd>
          </button>

          <a
            href={SITE_URL}
            target="_blank"
            rel="noreferrer"
            className="group hidden shrink-0 items-center gap-1 whitespace-nowrap py-1 text-[13px] font-medium text-fd-muted-foreground transition-colors hover:text-fd-foreground xl:inline-flex"
          >
            <span>openoxide.in</span>
            <ArrowUpRight className="h-3.5 w-3.5 opacity-60 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
          </a>

          <a
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
            aria-label="OpenOxide GitHub Repository"
            title="GitHub"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center text-fd-muted-foreground transition-all duration-200 hover:-translate-y-px hover:text-fd-foreground"
          >
            <GitHubIcon size={17} />
          </a>

          <a
            href={DISCORD_URL}
            target="_blank"
            rel="noreferrer"
            aria-label="OpenOxide Discord community"
            title="Discord"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center text-fd-muted-foreground transition-all duration-200 hover:-translate-y-px hover:text-[#5865F2]"
          >
            <DiscordIcon size={17} />
          </a>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={dark ? 'Light mode' : 'Dark mode'}
            className="relative inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-lg text-fd-muted-foreground transition-all duration-150 hover:bg-black/[0.045] hover:text-fd-foreground active:scale-95 dark:hover:bg-white/[0.06]"
          >
            <Sun
              className={`absolute h-4 w-4 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                dark ? 'scale-100 rotate-0 opacity-100' : 'scale-50 -rotate-90 opacity-0'
              }`}
            />
            <Moon
              className={`absolute h-4 w-4 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                dark ? 'scale-50 rotate-90 opacity-0' : 'scale-100 rotate-0 opacity-100'
              }`}
            />
          </button>
        </div>
      </div>
    </header>
  );
}
