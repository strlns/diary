import { l } from './i18n.ts';
import { useLayoutEffect, useState } from 'preact/hooks';
import { ChevronDown, ChevronUp, CircleAlert, CircleCheck, Info, X } from 'lucide-preact';

type Notice = {
  title: string;
  detail?: string;
  kind?: 'info' | 'success' | 'warning' | 'error';
  action?: { label: string; run: () => void };
  progress?: { done: number; total: number };
};
type Item = Notice & { id: number };

export function useNotifications() {
  const [items, set] = useState<Item[]>([]);
  const [center] = useState(() => {
    let next = 0;
    const timers = new Map<number, number>();
    function close(id: number) {
      clearTimeout(timers.get(id));
      timers.delete(id);
      set((all) => all.filter((item) => item.id !== id));
    }
    function show(notice: Notice, delay = 0) {
      const id = ++next;
      let item = { ...notice, id };
      function display() {
        timers.delete(id);
        set((all) => [...all, item]);
      }
      if (delay) timers.set(id, window.setTimeout(display, delay));
      else display();
      return {
        close: () => close(id),
        progress(done: number, total: number) {
          item = { ...item, progress: { done, total } };
          if (!timers.has(id)) set((all) => all.map((old) => (old.id === id ? item : old)));
        },
      };
    }
    return {
      show,
      close,
      dispose: () => {
        timers.forEach((t) => clearTimeout(t));
        timers.clear();
      },
    };
  });
  useLayoutEffect(() => center.dispose, [center]);
  return { items, ...center };
}

export function Notifications({ items, close }: ReturnType<typeof useNotifications>) {
  const [folded, fold] = useState(false);
  if (!items.length) return null;
  return (
    <section class="notifications" aria-label={l('Notifications')}>
      <button class="notice-toggle" aria-expanded={!folded} onClick={() => fold(!folded)}>
        {folded ? <ChevronUp /> : <ChevronDown />}
        {folded ? l('Notifications (') + items.length + ')' : l('Collapse')}
      </button>
      {!folded &&
        items.map(({ id, title, detail, kind, progress, action }) => (
          <div key={id} class={'notice ' + (kind ?? 'info')}>
            <div class="row">
              {kind === 'success' ? (
                <CircleCheck />
              ) : !kind || kind === 'info' ? (
                <Info />
              ) : (
                <CircleAlert />
              )}
              <strong class="grow" aria-live="polite">
                {title}
              </strong>
              <button class="icon" aria-label={l('Dismiss notification')} onClick={() => close(id)}>
                <X />
              </button>
            </div>
            {detail && <small>{detail}</small>}
            {progress && <progress aria-label={title} value={progress.done} max={progress.total} />}
            {action && (
              <button
                onClick={() => {
                  close(id);
                  action.run();
                }}
              >
                {action.label}
              </button>
            )}
          </div>
        ))}
    </section>
  );
}
