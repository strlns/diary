import { GFM, parser, type MarkdownConfig } from '@lezer/markdown';

export const legacyPattern = /^\[\[([^\][\n]{1,160})\]\]/;
export const noteIdPattern = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;

export type NoteTarget = { id: string } | { title: string };

export function noteLink(id: string) {
  return `[[${id}]]`;
}

export function linkLabel(title: string) {
  return title.replace(/[\\`*_{}[\]<>!&~|]/g, '\\$&');
}

export function linkId(href: string) {
  const id = href.startsWith('diary-note:') ? href.slice('diary-note:'.length) : '';
  return noteIdPattern.test(id) ? id : undefined;
}

export const legacyWiki: MarkdownConfig = {
  defineNodes: ['LegacyWiki'],
  parseInline: [
    {
      name: 'LegacyWiki',
      before: 'Link',
      parse(cx, next, pos) {
        if (next !== 91 || cx.char(pos + 1) !== 91 || cx.hasOpenLink) return -1;
        const match = legacyPattern.exec(cx.slice(pos, Math.min(pos + 164, cx.end)));
        if (!match?.[1].trim()) return -1;
        return cx.addElement(cx.elt('LegacyWiki', pos, pos + match[0].length));
      },
    },
  ],
};
const legacyParser = parser.configure([GFM, legacyWiki]);

// Parse the Markdown before replacing links so code, escaped brackets and HTML stay intact.
export function upgradeLegacyLinks(body: string, oldTitle: string, id: string, exact: boolean) {
  if (!body.includes('[[')) return body;
  let result = '';
  let offset = 0;
  legacyParser.parse(body).iterate({
    enter(node) {
      if (node.name !== 'LegacyWiki') return;
      const label = legacyPattern.exec(body.slice(node.from, node.to))?.[1].trim();
      if (
        label === undefined ||
        noteIdPattern.test(label) ||
        (exact ? label !== oldTitle : label.toLowerCase() !== oldTitle.toLowerCase())
      )
        return;
      result += body.slice(offset, node.from) + noteLink(id);
      offset = node.to;
    },
  });
  return result + body.slice(offset);
}

export type LinkDraft = { from: number; to: number; title: string };
