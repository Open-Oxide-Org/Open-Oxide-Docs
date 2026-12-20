import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  CornerDownLeft,
  FileText,
  Hash,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { DOC_PAGES, DOC_TABS } from '../../data/navigation';
import { SEARCH_ENTRIES } from '../../data/searchIndex';
import type { SearchEntry } from '../../types/docs';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (path: string, headingId?: string) => void;
}

const QUICK_JUMP_IDS = ['welcome', 'installation', 'architecture', 'applications', 'reference'];

function highlightMatch(text: string, query: string): React.ReactNode {
  const trimmed = query.trim();
  if (!trimmed) return text;
  const terms = trimmed
    .split(/\s+/)
    .filter((t) => t.length >= 2)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (terms.length === 0) return text;

  const regex = new RegExp(`(${terms.join('|')})`, 'gi');
  const testRegex = new RegExp(`^(?:${terms.join('|')})$`, 'i');
  const parts = text.split(regex);
  return parts.map((part, i) =>
    testRegex.test(part) ? (
      <mark
        key={i}
        className="rounded-xs bg-[#f97316]/20 px-0.5 text-fd-foreground dark:bg-[#f97316]/28 dark:text-orange-200"
      >
        {part}
      </mark>
    ) : (
      <React.Fragment key={i}>{part}</React.Fragment>
    )
  );
}

function getTabLabel(tabId: string): string {
  return DOC_TABS.find((t) => t.id === tabId)?.label ?? tabId;
}

