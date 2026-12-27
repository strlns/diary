import { openPages, paged } from './pages.ts';
export type Bytes = Uint8Array<ArrayBuffer>;
export type Secret = { key: CryptoKey; salt: Bytes };
export const limit = 32 * 1024 * 1024;
const encoder = new TextEncoder();
const magic = encoder.encode('DIARY001');

export function checkContainer(bytes: Bytes) {
  const whole =
    bytes.length >= 4148 &&
    (bytes.length - 52) % 4096 === 0 &&
    magic.every((v, i) => bytes[i] === v);
  if (bytes.length > limit || (!whole && !paged(bytes))) {
    throw Error('Ungültige oder nicht unterstützte Tresordatei (maximal 32 MiB).');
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

export async function seal(secret: Secret, plain: Bytes) {
  if (plain.length + 52 > limit) throw Error('Tresor über 32 MiB. Bitte Inhalte verkleinern.');
  const bytes = new Uint8Array(52 + plain.length);
  bytes.set(magic);
  bytes.set(secret.salt, 8);
  const iv = crypto.getRandomValues(bytes.subarray(24, 36));
  const cipher = await crypto.subtle.encrypt(
    {
      name: 'AES-GCM',
      iv,
      additionalData: bytes.subarray(0, 36),
      tagLength: 128,
    },
    secret.key,
    plain,
  );
  bytes.set(new Uint8Array(cipher), 36);
  checkContainer(bytes);
  return bytes;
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
    throw Error('Tresor-Passwort falsch oder Datei beschädigt.');
  }
}
