import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Lock } from 'lucide-react';
import { MethodBadge } from './Badge';

export interface ApiParam {
  name: string;
  type: string;
  location: 'path' | 'query' | 'body' | 'header';
  required?: boolean;
  description: string;
}

interface ApiEndpointProps {
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  path: string;
  auth?: 'Bearer' | 'None';
  status?: string;
  description: React.ReactNode;
  params?: ApiParam[];
  request: string;
  response: string;
}

export function ApiEndpoint({
  method,
  path,
  auth = 'Bearer',
  status = '200 OK',
  description,
  params = [],
  request,
  response,
}: ApiEndpointProps) {
  const [tab, setTab] = useState<'request' | 'response'>('request');
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
  }, []);

  const activeText = (tab === 'request' ? request : response).replace(/^\n+|\n+$/g, '');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeText);
      setCopied(true);
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore
    }
  };

  return (
    <div className="@container my-5 min-w-0">
      <div className="grid grid-cols-1 gap-5 rounded-xl border border-fd-border bg-fd-card/55 p-3.5 dark:bg-[#101012]/45 sm:p-4 @[760px]:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] @[760px]:gap-6 @[760px]:p-5">
        {/* Left: Method, Path, Description, Params */}
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <MethodBadge method={method} />
          <code className="!border-0 !bg-transparent !p-0 font-mono text-[13px] font-semibold text-fd-foreground break-all">
            {path}
          </code>
          {auth === 'Bearer' ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-fd-border bg-fd-background/60 px-2 py-0.5 font-mono text-[10px] text-fd-muted-foreground">
              <Lock className="h-2.5 w-2.5 text-[#fb923c]" />
              Bearer
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full border border-fd-border bg-fd-background/60 px-2 py-0.5 font-mono text-[10px] text-fd-muted-foreground">
              Public
            </span>
          )}
        </div>

        <div className="mt-2.5 text-[13.5px] leading-relaxed text-fd-muted-foreground [&_code]:text-[0.82em] [&_p]:!my-1">
          {description}
        </div>

        {params.length > 0 && (
          <div className="mt-4 overflow-hidden rounded-lg border border-fd-border">
            <div className="border-b border-fd-border bg-black/[0.02] px-3 py-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-fd-muted-foreground dark:bg-white/[0.02]">
              Parameters
            </div>
            <div className="divide-y divide-fd-border">
              {params.map((p) => (
                <div key={`${p.location}-${p.name}`} className="px-3 py-2.5 text-xs">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <code className="!border-0 !bg-transparent !p-0 font-mono text-[12px] font-semibold text-fd-foreground">
                      {p.name}
                    </code>
                    <span className="font-mono text-[10px] text-fd-muted-foreground">
                      {p.type}
                    </span>
                    <span className="rounded border border-fd-border px-1 py-px font-mono text-[9.5px] uppercase text-fd-muted-foreground">
                      {p.location}
                    </span>
                    {p.required && (
                      <span className="font-mono text-[9.5px] font-medium text-[#c2410c] dark:text-[#fb923c]">
                        required
                      </span>
                    )}
                  </div>
                  <p className="!my-1 text-[12px] leading-snug text-fd-muted-foreground">
                    {p.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

        {/* Right: Sticky Request / Response Window */}
        <div className="min-w-0 @[760px]:sticky @[760px]:top-20 @[760px]:self-start">
          <div className="overflow-hidden rounded-[11px] border border-fd-border bg-fd-code-bg dark:bg-[#0c0c0e]">
            <div className="flex items-center justify-between gap-2 border-b border-fd-border bg-black/[0.02] px-2.5 py-1.5 dark:bg-white/[0.02]">
              <div className="flex min-w-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => setTab('request')}
                  className={`cursor-pointer rounded-md px-2.5 py-1 font-mono text-[11px] font-medium transition-colors ${
                    tab === 'request'
                      ? 'bg-fd-background text-fd-foreground shadow-2xs dark:bg-white/[0.07]'
                      : 'text-fd-muted-foreground hover:text-fd-foreground'
                  }`}
                >
                  Request
                </button>
                <button
                  type="button"
                  onClick={() => setTab('response')}
                  className={`cursor-pointer rounded-md px-2.5 py-1 font-mono text-[11px] font-medium transition-colors ${
                    tab === 'response'
                      ? 'bg-fd-background text-fd-foreground shadow-2xs dark:bg-white/[0.07]'
                      : 'text-fd-muted-foreground hover:text-fd-foreground'
                  }`}
                >
                  Response
                  <span className="ml-1.5 text-[10px] text-emerald-600 dark:text-emerald-400">
                    {status.split(' ')[0]}
                  </span>
                </button>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                aria-label={`Copy ${tab}`}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded px-1.5 py-1 font-mono text-[10.5px] transition-colors ${
                  copied
                    ? 'text-emerald-600 dark:text-[#86efac]'
                    : 'text-fd-muted-foreground hover:text-fd-foreground'
                }`}
              >
                {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <div key={tab} className="animate-tab-panel overflow-x-auto p-3 sm:p-3.5">
              <pre className="m-0 font-mono text-[11.5px] leading-[1.65] text-zinc-800 dark:text-zinc-200 sm:text-[12px]">
                <code>{activeText}</code>
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
