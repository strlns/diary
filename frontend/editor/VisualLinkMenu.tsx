import { createPortal } from 'preact/compat';
import { useLayoutEffect, useRef } from 'preact/hooks';
import { clipped } from './popupPlacement';
import { followAnchor } from './floatingPosition';

const visualLinkSelector = '[data-link-source],.visual-day-link';

export function trackLinkActivation(
  host: HTMLElement,
  show: (link: HTMLElement, focus: boolean) => void,
) {
  let touchLink: HTMLElement | undefined;
  let tap: { id: number; x: number; y: number; at: number; selection?: Range } | undefined;
  function findLink(target: EventTarget | null) {
    const element =
      target instanceof Element ? target : target instanceof Node ? target.parentElement : null;
    const link = element?.closest<HTMLElement>(visualLinkSelector);
    return link && host.contains(link) && !link.closest('.visual-table') ? link : undefined;
  }
  function down(event: PointerEvent) {
    tap = undefined;
    touchLink = event.pointerType === 'touch' ? findLink(event.target) : undefined;
    if (!touchLink || !event.isPrimary) return;
    const selection = getSelection();
    tap = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      at: event.timeStamp,
      selection: selection?.rangeCount ? selection.getRangeAt(0).cloneRange() : undefined,
    };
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
  }
  function up(event: PointerEvent) {
    move(event);
    if (tap?.id !== event.pointerId) return;
    const { at, selection: before } = tap;
    cancel();
    if (!touchLink || findLink(event.target) !== touchLink || event.timeStamp - at > 350) return;
    const selection = getSelection();
    if (selection?.rangeCount && !selection.isCollapsed) {
      const current = selection.getRangeAt(0);
      if (
        !before ||
        current.compareBoundaryPoints(Range.START_TO_START, before) ||
        current.compareBoundaryPoints(Range.END_TO_END, before)
      )
        return;
    }
    show(touchLink, false);
  }
  function click(event: MouseEvent) {
    const link = findLink(event.target);
    if (!link || event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();
    const selection = getSelection();
    if (
      (link === touchLink && event.detail !== 0) ||
      event.detail > 1 ||
      event.shiftKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      (selection &&
        !selection.isCollapsed &&
        selection.rangeCount &&
        selection.getRangeAt(0).intersectsNode(host))
    )
      return;
    show(link, event.detail === 0);
  }
  host.addEventListener('pointerdown', down, true);
  host.addEventListener('pointermove', move, true);
  host.addEventListener('pointerup', up, true);
  host.addEventListener('pointercancel', cancel, true);
  function keyboard(event: KeyboardEvent) {
    if (event.key !== 'ContextMenu' && !(event.key === 'F10' && event.shiftKey)) return;
    const link = findLink(event.target) ?? findLink(getSelection()?.focusNode ?? null);
    if (!link) return;
    event.preventDefault();
    event.stopPropagation();
    show(link, true);
  }
  host.addEventListener('keydown', keyboard, true);
  host.addEventListener('click', click, true);
  return () => {
    host.removeEventListener('pointerdown', down, true);
    host.removeEventListener('pointermove', move, true);
    host.removeEventListener('pointerup', up, true);
    host.removeEventListener('pointercancel', cancel, true);
    host.removeEventListener('keydown', keyboard, true);
    host.removeEventListener('click', click, true);
  };
}

export function VisualLinkMenu({
  anchor,
  focus,
  open,
  edit,
  close,
}: {
  anchor: HTMLElement;
  focus: boolean;
  open: () => void;
  edit: () => void;
  close: (focus: boolean) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const popup = box.current!;
    const stop = followAnchor(
      popup,
      anchor,
      (clip) => {
        for (const rect of anchor.getClientRects()) {
          const visible = clipped(rect, clip);
          if (visible) return visible;
        }
      },
      'link',
    );
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !popup.contains(event.target)) close(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      close(true);
    };
    document.addEventListener('pointerdown', outside, true);
    document.addEventListener('keydown', escape, true);
    if (focus) popup.querySelector('button')?.focus({ preventScroll: true });
    return () => {
      stop();
      document.removeEventListener('pointerdown', outside, true);
      document.removeEventListener('keydown', escape, true);
    };
  }, [anchor, focus]);
  return createPortal(
    <div ref={box} class="visual-link-menu" role="group" aria-label="Linkaktionen">
      <button type="button" onClick={open}>
        Link öffnen
      </button>
      <button type="button" onClick={edit}>
        Link bearbeiten
      </button>
    </div>,
    anchor.ownerDocument.body,
  );
}
