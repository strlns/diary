import { l } from './i18n.ts';
import type { Bytes, Secret } from './crypto.ts';
import { pageSize as page, maxPages, containerLimit } from './vaultLimits.ts';

const magic = new TextEncoder().encode('DIARY002');
const record = 12 + page + 16;
const header = 52;
const offset = (index: number) => header + index * record;
const count = (data: Bytes) => (data.length - header) / record;

export type PageState = { plain: Bytes; bytes: Bytes };

export function paged(bytes: Bytes) {
  return (
    bytes.length >= offset(1) &&
    count(bytes) <= maxPages &&
    Number.isInteger(count(bytes)) &&
    magic.every((b, i) => bytes[i] === b)
  );
}
function equal(a: Bytes, b: Bytes) {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}
function params(bytes: Bytes, index: number) {
  const additionalData = new Uint8Array(28);
  additionalData.set(bytes.subarray(0, 24));
  new DataView(additionalData.buffer).setUint32(24, index);
  const start = offset(index);
  return { name: 'AES-GCM', iv: bytes.subarray(start, start + 12), additionalData, tagLength: 128 };
}
// Authenticate the ordered list of page IVs and tags, including its length.
// A valid page from another revision cannot be spliced into this snapshot.
function manifest(bytes: Bytes) {
  const additionalData = new Uint8Array(36 + count(bytes) * 28);
  additionalData.set(bytes.subarray(0, 36));
  for (let i = 0; i < count(bytes); i++) {
    additionalData.set(bytes.subarray(offset(i), offset(i) + 12), 36 + i * 28);
    additionalData.set(bytes.subarray(offset(i + 1) - 16, offset(i + 1)), 48 + i * 28);
  }
  return { name: 'AES-GCM', iv: bytes.subarray(24, 36), additionalData, tagLength: 128 };
}
async function batches(length: number, work: (i: number) => Promise<void>) {
  for (let start = 0; start < length; start += 64) {
    await Promise.all(
      Array.from({ length: Math.min(64, length - start) }, (_, i) => work(start + i)),
    );
  }
}

export async function sealPages(secret: Secret, plain: Bytes, previous?: PageState) {
  const length = plain.length / page;
  if (!Number.isInteger(length) || !length || length > maxPages || offset(length) > containerLimit)
    throw Error(l('Invalid vault size.'));
  const bytes = new Uint8Array(offset(length));
  bytes.set(magic);
  bytes.set(secret.salt, 8);
  crypto.getRandomValues(bytes.subarray(24, 36));
  const reuse =
    previous && paged(previous.bytes) && equal(previous.bytes.subarray(8, 24), secret.salt);
  await batches(length, async (i) => {
    const data = plain.subarray(i * page, (i + 1) * page);
    const start = offset(i);
    if (reuse && equal(data, previous.plain.subarray(i * page, (i + 1) * page))) {
      bytes.set(previous.bytes.subarray(start, offset(i + 1)), start);
      return;
    }
    const options = params(bytes, i);
    crypto.getRandomValues(options.iv);
    const encrypted = await crypto.subtle.encrypt(options, secret.key, data);
    bytes.set(new Uint8Array(encrypted), start + 12);
  });
  const tag = await crypto.subtle.encrypt(manifest(bytes), secret.key, new Uint8Array());
  bytes.set(new Uint8Array(tag), 36);
  return bytes;
}

export async function openPages(secret: Secret, bytes: Bytes) {
  await crypto.subtle.decrypt(manifest(bytes), secret.key, bytes.subarray(36, 52));
  const plain = new Uint8Array(count(bytes) * page);
  await batches(count(bytes), async (i) => {
    const data = await crypto.subtle.decrypt(
      params(bytes, i),
      secret.key,
      bytes.subarray(offset(i) + 12, offset(i + 1)),
    );
    plain.set(new Uint8Array(data), i * page);
  });
  return plain;
}

// Compare against the last acknowledged server state, never an intermediate draft.
export function patch(base: Bytes | undefined, bytes: Bytes) {
  if (!base || !paged(base) || !paged(bytes) || !equal(base.subarray(8, 24), bytes.subarray(8, 24)))
    return;
  const changed: number[] = [];
  for (let i = 0; i < count(bytes); i++) {
    if (!equal(base.subarray(offset(i), offset(i + 1)), bytes.subarray(offset(i), offset(i + 1))))
      changed.push(i);
  }
  const size = header + 4 + changed.length * (record + 4);
  if (size >= bytes.length) return;
  const body = new Uint8Array(size);
  const view = new DataView(body.buffer);
  body.set(bytes.subarray(0, header));
  view.setUint32(header, count(bytes));
  changed.forEach((index, n) => {
    const pos = header + 4 + n * (record + 4);
    view.setUint32(pos, index);
    body.set(bytes.subarray(offset(index), offset(index + 1)), pos + 4);
  });
  return body;
}
