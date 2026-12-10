// Server-rendered "On this page" table of contents using Fumadocs `getTableOfContents`.
import { getTableOfContents } from 'fumadocs-core/content/toc';
import { stripCalloutFences } from '@/lib/callouts';

export interface TocEntry {
  readonly title: string;
  readonly url: string;
  readonly depth: number;
}

function nodeText(value: unknown): string {
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  if (Array.isArray(value)) return value.map(nodeText).join('');
  if (value && typeof value === 'object' && 'props' in value) {
    const props = (value as { props?: { children?: unknown } }).props;
    return nodeText(props?.children);
  }
  return '';
}

export function extractToc(markdown: string): TocEntry[] {
  if (markdown.trim() === '') return [];
  const items = getTableOfContents(stripCalloutFences(markdown));
  return items
    .filter((item) => item.depth >= 2 && item.depth <= 3)
    .map((item) => ({
      title: nodeText(item.title).trim(),
      url: item.url,
      depth: item.depth,
    }))
    .filter((item) => item.title !== '' && item.url !== '');
}

export function OnThisPage({ items }: { readonly items: readonly TocEntry[] }) {
  if (items.length < 2) return null;
  return (
    <aside aria-label="On this page" className="hidden w-52 shrink-0 xl:block">
      <div className="space-y-2 border-l pl-4 text-sm">
        <p className="font-medium text-foreground">On this page</p>
        <ul className="space-y-1.5 text-muted-foreground">
          {items.map((item) => (
            <li key={item.url} className={item.depth === 3 ? 'pl-3' : undefined}>
              <a href={item.url} className="block leading-snug transition-colors hover:text-foreground">
                {item.title}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
