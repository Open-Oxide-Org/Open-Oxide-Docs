import React from 'react';
import { AlertTriangle, Info, Lightbulb } from 'lucide-react';

type CalloutType = 'info' | 'warn' | 'tip';

interface CalloutProps {
  type?: CalloutType;
  title?: string;
  children: React.ReactNode;
}

const STYLES: Record<
  CalloutType,
  {
    border: string;
    bg: string;
    iconColor: string;
    titleColor: string;
    defaultTitle: string;
    Icon: typeof Info;
  }
> = {
  info: {
    border: 'border-sky-500/30 dark:border-sky-500/30',
    bg: 'bg-sky-50/70 dark:bg-sky-950/25',
    iconColor: 'text-sky-600 dark:text-sky-400',
    titleColor: 'text-sky-950 dark:text-sky-200',
    defaultTitle: 'Note',
    Icon: Info,
  },
  warn: {
    border: 'border-amber-500/35 dark:border-amber-500/35',
    bg: 'bg-amber-50/75 dark:bg-amber-950/25',
    iconColor: 'text-amber-600 dark:text-amber-400',
    titleColor: 'text-amber-950 dark:text-amber-200',
    defaultTitle: 'Warning',
    Icon: AlertTriangle,
  },
  tip: {
    border: 'border-emerald-500/30 dark:border-emerald-500/30',
    bg: 'bg-emerald-50/70 dark:bg-emerald-950/25',
    iconColor: 'text-emerald-600 dark:text-emerald-400',
    titleColor: 'text-emerald-950 dark:text-emerald-200',
    defaultTitle: 'Tip',
    Icon: Lightbulb,
  },
};

export function Callout({ type = 'info', title, children }: CalloutProps) {
  const s = STYLES[type];
  const Icon = s.Icon;

  return (
    <div
      className={`my-5 flex gap-3 rounded-xl border p-4 text-sm leading-relaxed ${s.border} ${s.bg}`}
      role="note"
    >
      <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${s.iconColor}`} />
      <div className="min-w-0 flex-1 space-y-1">
        <p className={`!my-0 font-semibold leading-snug ${s.titleColor}`}>
          {title ?? s.defaultTitle}
        </p>
        <div className="text-fd-muted-foreground [&_code]:text-[0.82em] [&_p]:!my-1">
          {children}
        </div>
      </div>
    </div>
  );
}
