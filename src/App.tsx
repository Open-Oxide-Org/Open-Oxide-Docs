import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Check, ChevronRight, Clock, Copy } from 'lucide-react';
import { Header } from './components/layout/Header';
import { LiveBackground } from './components/layout/LiveBackground';
import { Pagination } from './components/layout/Pagination';
import { SearchModal } from './components/layout/SearchModal';
import { Sidebar } from './components/layout/Sidebar';
import { TableOfContents } from './components/layout/TableOfContents';
import { TabsProvider } from './contexts/TabsContext';
import { DISCORD_URL, DOC_TABS, DOCS_URL, DOCS_VERSION, canonicalFor, findPageByPath, getNeighbors, REPO_URL, seoDescription, seoKeywords, seoTitle, SITE_URL } from './data/navigation';
import { WelcomePage } from './pages/WelcomePage';
import { ArchitecturePage } from './pages/ArchitecturePage';
import { InstallationPage } from './pages/InstallationPage';
import { ServersPage } from './pages/ServersPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { ApplicationsPage } from './pages/ApplicationsPage';
import { StacksDatabasesPage } from './pages/StacksDatabasesPage';
import { TopologyOperationsPage } from './pages/TopologyOperationsPage';
import { IntegrationsPage } from './pages/IntegrationsPage';
import { UpdatesSecurityApiPage } from './pages/UpdatesSecurityApiPage';
import { ConfigurationPage } from './pages/ConfigurationPage';
import { TroubleshootingPage } from './pages/TroubleshootingPage';
import type { DocTabId } from './types/docs';

function renderPage(id: string, onNavigate: (path: string) => void) {
  switch (id) {
    case 'welcome':
      return <WelcomePage onNavigate={onNavigate} />;
    case 'architecture':
      return <ArchitecturePage />;
    case 'installation':
      return <InstallationPage />;
    case 'servers':
      return <ServersPage />;
    case 'projects':
      return <ProjectsPage />;
    case 'applications':
      return <ApplicationsPage />;
    case 'stacks-databases':
      return <StacksDatabasesPage />;
    case 'operations':
      return <TopologyOperationsPage />;
    case 'integrations':
      return <IntegrationsPage />;
    case 'reference':
      return <UpdatesSecurityApiPage />;
    case 'configuration':
      return <ConfigurationPage />;
    case 'troubleshooting':
      return <TroubleshootingPage />;
    default:
      return <WelcomePage onNavigate={onNavigate} />;
  }
}

