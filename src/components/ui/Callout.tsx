import React from 'react';
import { AlertOctagon, AlertTriangle, Info, Lightbulb } from 'lucide-react';

type CalloutType = 'info' | 'warn' | 'tip' | 'danger';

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
    border: 'border-fd-border dark:border-white/[0.08]',
    rail: 'bg-zinc-400 dark:bg-zinc-500',
    bg: 'bg-black/[0.02] dark:bg-white/[0.025]',
    iconColor: 'text-zinc-600 dark:text-zinc-300',
    titleColor: 'text-fd-foreground',
    defaultTitle: 'Note',
    Icon: Info,
  },
  warn: {
    border: 'border-[#f97316]/25 dark:border-[#f97316]/22',
    rail: 'bg-[#f97316] dark:bg-[#fb923c]',
    bg: 'bg-orange-50/55 dark:bg-[#f97316]/[0.055]',
    iconColor: 'text-[#ea580c] dark:text-[#fb923c]',
    titleColor: 'text-orange-950 dark:text-zinc-100',
    defaultTitle: 'Warning',
    Icon: AlertTriangle,
  },
  tip: {
    border: 'border-emerald-500/22 dark:border-emerald-400/18',
    rail: 'bg-emerald-500 dark:bg-emerald-400/90',
    bg: 'bg-emerald-50/50 dark:bg-emerald-500/[0.045]',
    iconColor: 'text-emerald-600 dark:text-emerald-400',
    titleColor: 'text-emerald-950 dark:text-zinc-100',
    defaultTitle: 'Tip',
    Icon: Lightbulb,
  },
  danger: {
    border: 'border-rose-500/25 dark:border-rose-400/22',
    rail: 'bg-rose-500 dark:bg-rose-400',
    bg: 'bg-rose-50/55 dark:bg-rose-500/[0.05]',
    iconColor: 'text-rose-600 dark:text-rose-400',
    titleColor: 'text-rose-950 dark:text-zinc-100',
    defaultTitle: 'Caution',
    Icon: AlertOctagon,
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
        className={`absolute inset-y-0 left-0 w-[2px] ${s.rail}`}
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
