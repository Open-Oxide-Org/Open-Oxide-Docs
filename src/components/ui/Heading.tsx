import React from 'react';
import { Hash } from 'lucide-react';

interface HeadingProps {
  id: string;
  as?: 'h2' | 'h3';
  children: React.ReactNode;
}

export function Heading({ id, as = 'h2', children }: HeadingProps) {
  const Tag = as;
  return (
    <Tag id={id} className="group flex min-w-0 items-center gap-1.5 text-fd-foreground">
      <span className="min-w-0">{children}</span>
      <a
        href={`#${id}`}
        aria-label={`Link to ${id}`}
        className="heading-anchor inline-flex shrink-0 items-center"
      >
        <Hash className="h-4 w-4" />
      </a>
    </Tag>
  );
}
