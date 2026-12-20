import React from 'react';

interface StepsProps {
  children: React.ReactNode;
}

export function Steps({ children }: StepsProps) {
  const items = React.Children.toArray(children);
  return (
    <div className="fd-steps relative my-7 ml-3 border-l border-fd-border pl-7">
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
    <div className="group relative pb-8 last:pb-1">
      {/* Subtle connector highlight on hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -left-[29px] top-7 bottom-0 w-px bg-[#f97316]/0 transition-colors duration-200 group-last:hidden group-hover:bg-[#fb923c]/45"
      />
      <span className="absolute -left-[41px] top-0 inline-flex h-6 w-6 items-center justify-center rounded-full border border-fd-border-2 bg-fd-background font-mono text-[11px] font-semibold text-fd-muted-foreground transition-all duration-200 group-hover:scale-105 group-hover:border-[#fb923c]/70 group-hover:bg-fd-accent group-hover:text-fd-accent-foreground group-hover:shadow-[0_0_14px_rgba(249,115,22,0.28)]">
        {step}
      </span>
      <h4 className="mb-1.5 pt-0.5 text-[15px] font-semibold leading-snug tracking-[-0.015em] text-fd-foreground">
        {title}
      </h4>
      <div className="text-sm leading-relaxed text-fd-muted-foreground [&_p]:!my-1.5">
        {children}
      </div>
    </div>
  );
}
