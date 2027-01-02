import { l } from '../i18n.ts';
import type { RenderImage } from './VisualEditor';
import type { Book } from '../database';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { VisualTable, type TableStart } from './VisualTable';
import type { TableSession } from './tableSession';
import { unsupported } from './tableSource';
import { message } from '../common';

type Editing = {
  kit: typeof import('./milkdown');
  session: TableSession;
  close: (focus?: boolean) => void;
  start: TableStart;
};

export function VisualTableBlock({
  renderImage,
  book,
  table,
  begin,
}: {
  renderImage?: RenderImage;
  book: Book;
  table: HTMLTableElement;
  begin: () => Pick<Editing, 'session' | 'close'>;
}) {
  const [editing, setEditing] = useState<Editing>();
  const [error, fail] = useState('');
  const pending = useRef(0);

  useLayoutEffect(() => {
    table.hidden = !!editing;
    if (editing) return;
    // One Tab stop per table. Once inside, ProseMirror owns cell navigation.
    const first = table.querySelector('th:not(:empty)') ? table.rows[0] : table.rows[1];
    for (const cell of table.querySelectorAll<HTMLTableCellElement>('td, th')) {
      cell.tabIndex = cell === first.cells[0] ? 0 : -1;
    }
    function target(e: Event) {
      if (!(e.target instanceof Element) || e.target.closest('button,a')) return;
      return e.target.closest<HTMLTableCellElement>('td, th');
    }
    function down(e: MouseEvent) {
      if (target(e) && e.button === 0) e.preventDefault();
    }
    async function open(e: Event) {
      const cell = target(e);
      if (!cell) return;
      const row = (cell.parentElement as HTMLTableRowElement).rowIndex;
      const col = cell.cellIndex;
      const start = {
        row,
        col,
        scroll: table.scrollLeft,
        point:
          e instanceof MouseEvent && e.detail ? { left: e.clientX, top: e.clientY } : undefined,
      };
      const request = ++pending.current;
      fail('');
      try {
        const kit = await import('./milkdown');
        if (request === pending.current && table.isConnected)
          setEditing({ ...begin(), kit, start });
      } catch (error) {
        if (request === pending.current) fail(message(error) || l(unsupported));
      }
    }
    table.addEventListener('mousedown', down);
    table.addEventListener('click', open);
    table.addEventListener('focusin', open);
    return () => {
      pending.current++;
      table.removeEventListener('mousedown', down);
      table.removeEventListener('click', open);
      table.removeEventListener('focusin', open);
    };
  }, [table, editing]);
  return editing ? (
    <VisualTable
      renderImage={renderImage}
      book={book}
      kit={editing.kit}
      session={editing.session}
      start={editing.start}
      close={(focus) => {
        setEditing(undefined);
        editing.close(focus);
      }}
    />
  ) : error ? (
    <p role="alert">{error}</p>
  ) : null;
}
