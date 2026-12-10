// Splits Markdown around Starlight-style `:::kind[Title]\n...\n:::` callout blocks,
// ignoring lines inside fenced code blocks, so callouts render as styled notes while
// regular Markdown runs through Fumadocs (`fumadocs-core/content/md`).

export type CalloutVariant = 'note' | 'tip' | 'caution' | 'danger';

export type ContentBlock =
  | { kind: 'markdown'; text: string }
  | { kind: 'callout'; variant: CalloutVariant; title: string; body: string };

const OPEN_RE = /^:::(note|tip|caution|danger)(?:\[([^\]]*)\])?\s*$/;
const CLOSE_RE = /^:::\s*$/;
const DEFAULT_TITLES: Record<CalloutVariant, string> = {
  note: 'Note',
  tip: 'Tip',
  caution: 'Caution',
  danger: 'Warning',
};

export function splitCallouts(markdown: string): ContentBlock[] {
  const lines = markdown.replace(/\r\n?/g, '\n').split('\n');
  const blocks: ContentBlock[] = [];
  let mdLines: string[] = [];
  let fence: { char: string; size: number } | undefined;

  const flushMd = () => {
    const text = mdLines.join('\n').trim();
    if (text !== '') blocks.push({ kind: 'markdown', text });
    mdLines = [];
  };

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i] ?? '';
    const marker = /^ {0,3}(`{3,}|~{3,})/.exec(line)?.[1];
    if (marker) {
      if (!fence) fence = { char: marker.charAt(0), size: marker.length };
      else if (marker.charAt(0) === fence.char && marker.length >= fence.size && line.trim() === marker) {
        fence = undefined;
      }
      mdLines.push(line);
      continue;
    }

    if (!fence) {
      const open = OPEN_RE.exec(line);
      if (open) {
        const variant = open[1] as CalloutVariant;
        const rawTitle = (open[2] ?? '').trim();
        const title = rawTitle ? rawTitle.replace(/\\([\\`*_[\]<>#|{}])/g, '$1') : DEFAULT_TITLES[variant];
        const bodyLines: string[] = [];
        let closed = false;
        for (let j = i + 1; j < lines.length; j += 1) {
          if (CLOSE_RE.test(lines[j] ?? '')) {
            i = j;
            closed = true;
            break;
          }
          bodyLines.push(lines[j] ?? '');
        }
        if (closed) {
          flushMd();
          blocks.push({ kind: 'callout', variant, title, body: bodyLines.join('\n').trim() });
          continue;
        }
      }
    }

    mdLines.push(line);
  }

  flushMd();
  return blocks;
}

/** Replaces callout fences with plain text for heading extraction (keeping headings intact). */
export function stripCalloutFences(markdown: string): string {
  return splitCallouts(markdown)
    .map((block) => (block.kind === 'markdown' ? block.text : block.body))
    .join('\n\n');
}
