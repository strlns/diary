import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { VisualTable } from './VisualTable';
import type { TableSession } from './tableSession';
import { unsupported } from './tableSource';
import { message } from '../common';

type Editing = { kit: typeof import('./milkdown'); session: TableSession; close: () => void };

export function VisualTableBlock({
  table,
  begin,
}: {
  table: HTMLTableElement;
  begin: () => Omit<Editing, 'kit'>;
}) {
  const [editing, setEditing] = useState<Editing>();
  const [loading, setLoading] = useState(false);
  const [error, fail] = useState('');
  const live = useRef(true);
  useLayoutEffect(
    () => () => {
      live.current = false;
    },
    [],
  );
  useLayoutEffect(() => {
    table.hidden = !!editing;
    return () => {
      table.hidden = false;
    };
  }, [table, editing]);
  async function open() {
    setLoading(true);
    fail('');
    try {
      const kit = await import('./milkdown');
      if (live.current) setEditing({ ...begin(), kit });
    } catch (e) {
      if (live.current) fail(message(e) || unsupported);
    } finally {
      if (live.current) setLoading(false);
    }
  }
  return editing ? (
    <VisualTable
      kit={editing.kit}
      session={editing.session}
      close={() => {
        setEditing(undefined);
        editing.close();
      }}
    />
  ) : (
    <>
      <button
        type="button"
        class="visual-table-open"
        disabled={loading}
        onClick={() => void open()}
      >
        {loading ? 'Tabelle wird geladen …' : 'Tabelle bearbeiten'}
      </button>
      {error && <p role="alert">{error}</p>}
    </>
  );
}
