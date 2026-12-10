// Server-rendered Markdown powered by Fumadocs (`fumadocs-core/content/md`, remarkGfm, remarkHeading)
// plus styled callouts for `:::note`, `:::tip`, `:::caution` and `:::danger` blocks.
import { Markdown } from 'fumadocs-core/content/md';
import { remarkGfm } from 'fumadocs-core/mdx-plugins/remark-gfm';
import { remarkHeading } from 'fumadocs-core/mdx-plugins/remark-heading';
import { AlertTriangle, Info, Lightbulb, OctagonAlert } from 'lucide-react';
import Link from 'next/link';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { type CalloutVariant, splitCallouts } from '@/lib/callouts';

const CALLOUT_STYLES: Record<CalloutVariant, { box: string; icon: ReactNode }> = {
  note: {
    box: 'border-border bg-muted/60 text-foreground',
    icon: <Info className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />,
  },
  tip: {
    box: 'border-border bg-secondary/70 text-foreground',
    icon: <Lightbulb className="mt-0.5 size-4 shrink-0 text-foreground" aria-hidden="true" />,
  },
  caution: {
    box: 'border-amber-500/40 bg-amber-500/10 text-foreground',
    icon: (
      <AlertTriangle
        className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400"
        aria-hidden="true"
      />
    ),
  },
  danger: {
    box: 'border-destructive/40 bg-destructive/10 text-foreground',
    icon: <OctagonAlert className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />,
  },
};

function MarkdownAnchor({ href = '', children, ...props }: ComponentPropsWithoutRef<'a'>) {
  if (href.startsWith('/') && !href.startsWith('//')) {
    return (
      <Link href={href} {...props}>
        {children}
      </Link>
    );
  }
  const external = /^https?:\/\//i.test(href);
  return (
    <a
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
      {...props}
    >
      {children}
    </a>
  );
}

function MarkdownTable({ children, ...props }: ComponentPropsWithoutRef<'table'>) {
  return (
    <div className="table-wrap my-4">
      <table {...props}>{children}</table>
    </div>
  );
}

const COMPONENTS = {
  a: MarkdownAnchor,
  table: MarkdownTable,
};

async function renderMd(text: string): Promise<ReactNode> {
  return Markdown({
    children: text,
    remarkPlugins: [remarkGfm, [remarkHeading, { generateToc: false }]],
    components: COMPONENTS,
  });
}

export async function MarkdownBody({ content }: { readonly content: string }) {
  // Blocks come from static build-time text and never reorder, so a position-based id is stable.
  const blocks = splitCallouts(content).map((block, position) => ({
    block,
    id: `${block.kind}-${position}`,
  }));
  const rendered = await Promise.all(
    blocks.map(async ({ block, id }) => {
      if (block.kind === 'markdown') {
        const node = await renderMd(block.text);
        return <div key={id}>{node}</div>;
      }
      const style = CALLOUT_STYLES[block.variant];
      const inner = await renderMd(block.body);
      return (
        <aside
          key={id}
          role="note"
          className={`my-4 flex gap-3 rounded-lg border px-4 py-3 text-sm ${style.box}`}
        >
          {style.icon}
          <div className="min-w-0 flex-1 space-y-1">
            <p className="font-semibold leading-snug">{block.title}</p>
            <div className="[&>p]:mt-1 [&>p:first-child]:mt-0">{inner}</div>
          </div>
        </aside>
      );
    }),
  );

  return <div className="docs-prose">{rendered}</div>;
}
