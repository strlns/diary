// Older browsers lack closedby="any". Require both ends of a click on the
// backdrop so text selection, padding and drags out of a form stay harmless.
export function installDialogFallback() {
  if ('closedBy' in HTMLDialogElement.prototype) return;
  let start: HTMLDialogElement | undefined;
  function backdrop(event: MouseEvent) {
    const dialog = event.target;
    if (
      !(dialog instanceof HTMLDialogElement) ||
      !dialog.open ||
      dialog.getAttribute('closedby') !== 'any'
    )
      return;
    const { left, right, top, bottom } = dialog.getBoundingClientRect();
    if (
      event.clientX < left ||
      event.clientX > right ||
      event.clientY < top ||
      event.clientY > bottom
    )
      return dialog;
  }
  document.addEventListener(
    'pointerdown',
    (event) => {
      start = event.isPrimary && event.button === 0 ? backdrop(event) : undefined;
    },
    true,
  );
  document.addEventListener(
    'pointercancel',
    () => {
      start = undefined;
    },
    true,
  );
  document.addEventListener(
    'click',
    (event) => {
      const dialog = start;
      start = undefined;
      if (!dialog || dialog !== backdrop(event)) return;
      if (typeof dialog.requestClose === 'function') dialog.requestClose();
      else if (dialog.dispatchEvent(new Event('cancel', { cancelable: true }))) dialog.close();
    },
    true,
  );
}
