import { useLayoutEffect, useRef } from 'preact/hooks';
import { X } from 'lucide-preact';
import { l } from './i18n';

export function Lightbox({ image, close }: { image: HTMLImageElement; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const modal = dialog.current!;
    modal.showModal();
    return () => modal.close();
  }, []);
  return (
    <dialog
      ref={dialog}
      class="lightbox"
      closedby="any"
      aria-label={image.alt || l('Image')}
      onClose={close}
    >
      <button
        type="button"
        class="icon"
        title={l('Close')}
        aria-label={l('Close')}
        onClick={() => dialog.current?.close()}
      >
        <X />
      </button>
      <img src={image.src} alt={image.alt} />
    </dialog>
  );
}
