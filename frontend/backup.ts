import { l } from './i18n.ts';
import { containerLimit as limit } from './vaultLimits';
import { unseal, type Bytes } from './crypto';
import { openDatabase } from './database';
import { checkCipher, decodeImage, loadImage, quota, type ImageRef, type Pending } from './images';

const magic = new TextEncoder().encode('DIARY003');
const incomplete = 'Missing image attachments or damaged backup.';

// The authenticated SQLite manifest determines order, sizes and digests.
// Locked local exports only have the public references, never the keys.
export async function bundle(
  csrf: string,
  bytes: Bytes,
  images: ImageRef[] = [],
  pending: Pending[] = [],
  progress?: (done: number, total: number) => void,
) {
  if (!images.length) return bytes;
  const header = new Uint8Array(12);
  header.set(magic);
  new DataView(header.buffer).setUint32(8, bytes.length);
  const parts: BlobPart[] = [header, bytes];
  for (const ref of images) {
    progress?.(parts.length - 2, images.length);
    try {
      const data = await loadImage(csrf, ref.id, pending);
      await checkCipher(ref, data);
      parts.push(new Blob([data]));
    } catch {
      throw Error(
        l(
          'Incomplete backup. An image is missing or could not be verified. No download was created.',
        ),
      );
    }
  }
  return new Blob(parts);
}

export async function readBackup(file: File, pass: string) {
  const header = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const bundled = magic.every((v, i) => header[i] === v);
  if (bundled && (header.length !== 12 || file.size > 12 + limit + quota))
    throw Error(l(incomplete));
  const size = bundled ? new DataView(header.buffer).getUint32(8) : file.size;
  if (size > limit) throw Error(l('File exceeds 33 MiB.'));
  let offset = bundled ? 12 : 0;
  const { plain } = await unseal(
    new Uint8Array(await file.slice(offset, offset + size).arrayBuffer()),
    pass,
  );
  offset += size;
  const book = await openDatabase(plain);
  try {
    const images = book.images();
    if (bundled !== !!images.length || images.reduce((n, i) => n + i.size, offset) !== file.size)
      throw Error(l(incomplete));
    for (const meta of images) {
      const bytes = new Uint8Array(await file.slice(offset, offset + meta.size).arrayBuffer());
      await decodeImage(meta, bytes);
      book.pending.push({ id: meta.id, data: new Blob([bytes]) });
      offset += meta.size;
    }
    return book;
  } catch (error) {
    book.close();
    throw error;
  }
}
