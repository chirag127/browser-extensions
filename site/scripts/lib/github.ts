// Read-only GitHub REST client for release notes and roadmaps (ported from chirag127/project-pages, MIT).
// A failed request is reported through `warn`, and the page says the data could not be loaded.

export interface Release {
  tag: string;
  name: string;
  date: string;
  url: string;
  body: string;
  prerelease: boolean;
}

export interface Milestone {
  title: string;
  url: string;
  due?: string;
  open: number;
  closed: number;
}

export interface Issue {
  number: number;
  title: string;
  url: string;
  labels: string[];
  milestone?: string;
}

export interface Roadmap {
  milestones: Milestone[];
  issues: Issue[];
}

export interface GitHubData {
  releases(repoUrl: string): Promise<Release[] | undefined>;
  roadmap(repoUrl: string): Promise<Roadmap | undefined>;
}

export function githubRepo(url: string): string | undefined {
  const match = /^https:\/\/github\.com\/([\w.-]+)\/([\w.-]+?)(?:\.git)?\/?$/i.exec(url.trim());
  return match ? `${match[1]}/${match[2]}` : undefined;
}

function record(value: unknown): Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function text(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

function day(value: unknown): string | undefined {
  return /^(\d{4}-\d{2}-\d{2})/.exec(text(value))?.[1];
}

export function githubClient(token: string | undefined, warn: (message: string) => void): GitHubData {
  const cache = new Map<string, Promise<unknown[] | undefined>>();

  async function fetchList(repo: string, path: string): Promise<unknown[] | undefined> {
    const url = `https://api.github.com/repos/${repo}/${path}`;
    try {
      const headers: Record<string, string> = {
        accept: 'application/vnd.github+json',
        'user-agent': 'browser-extensions-site',
        'x-github-api-version': '2022-11-28',
      };
      if (token) headers.authorization = `Bearer ${token}`;
      const response = await fetch(url, { headers, signal: AbortSignal.timeout(20_000) });
      if (!response.ok) {
        warn(`GitHub API returned HTTP ${response.status} for ${repo}/${path}`);
        return undefined;
      }
      const data: unknown = await response.json();
      return Array.isArray(data) ? data : undefined;
    } catch (error) {
      warn(`GitHub API request failed for ${repo}/${path}: ${(error as Error).message}`);
      return undefined;
    }
  }

  function get(repo: string, path: string): Promise<unknown[] | undefined> {
    const key = `${repo}/${path}`;
    let pending = cache.get(key);
    if (!pending) {
      pending = fetchList(repo, path);
      cache.set(key, pending);
    }
    return pending;
  }

  return {
    async releases(repoUrl) {
      const repo = githubRepo(repoUrl);
      if (!repo) return undefined;
      const data = await get(repo, 'releases?per_page=30');
      if (!data) return undefined;
      return data
        .map(record)
        .filter((item) => item.draft !== true)
        .map((item) => ({
          tag: text(item.tag_name),
          name: text(item.name) || text(item.tag_name),
          date: day(item.published_at) ?? day(item.created_at) ?? '',
          url: text(item.html_url),
          body: text(item.body).trim(),
          prerelease: item.prerelease === true,
        }))
        .filter((item) => item.tag !== '' && item.url.startsWith('https://'));
    },

    async roadmap(repoUrl) {
      const repo = githubRepo(repoUrl);
      if (!repo) return undefined;
      const milestoneData = await get(repo, 'milestones?state=open&per_page=30');
      const issueData = await get(repo, 'issues?state=open&per_page=50&sort=updated');
      if (!milestoneData || !issueData) return undefined;
      const milestones = milestoneData.map(record).map((item) => ({
        title: text(item.title),
        url: text(item.html_url),
        due: day(item.due_on),
        open: Number(item.open_issues ?? 0),
        closed: Number(item.closed_issues ?? 0),
      }));
      const issues = issueData
        .map(record)
        .filter((item) => item.pull_request === undefined)
        .map((item) => ({
          number: Number(item.number ?? 0),
          title: text(item.title),
          url: text(item.html_url),
          labels: (Array.isArray(item.labels) ? item.labels : [])
            .map((label) => text(record(label).name))
            .filter(Boolean),
          milestone: text(record(item.milestone).title) || undefined,
        }));
      return {
        milestones: milestones.filter((item) => item.title !== '' && item.url.startsWith('https://')),
        issues: issues.filter((item) => item.title !== '' && item.url.startsWith('https://')),
      };
    },
  };
}
