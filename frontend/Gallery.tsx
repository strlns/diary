import { useEffect, useMemo, useState } from 'preact/hooks';
import type { Book } from './database';
import { decodeImage, loadImage, type ImageMeta } from './images';
import { sources, Origins, type Origin, type Navigation } from './References';

function Picture({
  book,
  csrf,
  meta,
  alt,
}: {
  book: Book;
  csrf: string;
  meta: ImageMeta;
  alt: string;
}) {
  const [src, set] = useState('');
  const [failed, fail] = useState(false);
  useEffect(() => {
    let active = true,
      url = '';
    void loadImage(csrf, meta.id, book.copies)
      .then((data) => decodeImage(meta, data))
      .then((blob) => {
        if (!active) return;
        url = URL.createObjectURL(blob);
        set(url);
      })
      .catch(() => {
        if (active) fail(true);
      });
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [book, csrf, meta.id]);
  return failed ? (
    <small>Bild nicht verfügbar</small>
  ) : (
    <div class="picture">{src && <img src={src} alt={alt} />}</div>
  );
}

export function Gallery({ book, csrf, ...nav }: Navigation & { book: Book; csrf: string }) {
  const [page, go] = useState(0);
  const images = book.images();
  const count = Math.ceil(images.length / 20);
  const current = Math.min(page, Math.max(0, count - 1));
  const refs = useMemo(() => {
    const map = new Map<string, { alt: string; items: Origin[] }>();
    sources(book, 'diary-image:', (origin, links) => {
      for (const [id, alt] of links.images) {
        const ref = map.get(id) ?? { alt, items: [] };
        ref.items.push(origin);
        map.set(id, ref);
      }
    });
    return map;
  }, [book]);
  if (!count) return <p>Noch keine Bilder.</p>;
  return (
    <>
      {count > 1 && (
        <div class="row">
          <button disabled={!current} onClick={() => go(current - 1)}>
            Vorherige Seite
          </button>
          <small>
            {current + 1} / {count}
          </small>
          <button disabled={current + 1 === count} onClick={() => go(current + 1)}>
            Nächste Seite
          </button>
        </div>
      )}
      <div class="gallery">
        {images.slice(current * 20, current * 20 + 20).map((meta) => {
          const ref = refs.get(meta.id);
          return (
            <section class="panel stack" key={meta.id}>
              <Picture book={book} csrf={csrf} meta={meta} alt={ref?.alt || 'Bild'} />
              {ref ? <Origins items={ref.items} {...nav} /> : <small>Ohne Verweis</small>}
            </section>
          );
        })}
      </div>
    </>
  );
}
