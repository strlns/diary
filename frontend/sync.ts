import { bundle } from './backup';
import { imageChanges, publicRefs, publish, type ImageRef } from './images';
import { download, upload, stageImages, HttpError } from './api';
import { forget, keep, type Draft } from './cache';
import { sealPages, type PageState } from './pages';
import { derive, unseal, seal, type Secret, type Bytes } from './crypto';
import type { Book } from './database';

export type Status = {
  label: string;
  error: string;
  conflict: boolean;
  clean: boolean;
  local: boolean;
};
type Saved = { draft: Draft; generation: number };
export function same(a: Uint8Array, b: Uint8Array) {
  return a.length === b.length && a.every((byte, i) => byte === b[i]);
}

// One writer per tab. Local checkpoints continue even during a slow upload.
export class Sync {
  private id = crypto.randomUUID();
  private generation = 0;
  private confirmed = 0;
  private cached = 0;
  private ready?: Saved;
  private writing?: Promise<void>;
  private sending?: Promise<void>;
  private timer?: number;
  private idleTimer?: number;
  private deadlineTimer?: number;
  private dueGeneration = 0;
  private error = '';
  private conflict = false;
  private closed = false;
  private book: Book;
  private secret: Secret;
  private owner: string;
  private csrf: string;
  private revision: number;
  private recovered?: Draft;
  private previous?: PageState;
  private server?: Bytes;
  private baseImages: ImageRef[];
  notify = () => {};

  constructor(
    book: Book,
    secret: Secret,
    owner: string,
    csrf: string,
    revision: number,
    recovered?: Draft,
    initial?: PageState,
    previousImages?: ImageRef[],
  ) {
    this.book = book;
    this.secret = secret;
    this.owner = owner;
    this.csrf = csrf;
    this.revision = revision;
    this.recovered = recovered;
    if (recovered) book.pending = [...(recovered.pending ?? [])];
    // A restore reactivates every imported file, including IDs shared with the old vault.
    const current = publicRefs(book.images());
    const imported = new Set(current.map((i) => i.id));
    this.baseImages = previousImages
      ? previousImages.filter((i) => !imported.has(i.id))
      : recovered
        ? (recovered.baseImages ?? current.filter((i) => !book.pending.some((p) => p.id === i.id)))
        : initial
          ? current
          : [];
    this.previous = initial;
    this.server = initial?.bytes;
  }

  get currentSecret() {
    return this.secret;
  }

  async changePassword(old: string, next: string) {
    if (!(await this.flush(true)).clean) throw Error('Zuerst den aktuellen Stand synchronisieren.');
    // Check the active key locally, including after opening a recovery copy.
    await unseal(await seal(this.secret, new Uint8Array(4096)), old);
    const secret = await derive(next);
    if (this.closed || !this.status.clean) throw Error('Stand geändert. Bitte erneut versuchen.');
    this.secret = secret;
    this.previous = undefined;
    this.server = undefined;
    this.change();
    if (!(await this.flush()).clean) {
      throw Error(
        'Wechsel nicht bestätigt. Dieser Tab verwendet bereits das neue Tresor-Passwort. Beide Passwörter aufbewahren und Backup exportieren.',
      );
    }
  }

  get base() {
    return this.revision;
  }

  get status(): Status {
    const clean = this.confirmed === this.generation;
    const local = !clean && this.cached === this.generation;
    const label = clean ? 'Synchronisiert' : local ? 'Lokal verschlüsselt' : 'Änderungen offen';
    return { label, clean, local, error: this.error, conflict: this.conflict };
  }

  change = () => {
    this.generation++;
    this.notify();
    clearTimeout(this.idleTimer);
    this.idleTimer = window.setTimeout(this.requestUpload, 2000);
    this.deadlineTimer ??= window.setTimeout(this.requestUpload, 10000);
    if (!this.timer) this.timer = window.setTimeout(this.checkpoint, 250);
  };

  private clearUploadTimers() {
    clearTimeout(this.idleTimer);
    clearTimeout(this.deadlineTimer);
    this.idleTimer = this.deadlineTimer = undefined;
  }

  // Latch the requested generation even if encryption or a previous upload is still running.
  private requestUpload = () => {
    this.clearUploadTimers();
    this.dueGeneration = this.generation;
    return this.checkpoint();
  };

  async backup(progress?: (done: number, total: number) => void) {
    const images = this.book.images();
    const pending = [...this.book.copies];
    return bundle(
      this.csrf,
      await seal(this.secret, this.book.snapshot()),
      images,
      pending,
      progress,
    );
  }

