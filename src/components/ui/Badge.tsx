import React from 'react';

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

const METHOD_COLORS: Record<Method, string> = {
  GET: 'text-emerald-700 dark:text-emerald-400/90',
  POST: 'text-[#c2410c] dark:text-[#fb923c]',
  PUT: 'text-zinc-700 dark:text-zinc-300',
  PATCH: 'text-zinc-700 dark:text-zinc-300',
  DELETE: 'text-orange-800 dark:text-orange-300/85',
};

export function MethodBadge({ method }: { method: Method }) {
  return (
    <span
      className={`inline-block font-mono text-[11px] font-semibold uppercase tracking-[0.06em] ${METHOD_COLORS[method]}`}
    >
      {method}
    </span>
  );
}

export function Pill({
  children,
  accent = false,
}: {
  children: React.ReactNode;
  accent?: boolean;
}) {
  return (
    <span
      className={`inline-block font-mono text-[12px] tracking-[0.01em] ${
        accent
          ? 'text-[#c2410c] dark:text-[#fb923c]'
          : 'text-fd-muted-foreground'
      }`}
    >
      {children}
    </span>
  );
}
