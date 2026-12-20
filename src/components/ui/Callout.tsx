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
    rail: string;
    bg: string;
    iconColor: string;
    titleColor: string;
    defaultTitle: string;
    Icon: typeof Info;
  }
> = {
  info: {
    border: 'border-sky-500/25 dark:border-sky-400/20',
    rail: 'bg-sky-500 dark:bg-sky-400',
    bg: 'bg-sky-50/60 dark:bg-sky-500/[0.05]',
    iconColor: 'text-sky-600 dark:text-sky-400',
    titleColor: 'text-sky-950 dark:text-zinc-100',
    defaultTitle: 'Note',
    Icon: Info,
  },
  warn: {
    border: 'border-[#f97316]/30 dark:border-[#f97316]/25',
    rail: 'bg-[#f97316] dark:bg-[#fb923c]',
    bg: 'bg-orange-50/65 dark:bg-[#f97316]/[0.06]',
    iconColor: 'text-[#ea580c] dark:text-[#fb923c]',
    titleColor: 'text-orange-950 dark:text-zinc-100',
    defaultTitle: 'Warning',
    Icon: AlertTriangle,
  },
  tip: {
    border: 'border-emerald-500/25 dark:border-emerald-400/20',
    rail: 'bg-emerald-500 dark:bg-emerald-400',
    bg: 'bg-emerald-50/60 dark:bg-emerald-500/[0.05]',
    iconColor: 'text-emerald-600 dark:text-emerald-400',
    titleColor: 'text-emerald-950 dark:text-zinc-100',
    defaultTitle: 'Tip',
    Icon: Lightbulb,
  },
};

export function Callout({ type = 'info', title, children }: CalloutProps) {
  const s = STYLES[type];
  const Icon = s.Icon;

  return (
    <div
      className={`relative my-5 flex gap-3 overflow-hidden rounded-xl border p-4 pl-5 text-sm leading-relaxed ${s.border} ${s.bg}`}
      role="note"
    >
      <span
        aria-hidden="true"
        className={`absolute inset-y-0 left-0 w-[2.5px] ${s.rail}`}
      />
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
