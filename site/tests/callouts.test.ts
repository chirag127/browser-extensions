import { describe, expect, it } from 'vitest';
import { splitCallouts, stripCalloutFences } from '@/lib/callouts';

describe('splitCallouts', () => {
  it('splits a titled callout out of Markdown', () => {
    const blocks = splitCallouts('Intro\n\n:::caution[Not usable yet]\nBody text\n:::\n\nAfter');
    expect(blocks).toEqual([
      { kind: 'markdown', text: 'Intro' },
      { kind: 'callout', variant: 'caution', title: 'Not usable yet', body: 'Body text' },
      { kind: 'markdown', text: 'After' },
    ]);
  });

  it('uses a default title and unescapes Markdown punctuation in titles', () => {
    expect(splitCallouts(':::tip\nx\n:::')[0]).toMatchObject({ title: 'Tip' });
    expect(splitCallouts(':::note[a\\_b]\nx\n:::')[0]).toMatchObject({ title: 'a_b' });
  });

  it('ignores callout markers inside fenced code', () => {
    const blocks = splitCallouts('```\n:::note\n:::\n```');
    expect(blocks).toEqual([{ kind: 'markdown', text: '```\n:::note\n:::\n```' }]);
  });

  it('keeps an unclosed marker as plain Markdown', () => {
    expect(splitCallouts(':::note\nno close')).toEqual([{ kind: 'markdown', text: ':::note\nno close' }]);
  });

  it('strips fences but keeps the callout body', () => {
    expect(stripCalloutFences('## A\n\n:::note[T]\n## B\n:::')).toBe('## A\n\n## B');
  });
});
