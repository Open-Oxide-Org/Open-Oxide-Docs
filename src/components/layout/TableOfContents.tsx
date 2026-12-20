import { useCallback, useEffect, useRef, useState } from 'react';
import { AlignLeft, ArrowUpRight, MessageSquare } from 'lucide-react';
import { REPO_URL } from '../../data/navigation';
import type { TocHeading } from '../../types/docs';

interface TableOfContentsProps {
  headings: TocHeading[];
  pageId: string;
}

export function TableOfContents({ headings, pageId }: TableOfContentsProps) {
  const [activeId, setActiveId] = useState<string>(headings[0]?.id ?? '');
  const listRef = useRef<HTMLUListElement>(null);
  const itemRefs = useRef<Record<string, HTMLLIElement | null>>({});
  const [bar, setBar] = useState<{ top: number; height: number; ready: boolean }>({
    top: 0,
    height: 0,
    ready: false,
  });

  useEffect(() => {
    setActiveId(headings[0]?.id ?? '');
    if (headings.length === 0) return;

    const elements = headings
      .map((h) => document.getElementById(h.id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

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
        rootMargin: '-80px 0px -65% 0px',
        threshold: [0, 1],
      }
    );

    elements.forEach((el) => observer.observe(el));

    const handleScroll = () => {
      if (window.scrollY < 40) {
        setActiveId(headings[0].id);
      } else if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 40
      ) {
        setActiveId(headings[headings.length - 1].id);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', handleScroll);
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

  return (
    <aside className="hidden w-[232px] shrink-0 xl:block">
      <div className="sticky top-14 flex max-h-[calc(100vh-3.5rem)] flex-col overflow-y-auto px-4 py-8">
        <div className="mb-3 flex items-center gap-2 font-mono text-[10.5px] font-medium uppercase tracking-[0.09em] text-fd-muted-foreground">
          <AlignLeft className="h-3.5 w-3.5 text-[#f97316]" />
          <span>On this page</span>
        </div>

        <nav aria-label="On this page" className="relative border-l border-fd-border">
          {/* Smooth sliding warm rust active-heading indicator bar */}
          {bar.ready && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -left-px top-0 w-[2px] rounded-full bg-gradient-to-b from-[#f97316] to-[#fb923c] shadow-[0_0_10px_rgba(249,115,22,0.45)] transition-[transform,height,opacity] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                transform: `translateY(${bar.top}px)`,
                height: `${bar.height}px`,
              }}
            />
          )}

          <ul ref={listRef} className="space-y-1">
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
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToHeading(h.id);
                    }}
                    className={`block py-1 text-[13px] leading-snug transition-colors duration-150 ${
                      h.depth === 3 ? 'pl-6' : 'pl-3.5'
                    } ${
                      isActive
                        ? 'font-medium text-fd-accent-foreground'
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

        <div className="mt-8 space-y-2 border-t border-fd-border pt-4 text-xs text-fd-muted-foreground">
          <a
            href={`${REPO_URL}/blob/master/README.md`}
            target="_blank"
            rel="noreferrer"
            className="group flex items-center justify-between transition-colors hover:text-[#fb923c]"
          >
            <span>Source README</span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
          <a
            href={`${REPO_URL}/issues`}
            target="_blank"
            rel="noreferrer"
            className="group flex items-center justify-between transition-colors hover:text-[#fb923c]"
          >
            <span className="inline-flex items-center gap-1.5">
              <MessageSquare className="h-3 w-3" />
              <span>Report issue</span>
            </span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </div>
      </div>
    </aside>
  );
}
