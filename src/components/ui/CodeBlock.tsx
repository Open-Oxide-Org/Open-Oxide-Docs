import React, { useState } from 'react';
import { Check, Copy, Terminal } from 'lucide-react';

interface CodeBlockProps {
  code: string;
  lang?: string;
  title?: string;
  showLineNumbers?: boolean;
}

function highlightLine(line: string, lang: string): React.ReactNode {
  const trimmed = line.trimStart();
  if (
    trimmed.startsWith('#') &&
    (lang === 'bash' || lang === 'sh' || lang === 'yaml' || lang === 'toml' || lang === 'env')
  ) {
    return <span className="text-zinc-500 italic dark:text-zinc-400">{line}</span>;
  }
  if (trimmed.startsWith('//') && (lang === 'ts' || lang === 'tsx' || lang === 'rust' || lang === 'js')) {
    return <span className="text-zinc-500 italic dark:text-zinc-400">{line}</span>;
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
                ? 'text-sky-700 dark:text-sky-300'
                : 'text-emerald-700 dark:text-emerald-300'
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
            /\b(true|false|null|\d+)\b/.test(tok) ? 'text-amber-700 dark:text-amber-300' : undefined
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
          <span className="font-medium text-sky-700 dark:text-sky-300">{line.slice(0, eq)}</span>
          <span className="text-zinc-500">=</span>
          <span className="text-emerald-700 dark:text-emerald-300">{line.slice(eq + 1)}</span>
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
              <span key={i} className="text-amber-700 dark:text-amber-300">
                {part}
              </span>
            );
          }
          if (part.startsWith('"') || part.startsWith("'")) {
            return (
              <span key={i} className="text-emerald-700 dark:text-emerald-300">
                {part}
              </span>
            );
          }
          if (/^[A-Z_][A-Z0-9_]*=/.test(part)) {
            const [k, ...v] = part.split('=');
            return (
              <span key={i}>
                <span className="text-sky-700 dark:text-sky-300">{k}</span>=
                <span className="text-emerald-700 dark:text-emerald-300">{v.join('=')}</span>
              </span>
            );
          }
          if (part === '|' || part === '&&' || part === '>' || part === '>>' || part === '\\') {
            sawCmd = false;
            return (
              <span key={i} className="text-oxide-600 dark:text-oxide-400">
                {part}
              </span>
            );
          }
          if (!sawCmd) {
            sawCmd = true;
            return (
              <span key={i} className="font-medium text-oxide-700 dark:text-oxide-300">
                {part}
              </span>
            );
          }
          return <span key={i}>{part}</span>;
        })}
        {commentPart && (
          <span className="text-zinc-500 italic dark:text-zinc-400">{commentPart}</span>
        )}
      </>
    );
  }

  return line;
}

export function CodeBlock({
  code,
  lang = 'sh',
  title,
  showLineNumbers = false,
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const cleanCode = code.replace(/^\n+|\n+$/g, '');
  const lines = cleanCode.split('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(cleanCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = cleanCode;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="group/code my-4 overflow-hidden rounded-xl border border-fd-border bg-fd-code-bg transition-colors duration-200 hover:border-fd-primary/30">
      <div className="flex items-center justify-between gap-2 border-b border-fd-border bg-fd-muted/60 px-3.5 py-2">
        <div className="flex min-w-0 items-center gap-2 text-xs text-fd-muted-foreground">
          <Terminal className="h-3.5 w-3.5 shrink-0 opacity-70 transition-colors group-hover/code:text-fd-primary" />
          <span className="truncate font-medium text-fd-foreground/85">
            {title ?? lang}
          </span>
          {title && (
            <span className="rounded border border-fd-border bg-fd-background px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-fd-muted-foreground">
              {lang}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={handleCopy}
          aria-label="Copy code"
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2 py-1 text-xs font-medium transition-all duration-200 active:scale-95 ${
            copied
              ? 'animate-pop-in border-emerald-500/35 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
              : 'border-transparent text-fd-muted-foreground hover:border-fd-border hover:bg-fd-background hover:text-fd-foreground'
          }`}
        >
          <span className="relative flex h-3.5 w-3.5 items-center justify-center">
            <Copy
              className={`absolute h-3.5 w-3.5 transition-all duration-200 ${
                copied ? 'scale-50 rotate-12 opacity-0' : 'scale-100 rotate-0 opacity-100'
              }`}
            />
            <Check
              className={`absolute h-3.5 w-3.5 text-emerald-500 transition-all duration-200 ${
                copied ? 'scale-100 rotate-0 opacity-100' : 'scale-50 -rotate-12 opacity-0'
              }`}
            />
          </span>
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <div className="overflow-x-auto p-3.5">
        <pre className="m-0 font-mono text-[13px] leading-[1.65] text-fd-foreground">
          <code>
            {lines.map((line, i) => (
              <span key={i} className="block">
                {showLineNumbers && (
                  <span className="mr-4 inline-block w-5 select-none text-right text-fd-muted-foreground/45">
                    {i + 1}
                  </span>
                )}
                {highlightLine(line, lang)}
              </span>
            ))}
          </code>
        </pre>
      </div>
    </div>
  );
}