  private checkpoint = () => {
    clearTimeout(this.timer);
    this.timer = undefined;
    if (this.writing) return this.writing;
    if (this.closed || this.status.clean) return;
    if (this.ready?.generation === this.generation) {
      this.pump();
      return;
    }
    this.writing = this.capture()
      .catch(() => {
        this.error = 'Verschlüsselung fehlgeschlagen. Bitte erneut versuchen.';
      })
      .finally(() => {
        this.writing = undefined;
        this.notify();
        this.pump();
      });
    return this.writing;
  };

  private async capture() {
    do {
      const generation = this.generation;
      const images = publicRefs(this.book.images());
      const pending = [...this.book.pending];
      // Keep local bytes for unconfirmed additions only. A large restore should
      // not be copied back into IndexedDB with every later text edit.
      const confirmed = new Set(this.baseImages.map((i) => i.id));
      const copies = this.book.copies.filter((i) => !confirmed.has(i.id));
      const plain = this.book.snapshot();
      // Keep support for legacy backups within a few pages of the 32 MiB limit.
      const bytes =
        plain.length / 4096 > 8136
          ? await seal(this.secret, plain)
          : await sealPages(this.secret, plain, this.previous);
      this.previous = { bytes, plain };
      const draft = {
        id: this.id,
        owner: this.owner,
        time: Date.now(),
        token: crypto.randomUUID(),
        revision: this.revision,
        bytes,
        images,
        baseImages: this.baseImages,
        pending,
        copies,
      };
      try {
        await keep(draft);
        this.cached = generation;
      } catch {
        // New images must have a local retry copy before publishing.
        this.cached = 0;
        if (pending.length) {
          this.error = 'Bild nicht lokal gesichert. Speicherplatz prüfen oder Backup exportieren.';
          return;
        }
      }
      this.ready = { draft, generation };
      this.notify();
      this.pump();
    } while (this.ready.generation !== this.generation);
  }

  private pump() {
    if (this.closed || this.error || this.sending || !this.ready) return;
    if (this.dueGeneration <= this.confirmed || this.ready.generation < this.dueGeneration) return;
    // A newer checkpoint can cover the pending request while the network was busy.
    if (this.ready.generation === this.generation) this.clearUploadTimers();
    this.sending = this.send(this.ready)
      .catch((e: unknown) => {
        this.conflict = e instanceof HttpError && e.status === 409;
        this.error = e instanceof Error ? e.message : 'Upload fehlgeschlagen.';
        if (!this.cached) this.error += ' Kein lokaler Speicher verfügbar. Backup herunterladen!';
      })
      .finally(() => {
        this.sending = undefined;
        this.notify();
        this.pump();
      });
  }

  private async send({ draft, generation }: Saved) {
    // A more recent checkpoint may include the same image as an in-flight
    // generation. Keep its durable copy for recovery, skip confirmed uploads.
    const pending = (draft.pending ?? []).filter((image) => this.book.pending.includes(image));
    if (pending.length) await publish(this.csrf, this.book.images(), pending);
    const images = draft.images ?? [];
    const changes = await imageChanges(this.baseImages, images);
    if (changes && (await stageImages(this.csrf, changes.body)) !== changes.hash) {
      throw Error('Bildänderungen nicht bestätigt.');
    }
    try {
      this.revision = await upload(
        this.csrf,
        { bytes: draft.bytes, revision: this.revision },
        this.server,
        changes?.hash ?? 'unchanged',
      );
    } catch (e) {
      // A lost response can mean a committed upload. Only acknowledge identical bytes.
      if (e instanceof HttpError && e.status === 409) {
        const server = await download(this.csrf);
        if (!same(server.bytes, draft.bytes)) throw e;
        this.revision = server.revision;
      } else throw e;
    }
    this.baseImages = images;
    this.server = draft.bytes;
    this.confirmed = generation;
    this.book.pending = this.book.pending.filter((image) => !pending.includes(image));
    await forget(draft).catch(() => {});
    if (this.recovered) {
      await forget(this.recovered).catch(() => {});
      this.recovered = undefined;
    }
  }

  async flush(retry = false) {
    if (retry && !this.conflict) this.error = '';
    await this.requestUpload();
    while (this.sending || this.writing) await (this.writing ?? this.sending);
    return this.status;
  }

  close() {
    if (this.closed) return;
    this.closed = true;
    this.clearUploadTimers();
    clearTimeout(this.timer);
    this.notify = () => {};
    this.book.close();
  }
}
