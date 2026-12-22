import React from 'react';
import { AlertTriangle, Info, Lightbulb, OctagonAlert } from 'lucide-react';

type CalloutType = 'info' | 'warn' | 'tip' | 'danger';

interface CalloutProps {
  type?: CalloutType;
  title?: string;
  children: React.ReactNode;
}

const STYLES: Record<
  CalloutType,
  { rail: string; tint: string; icon: string; defaultTitle: string; Icon: typeof Info }
> = {
  info: {
    rail: 'border-l-zinc-400 dark:border-l-zinc-500',
    tint: 'bg-black/[0.02] dark:bg-white/[0.025]',
    icon: 'text-zinc-500 dark:text-zinc-400',
    defaultTitle: 'Note',
    Icon: Info,
  },
  warn: {
    rail: 'border-l-[#ea580c] dark:border-l-[#fb923c]',
    tint: 'bg-[#f97316]/[0.045] dark:bg-[#f97316]/[0.06]',
    icon: 'text-[#ea580c] dark:text-[#fb923c]',
    defaultTitle: 'Warning',
    Icon: AlertTriangle,
  },
  tip: {
    rail: 'border-l-emerald-500/80 dark:border-l-emerald-400/70',
    tint: 'bg-emerald-500/[0.04] dark:bg-emerald-400/[0.04]',
    icon: 'text-emerald-600 dark:text-emerald-400',
    defaultTitle: 'Tip',
    Icon: Lightbulb,
  },
  danger: {
    rail: 'border-l-red-500/80 dark:border-l-red-400/80',
    tint: 'bg-red-500/[0.04] dark:bg-red-400/[0.05]',
    icon: 'text-red-600 dark:text-red-400',
    defaultTitle: 'Caution',
    Icon: OctagonAlert,
  },
};

export function Callout({ type = 'info', title, children }: CalloutProps) {
  const s = STYLES[type];
  const Icon = s.Icon;

  return (
    <aside
      className={`my-6 rounded-r-[10px] border border-l-2 border-fd-border py-3 pl-4 pr-4 text-sm leading-relaxed ${s.rail} ${s.tint}`}
      role="note"
    >
      <p className="!my-0 flex items-center gap-2 font-semibold leading-snug tracking-[-0.01em] text-fd-foreground">
        <Icon className={`h-3.5 w-3.5 shrink-0 ${s.icon}`} aria-hidden="true" />
        {title ?? s.defaultTitle}
      </p>
      <div className="mt-1.5 text-fd-muted-foreground [&_code]:text-[0.82em] [&_p]:!my-1">
        {children}
      </div>
    </aside>
  );
}
