import { l } from './i18n.ts';
import { useLayoutEffect, useRef } from 'preact/hooks';

const panes = {
  calendar: ['Calendar width', 310, 540],
  register: ['Note list width', 270, 500],
  note: ['Note height', 200, 1400],
  paper: ['Daily notes height', 200, 1400],
} as const;

// Only numeric layout preferences are stored. No account or document identifiers.
export function ResizeHandle({ pane }: { pane: keyof typeof panes }) {
  const ref = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ start: number; size: number }>();
  const [label, min, max] = panes[pane];
  const vertical = pane === 'paper' || pane === 'note';
  const key = 'diary.layout.' + pane;
  const property = '--' + pane + '-size';
  function apply(value?: number) {
    const parent = ref.current!.parentElement!;
    if (value === undefined) parent.style.removeProperty(property);
    else parent.style.setProperty(property, Math.round(Math.min(max, Math.max(min, value))) + 'px');
  }
  function save() {
    const value = ref.current!.parentElement!.style.getPropertyValue(property);
    try {
      if (value) localStorage.setItem(key, String(parseInt(value, 10)));
      else localStorage.removeItem(key);
    } catch {
      /* Storage may be disabled. */
    }
  }
  function size() {
    const handle = ref.current!;
    const target =
      pane === 'note'
        ? (handle.parentElement!.querySelector(
            ':scope > article, .visual-document, .composer:not([hidden]) .cm-editor',
          ) ?? handle.parentElement!)
        : handle.previousElementSibling!;
    return vertical ? target.getBoundingClientRect().height : target.getBoundingClientRect().width;
  }
  useLayoutEffect(() => {
    try {
      const value = Number(localStorage.getItem(key));
      if (value >= min && value <= max) apply(value);
    } catch {
      /* Use CSS defaults. */
    }
  }, [pane]);
  return (
    <button
      type="button"
      ref={ref}
      class={'resize-handle resize-' + pane}
      aria-label={l(label) + l(' adjustment')}
      data-hint={l(label) + l(' · Drag or use arrow keys · Double-click to reset')}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = { start: vertical ? e.clientY : e.clientX, size: size() };
      }}
      onPointerMove={(e) => {
        if (!drag.current || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
        apply(drag.current.size + (vertical ? e.clientY : e.clientX) - drag.current.start);
      }}
      onLostPointerCapture={() => {
        drag.current = undefined;
        save();
      }}
      onClick={(e) => {
        if (e.detail === 0 || e.detail === 2) {
          apply();
          save();
        }
      }}
      onKeyDown={(e) => {
        const delta =
          e.key === (vertical ? 'ArrowDown' : 'ArrowRight')
            ? 1
            : e.key === (vertical ? 'ArrowUp' : 'ArrowLeft')
              ? -1
              : 0;
        if (!delta) return;
        e.stopPropagation();
        e.preventDefault();
        apply(size() + delta * 16);
        save();
      }}
    />
  );
}
