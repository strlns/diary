import { Lightbox } from './Lightbox';
import { l } from './i18n.ts';
import { usePages } from './lists';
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
  const [image, zoom] = useState<HTMLImageElement>();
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
    <small>{l('Image unavailable')}</small>
  ) : (
    <>
      <div class="picture">
        {src && (
          <button
            type="button"
            aria-label={l('Enlarge image') + ' · ' + alt}
            onClick={(e) => zoom(e.currentTarget.querySelector('img')!)}
          >
            <img src={src} alt={alt} />
          </button>
        )}
      </div>
      {image && <Lightbox image={image} close={() => zoom(undefined)} />}
    </>
  );
}

export function Gallery({ book, csrf, ...nav }: Navigation & { book: Book; csrf: string }) {
  const images = book.images();
  const { visible, controls } = usePages(images, 20);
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
  if (!images.length) return <p>{l('No images yet.')}</p>;
  return (
    <>
      {controls}
      <div class="gallery">
        {visible.map((meta) => {
          const ref = refs.get(meta.id);
          return (
            <section class="panel stack" key={meta.id}>
              <Picture book={book} csrf={csrf} meta={meta} alt={ref?.alt || l('Image')} />
              {ref ? <Origins items={ref.items} {...nav} /> : <small>{l('Unreferenced')}</small>}
            </section>
          );
        })}
      </div>
    </>
  );
}
