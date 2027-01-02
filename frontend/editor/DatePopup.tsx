import { l } from '../i18n.ts';
import { createPortal } from 'preact/compat';
import { CalendarDays, X } from 'lucide-preact';
import { followAnchor } from './floatingPosition';
import type { AnchorBox, Box } from './popupPlacement';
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
  coords: (clip: Box) => AnchorBox | undefined;
  touch?: boolean;
  selection?: boolean;
}) {
  const [index, select] = useState(0);
  const popup = useRef<HTMLDivElement>(null);
  const current = useRef({ coords, close, accept, index, options });
  current.current = { coords, close, accept, index, options };
  const mode = selection ? (touch ? 'touch-selection' : 'selection') : 'caret';
  useLayoutEffect(() => {
    const box = popup.current!;
    const doc = host.ownerDocument;
    function key(e: KeyboardEvent) {
      if (
        e.isComposing ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        e.shiftKey ||
        box.style.visibility !== 'visible'
      )
        return;
      const { accept, close, index, options } = current.current;
      switch (e.key) {
        case 'Escape':
          close();
          break;
        case 'Tab':
          accept(index);
          break;
        case 'ArrowDown':
          select((index + 1) % options.length);
          break;
        case 'ArrowUp':
          select((index + options.length - 1) % options.length);
          break;
        default:
          return;
      }
      e.preventDefault();
      e.stopPropagation();
    }
    const hide = () => current.current.close();
    const outside = (event: Event) => {
      if (
        event.target instanceof Node &&
        !box.contains(event.target) &&
        !host.contains(event.target)
      )
        hide();
    };
    const stop = followAnchor(box, host, (clip) => current.current.coords(clip), mode);
    host.addEventListener('keydown', key, true);
    doc.addEventListener('focusin', outside, true);
    // A touch outside the editor may start a scroll. Wait for a completed tap.
    if (selection) doc.addEventListener(touch ? 'click' : 'pointerdown', outside, true);
    else host.addEventListener('blur', hide);
    return () => {
      stop();
      host.removeEventListener('keydown', key, true);
      doc.removeEventListener('focusin', outside, true);
      doc.removeEventListener(touch ? 'click' : 'pointerdown', outside, true);
      host.removeEventListener('blur', hide);
    };
  }, [host, mode]);
  useLayoutEffect(() => {
    const box = popup.current!;
    const active = box.querySelector<HTMLElement>('[aria-current=true]');
    if (!active) return;
    const top = active.offsetTop,
      bottom = top + active.offsetHeight;
    if (top < box.scrollTop) box.scrollTop = top;
    else if (bottom > box.scrollTop + box.clientHeight) box.scrollTop = bottom - box.clientHeight;
  }, [index]);
  return createPortal(
    <div
      ref={popup}
      class={'date-popup visual-dates' + (mode === 'touch-selection' ? ' date-dock' : '')}
      role="group"
      aria-label={l('Date suggestions')}
      onPointerDown={(e) => e.preventDefault()}
    >
      {options.map((date, i) => (
        <button
          class="date-hint"
          type="button"
          tabIndex={-1}
          aria-current={i === index}
          onClick={() => accept(i)}
        >
          {selection && touch && <CalendarDays aria-hidden="true" />}
          {date}
        </button>
      ))}
      {selection && touch && (
        <button
          class="dock-close icon"
          aria-label={l('Close date suggestion')}
          type="button"
          onClick={close}
        >
          <X />
        </button>
      )}
    </div>,
    host.ownerDocument.body,
  );
}
