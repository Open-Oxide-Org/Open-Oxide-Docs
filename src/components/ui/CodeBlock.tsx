import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Terminal } from 'lucide-react';

interface CodeBlockProps {
  code: string;
  lang?: string;
  title?: string;
  showLineNumbers?: boolean;
  /** Optional non-selectable prompt prefix (e.g. "$") rendered before each command line */
  prompt?: string;
}

function highlightLine(line: string, lang: string): React.ReactNode {
  const trimmed = line.trimStart();
  if (
    trimmed.startsWith('#') &&
    (lang === 'bash' || lang === 'sh' || lang === 'shell' || lang === 'yaml' || lang === 'toml' || lang === 'env')
  ) {
    return <span className="italic text-zinc-500">{line}</span>;
  }
  if (
    trimmed.startsWith('//') &&
    (lang === 'ts' || lang === 'tsx' || lang === 'rust' || lang === 'js')
  ) {
    return <span className="italic text-zinc-500">{line}</span>;
  }

  if (lang === 'json') {
    const tokens = line.split(/("(?:\\.|[^"\\])*")/g);
    return tokens.map((tok, i) => {
      if (tok.startsWith('"')) {
        const after = tokens[i + 1] ?? '';
        const isKey = after.trimStart().startsWith(':');
        return (
          <span
            key={i}
            className={
              isKey
                ? 'font-medium text-zinc-900 dark:text-zinc-100'
                : 'text-orange-700 dark:text-orange-300/90'
            }
          >
            {tok}
          </span>
        );
      }
      return (
        <span
          key={i}
          className={
            /\b(true|false|null|\d+)\b/.test(tok)
              ? 'text-amber-700 dark:text-amber-300/95'
              : 'text-zinc-500'
          }
        >
          {tok}
        </span>
      );
    });
  }

  if (lang === 'env') {
    const eq = line.indexOf('=');
    if (eq > 0 && !trimmed.startsWith('#')) {
      return (
        <>
          <span className="font-medium text-zinc-900 dark:text-zinc-100">
            {line.slice(0, eq)}
          </span>
          <span className="text-zinc-500">=</span>
          <span className="text-orange-700 dark:text-orange-300/90">
            {line.slice(eq + 1)}
          </span>
        </>
      );
    }
  }

  if (lang === 'yaml') {
    const colonIdx = line.indexOf(':');
    if (colonIdx > 0 && !trimmed.startsWith('-')) {
      const key = line.slice(0, colonIdx);
      const rest = line.slice(colonIdx + 1);
      return (
        <>
          <span className="font-medium text-zinc-900 dark:text-zinc-100">{key}</span>
          <span className="text-zinc-500">:</span>
          <span className="text-orange-700 dark:text-orange-300/90">{rest}</span>
        </>
      );
    }
  }

  if (lang === 'bash' || lang === 'sh' || lang === 'shell') {
    const commentIdx = line.indexOf(' # ');
    const codePart = commentIdx >= 0 ? line.slice(0, commentIdx) : line;
    const commentPart = commentIdx >= 0 ? line.slice(commentIdx) : '';

    const parts = codePart.split(/(\s+)/);
    let sawCmd = false;
    return (
      <>
        {parts.map((part, i) => {
          if (/^\s+$/.test(part)) return part;
          if (part.startsWith('-')) {
            return (
              <span key={i} className="text-zinc-600 dark:text-zinc-400">
                {part}
              </span>
            );
          }
          if (
            part.startsWith('"') ||
            part.startsWith("'") ||
            part.startsWith('http') ||
            part.startsWith('…/') ||
            part.includes('/')
          ) {
            return (
              <span key={i} className="text-orange-700 dark:text-orange-300/90">
                {part}
              </span>
            );
          }
          if (/^[A-Z_][A-Z0-9_]*=/.test(part)) {
            const [k, ...v] = part.split('=');
            return (
              <span key={i}>
                <span className="text-zinc-800 dark:text-zinc-200">{k}</span>
                <span className="text-zinc-500">=</span>
                <span className="text-orange-700 dark:text-orange-300/90">
                  {v.join('=')}
                </span>
              </span>
            );
          }
          if (
            part === '|' ||
            part === '&&' ||
            part === ';' ||
            part === '>' ||
            part === '>>' ||
            part === '\\'
          ) {
            sawCmd = false;
            return (
              <span key={i} className="text-zinc-500">
                {part}
              </span>
            );
          }
          if (!sawCmd) {
            sawCmd = true;
            return (
              <span key={i} className="font-medium text-zinc-900 dark:text-zinc-100">
                {part}
              </span>
            );
          }
          return (
            <span key={i} className="text-zinc-700 dark:text-zinc-300">
              {part}
            </span>
          );
        })}
        {commentPart && <span className="italic text-zinc-500">{commentPart}</span>}
      </>
    );
  }

  return line;
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      return true;
    } catch {
      return false;
    }
  }
}

