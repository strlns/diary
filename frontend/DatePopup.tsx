import { datePopupKey } from './dateHint';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';

export function DatePopup({
  host,
  options,
  accept,
  close,
  coords,
}: {
  host: HTMLElement;
  options: string[];
  accept: (index: number) => void;
  close: () => void;
  coords: () => { top: number; left: number; bottom: number } | undefined;
}) {
  const [index, select] = useState(0);
  const popup = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const box = popup.current;
    if (!box) return;
    function place() {
      const rect = coords();
      if (!rect || !box) return;
      box.style.left = Math.max(6, Math.min(rect.left, innerWidth - box.offsetWidth - 6)) + 'px';
      box.style.top =
        Math.max(
          4,
          rect.bottom + box.offsetHeight + 6 < innerHeight
            ? rect.bottom + 4
            : rect.top - box.offsetHeight - 4,
        ) + 'px';
    }
    function key(e: KeyboardEvent) {
      if (e.isComposing || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      if (!datePopupKey(e.key, options.length, index, accept, close, select)) return;
      e.preventDefault();
      e.stopPropagation();
    }
    const hide = () => close();
    place();
    window.addEventListener('scroll', place, true);
    window.addEventListener('resize', place);
    host.addEventListener('keydown', key, true);
    host.addEventListener('blur', hide);
    return () => {
      window.removeEventListener('scroll', place, true);
      window.removeEventListener('resize', place);
      host.removeEventListener('keydown', key, true);
      host.removeEventListener('blur', hide);
    };
  });
  return (
    <div ref={popup} class="date-popup visual-dates">
      {options.map((date, i) => (
        <button
          class="date-hint"
          type="button"
          tabIndex={-1}
          aria-current={i===index}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => accept(i)}
        >
          {date}
        </button>
      ))}
    </div>
  );
}
