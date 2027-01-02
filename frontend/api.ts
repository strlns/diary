import { englishKey, l } from './i18n.ts';
import type { HeadingFont, HeadingGap, MarkdownFont, WritingFont } from './typography';
import { patch } from './pages';
import type { Bytes } from './crypto';

export type User = { id: number; username: string };
export type Session = { user: User | null; csrf: string; remainingSeconds?: number };
export type Snapshot = { revision: number; bytes: Bytes };

export class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

// Only failures from our authenticated JSON API invalidate the matching login.
const sessions = new EventTarget();
export function onExpired(csrf: string, expire: () => void) {
  const listener = (event: Event) => {
    if ((event as CustomEvent).detail === csrf) expire();
  };
  sessions.addEventListener('expired', listener);
  return () => sessions.removeEventListener('expired', listener);
}

async function request(path: string, csrf?: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  if (csrf) headers.set('X-CSRF-Token', csrf);
  let response: Response;
  try {
    response = await fetch('./api/' + path, {
      ...init,
      headers,
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(init.body instanceof Uint8Array ? 180000 : 30000),
    });
  } catch {
    throw Error(l('Can’t reach the server. Check your connection and try again.'));
  }
  if (response.status === 413 && path === 'vault' && csrf && init.body instanceof Uint8Array) {
    // A proxy can reject a large request before PHP sees it. Never forward its body or error text.
    if (!response.headers.has('X-Diary-Upload-Error')) {
      void request('upload-limit', csrf, { method: 'POST' }).catch(() => {});
    }
    throw new HttpError(
      413,
      l('Upload too large for the server (HTTP 413). Export a backup and check the size limit.'),
    );
  }
  if (!response.ok) {
    const data = await response.json().catch(() => null);
    if (
      csrf &&
      path !== 'login' &&
      typeof data?.error === 'string' &&
      [401, 403].includes(response.status)
    ) {
      sessions.dispatchEvent(new CustomEvent('expired', { detail: csrf }));
    }
    throw new HttpError(
      response.status,
      typeof data?.error === 'string'
        ? l(englishKey(data.error))
        : l('Server error (') + response.status + ')',
    );
  }
  return response;
}

export async function session(): Promise<Session> {
  return (await request('session')).json();
}
export async function login(csrf: string, username: string, password: string): Promise<Session> {
  return (
    await request('login', csrf, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    })
  ).json();
}
export async function logout(csrf: string) {
  await request('logout', csrf, { method: 'POST' });
}
export async function download(csrf: string, metadataOnly = false): Promise<Snapshot> {
  const response = await request('vault', csrf, { method: metadataOnly ? 'HEAD' : 'GET' });
  const rev = response.headers.get('X-Vault-Revision');
  if (!rev || !/^\d+$/.test(rev) || (response.status === 204) !== (Number(rev) === 0)) {
    throw Error(l('Invalid server response.'));
  }
  return { revision: Number(rev), bytes: new Uint8Array(await response.arrayBuffer()) };
}
export async function stageImages(csrf: string, refs: string) {
  const result = await request('image-changes', csrf, {
    method: 'POST',
    body: refs,
    headers: { 'Content-Type': 'application/json' },
  });
  return (await result.json()).digest;
}
export async function upload(
  csrf: string,
  { revision, bytes }: Snapshot,
  base: Bytes | undefined,
  changes: string,
) {
  const delta = patch(base, bytes);
  const response = await request('vault', csrf, {
    method: delta ? 'PATCH' : 'PUT',
    body: delta ?? bytes,
    headers: {
      'If-Match': String(revision),
      'X-Diary-Images': changes,
      'Content-Type': 'application/octet-stream',
    },
  });
  const result = await response.json();
  if (result.revision !== revision + 1) throw Error(l('Upload unconfirmed.'));
  return result.revision as number;
}

export async function attachment(csrf: string, id: string, body?: Bytes) {
  if (!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(id))
    throw Error(l('Invalid image ID.'));
  const response = await request(
    'attachments/' + id,
    csrf,
    body
      ? {
          method: 'PUT',
          body,
          headers: { 'Content-Type': 'application/octet-stream', 'X-Diary-Images': 'v2' },
        }
      : {},
  );
  if (body && response.status !== 204) throw Error(l('Image upload unconfirmed.'));
  if (Number(response.headers.get('Content-Length')) > 4194304) throw Error(l('Image too large.'));
  return new Uint8Array(await response.arrayBuffer());
}

export type Scheme =
  'indigo' | 'mint' | 'berry' | 'amber' | 'ocean' | 'lilac' | 'coral' | 'lime' | 'sand' | 'ice';
export type Profile = {
  revision: number;
  art:
    | 'lake'
    | 'dawn'
    | 'aurora'
    | 'coast'
    | 'desert'
    | 'forest'
    | 'peaks'
    | 'orbit'
    | 'photo'
    | 'color';
  color?: string;
  gradient?: boolean;
  endColor?: string;
  angle?: number;
  headingFont: HeadingFont;
  textHeadingFont: HeadingFont;
  headingGap: HeadingGap;
  accentBold?: boolean;
  font?: WritingFont;
  markdownFont?: MarkdownFont;
  defaultEditor: 'visual' | 'source';
  readOlderEntries: boolean;
  pasteMode?: 'ask' | 'plain' | 'formatted';
  autoLists: boolean;
  tabMode: 'cursor' | 'line';
  scheme: Scheme | 'auto';
  photo: string | null;
};
export async function profile(csrf: string): Promise<Profile> {
  return (await request('profile', csrf)).json();
}
export async function saveProfile(
  csrf: string,
  value: Profile,
  previous: Profile,
): Promise<Profile> {
  const response = await request('profile', csrf, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...value,
      photo: value.photo === previous.photo ? undefined : value.photo,
    }),
  });
  return { ...value, revision: (await response.json()).revision };
}

export async function changeLoginPassword(csrf: string, old: string, next: string) {
  const result = await request('password', csrf, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ old, next }),
  });
  if (!(await result.json()).ok) throw Error(l('Login change unconfirmed.'));
}
