import type { Bytes, Secret } from '../frontend/crypto.ts';
import { checkContainer } from '../frontend/crypto.ts';

const magic = new TextEncoder().encode('DIARY001');
// Only fixtures for verifying the old reader still need this writer.
export async function seal(secret: Secret, plain: Bytes) {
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
