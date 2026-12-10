// Markdown helpers for build-time page text (ported from chirag127/project-pages, MIT).

/**
 * Escape text from config files so it renders as plain text in Markdown.
 * Angle brackets become entities; other Markdown punctuation gets a backslash.
 */
export function escapeMd(text: string): string {
  return text.replace(/[\\`*_[\]<>#|{}]/g, (char) => {
    if (char === '<') return '&lt;';
    if (char === '>') return '&gt;';
    return `\\${char}`;
  });
}

/** A Markdown link whose label is escaped. The URL must already be valid. */
export function mdLink(label: string, url: string): string {
  return `[${escapeMd(label)}](${url.replace(/[()\s]/g, encodeURIComponent)})`;
}

/** A Markdown table. Cells are plain text and get escaped. */
export function mdTable(headers: string[], rows: string[][]): string {
  const line = (cells: string[]) => `| ${cells.map((cell) => escapeMd(cell)).join(' | ')} |`;
  return [line(headers), `| ${headers.map(() => '---').join(' | ')} |`, ...rows.map(line)].join('\n');
}

/** A Markdown table whose cells are already Markdown. Unescaped pipes in cells are escaped. */
export function table(headers: string[], rows: string[][]): string {
  const line = (cells: string[]) =>
    `| ${cells.map((cell) => cell.replace(/(?<!\\)\|/g, '\\|')).join(' | ')} |`;
  return [line(headers), `| ${headers.map(() => '---').join(' | ')} |`, ...rows.map(line)].join('\n');
}

export type CalloutKind = 'note' | 'tip' | 'caution' | 'danger';

/** A callout block. The page renderer turns it into a styled note (see lib/callouts.ts). */
export function aside(kind: CalloutKind, title: string, body: string): string {
  return `:::${kind}[${escapeMd(title)}]\n${body}\n:::`;
}

export function codeBlock(code: string, lang = 'sh'): string {
  return `\`\`\`${lang}\n${code}\n\`\`\``;
}

/** Indent every line by n spaces (for content inside a list item). */
export function indent(text: string, n = 3): string {
  const pad = ' '.repeat(n);
  return text
    .split('\n')
    .map((line) => (line === '' ? line : `${pad}${line}`))
    .join('\n');
}

/** Split leading YAML frontmatter from a Markdown file. */
export function splitFrontmatter(text: string): { data: string | undefined; body: string } {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text);
  if (!match) return { data: undefined, body: text };
  return { data: match[1], body: text.slice(match[0].length) };
}

/** Remove a leading "# Title" line. Returns the title and the rest. */
export function takeH1(body: string): { title: string | undefined; body: string } {
  const match = /^\s*#\s+(.+?)\s*#*\s*(\r?\n|$)/.exec(body);
  if (!match) return { title: undefined, body };
  return { title: match[1], body: body.slice(match[0].length).replace(/^\s*\n/, '') };
}

export interface ReadmeSection {
  heading: string;
  body: string;
}

/** Split a README into its "## " sections. Headings inside fenced code blocks are not section breaks. */
export function splitSections(markdown: string): { intro: string; sections: ReadmeSection[] } {
  const lines = markdown.replace(/\r\n?/g, '\n').split('\n');
  const intro: string[] = [];
  const sections: { heading: string; lines: string[] }[] = [];
  let fence: { char: string; size: number } | undefined;

  for (const line of lines) {
    const marker = /^ {0,3}(`{3,}|~{3,})/.exec(line)?.[1];
    if (marker) {
      if (!fence) {
        fence = { char: marker.charAt(0), size: marker.length };
      } else if (marker.charAt(0) === fence.char && marker.length >= fence.size && line.trim() === marker) {
        fence = undefined;
      }
    }
    const heading = fence || marker ? undefined : /^##[ \t]+(.+?)[ \t]*#*[ \t]*$/.exec(line)?.[1];
    if (heading !== undefined) {
      sections.push({ heading, lines: [] });
    } else {
      (sections.at(-1)?.lines ?? intro).push(line);
    }
  }

  return {
    intro: intro.join('\n').trim(),
    sections: sections.map((section) => ({
      heading: section.heading,
      body: section.lines.join('\n').trim(),
    })),
  };
}

/** Heading text reduced to lowercase letters, digits and single spaces, for matching. */
export function normalizeHeading(heading: string): string {
  return heading
    .toLowerCase()
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[^a-z0-9 ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Point relative README links and images at the file on GitHub. */
export function rewriteRelativeLinks(markdown: string, blobBase: string, rawBase: string): string {
  return markdown.replace(
    /(!?)\[([^\]]*)\]\(\s*([^)\s]+)([^)]*)\)/g,
    (all, bang: string, text: string, url: string, rest: string) => {
      if (/^(?:[a-z][a-z0-9+.-]*:|#|\/\/)/i.test(url)) return all;
      const clean = url.replace(/^\.\//, '').replace(/^\//, '');
      return `${bang}[${text}](${bang ? rawBase : blobBase}${clean}${rest})`;
    },
  );
}
