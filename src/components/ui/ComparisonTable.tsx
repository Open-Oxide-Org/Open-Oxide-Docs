import React from 'react';

interface ComparisonTableProps {
  headers: string[];
  rows: React.ReactNode[][];
  caption?: string;
}

export function ComparisonTable({ headers, rows, caption }: ComparisonTableProps) {
  return (
    <div className="my-5 min-w-0 max-w-full overflow-hidden rounded-xl border border-fd-border bg-fd-card/70 dark:bg-[#101012]/55">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-[13px] sm:text-sm">
          {caption && (
            <caption className="border-b border-fd-border bg-black/[0.02] px-3 py-2 text-left font-mono text-[11px] font-medium text-fd-muted-foreground dark:bg-white/[0.02] sm:px-4">
              {caption}
            </caption>
          )}
          <thead>
            <tr className="border-b border-fd-border bg-black/[0.02] dark:bg-white/[0.02]">
              {headers.map((header) => (
                <th
                  key={header}
                  className="whitespace-nowrap px-3 py-2.5 font-mono text-[10.5px] font-medium uppercase tracking-[0.08em] text-fd-muted-foreground sm:px-4"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-fd-border">
            {rows.map((row, rIdx) => (
              <tr
                key={rIdx}
                className="transition-colors duration-150 hover:bg-black/[0.018] dark:hover:bg-white/[0.022]"
              >
                {row.map((cell, cIdx) => (
                  <td
                    key={cIdx}
                    className={`px-3 py-2.5 align-top leading-relaxed sm:px-4 sm:py-3 ${
                      cIdx === 0
                        ? 'font-medium text-fd-foreground'
                        : 'text-fd-muted-foreground'
                    }`}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
