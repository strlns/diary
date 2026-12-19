import { limit, unseal } from './crypto';
import { openDatabase } from './database';

export async function readBackup(file: File, pass: string) {
  if (file.size > limit) throw Error('Datei größer als 32 MiB.');
  const { plain } = await unseal(new Uint8Array(await file.arrayBuffer()), pass);
  return openDatabase(plain);
}
