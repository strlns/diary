import type { ImageRef, Pending } from './images';
import type { Snapshot, User } from './api';

export type Draft = Snapshot & {
  owner: string;
  id: string;
  time: number;
  token: string;
  images?: ImageRef[];
  baseImages?: ImageRef[];
  pending?: Pending[];
  copies?: Pending[];
};
export function owner(user: User) {
  return user.id + '/' + user.username;
}

async function transaction<T>(
  mode: IDBTransactionMode,
  work: (store: IDBObjectStore) => IDBRequest<T>,
) {
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open('diary', 1);
    req.onupgradeneeded = () =>
      req.result.createObjectStore('drafts', { keyPath: 'id' }).createIndex('owner', 'owner');
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction('drafts', mode);
      const req = work(tx.objectStore('drafts'));
      tx.oncomplete = () => resolve(req.result);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

export function list(user: User): Promise<Draft[]> {
  return transaction('readonly', (store) => store.index('owner').getAll(owner(user)));
}
export function keep(draft: Draft) {
  return transaction('readwrite', (store) => store.put(draft));
}
// A recovery window must never delete newer work from the originating tab.
export function forget(draft: Draft) {
  return transaction('readwrite', (store) => {
    const req = store.get(draft.id);
    req.onsuccess = () => {
      if (req.result?.token === draft.token && req.result.owner === draft.owner)
        store.delete(draft.id);
    };
    return req;
  });
}
