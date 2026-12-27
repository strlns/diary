import { Marked, type Token } from 'marked';
import type { EditorView as SourceView } from '@codemirror/view';
import { legacyPattern, linkId } from '../noteLinks';
import { calendarDate } from '../noteDates';
import { imageId, imageSize } from '../imageMarkdown';

const parser = new Marked();
const editable = new Set([
  'paragraph',
  'text',
  'heading',
  'hr',
  'blockquote',
  'list',
  'list_item',
  'strong',
  'em',
  'del',
  'codespan',
  'code',
  'br',
  'escape',
  'space',
  'checkbox',
]);

export type VisualBlock = { from: number; to: number; text: string; locked: boolean };

function supported(token: Token) {
  let valid = true;
  parser.walkTokens([token], (t) => {
    if (t.type === 'link' && 'href' in t) {
      const href = String(t.href);
      if (linkId(href) || (href.startsWith('diary-day:') && calendarDate(href.slice(10)))) return;
    }
    if (t.type === 'image' && 'href' in t && imageId(String(t.href))) return;
    if (!editable.has(t.type)) valid = false;
  });
  return valid;
}

export function visualBlocks(body: string): VisualBlock[] {
  const locked = () => [{ from: 0, to: body.length, text: body, locked: true }];
  // Definitions can affect any block in a document. Keep their rendering in one preview.
  if (body.includes('\r') || body.length > 256000) return locked();
  try {
    const tokens = parser.lexer(body);
    if (Object.keys(tokens.links).length || tokens.map((t) => t.raw).join('') !== body)
      return locked();

    let offset = 0;
    const blocks: VisualBlock[] = [];
    for (const token of tokens) {
      const from = offset;
      offset += token.raw.length;
      if (token.type === 'space') continue;
      const text = token.raw.replace(/\n+$/, '');
      const to = from + text.length;
      blocks.push({ from, to, text, locked: text.length > 32000 || !supported(token) });
    }
    return blocks.length ? blocks : [{ from: 0, to: body.length, text: body, locked: false }];
  } catch {
    return locked();
  }
}

// Group tokens for parsing. These runs are internal and never mark boundaries in the editor.
export function markdownRuns(body: string) {
  const sections: VisualBlock[] = [];
  for (const block of visualBlocks(body)) {
    const last = sections.at(-1);
    if (last && !last.locked && !block.locked && block.to - last.from <= 32000) {
      last.to = block.to;
      last.text = body.slice(last.from, last.to);
    } else sections.push(block);
  }
  return sections;
}

export function afterVisualBlock(view: SourceView, block?: VisualBlock) {
  const { doc } = view.state;
  const at = block?.to ?? doc.length;
  if (block && doc.sliceString(block.from, at) !== block.text) return;
  const probe = 'DiaryVisualInsertionProbe';
  const prefix = at ? '\n\n' : '';
  const position = at + prefix.length;
  // A probe after a fenced block with no closing fence would be code.
  const text = doc.sliceString(0, at) + prefix + probe + doc.sliceString(at);
  if (visualBlocks(text).some((b) => b.from === position && b.text === probe && !b.locked))
    return at;
}

export function standaloneImage(block: VisualBlock) {
  if (block.text.includes('\n')) return;
  const token = parser.lexer(block.text)[0];
  if (
    token?.type !== 'paragraph' ||
    token.raw !== block.text ||
    token.tokens?.[0]?.type !== 'image'
  )
    return;
  const node = token.tokens[0];
  if (!('href' in node && 'text' in node)) return;
  const id = imageId(String(node.href));
  const tail = block.text.slice(node.raw.length);
  const size = imageSize(tail);
  if (!id || (tail && size?.raw !== tail)) return;
  // Accept only the supported standalone spelling so an edit cannot erase
  // a Markdown title, reference definition or an unknown extension.
  const text = String(node.text).replace(/\\([\\`*_{}[\]<>!&~|])/g, '$1');
  const simple = /^!\[(?:[^[\]\\]|\\.)*\]\(diary-image:[a-f0-9-]+\)$/.test(node.raw);
  if (simple) return { id, alt: text, ...size?.size };
}

// A single text node is safe to split only when its decoded text matches the
// source. Escapes and markup are left to the round-trip guard.
export function wikiPieces(text: string) {
  const pieces: { raw: string; link?: boolean }[] = [];
  let from = 0;
  for (let at = text.indexOf('[['); at >= 0; at = text.indexOf('[[', at + 2)) {
    const raw = legacyPattern.exec(text.slice(at))?.[0];
    if (!raw || !raw.slice(2, -2).trim()) continue;
    if (at > from) pieces.push({ raw: text.slice(from, at) });
    pieces.push({ raw, link: true });
    from = at + raw.length;
    at = from - 2;
  }
  if (from < text.length) pieces.push({ raw: text.slice(from) });
  return pieces;
}
