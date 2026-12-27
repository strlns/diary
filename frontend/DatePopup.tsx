import { createPortal } from 'preact/compat';
import { followAnchor, type AnchorBox } from './floatingPosition';
import { datePopupKey } from './dateHint';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';

export function DatePopup({
  host,
  options,
  accept,
  close,
  coords,
  touch = matchMedia('(pointer:coarse)').matches,
  selection = false,
}: {
  host: HTMLElement;
  options: string[];
  accept: (index: number) => void;
  close: () => void;
  coords: () => AnchorBox | undefined;
  touch?: boolean;
  selection?: boolean;
}) {
  const [index, select] = useState(0);
  const popup = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const box = popup.current;
    if (!box) return;
    function key(e: KeyboardEvent) {
      if (e.isComposing || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      if (!datePopupKey(e.key, options.length, index, accept, close, select)) return;
      e.preventDefault();
      e.stopPropagation();
    }
    const hide = () => close();
    const outside = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !box.contains(event.target) &&
        !host.contains(event.target)
      )
        hide();
    };
    const stop = followAnchor(box, coords, { observe: host, touch, selection: touch && selection });
    host.addEventListener('keydown', key, true);
    if (selection) host.ownerDocument.addEventListener('pointerdown', outside, true);
    else host.addEventListener('blur', hide);
    return () => {
      stop();
      host.removeEventListener('keydown', key, true);
      host.ownerDocument.removeEventListener('pointerdown', outside, true);
      host.removeEventListener('blur', hide);
    };
  });
  return createPortal(
    <div ref={popup} class="date-popup visual-dates">
      {options.map((date, i) => (
        <button
          class="date-hint"
          type="button"
          tabIndex={-1}
          aria-current={i === index}
          onPointerDown={(e) => e.preventDefault()}
          onClick={() => accept(i)}
        >
          {date}
        </button>
      ))}
    </div>,
    document.body,
  );
}
