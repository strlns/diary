import { l } from '../i18n.ts';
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
    <dialog closedby="any" ref={dialog} aria-label={l('Change display size')} onClose={close}>
      <form
        class="stack visual-image-size"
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
          {l(
            'Width and height only change how the image appears in your note. The saved file stays the same.',
          )}{' '}
          {table && l('Table images are limited to 144 × 144 pixels.')}
        </p>
        <label>
          {l('Alt text')}
          <input name="alt" defaultValue={image.alt} maxLength={1024} />
        </label>
        <div class="row wrap">
          <label>
            {l('Width (px)')}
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
            {l('Height (px)')}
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
          <button class="primary">{l('Save display size')}</button>
          <button type="button" onClick={close}>
            {l('Cancel')}
          </button>
        </div>
      </form>
    </dialog>
  );
}
