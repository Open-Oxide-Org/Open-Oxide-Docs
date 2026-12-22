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
      className="mt-14 grid grid-cols-1 gap-3 sm:grid-cols-2"
    >
      {prev ? (
        <a
          href={prev.path}
          onClick={(e) => {
            e.preventDefault();
            onNavigate(prev.path);
          }}
          className="group flex flex-col gap-1 rounded-xl border border-fd-border bg-fd-card/40 p-4 text-left transition-all duration-200 hover:-translate-y-px hover:border-[#f97316]/40 hover:bg-[#f97316]/[0.03]"
        >
          <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-medium uppercase tracking-[0.08em] text-fd-muted-foreground transition-colors group-hover:text-fd-foreground">
            <ArrowLeft className="h-3 w-3 transition-transform duration-200 group-hover:-translate-x-1 group-hover:text-[#f97316] dark:group-hover:text-[#fb923c]" />
            <span>Previous</span>
          </span>
          <span className="text-[15.5px] font-semibold tracking-tight text-fd-foreground transition-colors group-hover:text-[#c2410c] dark:group-hover:text-[#fb923c]">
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
          className="group flex flex-col items-start gap-1 rounded-xl border border-fd-border bg-fd-card/40 p-4 text-left transition-all duration-200 hover:-translate-y-px hover:border-[#f97316]/40 hover:bg-[#f97316]/[0.03] sm:items-end sm:text-right"
        >
          <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-medium uppercase tracking-[0.08em] text-fd-muted-foreground transition-colors group-hover:text-fd-foreground">
            <span>Next</span>
            <ArrowRight className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-1 group-hover:text-[#f97316] dark:group-hover:text-[#fb923c]" />
          </span>
          <span className="text-[15.5px] font-semibold tracking-tight text-fd-foreground transition-colors group-hover:text-[#c2410c] dark:group-hover:text-[#fb923c]">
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
