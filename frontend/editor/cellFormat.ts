import { l } from '../i18n.ts';
import type { Token } from 'marked';
import type { Node } from '@milkdown/prose/model';

const delimiters = { strong: '**', emphasis: '*', strike_through: '~~', inlineCode: '`' };
export type Format = keyof typeof delimiters;
export type Piece = { type: 'text'; text: string; marks: { type: Format }[] };
export type CellBlock = 'ul' | 'ol' | 'quote';
export const blockPrefix = (block?: CellBlock) => (block ? ':diary-' + block + ': ' : '');

export function cellParts(tokens: Token[], marks: Format[] = []): Piece[] | undefined {
  const parts: Piece[] = [];
  for (const token of tokens) {
    if (token.type === 'text' || token.type === 'codespan') {
      const active: Format[] = token.type === 'codespan' ? [...marks, 'inlineCode'] : marks;
      parts.push({ type: 'text', text: token.text, marks: active.map((type) => ({ type })) });
    } else {
      const format =
        token.type === 'strong'
          ? 'strong'
          : token.type === 'em'
            ? 'emphasis'
            : token.type === 'del'
              ? 'strike_through'
              : undefined;
      if (!format || !('tokens' in token) || !token.tokens) return;
      const nested = cellParts(token.tokens, [...marks, format]);
      if (!nested) return;
      parts.push(...nested);
    }
  }
  return parts;
}

export function formattedText(parts: Piece[]) {
  let text = '';
  let active: Format[] = [];
  for (const part of [...parts, { text: '', marks: [] }]) {
    const next = part.marks.map((m) => m.type);
    let common = 0;
    while (common < active.length && active[common] === next[common]) common++;
    for (const mark of active.slice(common).reverse()) text += delimiters[mark];
    for (const mark of next.slice(common)) text += delimiters[mark];
    active = next;
    text += part.text;
  }
  return text;
}

export function paragraphParts(node: Node) {
  const parts: Piece[] = [];
  node.forEach((child) => {
    if (!child.isText) throw Error(l('Use a single line of text.'));
    parts.push({
      type: 'text',
      text: child.text!,
      marks: child.marks.map((mark) => ({ type: mark.type.name as Format })),
    });
  });
  return parts;
}
