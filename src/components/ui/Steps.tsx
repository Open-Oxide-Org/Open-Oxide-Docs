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
  /** Plain-language confirmation shown under the step: "You should see ..." */
  done?: React.ReactNode;
  children: React.ReactNode;
}

export function Step({ title, step = 1, done, children }: StepProps) {
  return (
    <div className="group relative min-w-0 pb-7 last:pb-1 sm:pb-8">
      {/* Subtle connector highlight on hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -left-[25px] top-7 bottom-0 w-px bg-[#f97316]/0 transition-colors duration-200 group-last:hidden group-hover:bg-[#f97316]/35 sm:-left-[29px]"
      />
      <span className="absolute -left-[39px] top-0 inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#f97316]/40 bg-fd-background font-mono text-[11.5px] font-semibold text-[#c2410c] dark:text-[#fb923c] transition-all duration-200 group-hover:border-[#f97316] group-hover:text-[#c2410c] dark:group-hover:border-[#fb923c] dark:group-hover:text-[#fb923c] sm:-left-[43px]">
        {step}
      </span>
      <h4 className="mb-1.5 pt-1 text-[16px] font-semibold leading-snug tracking-[-0.015em] text-fd-foreground">
        {title}
      </h4>
      <div className="min-w-0 text-[14.5px] leading-relaxed text-fd-muted-foreground [&_p]:!my-1.5">
        {children}
      </div>
      {done && (
        <p className="!mb-0 !mt-2.5 flex min-w-0 items-start gap-2 text-[13px] leading-snug text-fd-muted-foreground">
          <span className="mt-px shrink-0 font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-emerald-600 dark:text-emerald-400">
            Done when
          </span>
          <span className="min-w-0">{done}</span>
        </p>
      )}
    </div>
  );
}
