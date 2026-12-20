import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { DocNavItem } from '../../types/docs';

interface PaginationProps {
  prev: DocNavItem | null;
  next: DocNavItem | null;
  onNavigate: (path: string) => void;
}

export function Pagination({ prev, next, onNavigate }: PaginationProps) {
  return (
    <nav
      aria-label="Page navigation"
      className="mt-14 grid grid-cols-1 gap-3 border-t border-fd-border pt-6 sm:grid-cols-2"
    >
      {prev ? (
        <a
          href={prev.path}
          onClick={(e) => {
            e.preventDefault();
            onNavigate(prev.path);
          }}
          className="group relative flex flex-col gap-1 overflow-hidden rounded-xl border border-fd-border bg-fd-card/60 p-4 transition-all duration-200 hover:border-[#f97316]/35 hover:bg-black/[0.02] dark:bg-[#101012]/55 dark:hover:bg-white/[0.025]"
        >
          <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-medium uppercase tracking-[0.08em] text-fd-muted-foreground">
            <ArrowLeft className="h-3 w-3 transition-transform duration-200 group-hover:-translate-x-0.5 group-hover:text-[#fb923c]" />
            <span>Previous</span>
          </span>
          <span className="text-[15px] font-semibold tracking-tight text-fd-foreground">
            {prev.title}
          </span>
          <span className="line-clamp-1 text-xs text-fd-muted-foreground">
            {prev.description}
          </span>
        </a>
      ) : (
        <div className="hidden sm:block" />
      )}

      {next && (
        <a
          href={next.path}
          onClick={(e) => {
            e.preventDefault();
            onNavigate(next.path);
          }}
          className="group relative flex flex-col items-start gap-1 overflow-hidden rounded-xl border border-fd-border bg-fd-card/60 p-4 text-left transition-all duration-200 hover:border-[#f97316]/35 hover:bg-black/[0.02] dark:bg-[#101012]/55 dark:hover:bg-white/[0.025] sm:items-end sm:text-right"
        >
          <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-medium uppercase tracking-[0.08em] text-fd-muted-foreground">
            <span>Next</span>
            <ArrowRight className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-[#fb923c]" />
          </span>
          <span className="text-[15px] font-semibold tracking-tight text-fd-foreground">
            {next.title}
          </span>
          <span className="line-clamp-1 text-xs text-fd-muted-foreground">
            {next.description}
          </span>
        </a>
      )}
    </nav>
  );
}