export function SearchModal({ open, onClose, onNavigate }: SearchModalProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [open]);

  const { quickJumps, results } = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) {
      const quick: SearchEntry[] = QUICK_JUMP_IDS.map((id) =>
        DOC_PAGES.find((p) => p.id === id)
      )
        .filter((p): p is NonNullable<typeof p> => Boolean(p))
        .map((p) => ({
          id: `quick-${p.id}`,
          pageId: p.id,
          pageTitle: p.title,
          category: p.category,
          tab: p.tab,
          path: p.path,
          headingId: p.id === 'reference' ? 'api-endpoints' : undefined,
          title: p.id === 'reference' ? 'REST API (/api/v1)' : p.id === 'installation' ? 'Quick Start' : p.title,
          snippet: p.description,
          keywords: p.keywords,
        }));

      const allPages: SearchEntry[] = DOC_PAGES.filter(
        (p) => !QUICK_JUMP_IDS.includes(p.id)
      ).map((p) => ({
        id: `all-${p.id}`,
        pageId: p.id,
        pageTitle: p.title,
        category: p.category,
        tab: p.tab,
        path: p.path,
        title: p.title,
        snippet: p.description,
        keywords: p.keywords,
      }));

      return { quickJumps: quick, results: [...quick, ...allPages] };
    }

    const terms = trimmed.split(/\s+/).filter(Boolean);
    const scored = SEARCH_ENTRIES.map((entry) => {
      const titleLower = entry.title.toLowerCase();
      const pageLower = entry.pageTitle.toLowerCase();
      const snippetLower = entry.snippet.toLowerCase();
      const keywordsStr = entry.keywords.join(' ').toLowerCase();

      let score = 0;
      for (const term of terms) {
        if (titleLower.includes(term)) score += titleLower.startsWith(term) ? 14 : 10;
        if (pageLower.includes(term)) score += 5;
        if (keywordsStr.includes(term)) score += 6;
        if (snippetLower.includes(term)) score += 3;
        // Light fuzzy character-order check for short queries
        if (score === 0 && term.length >= 3) {
          let idx = 0;
          for (const ch of term) {
            const next = titleLower.indexOf(ch, idx);
            if (next === -1) {
              idx = -1;
              break;
            }
            idx = next + 1;
          }
          if (idx !== -1) score += 1;
        }
      }
      if (!entry.headingId && score > 0) score += 2;
      return { entry, score };
    })
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 14)
      .map((item) => item.entry);

    return { quickJumps: [], results: scored };
  }, [query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    itemRefs.current[selectedIndex]?.scrollIntoView({ block: 'nearest' });
  }, [selectedIndex]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((i) => Math.min(i + 1, Math.max(results.length - 1, 0)));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((i) => Math.max(i - 1, 0));
      } else if (e.key === 'Enter' && results[selectedIndex]) {
        e.preventDefault();
        const r = results[selectedIndex];
        onNavigate(r.path, r.headingId);
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, results, selectedIndex, onClose, onNavigate]);

  if (!open) return null;

  const isEmptyQuery = query.trim().length === 0;
  const quickCount = quickJumps.length;

  const renderItem = (item: SearchEntry, idx: number, isQuick = false) => {
    const isSelected = idx === selectedIndex;
    return (
      <li key={item.id}>
        <button
          ref={(el) => {
            itemRefs.current[idx] = el;
          }}
          type="button"
          onMouseEnter={() => setSelectedIndex(idx)}
          onClick={() => {
            onNavigate(item.path, item.headingId);
            onClose();
          }}
          className={`group relative flex w-full cursor-pointer items-start gap-3 overflow-hidden rounded-xl px-3 py-2.5 text-left transition-all duration-150 ${
            isSelected
              ? 'bg-fd-accent text-fd-foreground'
              : 'text-fd-foreground hover:bg-black/[0.03] dark:hover:bg-white/[0.03]'
          }`}
        >
          <span
            aria-hidden="true"
            className={`absolute inset-y-2 left-0 w-[2px] rounded-r-full bg-[#fb923c] transition-opacity duration-150 ${
              isSelected ? 'opacity-100' : 'opacity-0'
            }`}
          />
          <span
            className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-colors duration-150 ${
              isSelected
                ? 'border-[#f97316]/35 bg-fd-background text-[#fb923c]'
                : 'border-fd-border bg-fd-muted text-fd-muted-foreground'
            }`}
          >
            {isQuick ? (
              <ArrowRight className="h-3.5 w-3.5" />
            ) : item.headingId ? (
              <Hash className="h-3.5 w-3.5" />
            ) : (
              <FileText className="h-3.5 w-3.5" />
            )}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="truncate text-sm font-medium">
                {highlightMatch(item.title, query)}
              </span>
              <span className="shrink-0 rounded border border-fd-border bg-fd-background/70 px-1.5 py-0.5 font-mono text-[9.5px] font-medium text-fd-muted-foreground">
                {getTabLabel(item.tab)} &rsaquo; {item.headingId ? item.pageTitle : item.category}
              </span>
            </div>
            <p className="mt-0.5 line-clamp-1 text-xs text-fd-muted-foreground">
              {highlightMatch(item.snippet, query)}
            </p>
          </div>
          <CornerDownLeft
            className={`mt-1 h-3.5 w-3.5 shrink-0 text-[#fb923c] transition-all duration-150 ${
              isSelected ? 'translate-x-0 opacity-100' : 'translate-x-1 opacity-0'
            }`}
          />
        </button>
      </li>
    );
  };

  return (
    <div
      className="animate-modal-backdrop fixed inset-0 z-50 flex items-start justify-center bg-black/65 px-3 pt-4 pb-4 backdrop-blur-sm sm:px-4 sm:pt-[11vh]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Search documentation"
    >
      <div
        className="animate-modal-enter flex max-h-[calc(100dvh-2rem)] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-fd-border-2 bg-fd-popover/95 shadow-2xl backdrop-blur-xl sm:max-h-[78dvh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input */}
        <div className="flex shrink-0 items-center gap-2.5 border-b border-fd-border px-3.5 py-3 sm:gap-3 sm:px-4 sm:py-3.5">
          <Search className="h-4 w-4 shrink-0 text-[#fb923c]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search OpenOxide docs, endpoints, env vars…"
            className="w-full min-w-0 bg-transparent text-sm text-fd-foreground placeholder:text-fd-muted-foreground focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="shrink-0 cursor-pointer rounded p-1 text-fd-muted-foreground transition-colors hover:bg-fd-muted hover:text-fd-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          <kbd className="hidden shrink-0 rounded border border-fd-border bg-fd-muted px-1.5 py-0.5 font-mono text-[10px] text-fd-muted-foreground sm:inline-flex">
            ESC
          </kbd>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md border border-fd-border text-fd-muted-foreground transition-colors hover:bg-fd-muted hover:text-fd-foreground sm:hidden"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Results */}
        <div className="min-h-0 flex-1 overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="animate-tab-panel px-4 py-12 text-center text-sm text-fd-muted-foreground">
              No results found for{' '}
              <span className="font-medium text-fd-foreground">"{query}"</span>.
            </div>
          ) : isEmptyQuery ? (
            <div className="space-y-3">
              <div>
                <div className="flex items-center gap-1.5 px-3 pt-1.5 pb-1 font-mono text-[10px] font-medium uppercase tracking-[0.09em] text-fd-muted-foreground">
                  <Sparkles className="h-3 w-3 text-[#fb923c]" />
                  <span>Quick Jumps</span>
                </div>
                <ul className="space-y-0.5">
                  {results.slice(0, quickCount).map((item, idx) => renderItem(item, idx, true))}
                </ul>
              </div>
              <div className="border-t border-fd-border/70 pt-2">
                <div className="px-3 pb-1 font-mono text-[10px] font-medium uppercase tracking-[0.09em] text-fd-muted-foreground">
                  More pages
                </div>
                <ul className="space-y-0.5">
                  {results.slice(quickCount).map((item, idx) => renderItem(item, idx + quickCount, false))}
                </ul>
              </div>
            </div>
          ) : (
            <ul className="space-y-0.5">
              {results.map((item, idx) => renderItem(item, idx, false))}
            </ul>
          )}
        </div>

        {/* Footer hints */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-t border-fd-border bg-black/[0.02] px-3.5 py-2 text-[11px] text-fd-muted-foreground dark:bg-white/[0.02] sm:px-4">
          <div className="hidden items-center gap-3 sm:flex">
            <span>
              <kbd className="rounded border border-fd-border bg-fd-background px-1 font-mono">
                &#8593;&#8595;
              </kbd>{' '}
              navigate
            </span>
            <span>
              <kbd className="rounded border border-fd-border bg-fd-background px-1 font-mono">
                &#8629;
              </kbd>{' '}
              open
            </span>
            <span>
              <kbd className="rounded border border-fd-border bg-fd-background px-1 font-mono">
                esc
              </kbd>{' '}
              close
            </span>
          </div>
          <span className="text-[11px] text-fd-muted-foreground sm:hidden">Tap to open</span>
          <span className="shrink-0 font-mono">{results.length} results</span>
        </div>
      </div>
    </div>
  );
}
