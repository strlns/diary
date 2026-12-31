export function imageGrip(slot: HTMLElement, img: HTMLImageElement, save: (width: number) => void) {
  const grip = document.createElement('span');
  grip.className = 'image-grip';
  grip.setAttribute('aria-hidden', 'true');
  grip.onpointerdown = (event) => {
    if (event.button !== 0 || !img.naturalWidth) return;
    event.preventDefault();
    event.stopPropagation();
    const id = event.pointerId;
    grip.setPointerCapture(id);
    const origin = img.getBoundingClientRect().width;
    const draggable = slot.closest<HTMLElement>('[draggable=true]');
    if (draggable) draggable.draggable = false;
    const old = slot.style.width;
    let width = 0;
    grip.onpointermove = (e) => {
      if (e.pointerId !== id) return;
      width = Math.min(4096, Math.max(1, Math.round(origin + e.clientX - event.clientX)));
      slot.classList.add('sizing');
      slot.style.width = width + 'px';
    };
    grip.onlostpointercapture =
      grip.onpointercancel =
      grip.onpointerup =
        (e) => {
          if (e.pointerId !== id) return;
          grip.onpointermove =
            grip.onlostpointercapture =
            grip.onpointercancel =
            grip.onpointerup =
              null;
          slot.style.width = old;
          slot.classList.remove('sizing');
          if (draggable) draggable.draggable = true;
          if (width && e.type === 'pointerup') save(width);
        };
  };
  slot.append(grip);
}
