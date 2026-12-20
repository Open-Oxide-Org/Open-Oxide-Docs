import { useEffect, useMemo, useRef, useState } from 'react';
import { CornerDownLeft, FileText, Hash, Search, X } from 'lucide-react';
import { DOC_PAGES } from '../../data/navigation';
import { SEARCH_ENTRIES } from '../../data/searchIndex';
import type { SearchEntry } from '../../types/docs';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (path: string, headingId?: string) => void;
}

export function SearchModal({ open, onClose, onNavigate }: SearchModalProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [open]);

  const results = useMemo<SearchEntry[]>(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) {
      return DOC_PAGES.map((p) => ({
        id: `default-${p.id}`,
        pageId: p.id,
        pageTitle: p.title,
        category: p.category,
        tab: p.tab,
        path: p.path,
        title: p.title,
        snippet: p.description,
        keywords: p.keywords,
      }));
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
      }
      if (!entry.headingId && score > 0) score += 2;
      return { entry, score };
    })
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 14)
      .map((item) => item.entry);

    return scored;
  }, [query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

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

  return (
    <div
      className="animate-modal-backdrop fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-[12vh] backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Search documentation"
    >
      <div
        className="animate-modal-enter w-full max-w-xl overflow-hidden rounded-2xl border border-fd-border bg-fd-popover/95 shadow-2xl backdrop-blur-md"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input */}
        <div className="flex items-center gap-3 border-b border-fd-border px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-fd-primary" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search OpenOxide docs, endpoints, env vars..."
            className="w-full bg-transparent text-sm text-fd-foreground placeholder:text-fd-muted-foreground focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="rounded p-1 text-fd-muted-foreground transition-colors hover:bg-fd-muted hover:text-fd-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          <kbd className="rounded border border-fd-border bg-fd-muted px-1.5 py-0.5 font-mono text-[10px] text-fd-muted-foreground">
            ESC
          </kbd>
        </div>

        {/* Results */}
        <div className="max-h-[55vh] overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="animate-tab-panel px-4 py-10 text-center text-sm text-fd-muted-foreground">
              No results found for{' '}
              <span className="font-medium text-fd-foreground">"{query}"</span>.
            </div>
          ) : (
            <ul className="space-y-0.5">
              {results.map((item, idx) => {
                const isSelected = idx === selectedIndex;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onMouseEnter={() => setSelectedIndex(idx)}
                      onClick={() => {
                        onNavigate(item.path, item.headingId);
                        onClose();
                      }}
                      className={`group relative flex w-full cursor-pointer items-start gap-3 overflow-hidden rounded-xl px-3 py-2.5 text-left transition-all duration-150 ${
                        isSelected
                          ? 'bg-fd-accent text-fd-accent-foreground'
                          : 'text-fd-foreground hover:bg-black/[0.03] dark:hover:bg-white/[0.03]'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`absolute inset-y-2 left-0 w-[2.5px] rounded-r-full bg-gradient-to-b from-[#f97316] to-[#fb923c] transition-opacity duration-150 ${
                          isSelected ? 'opacity-100' : 'opacity-0'
                        }`}
                      />
                      <span
                        className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-all duration-150 ${
                          isSelected
                            ? 'border-fd-primary/35 bg-fd-background text-fd-primary shadow-2xs'
                            : 'border-fd-border bg-fd-muted text-fd-muted-foreground'
                        }`}
                      >
                        {item.headingId ? (
                          <Hash className="h-3.5 w-3.5" />
                        ) : (
                          <FileText className="h-3.5 w-3.5" />
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-sm font-medium">{item.title}</span>
                          <span className="shrink-0 rounded border border-fd-border bg-fd-background/70 px-1.5 py-0.5 font-mono text-[10px] font-medium text-fd-muted-foreground">
                            {item.headingId ? item.pageTitle : item.category}
                          </span>
                        </div>
                        <p className="mt-0.5 line-clamp-1 text-xs text-fd-muted-foreground">
                          {item.snippet}
                        </p>
                      </div>
                      <CornerDownLeft
                        className={`mt-1 h-3.5 w-3.5 shrink-0 text-fd-primary transition-all duration-150 ${
                          isSelected ? 'translate-x-0 opacity-100' : 'translate-x-1 opacity-0'
                        }`}
                      />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer hints */}
        <div className="flex items-center justify-between border-t border-fd-border bg-fd-muted/50 px-4 py-2 text-[11px] text-fd-muted-foreground">
          <div className="flex items-center gap-3">
            <span>
              <kbd className="rounded border border-fd-border bg-fd-background px-1 font-mono">&#8593;&#8595;</kbd>{' '}
              navigate
            </span>
            <span>
              <kbd className="rounded border border-fd-border bg-fd-background px-1 font-mono">&#8629;</kbd>{' '}
              select
            </span>
          </div>
          <span className="font-mono">{results.length} results</span>
        </div>
      </div>
    </div>
  );
}
