// The controls already have accessible names. Only mirror them visually.
const overflowText = '[data-overflow-text]';
const overflowButton = `button:has(${overflowText})`;
const hintControl =
  'button[aria-label]:not([aria-describedby],.day,[title]), .file.icon input[aria-label]';

function overflowLabel(control: HTMLElement) {
  const texts = control.matches(overflowText)
    ? [control]
    : Array.from(control.querySelectorAll<HTMLElement>(overflowText));
  return texts
    .filter((text) => text.scrollWidth > text.clientWidth)
    .map((text) => text.dataset.overflowText || text.textContent)
    .join('\n');
}

export function installTooltips() {
  const tip = document.createElement('span');
  tip.className = 'action-tooltip';
  tip.setAttribute('aria-hidden', 'true');
  tip.popover = 'manual';
  let active: HTMLElement | undefined;
  let timer: number | undefined;

  // A re-render (for example locking the vault) may remove a hovered button.
  const observer = new MutationObserver(() => {
    if (!active?.getClientRects().length) hide();
  });
  function hide() {
    observer.disconnect();
    clearTimeout(timer);
    active = undefined;
    tip.remove();
  }
  function show(control: HTMLElement, delay: number) {
    hide();
    active = control;
    const render = () => {
      const label =
        overflowLabel(control) || control.dataset.hint || control.getAttribute('aria-label');
      if (!label || !control.getClientRects().length) return hide();
      tip.textContent = label;
      (control.closest('dialog') ?? document.body).append(tip);
      tip.showPopover?.();
      observer.observe(document.body, { childList: true, subtree: true });
      const box = control.getBoundingClientRect();
      const left = box.left + (box.width - tip.offsetWidth) / 2;
      const above = box.top - tip.offsetHeight - 6;
      tip.style.left = Math.max(8, Math.min(left, innerWidth - tip.offsetWidth - 8)) + 'px';
      tip.style.top =
        (above >= 8 ? above : Math.min(box.bottom + 6, innerHeight - tip.offsetHeight - 8)) + 'px';
    };
    if (delay) timer = window.setTimeout(render, delay);
    else render();
  }
  function controlOf(target: EventTarget | null) {
    if (!(target instanceof Element)) return;
    return (
      target.closest<HTMLElement>(overflowButton) ??
      target.closest<HTMLElement>(overflowText + ', ' + hintControl)
    );
  }
  document.addEventListener('pointerover', (event) => {
    if (event.pointerType !== 'mouse' || event.buttons) return;
    const control = controlOf(event.target);
    if (control && control !== controlOf(event.relatedTarget))
      show(control, control.matches(overflowButton + ', ' + overflowText) ? 0 : 400);
  });
  document.addEventListener('pointerout', (event) => {
    if (!active || controlOf(event.target) !== active || controlOf(event.relatedTarget) === active)
      return;
    clearTimeout(timer);
    timer = window.setTimeout(hide, 150);
  });
  tip.onpointerenter = () => clearTimeout(timer);
  tip.onpointerleave = hide;
  document.addEventListener('focusin', (event) => {
    const control = controlOf(event.target);
    if (control?.matches(':focus-visible')) show(control, 0);
  });
  document.addEventListener('focusout', hide);
  document.addEventListener('pointerdown', hide, true);
  document.addEventListener(
    'keydown',
    (event) => {
      if (event.key === 'Escape' && tip.isConnected) {
        event.preventDefault();
        event.stopPropagation();
      }
      hide();
    },
    true,
  );
  document.addEventListener('scroll', hide, true);
  window.addEventListener('resize', hide);
  window.addEventListener('blur', hide);
}
