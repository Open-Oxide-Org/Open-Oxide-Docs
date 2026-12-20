import type { LucideIcon } from 'lucide-react';

export type DocTabId = 'core' | 'deploy' | 'operations' | 'reference';

export interface DocTab {
  id: DocTabId;
  label: string;
  description: string;
  defaultPath: string;
  icon: LucideIcon;
}

export interface TocHeading {
  id: string;
  title: string;
  depth: 2 | 3;
}

export interface DocNavItem {
  id: string;
  title: string;
  path: string;
  tab: DocTabId;
  category: string;
  description: string;
  badge?: string;
  icon: LucideIcon;
  keywords: string[];
  headings: TocHeading[];
}

export interface DocNavGroup {
  category: string;
  tab: DocTabId;
  items: DocNavItem[];
}

export interface SearchEntry {
  id: string;
  pageId: string;
  pageTitle: string;
  category: string;
  tab: DocTabId;
  path: string;
  headingId?: string;
  title: string;
  snippet: string;
  keywords: string[];
}
