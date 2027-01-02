import { l } from '../i18n.ts';
import { standaloneImage } from './visualSource';
import { cellParts, formattedText, blockPrefix, type Piece, type CellBlock } from './cellFormat';
import { GFM, parser } from '@lezer/markdown';
import { Marked, type Tokens } from 'marked';
import { cells } from './noteTable';
import { cellLinks, type CellLink } from './tableLinks';

const lezer = parser.configure(GFM);
const marked = new Marked();
export type Cell = {
  raw: string;
  text: string;
  locked: boolean;
  start: number;
  links?: CellLink[];
  image?: string;
  parts?: Piece[];
  block?: CellBlock;
};
export type Grid = { rows: Cell[][]; rules: string[]; ends: string[] };
export type Alignment = 'left' | 'center' | 'right';
export type Operation = 'addRow' | 'addCol' | 'removeRow' | 'removeCol' | Alignment;
export const unsupported = 'Edit this table in Markdown.';

export function alignment(rule: string) {
  const value = rule.trim();
  return value.endsWith(':')
    ? value.startsWith(':')
      ? 'center'
      : 'right'
    : value.startsWith(':')
      ? 'left'
      : null;
}

// Require agreement on both the source range and the rendered top-level table.
// Never locate a table by searching for its contents (two tables may be identical).
export function tablesIn(body: string, article: HTMLElement) {
  const targets = Array.from(article.querySelectorAll<HTMLTableElement>(':scope > table'));
  if (!targets.length) return [];
  let nodes, tokens;
  try {
    nodes = lezer.parse(body).topNode.getChildren('Table');
    tokens = marked.lexer(body).filter((token) => token.type === 'table');
  } catch {
    return [];
  }
  if (nodes.length !== targets.length || tokens.length !== targets.length) return [];
  return nodes.map(({ from, to }, i) => {
    const source = body.slice(from, to);
    const table = targets[i];
    const valid =
      source.trimEnd() === tokens[i].raw.trimEnd() &&
      source.split('\n').every((line) => line.startsWith('|')) &&
      table.rows.length >= 2 &&
      table.rows.length <= 1000 &&
      table.rows[0].cells.length <= 64 &&
      source.length <= 256000 &&
      table.rows.length * table.rows[0].cells.length <= 8192;
    return { from, to, source, table, valid };
  });
}

