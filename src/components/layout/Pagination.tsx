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
          className="group flex flex-col gap-1 rounded-xl border border-fd-border bg-fd-card p-4 transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-fd-primary/45 hover:bg-fd-accent/35 hover:shadow-[0_8px_24px_-12px_rgba(0,0,0,0.16)] dark:hover:shadow-[0_10px_28px_-14px_rgba(249,115,22,0.22)]"
        >
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-fd-muted-foreground">
            <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" />
            <span>Previous</span>
          </span>
          <span className="font-semibold text-fd-foreground transition-colors group-hover:text-fd-primary">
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
          className="group flex flex-col items-end gap-1 rounded-xl border border-fd-border bg-fd-card p-4 text-right transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-fd-primary/45 hover:bg-fd-accent/35 hover:shadow-[0_8px_24px_-12px_rgba(0,0,0,0.16)] dark:hover:shadow-[0_10px_28px_-14px_rgba(249,115,22,0.22)]"
        >
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-fd-muted-foreground">
            <span>Next</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
          </span>
          <span className="font-semibold text-fd-foreground transition-colors group-hover:text-fd-primary">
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
