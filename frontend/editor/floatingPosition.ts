import { dock, placement, type AnchorBox, type Box, type Mode, type Side } from './popupPlacement';
export type { AnchorBox } from './popupPlacement';

export function visibleViewport(win: Window) {
  const viewport = win.visualViewport;
  const left = viewport?.offsetLeft ?? 0;
  const top = viewport?.offsetTop ?? 0;
  return {
    left,
    top,
    right: left + (viewport?.width ?? win.innerWidth),
    bottom: top + (viewport?.height ?? win.innerHeight),
  };
}

// Only the anchor is clipped by editor scrollers. The portal may extend
// beyond them. Keep these reads out of the editor's document transactions.
function clippingParents(host: HTMLElement) {
  const parents: { element: HTMLElement; x: boolean; y: boolean }[] = [];
  for (
    let el: HTMLElement | null = host;
    el && el !== host.ownerDocument.body;
    el = el.parentElement
  ) {
    const css = getComputedStyle(el);
    const x = css.overflowX !== 'visible',
      y = css.overflowY !== 'visible';
    if (x || y) parents.push({ element: el, x, y });
  }
  return (viewport: Box) => {
    const area = { ...viewport };
    for (const { element, x, y } of parents) {
      const rect = element.getBoundingClientRect();
      if (x) {
        const left = rect.left + element.clientLeft;
        area.left = Math.max(area.left, left);
        area.right = Math.min(area.right, left + element.clientWidth);
      }
      if (y) {
        const top = rect.top + element.clientTop;
        area.top = Math.max(area.top, top);
        area.bottom = Math.min(area.bottom, top + element.clientHeight);
      }
    }
    return area;
  };
}

export function followAnchor(
  popup: HTMLElement,
  host: HTMLElement,
  coords: (clip: Box, viewport: Box) => AnchorBox | undefined,
  mode: Mode,
  toolbar?: Element | null,
) {
  const doc = host.ownerDocument,
    win = doc.defaultView!;
  const viewport = win.visualViewport;
  // Measure where fixed (0,0) actually lands in client coordinates when
  // the browser pans to the keyboard. Never add document scroll offsets.
  const origin = doc.createElement('div');
  origin.className = 'popup-origin';
  doc.body.append(origin);
  let clip = clippingParents(host);
  let side: Side | undefined;
  let frame = 0;
  let stopped = false;
  const mobile = win.matchMedia('(any-pointer: coarse)');
  function schedule() {
    if (!frame && !stopped) frame = win.requestAnimationFrame(place);
  }
  function hide() {
    popup.style.visibility = 'hidden';
  }
  function place() {
    frame = 0;
    if (stopped || !host.isConnected || !popup.isConnected) return;
    const zero = origin.getBoundingClientRect();
    const visible = visibleViewport(win);
    const area = {
      left: visible.left + zero.left,
      top: visible.top + zero.top,
      right: visible.right + zero.left,
      bottom: visible.bottom + zero.top,
    };
    const anchor = coords(clip(area), area);
    if (!anchor || doc.querySelector('dialog[open]')) return hide();
    // Mobile browsers can move the selection and viewport between events.
    if (mobile.matches || mode === 'touch-selection') schedule();
    const safe = getComputedStyle(origin);
    const bounds = {
      left: area.left + 8 + parseFloat(safe.paddingLeft),
      right: area.right - 8 - parseFloat(safe.paddingRight),
      top: area.top + 8 + parseFloat(safe.paddingTop),
      bottom: area.bottom - 8 - parseFloat(safe.paddingBottom),
    };
    const dockAt =
      toolbar && !mobile.matches && win.innerWidth > 600
        ? toolbar.getBoundingClientRect()
        : undefined;
    const width = Math.floor(Math.min(bounds.right - bounds.left, dockAt?.width ?? Infinity));
    if (width <= 0) return hide();
    if (popup.style.maxWidth !== width + 'px') popup.style.maxWidth = width + 'px';
    const size = popup.getBoundingClientRect();
    let position;
    const yDock = Math.max(bounds.top, dockAt?.bottom ?? 0);
    if (dockAt && yDock + size.height + 4 <= anchor.top) {
      position = {
        x: Math.max(bounds.left, Math.min(dockAt.right - size.width, bounds.right - size.width)),
        y: yDock,
        height: size.height,
        side: 'above' as const,
      };
    } else if (mode === 'touch-selection') {
      position = dock(bounds, anchor, size.width, size.height, side);
    } else {
      const height = Math.max(size.height, popup.scrollHeight);
      const minimum =
        mode === 'caret' ? popup.firstElementChild!.getBoundingClientRect().height : height;
      position = placement(bounds, anchor, mode, { width: size.width, height, minimum }, side);
    }
    if (!position) return hide();
    side = position.side;
    const { x, y, height } = position;
    const style = popup.style;
    if (mode === 'caret' && style.maxHeight !== height + 'px') style.maxHeight = height + 'px';
    const left = x - zero.left + 'px',
      top = y - zero.top + 'px';
    if (style.left !== left) style.left = left;
    if (style.top !== top) style.top = top;
    if (style.visibility !== 'visible') style.visibility = 'visible';
  }
  function resize() {
    clip = clippingParents(host);
    schedule();
  }
  const observer = new ResizeObserver(schedule);
  observer.observe(host);
  observer.observe(popup);
  if (toolbar) observer.observe(toolbar);
  win.addEventListener('scroll', schedule, true);
  win.addEventListener('resize', resize);
  viewport?.addEventListener('scroll', schedule);
  viewport?.addEventListener('resize', schedule);
  doc.addEventListener('selectionchange', schedule);
  popup.style.maxHeight = '';
  place();
  return () => {
    stopped = true;
    win.cancelAnimationFrame(frame);
    observer.disconnect();
    win.removeEventListener('scroll', schedule, true);
    win.removeEventListener('resize', resize);
    viewport?.removeEventListener('scroll', schedule);
    viewport?.removeEventListener('resize', schedule);
    doc.removeEventListener('selectionchange', schedule);
    origin.remove();
  };
}
