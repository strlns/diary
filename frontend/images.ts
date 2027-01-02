import { l } from './i18n.ts';
import { attachment } from './api';
import type { Bytes } from './crypto';

export type ImageRef = { id: string; size: number; digest: string };
export type ImageMeta = ImageRef & { secret: string };
export type Pending = { id: string; data: Blob };
const encoder = new TextEncoder();
const magic = encoder.encode('DIMG0001');
const MiB = 1024 * 1024;
export const quota = 128 * MiB;
const maxImage = 4 * MiB;
const invalid = 'Missing or damaged image.';
const unsupported = 'Choose one non-animated JPEG or PNG.';

export function checkImages(images: ImageMeta[]) {
  if (images.length > 1024 || images.reduce((n, i) => n + i.size, 0) > quota) {
    throw Error(l('Image storage full (128 MiB or 1024 images).'));
  }
  for (const { id, size, digest, secret } of images) {
    if (
      !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(id) ||
      !Number.isInteger(size) ||
      size <= 36 ||
      size > maxImage ||
      !/^[a-f0-9]{64}$/.test(digest) ||
      secret.length !== 44 ||
      atob(secret).length !== 32
    )
      throw Error(l(invalid));
  }
}

// Check dimensions before asking the browser to allocate the decoded pixels.
function raster(bytes: Bytes, output = false) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.length);
  function checked(type: string, w: number, h: number) {
    if (!w || !h || w * h > 32_000_000 || Math.max(w, h) > (output ? 2048 : 16384)) {
      throw Error(l('Image too large. Maximum 32 megapixels and 16,384 pixels per side.'));
    }
    return type;
  }
  if (
    bytes.length > 32 &&
    view.getUint32(0) === 0x89504e47 &&
    view.getUint32(4) === 0x0d0a1a0a &&
    view.getUint32(8) === 13 &&
    view.getUint32(12) === 0x49484452
  ) {
    for (let p = 33; p + 12 <= bytes.length; p += 12 + view.getUint32(p)) {
      if (view.getUint32(p + 4) === 0x6163544c) throw Error(l(unsupported)); // acTL
    }
    return checked('image/png', view.getUint32(16), view.getUint32(20));
  }
  if (bytes[0] === 255 && bytes[1] === 216) {
    let p = 2;
    while (p + 9 < bytes.length && bytes[p] === 255) {
      while (bytes[p] === 255) p++;
      const marker = bytes[p++];
      if (p + 7 > bytes.length || marker === 218 || marker === 217) break;
      const length = view.getUint16(p);
      if (length < 2 || p + length > bytes.length) break;
      if ([192, 193, 194].includes(marker))
        return checked('image/jpeg', view.getUint16(p + 5), view.getUint16(p + 3));
      p += length;
    }
  }
  throw Error(l(unsupported));
}

export async function resize(file: File, profile = false) {
  if (file.size > 16 * MiB) throw Error(l('Image exceeds 16 MiB.'));
  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = raster(bytes);
  const bitmap = await createImageBitmap(new Blob([bytes], { type })).catch(() => {
    throw Error(l(unsupported));
  });
  const canvas = document.createElement('canvas');
  try {
    for (const edge of profile ? [1200, 900, 720] : [2048, 1536, 1024, 800]) {
      const scale = Math.min(1, edge / Math.max(bitmap.width, bitmap.height));
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const ctx = canvas.getContext('2d');
      if (!ctx) break;
      if (profile) {
        ctx.fillStyle = '#10121e';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, profile ? 'image/jpeg' : type, 0.86),
      );
      if (blob && blob.size + 36 <= (profile ? MiB : maxImage))
        return {
          bytes: new Uint8Array(await blob.arrayBuffer()),
          dimensions: { width: canvas.width, height: canvas.height },
        };
    }
    throw Error(l('Couldn’t resize the image.'));
  } finally {
    bitmap.close();
    canvas.width = canvas.height = 0;
  }
}

async function digest(bytes: Bytes) {
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  return Array.from(hash, (b) => b.toString(16).padStart(2, '0')).join('');
}

function params(id: string, data: Bytes) {
  const additionalData = new Uint8Array(20 + id.length);
  additionalData.set(data.subarray(0, 20));
  additionalData.set(encoder.encode(id), 20);
  return { name: 'AES-GCM', iv: data.subarray(8, 20), additionalData, tagLength: 128 };
}

export async function prepareImage(file: File) {
  const { bytes: plain, dimensions } = await resize(file);
  const id = crypto.randomUUID();
  const raw = crypto.getRandomValues(new Uint8Array(32));
  const key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt']);
  const data = new Uint8Array(plain.length + 36);
  data.set(magic);
  crypto.getRandomValues(data.subarray(8, 20));
  data.set(new Uint8Array(await crypto.subtle.encrypt(params(id, data), key, plain)), 20);
  const meta = {
    id,
    secret: btoa(String.fromCharCode(...raw)),
    size: data.length,
    digest: await digest(data),
  };
  return { meta, dimensions, data: new Blob([data]) };
}

export async function checkCipher(ref: ImageRef, data: Bytes) {
  if (
    data.length !== ref.size ||
    !magic.every((v, i) => data[i] === v) ||
    (await digest(data)) !== ref.digest
  )
    throw Error(l(invalid));
}

export async function decodeImage(meta: ImageMeta, data: Bytes) {
  await checkCipher(meta, data);
  const raw = Uint8Array.from(atob(meta.secret), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
  const plain = new Uint8Array(
    await crypto.subtle.decrypt(params(meta.id, data), key, data.subarray(20)).catch(() => {
      throw Error(l(invalid));
    }),
  );
  return new Blob([plain], { type: raster(plain, true) });
}

export async function loadImage(csrf: string, id: string, pending: Pending[]) {
  const local = pending.find((item) => item.id === id);
  return local ? new Uint8Array(await local.data.arrayBuffer()) : attachment(csrf, id);
}

export async function publish(csrf: string, images: ImageMeta[], pending: Pending[]) {
  for (const { id, data } of pending) {
    const meta = images.find((image) => image.id === id);
    if (!meta) throw Error(l(invalid));
    const bytes = new Uint8Array(await data.arrayBuffer());
    await checkCipher(meta, bytes);
    await attachment(csrf, id, bytes);
  }
}

export function publicRefs(images: ImageRef[]) {
  return images.map(({ id, size, digest }) => ({ id, size, digest }));
}

export async function imageChanges(before: ImageRef[], after: ImageRef[]) {
  const prior = new Set(before.map((i) => i.id));
  const current = new Set(after.map((i) => i.id));
  const changes = [
    ...after.filter((i) => !prior.has(i.id)).map((i) => ['add', i.id, i.digest]),
    ...before.filter((i) => !current.has(i.id)).map((i) => ['remove', i.id, i.digest]),
  ];
  if (!changes.length) return;
  const body = JSON.stringify(changes);
  return { body, hash: await digest(encoder.encode(body)) };
}
