import { l } from '../i18n.ts';
import { GFM, parser } from '@lezer/markdown';
import { markdown } from '../markdown';
import { legacyWiki } from '../noteLinks';
import type { Cell, Grid } from './tableSource';
import type { VisualLink } from './VisualEditor';

const lezer = parser.configure([GFM, legacyWiki]);
const prefix = '| A |\n| --- |\n|';

// The table editor holds only text. Keep its offsets separate from the source
// offsets, e.g. for [[UUID]], escaped labels and repeated identical links.
export type CellLink = VisualLink & { begin: number; end: number };

export function cellLinks(raw: string, cell: HTMLTableCellElement) {
  const anchors = cell.querySelectorAll<HTMLElement>('[data-link-source]');
  if (!anchors.length) return;
  const source = prefix + raw + '|';
  const ranges: { from: number; to: number }[] = [];
  lezer.parse(source).iterate({
    enter(node) {
      if (!['Link', 'LegacyWiki', 'Autolink', 'URL'].includes(node.name)) return;
      ranges.push({ from: node.from - prefix.length, to: node.to - prefix.length });
      return false;
    },
  });
  // Marked strips the escape before a pipe when it splits the row into cells.
  // Leave the cell protected if the two parsers disagree.
  if (ranges.length !== anchors.length) return;
  const links: CellLink[] = [];
  const before = cell.ownerDocument.createRange();
  before.selectNodeContents(cell);
  for (const [i, anchor] of anchors.entries()) {
    const { from, to } = ranges[i];
    if (raw.slice(from, to).replaceAll('\\|', '|') !== anchor.dataset.linkSource) return;
    const target = anchor.dataset.linkTarget?.slice(1);
    const label = anchor.textContent;
    if (!target || !label) return;
    before.setEndBefore(anchor);
    const begin = before.toString().length;
    links.push({ from, to, target, label, begin, end: begin + label.length });
  }
  return links;
}

export function linkAtCell(cell: Cell, start: number, end: number): VisualLink | undefined {
  if (!cell.locked && !cell.block && !cell.parts?.some((part) => part.marks.length))
    return {
      from: cell.start + start,
      to: cell.start + end,
      label: cell.text.slice(start, end),
      target: '',
    };
  return cell.links?.find((link) => link.begin <= start && end <= link.end);
}

export function applyCellLink(
  grid: Grid,
  row: number,
  col: number,
  link: VisualLink,
  value: string,
  title: (id: string) => string | undefined,
) {
  const cell = grid.rows[row][col];
  // The dialog already escapes literal pipes in labels. Encode URL pipes to
  // avoid introducing a new column.
  const insert = value.replace(/(?<!\\)\|/g, '%7C');
  const raw = cell.raw.slice(0, link.from) + insert + cell.raw.slice(link.to);
  const template = document.createElement('template');
  template.innerHTML = markdown(prefix + raw + '|', title).html;
  const rendered = template.content.querySelector('td');
  const links = rendered && cellLinks(raw, rendered);
  const saved = links?.find((l) => l.from === link.from && l.to === link.from + insert.length);
  if (!rendered || !links || !saved)
    throw Error(l('Can’t insert this link here. Choose Edit Markdown.'));
  const rows = grid.rows.slice();
  rows[row] = rows[row].slice();
  rows[row][col] = {
    ...cell,
    parts: undefined,
    raw,
    links,
    text: rendered.textContent ?? '',
    locked: true,
  };
  return { grid: { ...grid, rows }, offset: saved.end };
}
