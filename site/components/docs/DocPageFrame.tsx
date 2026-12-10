// Shared documentation page frame: heading, badges, main article (indexed by Pagefind),
// optional right-hand TOC, GitHub source link, and Previous / Next pagination.
import { ArrowLeft, ArrowRight, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import type { PageNeighbors } from '@/lib/site-data';
import { OnThisPage, type TocEntry } from './OnThisPage';

interface DocPageFrameProps {
  readonly title: string;
  readonly description?: string;
  readonly badges?: readonly string[];
  readonly toc?: readonly TocEntry[];
  readonly sourceUrl?: string;
  readonly updated?: string;
  readonly neighbors?: PageNeighbors;
  readonly children: ReactNode;
}

export function DocPageFrame({
  title,
  description,
  badges = [],
  toc = [],
  sourceUrl,
  updated,
  neighbors,
  children,
}: DocPageFrameProps) {
  return (
    <div className="flex items-start gap-8">
      <article data-pagefind-body="" className="min-w-0 flex-1 space-y-6">
        <header className="space-y-3 border-b pb-5">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">{title}</h1>
          {description && <p className="text-base leading-relaxed text-muted-foreground">{description}</p>}
          {badges.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {badges.map((badge) => (
                <span
                  key={badge}
                  className="inline-flex items-center rounded-md border bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground"
                >
                  {badge}
                </span>
              ))}
            </div>
          )}
        </header>

        <div>{children}</div>

        {(sourceUrl || updated) && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4 text-xs text-muted-foreground">
            {sourceUrl ? (
              <a
                href={sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-foreground"
              >
                <span>View source on GitHub</span>
                <ExternalLink className="size-3.5" aria-hidden="true" />
              </a>
            ) : (
              <span />
            )}
            {updated && <span>Last updated: {updated}</span>}
          </div>
        )}

        {(neighbors?.prev || neighbors?.next) && (
          <nav
            aria-label="Page pagination"
            data-pagefind-ignore=""
            className="grid gap-3 border-t pt-5 sm:grid-cols-2"
          >
            {neighbors.prev ? (
              <Link
                href={neighbors.prev.href}
                className="group flex flex-col gap-1 rounded-lg border bg-card p-4 transition-colors hover:bg-accent"
              >
                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                  <ArrowLeft className="size-3.5" aria-hidden="true" />
                  Previous
                </span>
                <span className="font-medium text-foreground">{neighbors.prev.title}</span>
              </Link>
            ) : (
              <div />
            )}
            {neighbors.next && (
              <Link
                href={neighbors.next.href}
                className="group flex flex-col items-end gap-1 rounded-lg border bg-card p-4 text-right transition-colors hover:bg-accent"
              >
                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                  Next
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </span>
                <span className="font-medium text-foreground">{neighbors.next.title}</span>
              </Link>
            )}
          </nav>
        )}
      </article>

      <OnThisPage items={toc} />
    </div>
  );
}
