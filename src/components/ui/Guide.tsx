import React from 'react';
import { ArrowRight, BookMarked, CircleHelp, ListChecks, Sparkles } from 'lucide-react';

/* ---------------------------------------------------------------------------
   Plain-language building blocks used at the top of key pages so that
   non-technical readers get orientation before any commands or jargon.
   --------------------------------------------------------------------------- */

interface LeadProps {
  /** One or two sentences: what is this thing, in everyday words. */
  what: React.ReactNode;
  /** One or two sentences: why would someone use it. */
  why: React.ReactNode;
  /** What the reader needs before starting (optional). */
  needs?: React.ReactNode;
}

export function Lead({ what, why, needs }: LeadProps) {
  const rows: { icon: React.ReactNode; label: string; body: React.ReactNode }[] = [
    { icon: <CircleHelp className="h-3.5 w-3.5" />, label: 'What is this?', body: what },
    { icon: <Sparkles className="h-3.5 w-3.5" />, label: 'Why use it?', body: why },
  ];
  if (needs) {
    rows.push({ icon: <ListChecks className="h-3.5 w-3.5" />, label: 'You will need', body: needs });
  }
  return (
    <section
      aria-label="In plain English"
      className="doc-lead mb-9 min-w-0 overflow-hidden rounded-xl border border-fd-border bg-fd-card"
    >
      <div className="flex items-center gap-2 border-b border-fd-border px-4 py-2.5 font-mono text-[10.5px] font-medium uppercase tracking-[0.1em] text-[#c2410c] dark:text-[#fb923c] sm:px-5">
        <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#f97316]" aria-hidden="true" />
        In plain English
      </div>
      <dl className="divide-y divide-fd-border">
        {rows.map((r) => (
          <div
            key={r.label}
            className="grid min-w-0 gap-1 px-4 py-3.5 sm:grid-cols-[9.5rem_minmax(0,1fr)] sm:gap-5 sm:px-5"
          >
            <dt className="flex items-center gap-2 text-[13px] font-semibold text-fd-foreground">
              <span className="text-fd-muted-foreground" aria-hidden="true">
                {r.icon}
              </span>
              {r.label}
            </dt>
            <dd className="m-0 min-w-0 text-[14.5px] leading-relaxed text-fd-muted-foreground [&_code]:text-[0.85em] [&_strong]:font-semibold [&_strong]:text-fd-foreground">
              {r.body}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

interface GlossaryProps {
  title?: string;
  terms: { term: string; meaning: React.ReactNode }[];
}

export function Glossary({ title = 'Words you will see on this page', terms }: GlossaryProps) {
  return (
    <section
      aria-label={title}
      className="doc-glossary my-7 min-w-0 rounded-xl border border-fd-border"
    >
      <div className="flex items-center gap-2 border-b border-fd-border px-4 py-2.5 text-[12.5px] font-semibold text-fd-foreground sm:px-5">
        <BookMarked className="h-3.5 w-3.5 text-fd-muted-foreground" aria-hidden="true" />
        {title}
      </div>
      <dl className="grid min-w-0 divide-y divide-fd-border">
        {terms.map((t) => (
          <div
            key={t.term}
            className="grid min-w-0 gap-0.5 px-4 py-3 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-5 sm:px-5"
          >
            <dt className="text-[13.5px] font-semibold text-fd-foreground">{t.term}</dt>
            <dd className="m-0 min-w-0 text-[13.5px] leading-relaxed text-fd-muted-foreground [&_code]:text-[0.85em]">
              {t.meaning}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

interface PathCardProps {
  eyebrow: string;
  title: string;
  description: string;
  points: string[];
  cta: string;
  href: string;
  onNavigate: (path: string) => void;
  primary?: boolean;
}

export function PathCards({ children }: { children: React.ReactNode }) {
  return <div className="my-7 grid min-w-0 gap-4 md:grid-cols-2">{children}</div>;
}

export function PathCard({
  eyebrow,
  title,
  description,
  points,
  cta,
  href,
  onNavigate,
  primary = false,
}: PathCardProps) {
  return (
    <div
      className={`group relative flex min-w-0 flex-col rounded-xl border bg-fd-card p-5 transition-colors duration-200 sm:p-6 ${
        primary
          ? 'border-[#f97316]/45 hover:border-[#f97316]/80'
          : 'border-fd-border hover:border-fd-border-2'
      }`}
    >
      <span className="font-mono text-[10.5px] font-medium uppercase tracking-[0.1em] text-[#c2410c] dark:text-[#fb923c]">
        {eyebrow}
      </span>
      <h3 className="!mb-1.5 !mt-2 text-[1.12rem] font-semibold tracking-[-0.02em] text-fd-foreground">
        {title}
      </h3>
      <p className="!mt-0 !mb-4 text-[14px] leading-relaxed text-fd-muted-foreground">
        {description}
      </p>
      <ul className="!my-0 mb-5 list-none space-y-2 !pl-0 text-[13.5px] text-fd-muted-foreground">
        {points.map((p) => (
          <li key={p} className="!my-0 flex gap-2.5 leading-snug">
            <span
              className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-[#f97316]"
              aria-hidden="true"
            />
            <span className="min-w-0">{p}</span>
          </li>
        ))}
      </ul>
      <a
        href={href}
        onClick={(e) => {
          e.preventDefault();
          onNavigate(href);
        }}
        className={`mt-auto inline-flex w-fit items-center gap-2 rounded-lg px-4 py-2 text-[13.5px] font-semibold transition-all duration-200 ${
          primary
            ? 'bg-gradient-to-br from-[#f97316] to-[#fb923c] text-[#1a0d03] hover:-translate-y-0.5'
            : 'border border-fd-border-2 text-fd-foreground hover:border-[#fb923c]/65'
        }`}
      >
        {cta}
        <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
      </a>
    </div>
  );
}

/** Divider that marks where a page switches from beginner to technical depth. */
export function Divider({ label, children }: { label: string; children?: React.ReactNode }) {
  return (
    <div className="mb-2 mt-14 min-w-0 border-t border-fd-border pt-5">
      <p className="!my-0 font-mono text-[10.5px] font-medium uppercase tracking-[0.1em] text-fd-muted-foreground">
        {label}
      </p>
      {children && (
        <p className="!mb-0 !mt-1.5 max-w-[62ch] text-[14px] leading-relaxed text-fd-muted-foreground">
          {children}
        </p>
      )}
    </div>
  );
}
