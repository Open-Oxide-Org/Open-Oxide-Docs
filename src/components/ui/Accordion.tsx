import React, { useState } from 'react';
import { ChevronRight } from 'lucide-react';

interface AccordionsProps {
  children: React.ReactNode;
}

export function Accordions({ children }: AccordionsProps) {
  return (
    <div className="my-5 divide-y divide-fd-border overflow-hidden rounded-xl border border-fd-border bg-fd-card shadow-2xs">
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
    <div className={`transition-colors duration-200 ${open ? 'bg-fd-background/40' : ''}`}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="group flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-left text-sm font-medium text-fd-foreground transition-colors duration-150 hover:bg-fd-muted/50"
      >
        <span className={`transition-colors duration-150 ${open ? 'text-fd-primary' : 'group-hover:text-fd-foreground'}`}>
          {title}
        </span>
        <ChevronRight
          className={`h-4 w-4 shrink-0 text-fd-muted-foreground transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            open ? 'rotate-90 text-fd-primary' : 'group-hover:text-fd-foreground'
          }`}
        />
      </button>
      <div
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
        aria-hidden={!open}
      >
        <div className="overflow-hidden">
          <div className="border-t border-fd-border/60 bg-fd-background/60 px-4 py-3 text-sm leading-relaxed text-fd-muted-foreground [&_p]:!my-1.5">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
