import React from 'react';
import { ArrowUpRight } from 'lucide-react';

interface CardsProps {
  cols?: 2 | 3;
  stagger?: boolean;
  children: React.ReactNode;
}

export function Cards({ cols = 2, stagger = false, children }: CardsProps) {
  const colClass =
    cols === 3 ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2';
  return (
    <div className={`my-6 grid gap-3.5 ${colClass} ${stagger ? 'stagger-children' : ''}`}>
      {children}
    </div>
  );
}

interface CardProps {
  title: string;
  description?: string;
  href?: string;
  badge?: string;
  icon?: React.ReactNode;
  onNavigate?: (path: string) => void;
  children?: React.ReactNode;
}

export function Card({
  title,
  description,
  href,
  badge,
  icon,
  onNavigate,
  children,
}: CardProps) {
  const isExternal = href?.startsWith('http');

  const content = (
    <div className="flex h-full flex-col gap-2">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          {icon && (
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-fd-border bg-fd-background text-fd-primary shadow-xs transition-all duration-200 group-hover:scale-105 group-hover:border-fd-primary/40 group-hover:shadow-[0_0_0_3px_color-mix(in_srgb,var(--fd-primary)_10%,transparent)]">
              {icon}
            </span>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-fd-foreground transition-colors duration-150 group-hover:text-fd-primary">
              {title}
            </span>
            {badge && (
              <span className="rounded-full border border-fd-primary/25 bg-fd-accent px-2 py-0.5 text-[11px] font-medium text-fd-accent-foreground transition-colors group-hover:border-fd-primary/45">
                {badge}
              </span>
            )}
          </div>
        </div>
        {href && (
          <ArrowUpRight className="h-4 w-4 shrink-0 text-fd-muted-foreground/60 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-fd-primary" />
        )}
      </div>
      {description && (
        <p className="!my-0 text-sm leading-relaxed text-fd-muted-foreground">{description}</p>
      )}
      {children && <div className="mt-auto pt-1 text-xs text-fd-muted-foreground">{children}</div>}
    </div>
  );

  const baseClass =
    'group block rounded-xl border border-fd-border bg-fd-card p-4 transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-fd-primary/45 hover:bg-fd-accent/35 hover:shadow-[0_8px_24px_-12px_rgba(0,0,0,0.16)] dark:hover:shadow-[0_10px_28px_-14px_rgba(249,115,22,0.22)]';

  if (href && isExternal) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className={baseClass}>
        {content}
      </a>
    );
  }

  if (href) {
    return (
      <a
        href={href}
        onClick={(e) => {
          if (onNavigate) {
            e.preventDefault();
            onNavigate(href);
          }
        }}
        className={baseClass}
      >
        {content}
      </a>
    );
  }

  return <div className={baseClass}>{content}</div>;
}
