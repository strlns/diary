import { l } from '../i18n.ts';
import { createPortal } from 'preact/compat';
import { useLayoutEffect, useRef } from 'preact/hooks';
import { clipped } from './popupPlacement';
import { followAnchor } from './floatingPosition';

const visualLinkSelector = '[data-link-source],.visual-day-link';

function linkElement(host: HTMLElement, target: EventTarget | null) {
  const element =
    target instanceof Element ? target : target instanceof Node ? target.parentElement : null;
  const link = element?.closest<HTMLElement>(visualLinkSelector);
  return link && host.contains(link) && !link.closest('.visual-table') ? link : undefined;
}

export function linkInSelection(host: HTMLElement) {
  const selection = host.ownerDocument.getSelection();
  if (selection?.rangeCount !== 1 || selection.isCollapsed) return;
  const start = linkElement(host, selection.anchorNode);
  return start && start === linkElement(host, selection.focusNode) ? start : undefined;
}

export type LinkActivation = 'tap' | 'selection' | 'mouse' | 'keyboard';

export function trackLinkActivation(
  host: HTMLElement,
  show: (link: HTMLElement, activation: LinkActivation) => void,
  clearSelection: () => void,
) {
  const doc = host.ownerDocument;
  let touch = matchMedia('(pointer: coarse)').matches;
  let touchPointer = false;
  let tap: { id: number; x: number; y: number; at: number; link?: HTMLElement } | undefined;
  let previous: Range | undefined;
  let frame = 0;
  let tracking = false;
  function selectionChanged() {
    if (!touch || tracking || frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (tracking || doc.querySelector('dialog[open]')) return;
      const selection = doc.getSelection();
      const range =
        selection?.rangeCount === 1 && !selection.isCollapsed ? selection.getRangeAt(0) : undefined;
      if (
        range &&
        previous &&
        range.startContainer === previous.startContainer &&
        range.startOffset === previous.startOffset &&
        range.endContainer === previous.endContainer &&
        range.endOffset === previous.endOffset
      )
        return;
      previous = range?.cloneRange();
      const link = range && linkInSelection(host);
      if (link) show(link, 'selection');
      else clearSelection();
    });
  }
  function down(event: PointerEvent) {
    if (!event.isPrimary) return;
    touch = event.pointerType === 'touch' || event.pointerType === 'pen';
    touchPointer = touch;
    tracking = touch;
    tap = touch
      ? {
          id: event.pointerId,
          x: event.clientX,
          y: event.clientY,
          at: event.timeStamp,
          link: linkElement(host, event.target),
        }
      : undefined;
  }
  function move(event: PointerEvent) {
    if (
      tap?.id === event.pointerId &&
      Math.hypot(event.clientX - tap.x, event.clientY - tap.y) > 10
    )
      tap = undefined;
  }
  function cancel() {
    tap = undefined;
    tracking = false;
    selectionChanged();
  }
  function up(event: PointerEvent) {
    if (!tracking || !event.isPrimary) return;
    move(event);
    const candidate = tap;
    cancel();
    if (
      candidate?.id === event.pointerId &&
      candidate.link?.isConnected &&
      event.timeStamp - candidate.at <= 350
    )
      show(candidate.link, 'tap');
  }
  function click(event: MouseEvent) {
    const link = linkElement(host, event.target);
    if (!link || event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();
    if (event.detail === 0) return show(link, 'keyboard');
    if (
      touchPointer ||
      event.detail > 1 ||
      event.shiftKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      !doc.getSelection()?.isCollapsed
    )
      return;
    show(link, touch ? 'tap' : 'mouse');
  }
  function keyboard(event: KeyboardEvent) {
    if (event.key !== 'ContextMenu' && !(event.key === 'F10' && event.shiftKey)) return;
    const link =
      linkElement(host, event.target) ?? linkElement(host, doc.getSelection()?.focusNode ?? null);
    if (!link) return;
    event.preventDefault();
    event.stopPropagation();
    show(link, 'keyboard');
  }
  host.addEventListener('pointerdown', down, true);
  doc.addEventListener('pointermove', move, true);
  doc.addEventListener('pointerup', up, true);
  doc.addEventListener('pointercancel', cancel, true);
  doc.addEventListener('selectionchange', selectionChanged);
  host.addEventListener('keydown', keyboard, true);
  host.addEventListener('click', click, true);
  return () => {
    cancelAnimationFrame(frame);
    host.removeEventListener('pointerdown', down, true);
    doc.removeEventListener('pointermove', move, true);
    doc.removeEventListener('pointerup', up, true);
    doc.removeEventListener('pointercancel', cancel, true);
    doc.removeEventListener('selectionchange', selectionChanged);
    host.removeEventListener('keydown', keyboard, true);
    host.removeEventListener('click', click, true);
  };
}

export function VisualLinkMenu({
  anchor,
  activation,
  open,
  edit,
  close,
}: {
  anchor: HTMLElement;
  activation: LinkActivation;
  open: () => void;
  edit: () => void;
  close: (focus: boolean) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const popup = box.current!;
    const touch = activation === 'tap' || activation === 'selection';
    const stop = followAnchor(
      popup,
      anchor,
      (clip) => {
        const visible = Array.from(anchor.getClientRects(), (rect) => clipped(rect, clip)).filter(
          (rect) => rect !== undefined,
        );
        if (!visible.length) return;
        return {
          left: visible[0].left,
          top: Math.min(...visible.map((rect) => rect.top)),
          bottom: Math.max(...visible.map((rect) => rect.bottom)),
        };
      },
      touch ? 'touch-selection' : 'link',
    );
    const outside = (event: Event) => {
      // Starting a scroll is not a dismissal. Wait for the browser to
      // confirm an outside tap, while allowing a mouse click to close on press.
      if (
        event.type === 'pointerdown' &&
        event instanceof PointerEvent &&
        (event.pointerType === 'touch' || event.pointerType === 'pen')
      )
        return;
      if (
        event.target instanceof Node &&
        !popup.contains(event.target) &&
        !anchor.contains(event.target)
      )
        close(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      close(true);
    };
    document.addEventListener('pointerdown', outside, true);
    document.addEventListener('click', outside, true);
    document.addEventListener('keydown', escape, true);
    if (activation === 'keyboard') popup.querySelector('button')?.focus({ preventScroll: true });
    return () => {
      stop();
      document.removeEventListener('pointerdown', outside, true);
      document.removeEventListener('click', outside, true);
      document.removeEventListener('keydown', escape, true);
    };
  }, [anchor, activation]);
  return createPortal(
    <div
      ref={box}
      class={
        'visual-link-menu' +
        (activation === 'tap' || activation === 'selection' ? ' link-dock' : '')
      }
      role="group"
      aria-label={l('Link actions')}
      onPointerDown={(event) => {
        if (event.pointerType === 'touch' || event.pointerType === 'pen') event.preventDefault();
      }}
    >
      <button type="button" onClick={open}>
        {l('Open link')}
      </button>
      <button type="button" onClick={edit}>
        {l('Edit link')}
      </button>
    </div>,
    anchor.ownerDocument.body,
  );
}