export function App() {
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );
  const [dark, setDark] = useState<boolean>(() => {
    if (typeof document === 'undefined') return true;
    return document.documentElement.classList.contains('dark');
  });
  const [searchOpen, setSearchOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [copiedPage, setCopiedPage] = useState(false);
  const [readingMinutes, setReadingMinutes] = useState<number>(2);
  const proseRef = useRef<HTMLDivElement>(null);

  const activePage = useMemo(() => findPageByPath(pathname), [pathname]);
  const isWelcome = activePage.path === '/';
  const activeTab: DocTabId = activePage.tab;
  const activeTabMeta = DOC_TABS.find((t) => t.id === activeTab) ?? DOC_TABS[0];
  const { prev, next } = useMemo(() => getNeighbors(activePage), [activePage]);

  // Estimate reading time dynamically from rendered prose
  useEffect(() => {
    const el = proseRef.current;
    if (!el) return;
    const text = el.innerText || el.textContent || '';
    const words = text.trim().split(/\s+/).filter(Boolean).length;
    setReadingMinutes(Math.max(1, Math.round(words / 210)));
  }, [activePage.path]);

  // Keep HTML class, theme-color meta, and localStorage synced with dark state
  const toggleTheme = useCallback(() => {
    setDark((prevDark) => {
      const nextDark = !prevDark;
      document.documentElement.classList.toggle('dark', nextDark);
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', nextDark ? '#0a0a0b' : '#fafafa');
      try {
        localStorage.setItem('openoxide-docs-theme', nextDark ? 'dark' : 'light');
      } catch {
        // ignore storage errors
      }
      return nextDark;
    });
  }, []);

  // Navigation handler supporting optional heading deep link
  const handleNavigate = useCallback((rawPath: string, headingId?: string) => {
    const [pathPart, hashPart] = rawPath.split('#');
    const targetPath = pathPart || '/';
    const targetHash = headingId || hashPart;
    const fullUrl = targetHash ? `${targetPath}#${targetHash}` : targetPath;

    if (window.location.pathname + window.location.hash !== fullUrl) {
      window.history.pushState(null, '', fullUrl);
    }
    setPathname(targetPath);

    if (targetHash) {
      setTimeout(() => {
        const el = document.getElementById(targetHash);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  const handleSelectTab = useCallback(
    (tab: DocTabId) => {
      const found = DOC_TABS.find((t) => t.id === tab);
      if (found) {
        handleNavigate(found.defaultPath);
      }
    },
    [handleNavigate]
  );

  // Scroll to hash fragment on initial load
  useEffect(() => {
    const hash = window.location.hash.replace(/^#/, '');
    if (!hash) return;
    const timer = setTimeout(() => {
      document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
    return () => clearTimeout(timer);
  }, []);

  // Sync browser back/forward buttons
  useEffect(() => {
    const onPopState = () => {
      setPathname(window.location.pathname);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Keep title, description, canonical, OG/Twitter and robots in sync with the page (same values the build prerenders)
  useEffect(() => {
    const known = activePage.path === (pathname.replace(/\/+$/, '') || '/');
    const title = seoTitle(activePage);
    const canonical = canonicalFor(activePage.path);
    const description = seoDescription(activePage);
    const set = (selector: string, attr: string, value: string) =>
      document.head.querySelector(selector)?.setAttribute(attr, value);
    document.title = title;
    set('meta[name="description"]', 'content', description);
    set('meta[name="keywords"]', 'content', seoKeywords(activePage));
    // Unknown paths fall back to Welcome; keep them out of the index
    set('meta[name="robots"]', 'content', known ? 'index, follow' : 'noindex, follow');
    set('link[rel="canonical"]', 'href', canonical);
    set('meta[property="og:title"]', 'content', title);
    set('meta[property="og:description"]', 'content', description);
    set('meta[property="og:url"]', 'content', canonical);
    set('meta[name="twitter:title"]', 'content', title);
    set('meta[name="twitter:description"]', 'content', description);
  }, [activePage, pathname]);

  // Global Cmd+K / Ctrl+K shortcut for search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Intercept clicks on relative doc links inside prose
  const handleProseClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const anchor = (e.target as HTMLElement).closest('a');
    if (!anchor) return;
    const href = anchor.getAttribute('href');
    if (!href) return;
    if (
      href.startsWith('http://') ||
      href.startsWith('https://') ||
      href.startsWith('mailto:') ||
      anchor.getAttribute('target') === '_blank'
    ) {
      return;
    }
    if (href.startsWith('#')) {
      return;
    }
    if (href.startsWith('/')) {
      e.preventDefault();
      handleNavigate(href);
    }
  };

  // Copy page as clean structured Markdown
  const handleCopyPage = async () => {
    const bodyText = proseRef.current?.innerText?.trim() ?? '';
    const md = [
      `# ${activePage.title}`,
      '',
      `> ${activePage.description}`,
      '',
      `Source: ${REPO_URL}`,
      `URL: ${DOCS_URL}${activePage.path}`,
      '',
      bodyText,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(md);
      setCopiedPage(true);
      setTimeout(() => setCopiedPage(false), 1800);
    } catch {
      setCopiedPage(false);
    }
  };

  return (
    <TabsProvider>
      <div id="nd-docs-layout" className="relative min-h-screen bg-fd-background text-fd-foreground">
        <LiveBackground dark={dark} />
        <div className="relative z-10">
          <Header
            activeTab={activeTab}
            onSelectTab={handleSelectTab}
            onNavigate={handleNavigate}
            onOpenSearch={() => setSearchOpen(true)}
            dark={dark}
            onToggleTheme={toggleTheme}
            sidebarCollapsed={sidebarCollapsed}
            onToggleSidebarCollapse={() => setSidebarCollapsed((c) => !c)}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
          />

          <div className="mx-auto flex w-full max-w-[1600px]">
            {/* Left Collapsible Sidebar */}
            <Sidebar
              activePage={activePage}
              activeTab={activeTab}
              onSelectTab={handleSelectTab}
              onNavigate={handleNavigate}
              collapsed={sidebarCollapsed}
              mobileOpen={mobileMenuOpen}
              onCloseMobile={() => setMobileMenuOpen(false)}
            />

            {/* Center Content Area */}
            <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 sm:py-8 lg:px-10 xl:px-10 2xl:px-14">
              <article
                key={activePage.path}
                className={`animate-page-enter mx-auto w-full min-w-0 ${
                  isWelcome
                    ? 'max-w-[820px]'
                    : activePage.id === 'reference' || activePage.id === 'configuration'
                      ? 'max-w-[980px]'
                      : activePage.id === 'architecture'
                        ? 'max-w-[960px]'
                        : 'max-w-[820px]'
                }`}
              >
                {/* Per-page Action Bar & Header (hidden on Welcome hero) */}
                {!isWelcome && (
                  <>
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-2.5 text-xs text-fd-muted-foreground sm:gap-3">
                      <nav aria-label="Breadcrumb" className="flex min-w-0 flex-wrap items-center gap-1 font-medium sm:gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleSelectTab(activeTab)}
                          className="cursor-pointer transition-colors hover:text-fd-foreground"
                        >
                          {activeTabMeta.label}
                        </button>
                        <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-55" />
                        <span>{activePage.category}</span>
                        <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-55" />
                        <span className="text-fd-foreground">{activePage.title}</span>
                      </nav>

                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-fd-muted-foreground/85">
                          <Clock className="h-3 w-3 shrink-0" />
                          <span>~{readingMinutes} min read</span>
                        </span>

                        <span className="hidden h-3 w-px bg-fd-border sm:inline-block" aria-hidden="true" />

                        <button
                          type="button"
                          onClick={handleCopyPage}
                          className={`inline-flex cursor-pointer items-center gap-1.5 text-[11.5px] font-medium transition-colors duration-150 ${
                            copiedPage
                              ? 'text-[#c2410c] dark:text-[#fb923c]'
                              : 'text-fd-muted-foreground hover:text-fd-foreground'
                          }`}
                        >
                          {copiedPage ? (
                            <Check className="h-3 w-3" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                          <span>{copiedPage ? 'Copied' : 'Copy page'}</span>
                        </button>

                        <span className="hidden h-3 w-px bg-fd-border sm:inline-block" aria-hidden="true" />

                        <a
                          href={REPO_URL}
                          target="_blank"
                          rel="noreferrer"
                          className="group inline-flex items-center gap-1 text-[11.5px] font-medium text-fd-muted-foreground transition-colors hover:text-fd-foreground"
                        >
                          <span>View source on GitHub</span>
                          <ArrowUpRight className="h-3 w-3 opacity-65 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                        </a>
                      </div>
                    </div>

                    <header className="mb-10 border-b border-fd-border pb-8">
                      <p className="mb-3 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#c2410c] dark:text-[#fb923c]">
                        {activePage.category}
                      </p>
                      <h1 className="text-[clamp(1.85rem,5vw,2.6rem)] font-semibold leading-[1.1] tracking-[-0.035em] text-fd-foreground break-words">
                        {activePage.title}
                      </h1>
                      <p className="mt-3.5 max-w-[62ch] text-[15.5px] leading-relaxed text-fd-muted-foreground sm:text-[17px]">
                        {activePage.description}
                      </p>
                    </header>
                  </>
                )}

                {/* Page Body */}
                <div ref={proseRef} onClick={handleProseClick}>
                  {renderPage(activePage.id, handleNavigate)}
                </div>

                {/* Prev / Next Navigation */}
                <Pagination prev={prev} next={next} onNavigate={handleNavigate} />

                <footer className="mt-10 flex flex-col gap-3 border-t border-fd-border pt-5 text-[12px] text-fd-muted-foreground sm:flex-row sm:items-center sm:justify-between">
                  <span className="font-mono">OpenOxide {DOCS_VERSION} · Apache-2.0</span>
                  <span className="flex items-center gap-4">
                    <a href={SITE_URL} target="_blank" rel="noreferrer" className="transition-colors hover:text-fd-foreground">openoxide.in</a>
                    <a href={REPO_URL} target="_blank" rel="noreferrer" className="transition-colors hover:text-fd-foreground">GitHub</a>
                    <a href={DISCORD_URL} target="_blank" rel="noreferrer" className="transition-colors hover:text-[#5865F2]">Discord</a>
                  </span>
                </footer>
              </article>
            </main>

            {/* Right Sticky TOC */}
            <TableOfContents headings={activePage.headings} pageId={activePage.id} />
          </div>

          {/* Cmd+K Search Modal */}
          <SearchModal
            open={searchOpen}
            onClose={() => setSearchOpen(false)}
            onNavigate={handleNavigate}
          />
        </div>
      </div>
    </TabsProvider>
  );
}

export default App;