export function CodeBlock({
  code,
  lang = 'sh',
  title,
  showLineNumbers = false,
  prompt,
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);
  const cleanCode = code.replace(/^\n+|\n+$/g, '');
  const lines = cleanCode.split('\n');

  useEffect(() => () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
  }, []);

  const handleCopy = async () => {
    const ok = await copyText(cleanCode);
    if (!ok) return;
    setCopied(true);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="group/code my-5 min-w-0 max-w-full overflow-hidden rounded-[10px] border border-fd-border bg-fd-code-bg/80 transition-colors duration-200 hover:border-fd-border-2 dark:bg-white/[0.015]">
      <div className="flex items-center justify-between gap-2 border-b border-fd-border bg-black/[0.02] px-3 py-2 dark:bg-white/[0.025] sm:px-3.5">
        <div className="flex min-w-0 items-center gap-2 text-xs text-fd-muted-foreground">
          <Terminal className="h-3.5 w-3.5 shrink-0 text-[#f97316]/75 transition-colors group-hover/code:text-[#fb923c]" />
          {title && (
            <span className="truncate font-mono text-[11.5px] font-medium text-fd-foreground/85">
              {title}
            </span>
          )}
          <span className="rounded-full border border-fd-border px-1.5 py-px font-mono text-[9.5px] font-medium uppercase tracking-[0.07em] text-fd-muted-foreground">
            {lang}
          </span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          aria-label="Copy code"
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium transition-all duration-150 active:scale-95 ${
            copied
              ? 'border-[#f97316]/40 bg-[#f97316]/[0.07] text-[#c2410c] dark:text-[#fb923c]'
              : 'border-transparent text-fd-muted-foreground hover:border-fd-border hover:text-fd-foreground'
          }`}
        >
          <span className="relative flex h-3.5 w-3.5 items-center justify-center">
            <Copy
              className={`absolute h-3.5 w-3.5 transition-all duration-200 ${
                copied ? 'scale-50 rotate-12 opacity-0' : 'scale-100 rotate-0 opacity-100'
              }`}
            />
            <Check
              className={`absolute h-3.5 w-3.5 text-[#c2410c] transition-all duration-200 dark:text-[#fb923c] ${
                copied ? 'scale-100 rotate-0 opacity-100' : 'scale-50 -rotate-12 opacity-0'
              }`}
            />
          </span>
          <span className="font-mono text-[11px]">{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <div className="overflow-x-auto p-3 sm:p-3.5">
        <pre className="m-0 font-mono text-[12px] leading-[1.68] text-fd-foreground sm:text-[13px]">
          <code>
            {lines.map((line, i) => {
              const trimmed = line.trimStart();
              const isComment = trimmed.startsWith('#');
              const isContinuation = i > 0 && lines[i - 1].trimEnd().endsWith('\\');
              const showPrompt =
                Boolean(prompt) &&
                trimmed.length > 0 &&
                !isComment &&
                !isContinuation;

              return (
                <span key={i} className="block">
                  {showLineNumbers && (
                    <span className="mr-4 inline-block w-5 select-none text-right text-fd-muted-foreground/40">
                      {i + 1}
                    </span>
                  )}
                  {prompt && (
                    <span
                      aria-hidden="true"
                      className={`mr-2.5 inline-block select-none ${
                        showPrompt ? 'text-[#c2410c]/85 dark:text-[#fb923c]/75' : 'opacity-0'
                      }`}
                    >
                      {prompt}
                    </span>
                  )}
                  {highlightLine(line, lang)}
                </span>
              );
            })}
          </code>
        </pre>
      </div>
    </div>
  );
}

function formatDisplayCommand(command: string): string {
  if (!command || command.length <= 48) return command;
  return command.replace(/https?:\/\/\S+/g, (url) => {
    if (url.length <= 36) return url;
    try {
      const { hostname, pathname } = new URL(url);
      const parts = pathname.split('/').filter(Boolean);
      if (hostname === 'raw.githubusercontent.com' && parts.length >= 4) {
        return `…/${parts[1]}/${parts[parts.length - 1]}`;
      }
      if (parts.length >= 2) {
        return `…/${parts.slice(-2).join('/')}`;
      }
      if (parts.length === 1) {
        return `…/${parts[0]}`;
      }
      return hostname;
    } catch {
      return url;
    }
  });
}

/** Compact single-line copy bar matching Open Oxide Landing's CopyCommand */
export function CopyCommand({
  command,
  displayText,
}: {
  command: string;
  displayText?: string;
}) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);
  const shown = displayText ?? formatDisplayCommand(command);

  useEffect(() => () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
  }, []);

  const handleCopy = async () => {
    const ok = await copyText(command);
    if (!ok) return;
    setCopied(true);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="oxide-cmd">
      <span className="oxide-cmd__prompt" aria-hidden="true">
        $
      </span>
      <code title={command}>{highlightLine(shown, 'bash')}</code>
      <button
        type="button"
        onClick={handleCopy}
        className={`oxide-cmd__btn ${copied ? 'is-copied' : ''}`}
        aria-label={copied ? 'Copied command' : 'Copy command'}
        title={copied ? 'Copied!' : 'Copy command'}
      >
        <span className="relative flex h-3.5 w-3.5 items-center justify-center">
          <Copy
            className={`absolute h-3.5 w-3.5 transition-all duration-200 ${
              copied ? 'scale-50 rotate-12 opacity-0' : 'scale-100 rotate-0 opacity-100'
            }`}
          />
          <Check
            className={`absolute h-3.5 w-3.5 transition-all duration-200 ${
              copied ? 'scale-100 rotate-0 opacity-100' : 'scale-50 -rotate-12 opacity-0'
            }`}
          />
        </span>
      </button>
    </div>
  );
}
