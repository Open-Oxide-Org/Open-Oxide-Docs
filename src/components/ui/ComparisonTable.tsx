import React from 'react';

interface ComparisonTableProps {
  headers: string[];
  rows: React.ReactNode[][];
  caption?: string;
}

export function ComparisonTable({ headers, rows, caption }: ComparisonTableProps) {
  return (
    <div className="my-6 min-w-0 max-w-full overflow-x-auto rounded-[10px] border border-fd-border">
      <table className="w-full border-collapse text-left text-[13px] sm:text-sm">
        {caption && (
          <caption className="px-4 pb-2.5 pt-3 text-left font-mono text-[11px] font-medium text-fd-muted-foreground">
            {caption}
          </caption>
        )}
        <thead>
          <tr className="border-b border-fd-border bg-black/[0.02] dark:bg-white/[0.025]">
            {headers.map((header, i) => (
              <th
                key={header}
                className={`whitespace-nowrap py-2.5 pr-4 font-mono text-[10.5px] font-medium uppercase tracking-[0.08em] text-fd-muted-foreground ${
                  i === 0 ? 'pl-4' : 'pl-3'
                }`}
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rIdx) => (
            <tr
              key={rIdx}
              className="border-b border-fd-border transition-colors duration-150 last:border-b-0 hover:bg-[#f97316]/[0.03]"
            >
              {row.map((cell, cIdx) => (
                <td
                  key={cIdx}
                  className={`py-3 pr-4 align-top leading-relaxed ${
                    cIdx === 0
                      ? 'pl-4 font-medium text-fd-foreground'
                      : 'pl-3 text-fd-muted-foreground'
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
  );
}
