import React from 'react';

type CalloutType = 'info' | 'warn' | 'tip' | 'danger';

interface CalloutProps {
  type?: CalloutType;
  title?: string;
  children: React.ReactNode;
}

const STYLES: Record<
  CalloutType,
  {
    rail: string;
    titleColor: string;
    defaultTitle: string;
  }
> = {
  info: {
    rail: 'border-l-zinc-400 dark:border-l-zinc-500',
    titleColor: 'text-fd-foreground',
    defaultTitle: 'Note',
  },
  warn: {
    rail: 'border-l-[#ea580c] dark:border-l-[#fb923c]',
    titleColor: 'text-fd-foreground',
    defaultTitle: 'Warning',
  },
  tip: {
    rail: 'border-l-zinc-500 dark:border-l-zinc-300',
    titleColor: 'text-fd-foreground',
    defaultTitle: 'Tip',
  },
  danger: {
    rail: 'border-l-[#c2410c] dark:border-l-[#f97316]',
    titleColor: 'text-fd-foreground',
    defaultTitle: 'Caution',
  },
};

export function Callout({ type = 'info', title, children }: CalloutProps) {
  const s = STYLES[type];

  return (
    <aside
      className={`my-6 border-l-2 py-1 pl-4 text-sm leading-relaxed ${s.rail}`}
      role="note"
    >
      <p className={`!my-0 font-semibold leading-snug tracking-[-0.01em] ${s.titleColor}`}>
        {title ?? s.defaultTitle}
      </p>
      <div className="mt-1 text-fd-muted-foreground [&_code]:text-[0.82em] [&_p]:!my-1">
        {children}
      </div>
    </aside>
  );
}
