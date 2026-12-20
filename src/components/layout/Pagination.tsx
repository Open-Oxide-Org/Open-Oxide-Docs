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
      className="mt-12 grid grid-cols-1 gap-3 border-t border-fd-border pt-6 sm:grid-cols-2"
    >
      {prev ? (
        <a
          href={prev.path}
          onClick={(e) => {
            e.preventDefault();
            onNavigate(prev.path);
          }}
          className="group relative flex flex-col gap-1 overflow-hidden rounded-xl border border-fd-border bg-fd-card/85 p-4 transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-[#f97316]/40 hover:bg-gradient-to-b hover:from-white/[0.03] hover:to-[#f97316]/[0.03]"
        >
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-fd-muted-foreground">
            <ArrowLeft className="h-3 w-3 transition-transform duration-200 group-hover:-translate-x-0.5 group-hover:text-[#fb923c]" />
            <span>Previous</span>
          </span>
          <span className="font-semibold tracking-tight text-fd-foreground transition-colors group-hover:text-fd-accent-foreground">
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
          className="group relative flex flex-col items-end gap-1 overflow-hidden rounded-xl border border-fd-border bg-fd-card/85 p-4 text-right transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-[#f97316]/40 hover:bg-gradient-to-b hover:from-white/[0.03] hover:to-[#f97316]/[0.03]"
        >
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-fd-muted-foreground">
            <span>Next</span>
            <ArrowRight className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-[#fb923c]" />
          </span>
          <span className="font-semibold tracking-tight text-fd-foreground transition-colors group-hover:text-fd-accent-foreground">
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
