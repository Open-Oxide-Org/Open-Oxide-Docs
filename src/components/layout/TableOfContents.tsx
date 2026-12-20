import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlignLeft,
  ArrowUp,
  ArrowUpRight,
  Check,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';
import { REPO_URL } from '../../data/navigation';
import type { TocHeading } from '../../types/docs';

interface TableOfContentsProps {
  headings: TocHeading[];
  pageId: string;
}

export function TableOfContents({ headings, pageId }: TableOfContentsProps) {
  const [activeId, setActiveId] = useState<string>(headings[0]?.id ?? '');
  const [progress, setProgress] = useState<number>(0);
  const [feedback, setFeedback] = useState<'up' | 'down' | null>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const itemRefs = useRef<Record<string, HTMLLIElement | null>>({});
  const [bar, setBar] = useState<{ top: number; height: number; ready: boolean }>({
    top: 0,
    height: 0,
    ready: false,
  });

  // Reset feedback when switching pages
  useEffect(() => {
    setFeedback(null);
  }, [pageId]);

  useEffect(() => {
    setActiveId(headings[0]?.id ?? '');
    if (headings.length === 0) return;

    const elements = headings
      .map((h) => document.getElementById(h.id))
      .filter((el): el is HTMLElement => el !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: '-88px 0px -65% 0px',
        threshold: [0, 1],
      }
    );

    elements.forEach((el) => observer.observe(el));

    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const pct = maxScroll > 0 ? Math.min(100, Math.max(0, Math.round((scrollTop / maxScroll) * 100))) : 100;
      setProgress(pct);

      if (scrollTop < 40) {
        setActiveId(headings[0].id);
      } else if (scrollTop >= maxScroll - 36) {
        setActiveId(headings[headings.length - 1].id);
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [headings, pageId]);

  const updateBar = useCallback(() => {
    const li = itemRefs.current[activeId];
    if (!li) {
      setBar((prev) => (prev.ready ? { ...prev, ready: false } : prev));
      return;
    }
    setBar({
      top: li.offsetTop + 4,
      height: Math.max(li.offsetHeight - 8, 14),
      ready: true,
    });
  }, [activeId]);

  useEffect(() => {
    updateBar();
    const listEl = listRef.current;
    if (!listEl || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(updateBar);
    ro.observe(listEl);
    return () => ro.disconnect();
  }, [updateBar, pageId]);

  const scrollToHeading = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.history.replaceState(null, '', `#${id}`);
      setActiveId(id);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <aside className="hidden w-[212px] shrink-0 xl:block 2xl:w-[236px]">
      <div className="sticky top-16 flex max-h-[calc(100vh-4rem)] flex-col overflow-y-auto px-3 py-8 2xl:px-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-mono text-[10.5px] font-medium uppercase tracking-[0.09em] text-fd-muted-foreground">
            <AlignLeft className="h-3.5 w-3.5 text-[#f97316]" />
            <span>On this page</span>
          </div>
          <span
            aria-label={`Reading progress ${progress}%`}
            className="font-mono text-[10px] font-medium tabular-nums text-fd-muted-foreground/80"
          >
            {progress}%
          </span>
        </div>

        {/* Hairline reading progress rail */}
        <div
          aria-hidden="true"
          className="mb-3 h-px w-full overflow-hidden rounded-full bg-fd-border"
        >
          <div
            className="h-full bg-gradient-to-r from-[#f97316] to-[#fb923c] transition-[width] duration-150 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        <nav aria-label="On this page" className="relative border-l border-fd-border">
          {/* Smooth sliding --rust-2 active-heading indicator bar */}
          {bar.ready && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -left-px top-0 w-[2px] rounded-full bg-[#fb923c] shadow-[0_0_10px_rgba(251,146,60,0.45)] transition-[transform,height,opacity] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                transform: `translateY(${bar.top}px)`,
                height: `${bar.height}px`,
              }}
            />
          )}

          <ul ref={listRef} className="space-y-0.5">
            {headings.map((h) => {
              const isActive = h.id === activeId;
              return (
                <li
                  key={h.id}
                  ref={(el) => {
                    itemRefs.current[h.id] = el;
                  }}
                >
                  <a
                    href={`#${h.id}`}
                    aria-current={isActive ? 'location' : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToHeading(h.id);
                    }}
                    className={`block py-1 text-[13px] leading-snug transition-colors duration-150 ${
                      h.depth === 3 ? 'pl-6' : 'pl-3.5'
                    } ${
                      isActive
                        ? 'font-medium text-fd-foreground'
                        : 'text-fd-muted-foreground hover:text-fd-foreground'
                    }`}
                  >
                    {h.title}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Was this helpful? */}
        <div className="mt-8 border-t border-fd-border/70 pt-4">
          {feedback ? (
            <div className="animate-tab-panel flex items-center gap-1.5 text-xs text-fd-foreground">
              <Check className="h-3.5 w-3.5 text-emerald-500" />
              <span>Thanks for the feedback!</span>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-[11.5px] font-medium text-fd-muted-foreground">
                Was this helpful?
              </p>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setFeedback('up')}
                  aria-label="Helpful"
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-fd-border px-2 py-1 text-[11px] font-medium text-fd-muted-foreground transition-colors hover:border-emerald-500/40 hover:bg-emerald-500/10 hover:text-emerald-600 dark:hover:text-emerald-400"
                >
                  <ThumbsUp className="h-3 w-3" />
                  <span>Yes</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFeedback('down')}
                  aria-label="Not helpful"
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-fd-border px-2 py-1 text-[11px] font-medium text-fd-muted-foreground transition-colors hover:border-[#f97316]/40 hover:bg-[#f97316]/10 hover:text-[#ea580c] dark:hover:text-[#fb923c]"
                >
                  <ThumbsDown className="h-3 w-3" />
                  <span>No</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Utility links */}
        <div className="mt-5 space-y-2 border-t border-fd-border/70 pt-4 text-xs text-fd-muted-foreground">
          {progress > 15 && (
            <button
              type="button"
              onClick={scrollToTop}
              className="group flex w-full cursor-pointer items-center justify-between text-left transition-colors hover:text-fd-foreground"
            >
              <span>Back to top</span>
              <ArrowUp className="h-3.5 w-3.5 transition-transform duration-150 group-hover:-translate-y-0.5" />
            </button>
          )}
          <a
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
            className="group flex items-center justify-between transition-colors hover:text-[#fb923c]"
          >
            <span>View on GitHub</span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </div>
      </div>
    </aside>
  );
}
