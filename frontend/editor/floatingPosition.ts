export type AnchorBox = { top: number; left: number; bottom: number };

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

export function followAnchor(
  popup: HTMLElement,
  coords: () => AnchorBox | undefined,
  options?: {
    observe?: HTMLElement;
    touch?: boolean;
    selection?: boolean;
  },
) {
  const viewport = window.visualViewport;
  let frame = 0;
  function place() {
    const rect = coords();
    const { left, right, top, bottom: edge } = visibleViewport(window);
    const bottom =
      edge - (options?.touch && viewport && viewport.height < window.innerHeight - 100 ? 48 : 0);
    if (!rect || rect.bottom < top || rect.top > edge || bottom - top < popup.offsetHeight + 8) {
      popup.style.visibility = 'hidden';
      return;
    }
    popup.style.visibility = '';
    popup.style.maxWidth = Math.max(0, right - left - 12) + 'px';
    const x = Math.max(
      left + 6,
      Math.min(options?.selection ? right : rect.left, right - popup.offsetWidth - 6),
    );
    const below = rect.bottom + 4;
    const y = options?.selection
      ? rect.top - top >= bottom - rect.bottom
        ? top + 8
        : bottom - popup.offsetHeight - 8
      : below + popup.offsetHeight <= bottom - 4
        ? below
        : rect.top - popup.offsetHeight - 4;
    // The portal is positioned in document coordinates, including when iOS pans to the caret.
    popup.style.left = window.scrollX + x + 'px';
    popup.style.top =
      window.scrollY + Math.max(top + 4, Math.min(y, bottom - popup.offsetHeight - 4)) + 'px';
  }
  function schedule() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(place);
  }
  place();
  schedule();
  window.addEventListener('scroll', schedule, true);
  window.addEventListener('resize', schedule);
  viewport?.addEventListener('scroll', schedule);
  viewport?.addEventListener('resize', schedule);
  const observer = options?.observe && new ResizeObserver(schedule);
  if (observer && options?.observe) observer.observe(options.observe);
  return () => {
    cancelAnimationFrame(frame);
    observer?.disconnect();
    window.removeEventListener('scroll', schedule, true);
    window.removeEventListener('resize', schedule);
    viewport?.removeEventListener('scroll', schedule);
    viewport?.removeEventListener('resize', schedule);
  };
}
