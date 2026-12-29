import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { imageMarkdown, type ImageSize } from '../imageMarkdown';
import { message } from '../common';

export function VisualImageSize({
  image,
  table,
  save,
  close,
}: {
  table?: boolean;
  image: { id: string; alt: string } & ImageSize;
  save: (value: string) => void;
  close: () => void;
}) {
  const limit = table ? 144 : 4096;
  const [error, fail] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    dialog.current?.showModal();
  }, []);
  return (
    <dialog ref={dialog} aria-label="Anzeigegröße ändern" onClose={close}>
      <form
        class="stack visual-image-size"
        onKeyDown={(e) => {
          if (e.key === 'Escape') close();
        }}
        onSubmit={(e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          const number = (field: string) => (form.get(field) ? Number(form.get(field)) : undefined);
          try {
            save(
              imageMarkdown(image.id, String(form.get('alt')), {
                width: number('width'),
                height: number('height'),
              }),
            );
            close();
          } catch (e) {
            fail(message(e));
          }
        }}
      >
        <p>
          Breite und Höhe ändern die Darstellung in der Notiz. Die gespeicherte Bilddatei bleibt
          unverändert. {table && 'Tabellenbilder sind höchstens 144 × 144 Pixel groß.'}
        </p>
        <label>
          Alternativtext
          <input name="alt" defaultValue={image.alt} maxLength={1024} />
        </label>
        <div class="row wrap">
          <label>
            Breite (px)
            <input
              type="number"
              inputMode="numeric"
              name="width"
              min="1"
              max={limit}
              defaultValue={image.width && Math.min(limit, image.width)}
            />
          </label>
          <label>
            Höhe (px)
            <input
              type="number"
              inputMode="numeric"
              name="height"
              min="1"
              max={limit}
              defaultValue={image.height && Math.min(limit, image.height)}
            />
          </label>
        </div>
        {error && <p role="alert">{error}</p>}
        <div class="row wrap">
          <button class="primary">Anzeigegröße speichern</button>
          <button type="button" onClick={close}>
            Abbrechen
          </button>
        </div>
      </form>
    </dialog>
  );
}
