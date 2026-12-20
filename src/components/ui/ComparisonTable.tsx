import React from 'react';

interface ComparisonTableProps {
  headers: string[];
  rows: React.ReactNode[][];
  caption?: string;
}

export function ComparisonTable({ headers, rows, caption }: ComparisonTableProps) {
  return (
    <div className="my-5 overflow-hidden rounded-xl border border-fd-border bg-fd-card">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          {caption && (
            <caption className="border-b border-fd-border bg-fd-muted/40 px-4 py-2 text-left text-xs font-medium text-fd-muted-foreground">
              {caption}
            </caption>
          )}
          <thead>
            <tr className="border-b border-fd-border bg-fd-muted/60">
              {headers.map((header) => (
                <th
                  key={header}
                  className="whitespace-nowrap px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-fd-muted-foreground"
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
                className="transition-colors hover:bg-fd-muted/35"
              >
                {row.map((cell, cIdx) => (
                  <td
                    key={cIdx}
                    className={`px-4 py-3 align-top leading-relaxed ${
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
