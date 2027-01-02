import type { ImageSize } from '../imageMarkdown';

export function imageGrip(
  slot: HTMLElement,
  img: HTMLImageElement,
  save: (size: Required<ImageSize>) => void,
) {
  const grip = document.createElement('span');
  grip.className = 'image-grip';
  grip.setAttribute('aria-hidden', 'true');
  grip.onpointerdown = (event) => {
    if (event.button !== 0 || !img.naturalWidth) return;
    event.preventDefault();
    event.stopPropagation();
    const id = event.pointerId;
    grip.setPointerCapture(id);
    const ratio = img.naturalWidth / img.naturalHeight;
    const bounds = img.getBoundingClientRect();
    const origin = Math.min(bounds.width, bounds.height * ratio);
    const maxWidth = Math.max(1, Math.floor(4096 * Math.min(1, ratio)));
    const draggable = slot.closest<HTMLElement>('[draggable=true]');
    if (draggable) draggable.draggable = false;
    const old = slot.style.width;
    let width = 0;
    grip.onpointermove = (e) => {
      if (e.pointerId !== id) return;
      width = Math.min(maxWidth, Math.max(1, Math.round(origin + e.clientX - event.clientX)));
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
          if (width && e.type === 'pointerup')
            save({ width, height: Math.min(4096, Math.max(1, Math.round(width / ratio))) });
        };
  };
  slot.append(grip);
}
