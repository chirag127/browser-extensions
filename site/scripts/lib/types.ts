// Types for site.config.json (the input) and .generated/site-data.json (what the Next.js pages read).
// This file has no imports, so the app can import its types without pulling in Node code.

/** A legal list field, or the text "needs review" when it has not been checked against the code. */
export type Reviewable<T> = T | string;

export interface LegalData {
  lastUpdated: string;
  contact?: string;
  dataCollected: Reviewable<{ data: string; purpose: string }[]>;
  dataStored: Reviewable<{ data: string; location: string }[]>;
  dataSent: Reviewable<{ data: string; recipient: string; purpose: string }[]>;
  retention: string;
  permissions: Reviewable<{ name: string; reason: string }[]>;
  notes?: string;
}

export interface StoreLink {
  store: string;
  label: string;
  url: string;
}

export interface ProjectConfig {
  slug: string;
  name: string;
  type: 'extension';
  repoUrl: string;
  summary: string;
  path?: string;
  license?: string;
  homepage?: string;
  install?: { url?: string; notes?: string };
  screenshots?: { src: string; alt: string; caption?: string }[];
  storeLinks?: StoreLink[];
  docsDir?: string;
  legal?: LegalData;
  details?: {
    features?: (string | { title: string; description?: string })[];
    manifest?: string;
    manualInstall?: boolean;
    sourceFolder?: string;
    permissionReasons?: Record<string, string>;
  };
}

export interface SiteConfig {
  site: { title: string; description: string; url: string; repoUrl: string };
  projects: ProjectConfig[];
}

export type PageKind = 'home' | 'features' | 'screenshots' | 'markdown';

export interface PageData {
  /** "" for the project home, else for example "install" or "docs/faq". */
  slug: string;
  title: string;
  /** Short name for the sidebar. */
  label: string;
  description: string;
  order: number;
  kind: PageKind;
  /** Markdown body for kind "markdown". `:::note[Title]` blocks render as callouts. */
  body: string;
  /** GitHub URL of the file the page was built from. */
  sourceUrl?: string;
}

export interface Feature {
  title: string;
  description?: string;
}

export interface Shot {
  src: string;
  alt: string;
  caption?: string;
}

export interface HistoryEntry {
  name: string;
  /** YYYY-MM-DD */
  date?: string;
  url: string;
}

export interface ProjectData {
  slug: string;
  name: string;
  typeLabel: string;
  repoUrl: string;
  summary: string;
  license: string;
  version?: string;
  manifestVersion?: number;
  installUrl?: string;
  storeLinks: StoreLink[];
  features: Feature[];
  shots: Shot[];
  pages: PageData[];
  history: HistoryEntry[];
  /** YYYY-MM-DD of the last commit in the project's own folder. */
  updated?: string;
}

export interface SitePage {
  /** "projects", "compare" or "changelog". */
  path: string;
  title: string;
  description: string;
  body: string;
}

export interface SiteData {
  site: { title: string; description: string; url: string; repoUrl: string };
  projects: ProjectData[];
  sitePages: SitePage[];
  /** True when release notes and roadmaps came from the GitHub API. */
  githubData: boolean;
}
