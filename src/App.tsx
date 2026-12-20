import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, ChevronRight, Copy, ExternalLink } from 'lucide-react';
import { Header } from './components/layout/Header';
import { LiveBackground } from './components/layout/LiveBackground';
import { Pagination } from './components/layout/Pagination';
import { SearchModal } from './components/layout/SearchModal';
import { Sidebar } from './components/layout/Sidebar';
import { TableOfContents } from './components/layout/TableOfContents';
import { DOC_TABS, findPageByPath, getNeighbors, REPO_URL } from './data/navigation';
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
    default:
      return <WelcomePage onNavigate={onNavigate} />;
  }
}

export function App() {
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );
  const [dark, setDark] = useState<boolean>(() => {
    if (typeof document === 'undefined') return false;
    return document.documentElement.classList.contains('dark');
  });
  const [searchOpen, setSearchOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [copiedPage, setCopiedPage] = useState(false);

  const activePage = useMemo(() => findPageByPath(pathname), [pathname]);
  const activeTab: DocTabId = activePage.tab;
  const activeTabMeta = DOC_TABS.find((t) => t.id === activeTab) ?? DOC_TABS[0];
  const { prev, next } = useMemo(() => getNeighbors(activePage), [activePage]);

  // Keep HTML class and localStorage synced with dark state
  const toggleTheme = useCallback(() => {
    setDark((prevDark) => {
      const nextDark = !prevDark;
      document.documentElement.classList.toggle('dark', nextDark);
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

  // Update document title on page change
  useEffect(() => {
    document.title =
      activePage.path === '/'
        ? 'OpenOxide Docs — Self-hosted PaaS written in Rust'
        : `${activePage.title} — OpenOxide Docs`;
  }, [activePage]);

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

  // Copy page summary as markdown (OpenShip-inspired convenience)
  const handleCopyMarkdown = async () => {
    const md = [
      `# ${activePage.title}`,
      '',
      `> ${activePage.description}`,
      '',
      `Source: ${REPO_URL}`,
      `Sections: ${activePage.headings.map((h) => h.title).join(' · ')}`,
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
        <main className="min-w-0 flex-1 px-5 py-8 sm:px-8 lg:px-12 xl:px-14">
          <article key={activePage.path} className="animate-page-enter mx-auto w-full max-w-[780px]">
            {/* Breadcrumb */}
            <div className="mb-4 flex flex-wrap items-center gap-1.5 text-xs font-medium text-fd-muted-foreground">
              <button
                type="button"
                onClick={() => handleSelectTab(activeTab)}
                className="cursor-pointer transition-colors hover:text-fd-foreground"
              >
                {activeTabMeta.label}
              </button>
              <ChevronRight className="h-3.5 w-3.5 opacity-60" />
              <span>{activePage.category}</span>
              <ChevronRight className="h-3.5 w-3.5 opacity-60" />
              <span className="text-fd-foreground">{activePage.title}</span>
            </div>

            {/* Page Title & 1-Line Summary */}
            <header className="mb-8 border-b border-fd-border pb-6">
              <h1 className="text-3xl font-semibold tracking-[-0.03em] text-fd-foreground sm:text-[2.15rem]">
                {activePage.title}
              </h1>
              <p className="mt-2.5 text-[15.5px] leading-relaxed text-fd-muted-foreground">
                {activePage.description}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyMarkdown}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-all duration-200 active:scale-95 ${
                    copiedPage
                      ? 'animate-pop-in border-emerald-500/35 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                      : 'border-fd-border bg-black/[0.02] text-fd-muted-foreground hover:border-fd-primary/40 hover:text-fd-foreground dark:bg-white/[0.02]'
                  }`}
                >
                  <span className="relative flex h-3.5 w-3.5 items-center justify-center">
                    <Copy
                      className={`absolute h-3.5 w-3.5 transition-all duration-200 ${
                        copiedPage ? 'scale-50 rotate-12 opacity-0' : 'scale-100 rotate-0 opacity-100'
                      }`}
                    />
                    <Check
                      className={`absolute h-3.5 w-3.5 text-emerald-500 transition-all duration-200 ${
                        copiedPage ? 'scale-100 rotate-0 opacity-100' : 'scale-50 -rotate-12 opacity-0'
                      }`}
                    />
                  </span>
                  <span>{copiedPage ? 'Copied' : 'Copy Markdown'}</span>
                </button>
                <a
                  href={REPO_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-fd-border bg-black/[0.02] px-2.5 py-1 text-xs font-medium text-fd-muted-foreground transition-colors hover:border-fd-primary/40 hover:text-fd-foreground dark:bg-white/[0.02]"
                >
                  <span>OpenOxide on GitHub</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </header>

            {/* Page Body */}
            <div onClick={handleProseClick}>
              {renderPage(activePage.id, handleNavigate)}
            </div>

            {/* Prev / Next Navigation */}
            <Pagination prev={prev} next={next} onNavigate={handleNavigate} />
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
  );
}
export default App;
