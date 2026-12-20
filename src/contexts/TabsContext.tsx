import React, { createContext, useCallback, useContext, useState } from 'react';

const STORAGE_KEY = 'openoxide-docs-tabs';

type TabStateMap = Record<string, string>;

interface TabsContextValue {
  selections: TabStateMap;
  setSelection: (groupId: string, label: string) => void;
}

const TabsContext = createContext<TabsContextValue | null>(null);

function loadInitialSelections(): TabStateMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as TabStateMap;
    }
  } catch {
    // ignore storage errors
  }
  return {};
}

export function TabsProvider({ children }: { children: React.ReactNode }) {
  const [selections, setSelections] = useState<TabStateMap>(loadInitialSelections);

  const setSelection = useCallback((groupId: string, label: string) => {
    setSelections((prev) => {
      if (prev[groupId] === label) return prev;
      const next = { ...prev, [groupId]: label };
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  return (
    <TabsContext.Provider value={{ selections, setSelection }}>
      {children}
    </TabsContext.Provider>
  );
}

export function useTabsGroup(groupId?: string) {
  const ctx = useContext(TabsContext);
  if (!groupId || !ctx) {
    return { selectedLabel: undefined, onSelectLabel: undefined };
  }
  return {
    selectedLabel: ctx.selections[groupId],
    onSelectLabel: (label: string) => ctx.setSelection(groupId, label),
  };
}