export function parseGrid(value: string, table?: HTMLTableElement): Grid {
  const tree = lezer.parse(value).topNode;
  const node = tree.getChild('Table');
  const lines = value.split('\n');
  if (
    !node ||
    node.from !== 0 ||
    node.to !== value.length ||
    node.nextSibling ||
    node.prevSibling ||
    !lines.every((line) => line.startsWith('|'))
  )
    throw Error(l(unsupported));
  const rules = lines[1]
    .slice(1)
    .replace(/\|[ \t]*$/, '')
    .split('|');
  const ends = lines.map((line) => line.match(/\|[ \t]*$/)?.[0] ?? '');
  const nodes = [node.getChild('TableHeader')!, ...node.getChildren('TableRow')];
  if (
    !rules.length ||
    rules.length * nodes.length > 8192 ||
    rules.length > 64 ||
    nodes.length < 2 ||
    nodes.length > 1000 ||
    nodes.length + 1 !== lines.length ||
    rules.some((r) => !/^\s*:?-+:?\s*$/.test(r))
  )
    throw Error(l(unsupported));
  const token = marked.lexer(value)[0] as Tokens.Table;
  if (
    token?.type !== 'table' ||
    token.rows.length + 1 !== nodes.length ||
    token.header.length !== rules.length ||
    token.align.some((a, i) => a !== alignment(rules[i]))
  )
    throw Error(l(unsupported));
  const rows = nodes.map((row, i) => {
    const spans = cells(row);
    const parsed = i ? token.rows[i - 1] : token.header;
    if (spans.length !== rules.length || (table && table.rows[i]?.cells.length !== rules.length))
      throw Error(l(unsupported));
    return spans.map(({ from, to }, j) => {
      const raw = value.slice(from, to);
      const text = raw.trim();
      const locked =
        parsed[j].tokens.some((t) => t.type !== 'text') || /\[\[|[\\|]|&(?:#\w+|\w+);/.test(text);
      const cell = table?.rows[i].cells[j];
      if (
        text.startsWith('![') &&
        standaloneImage({ text, from: 0, to: text.length, locked: true })
      )
        return {
          raw,
          text: '',
          locked: true,
          start: raw.length - raw.trimStart().length,
          image: text,
        };
      if (cell?.querySelector('[data-image]')) throw Error(l(unsupported));
      const block = /^:diary-(ul|ol|quote): /.exec(text)?.[1] as CellBlock | undefined;
      const parts = !/[\\|]|\[\[|&(?:#\w+|\w+);/.test(text)
        ? cellParts(parsed[j].tokens)
        : undefined;
      if (parts && formattedText(parts) === text) {
        if (block) {
          parts[0].text = parts[0].text.slice(blockPrefix(block).length);
          if (!parts[0].text) parts.shift();
        }
        const label = parts.map((part) => part.text).join('');
        if (!cell || cell.textContent === label)
          return {
            raw,
            text: label,
            start: text ? raw.length - raw.trimStart().length : Math.min(raw.length, 1),
            locked: false,
            block,
            parts,
          };
      }
      const shown = cell?.textContent ?? text;
      const links = cell && cellLinks(raw, cell);
      const start = text ? raw.length - raw.trimStart().length : Math.min(raw.length, 1);
      return {
        raw,
        start,
        links,
        text: locked ? shown || text : text,
        locked: locked || shown !== text,
      };
    });
  });
  const grid = { rows, rules, ends };
  if (serialize(grid) !== value) throw Error(l(unsupported));
  return grid;
}

export function serialize(grid: Grid) {
  const lines = grid.rows.map((row) => row.map((c) => c.raw));
  lines.splice(1, 0, grid.rules);
  return lines.map((row, i) => '|' + row.join('|') + grid.ends[i]).join('\n');
}

const blank = (): Cell => ({ raw: '  ', start: 1, text: '', locked: false });
export function restructure(grid: Grid, op: Operation, row: number, col: number): Grid {
  const rows = grid.rows.map((row) => row.slice()),
    rules = grid.rules.slice(),
    ends = grid.ends.slice();
  switch (op) {
    case 'addRow':
      rows.splice(row + 1, 0, rules.map(blank));
      ends.splice(row + 2, 0, '|');
      break;
    case 'removeRow':
      if (!row || rows.length <= 2) throw Error(l('Keep the header and at least one data row.'));
      rows.splice(row, 1);
      ends.splice(row + 1, 1);
      break;
    case 'addCol':
      rules.splice(col + 1, 0, ' :--- ');
      for (const r of rows) r.splice(col + 1, 0, blank());
      break;
    case 'removeCol':
      if (rules.length === 1) throw Error(l('Keep at least one column.'));
      rules.splice(col, 1);
      for (const r of rows) r.splice(col, 1);
      break;
    default:
      rules[col] = { left: ' :--- ', center: ' :---: ', right: ' ---: ' }[op];
  }
  return { rows, rules, ends };
}

export function changeCell(
  grid: Grid,
  i: number,
  j: number,
  text: string,
  parts?: Piece[],
  block?: CellBlock,
) {
  const old = grid.rows[i][j];
  if (old.locked) throw Error(l('Edit formatted cells in Markdown.'));
  if (/[\r\n|\\]/.test(text))
    throw Error(l('Insert multiple lines and special characters in Markdown.'));
  const { raw, start } = old;
  const content = blockPrefix(block) + (parts ? formattedText(parts) : text);
  const oldLength =
    blockPrefix(old.block).length + (old.parts ? formattedText(old.parts).length : old.text.length);
  const cell = {
    text,
    start,
    locked: false,
    raw: raw.slice(0, start) + content + raw.slice(start + oldLength),
    parts,
    block,
  };
  const rows = grid.rows.slice();
  rows[i] = rows[i].slice();
  rows[i][j] = cell;
  return { ...grid, rows };
}
