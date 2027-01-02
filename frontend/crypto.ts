import { l } from './i18n.ts';
import { openPages, paged } from './pages.ts';
import { containerLimit, databaseLimit } from './vaultLimits.ts';
export type Bytes = Uint8Array<ArrayBuffer>;
export type Secret = { key: CryptoKey; salt: Bytes };
const encoder = new TextEncoder();
const magic = encoder.encode('DIARY001');

export function checkContainer(bytes: Bytes) {
  const whole =
    bytes.length <= databaseLimit &&
    bytes.length >= 4148 &&
    (bytes.length - 52) % 4096 === 0 &&
    magic.every((v, i) => bytes[i] === v);
  if (bytes.length > containerLimit || (!whole && !paged(bytes))) {
    throw Error(l('Invalid or unsupported vault file (maximum 33 MiB).'));
  }
}

export async function derive(
  password: string,
  salt = crypto.getRandomValues(new Uint8Array(16)),
): Promise<Secret> {
  const material = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, [
    'deriveKey',
  ]);
  const key = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 600_000 },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
  return { key, salt };
}

export async function unseal(bytes: Bytes, password: string) {
  checkContainer(bytes);
  const secret = await derive(password, bytes.slice(8, 24));
  try {
    if (paged(bytes)) return { secret, plain: await openPages(secret, bytes) };
    const data = await crypto.subtle.decrypt(
      {
        name: 'AES-GCM',
        iv: bytes.subarray(24, 36),
        additionalData: bytes.subarray(0, 36),
        tagLength: 128,
      },
      secret.key,
      bytes.subarray(36),
    );
    return { secret, plain: new Uint8Array(data) };
  } catch {
    throw Error(l('Incorrect vault password or damaged file.'));
  }
}
