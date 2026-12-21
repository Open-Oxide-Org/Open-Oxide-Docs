import React from 'react';

interface StepsProps {
  children: React.ReactNode;
}

export function Steps({ children }: StepsProps) {
  const items = React.Children.toArray(children);
  return (
    <div className="fd-steps relative my-7 ml-3 min-w-0 border-l border-fd-border pl-6 sm:ml-3.5 sm:pl-7">
      {items.map((child, idx) => {
        if (React.isValidElement<StepProps>(child)) {
          return React.cloneElement(child, { step: child.props.step ?? idx + 1 });
        }
        return child;
      })}
    </div>
  );
}

interface StepProps {
  title: string;
  step?: number;
  children: React.ReactNode;
}

export function Step({ title, step = 1, children }: StepProps) {
  return (
    <div className="group relative min-w-0 pb-7 last:pb-1 sm:pb-8">
      {/* Subtle connector highlight on hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -left-[25px] top-7 bottom-0 w-px bg-[#f97316]/0 transition-colors duration-200 group-last:hidden group-hover:bg-[#f97316]/35 sm:-left-[29px]"
      />
      <span className="absolute -left-[39px] top-0 inline-flex h-7 w-7 items-center justify-center rounded-full border border-fd-border-2 bg-fd-background font-mono text-[11px] font-medium text-fd-muted-foreground transition-all duration-200 group-hover:border-[#f97316] group-hover:text-[#c2410c] dark:group-hover:border-[#fb923c] dark:group-hover:text-[#fb923c] sm:-left-[43px]">
        {step}
      </span>
      <h4 className="mb-1.5 pt-1 text-[15px] font-semibold leading-snug tracking-[-0.015em] text-fd-foreground">
        {title}
      </h4>
      <div className="min-w-0 text-sm leading-relaxed text-fd-muted-foreground [&_p]:!my-1.5">
        {children}
      </div>
    </div>
  );
}
