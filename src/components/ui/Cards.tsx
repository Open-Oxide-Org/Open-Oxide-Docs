import React from 'react';
import { ArrowUpRight } from 'lucide-react';

interface CardsProps {
  cols?: 2 | 3;
  stagger?: boolean;
  children: React.ReactNode;
}

export function Cards({ cols = 2, stagger = false, children }: CardsProps) {
  const colClass = cols === 3 ? 'oxide-feat-grid--3' : 'oxide-feat-grid--2';
  return (
    <div
      className={`oxide-feat-grid ${colClass} my-6 ${stagger ? 'stagger-children' : ''}`}
    >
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
    <div className="flex h-full w-full flex-col">
      <div className="mb-2.5 flex w-full min-w-0 items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          {icon && (
            <span className="oxide-feat-cell__icon inline-flex shrink-0 items-center justify-center text-fd-muted-foreground/75 transition-colors duration-200 group-hover:text-fd-foreground">
              {icon}
            </span>
          )}
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <span className="oxide-feat-cell__title">{title}</span>
            {badge && (
              <span className="font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-[#c2410c] dark:text-[#fb923c]">
                {badge}
              </span>
            )}
          </div>
        </div>
        {href && (
          <ArrowUpRight className="h-4 w-4 shrink-0 text-fd-muted-foreground/50 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#fb923c]" />
        )}
      </div>
      {description && (
        <p className="!my-0 text-[13.5px] leading-relaxed text-fd-muted-foreground transition-colors duration-200 group-hover:text-fd-foreground/80">
          {description}
        </p>
      )}
      {children && (
        <div className="mt-auto pt-2 text-xs text-fd-muted-foreground">{children}</div>
      )}
    </div>
  );

  const baseClass =
    'oxide-feat-cell group block text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#f97316]';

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
