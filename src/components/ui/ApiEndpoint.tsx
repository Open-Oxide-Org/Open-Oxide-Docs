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
    <div className="@container my-7 min-w-0 border-t border-fd-border pt-6 pb-2">
      <div className="grid grid-cols-1 gap-6 @[660px]:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] @[660px]:gap-7">
        {/* Left: Method, Path, Description, Hairline Params */}
        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
            <MethodBadge method={method} />
            <code className="!border-0 !bg-transparent !p-0 font-mono text-[13.5px] font-semibold text-fd-foreground break-all">
              {path}
            </code>
            <span className="inline-flex items-center gap-1 font-mono text-[10.5px] text-fd-muted-foreground">
              {auth === 'Bearer' ? (
                <>
                  <Lock className="h-2.5 w-2.5 text-[#f97316]" aria-hidden="true" />
                  <span>Bearer token</span>
                </>
              ) : (
                <span>Public</span>
              )}
            </span>
          </div>

          <div className="mt-2.5 text-[13.5px] leading-relaxed text-fd-muted-foreground [&_code]:text-[0.82em] [&_p]:!my-1">
            {description}
          </div>

          {params.length > 0 && (
            <div className="mt-5">
              <div className="pb-2 font-mono text-[10px] font-medium uppercase tracking-[0.09em] text-fd-muted-foreground">
                Parameters
              </div>
              <div className="border-t border-fd-border">
                {params.map((p) => (
                  <div
                    key={`${p.location}-${p.name}`}
                    className="border-b border-fd-border py-2.5 text-xs"
                  >
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <code className="!border-0 !bg-transparent !p-0 font-mono text-[12px] font-semibold text-fd-foreground">
                        {p.name}
                      </code>
                      <span className="font-mono text-[10.5px] text-fd-muted-foreground">
                        {p.type} &middot; {p.location}
                      </span>
                      {p.required && (
                        <span className="font-mono text-[10px] font-medium text-[#c2410c] dark:text-[#fb923c]">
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

        {/* Right: Single clean minimal code window matching CodeBlock */}
        <div className="min-w-0 @[660px]:sticky @[660px]:top-20 @[660px]:self-start">
          <div className="overflow-hidden rounded-[10px] border border-fd-border bg-fd-code-bg/80 dark:bg-white/[0.015]">
            <div className="flex items-center justify-between gap-2 border-b border-fd-border px-3 py-1.5">
              <div className="flex min-w-0 items-center gap-4">
                <button
                  type="button"
                  onClick={() => setTab('request')}
                  className={`relative cursor-pointer py-1 font-mono text-[11px] transition-colors ${
                    tab === 'request'
                      ? 'font-semibold text-fd-foreground'
                      : 'text-fd-muted-foreground hover:text-fd-foreground'
                  }`}
                >
                  Request
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-x-0 -bottom-[7px] h-[1.5px] bg-[#f97316] transition-transform duration-200 dark:bg-[#fb923c] ${
                      tab === 'request' ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => setTab('response')}
                  className={`relative cursor-pointer py-1 font-mono text-[11px] transition-colors ${
                    tab === 'response'
                      ? 'font-semibold text-fd-foreground'
                      : 'text-fd-muted-foreground hover:text-fd-foreground'
                  }`}
                >
                  Response
                  <span className="ml-1.5 text-[10px] font-normal text-fd-muted-foreground">
                    {status.split(' ')[0]}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-x-0 -bottom-[7px] h-[1.5px] bg-[#f97316] transition-transform duration-200 dark:bg-[#fb923c] ${
                      tab === 'response' ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </button>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                aria-label={`Copy ${tab}`}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-1 font-mono text-[10.5px] transition-colors ${
                  copied
                    ? 'text-[#c2410c] dark:text-[#fb923c]'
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
