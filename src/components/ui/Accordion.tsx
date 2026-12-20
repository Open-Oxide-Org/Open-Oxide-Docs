import React, { useState } from 'react';
import { ChevronRight } from 'lucide-react';

interface AccordionsProps {
  children: React.ReactNode;
}

export function Accordions({ children }: AccordionsProps) {
  return (
    <div className="my-5 grid gap-2.5">
      {children}
    </div>
  );
}

interface AccordionProps {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

export function Accordion({ title, defaultOpen = false, children }: AccordionProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div
      className={`overflow-hidden rounded-xl border transition-all duration-300 ${
        open
          ? 'border-[#f97316]/45 bg-gradient-to-b from-[#f97316]/[0.05] via-fd-card to-fd-card shadow-[0_12px_32px_-20px_rgba(249,115,22,0.35)]'
          : 'border-fd-border bg-fd-card hover:border-[#f97316]/35'
      }`}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="group flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-left text-sm font-medium text-fd-foreground transition-colors duration-150"
      >
        <span
          className={`transition-colors duration-150 ${
            open ? 'text-fd-foreground' : 'group-hover:text-fd-foreground'
          }`}
        >
          {title}
        </span>
        <span
          className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            open
              ? 'border-[#f97316]/60 bg-[#f97316]/15 text-[#fb923c]'
              : 'border-fd-border text-fd-muted-foreground group-hover:border-[#f97316]/45 group-hover:text-[#fb923c]'
          }`}
        >
          <ChevronRight
            className={`h-3.5 w-3.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              open ? 'rotate-90' : ''
            }`}
          />
        </span>
      </button>
      <div
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
        aria-hidden={!open}
      >
        <div className="overflow-hidden">
          <div className="border-t border-fd-border/70 px-4 py-3.5 text-sm leading-relaxed text-fd-muted-foreground [&_p]:!my-1.5">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
