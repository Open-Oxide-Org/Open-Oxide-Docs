import React, { useState } from 'react';

interface AccordionsProps {
  children: React.ReactNode;
}

export function Accordions({ children }: AccordionsProps) {
  return (
    <div className="my-5 divide-y divide-fd-border border-y border-fd-border">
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
    <div>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="group flex w-full cursor-pointer items-center justify-between gap-4 py-4 text-left text-[15px] font-medium tracking-[-0.01em] text-fd-foreground transition-colors duration-150 hover:text-fd-foreground"
      >
        <span className="transition-colors group-hover:text-fd-foreground">{title}</span>
        <span
          aria-hidden="true"
          className="relative inline-flex h-5 w-5 shrink-0 items-center justify-center text-fd-muted-foreground transition-colors duration-200 group-hover:text-[#fb923c]"
        >
          <span
            className={`absolute h-[1.5px] w-3 rounded-full bg-current transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              open ? 'bg-[#fb923c]' : ''
            }`}
          />
          <span
            className={`absolute h-3 w-[1.5px] rounded-full bg-current transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              open ? 'scale-y-0 rotate-90 opacity-0' : 'scale-y-100 rotate-0 opacity-100'
            }`}
          />
        </span>
      </button>
      <div
        className={`grid transition-[grid-template-rows,opacity] duration-280 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
        aria-hidden={!open}
      >
        <div className="overflow-hidden">
          <div className="pb-4 pr-2 text-sm leading-relaxed text-fd-muted-foreground sm:pr-8 [&_p]:!my-1.5">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
