import { Gallery } from './Gallery';
import { format } from './calendarDates';
import { PasswordChange } from './PasswordChange';
import { changeLoginPassword } from './api';
import { Notifications, useNotifications } from './Notifications';
import { ProfileButton, type AccountProfile } from './Profile';
import { publish, publicRefs, type ImageRef } from './images';
import { useLayoutEffect, useState, useRef } from 'preact/hooks';
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  CloudCheck,
  CloudUpload,
  Download,
  FileText,
  HardDrive,
  Images,
  LockKeyhole,
  LogOut,
  SlidersHorizontal,
  Upload,
} from 'lucide-preact';
import type { Book } from './database';
import { readBackup } from './backup';
import type { Secret } from './crypto';
import { owner, type Draft } from './cache';
import type { User } from './api';
import type { PageState } from './pages';
import { Sync } from './sync';
import { Fields } from './journal/Fields';
import { Notes } from './notes/Notes';
import { linkedNote } from './References';
import { Journal } from './journal/Journal';
import {
  backupFile,
  Brand,
  LicenseLinks,
  message,
  Password,
  password,
  UpdateNotice,
} from './common';
import { useWorkspaceHistory, type Route } from './workspaceHistory';
import type { MarkdownMode } from './editor/MarkdownTabs';

export type Vault = {
  book: Book;
  secret: Secret;
  revision: number;
  draft?: Draft;
  restored?: boolean;
  scan?: boolean;
  previousImages?: ImageRef[];
  initial?: PageState;
  resume?: Route;
};
type Props = {
  expired: boolean;
  account: AccountProfile;
  vault: Vault;
  user: User;
  csrf: string;
  updateAvailable: boolean;
  leave: (logout: boolean, broadcast: boolean, resume?: Route) => void;
  replace: (v: Vault) => void;
};
const pages = {
  Tagebuch: BookOpen,
  Notizen: FileText,
  Kalender: CalendarDays,
  Bilder: Images,
  Felder: SlidersHorizontal,
  Sicherung: HardDrive,
};
type Page = keyof typeof pages;

export function Workspace({
  expired,
  account,
  vault,
  user,
  csrf,
  leave: closeWorkspace,
  replace,
  updateAvailable,
}: Props) {
  const notices = useNotifications();
  const [scan] = useState(() => new AbortController());
  const [shield, cover] = useState(false);
  const locking = useRef(false);
  const [rescue, setRescue] = useState<Awaited<ReturnType<Sync['backup']>>>();
  const { book, secret } = vault;
  const [sync] = useState(
    () =>
      new Sync(
        book,
        secret,
        owner(user),
        csrf,
        vault.revision,
        vault.draft,
        vault.initial,
        vault.previousImages,
      ),
  );
  const nav = useWorkspaceHistory(book, vault.resume);
  const { page, day, noteId } = nav.route;
  const [large, enlarge] = useState(vault.resume?.large ?? false);
  useLayoutEffect(() => {
    if (nav.restored) enlarge(false);
  }, [nav.restored]);
  function leave(logout: boolean, broadcast = true) {
    const { page, day, month, dayMode } = nav.current();
    const view = page === 'Notizen' ? { ...nav.current() } : { page, day, month, dayMode, large };
    closeWorkspace(logout, broadcast, logout ? undefined : view);
  }
  function navigate(next: Page) {
    enlarge(false);
    const current = nav.current();
    const id =
      next === 'Notizen'
        ? (current.noteId ?? book.recentNote() ?? book.notes()[0]?.id)
        : current.noteId;
    nav.navigate({
      ...current,
      page: next,
      noteId: id,
      noteMode: next === 'Notizen' ? undefined : current.noteMode,
    });
  }
  function chooseNote(id: number, mode: MarkdownMode, linked = false) {
    enlarge(false);
    nav.navigate(
      { ...nav.current(), page: 'Notizen', noteId: id, noteMode: mode },
      linked ? 'detail-link' : 'standard',
    );
  }
  function openDay(day: string, linked = true) {
    enlarge(false);
    nav.navigate(
      { ...nav.current(), page: 'Tagebuch', day, month: undefined },
      linked ? 'detail-link' : 'standard',
    );
    window.scrollTo(0, 0);
  }
  const [focus, search] = useState(0);
  const [status, update] = useState(sync.status);
  const [busy, block] = useState(false);
  const [error, fail] = useState('');
  const [rejectedText, showRejected] = useState<string>();
  useLayoutEffect(() => {
    book.changed = () => {
      scan.abort();
      sync.change();
    };
    book.rejected = (reason, text) => {
      if (text) showRejected(text);
      fail(reason);
      update(sync.status);
      window.scrollTo(0, 0);
    };
    sync.notify = () => update(sync.status);
    if (vault.scan && book.images().length) {
      const task = notices.show(
        { title: 'Bildverweise prüfen', action: { label: 'Abbrechen', run: () => scan.abort() } },
        500,
      );
      void book
        .pruneImages(scan.signal, task.progress)
        .then((changed) => {
          if (changed) void sync.flush();
        })
        .catch(() => {
          if (!scan.signal.aborted)
            notices.show({
              title: 'Bildprüfung ausgesetzt',
              kind: 'warning',
              detail: 'Beim nächsten Entsperren wird die Prüfung wiederholt.',
            });
        })
        .finally(task.close);
    }
    if (!vault.revision || vault.draft || vault.restored) {
      sync.change();
      void sync.flush();
    }
    function key(e: KeyboardEvent) {
      if (
        (e.ctrlKey || e.metaKey) &&
        e.key.toLowerCase() === 'k' &&
        !document.querySelector('.workspace[inert], dialog[open]')
      ) {
        e.preventDefault();
        navigate('Notizen');
        search((i) => i + 1);
      }
    }
    function warn(e: BeforeUnloadEvent) {
      if (!sync.status.clean && !sync.status.local) {
        e.preventDefault();
        e.returnValue = true;
      }
    }
    function hide() {
      if (document.hidden) void sync.flush();
    }
    function retry() {
      void sync.flush(true);
    }
    window.addEventListener('keydown', key);
    window.addEventListener('beforeunload', warn);
    window.addEventListener('online', retry);
    document.addEventListener('visibilitychange', hide);
    return () => {
      window.removeEventListener('keydown', key);
      window.removeEventListener('beforeunload', warn);
      window.removeEventListener('online', retry);
      document.removeEventListener('visibilitychange', hide);
      scan.abort();
      sync.close();
    };
  }, [sync]);

  function lock() {
    scan.abort();
    locking.current = true;
    fail('');
    showRejected(undefined);
    cover(true);
  }
  useLayoutEffect(() => {
    if (expired) lock();
  }, [expired]);

  // Cover immediately, even when a write or network request is still in flight.
  useLayoutEffect(() => {
    const seconds = Number(document.getElementById('app')?.dataset.vaultIdle);
    const timeout =
      (Number.isInteger(seconds) && seconds > 0 && seconds <= 2592000 ? seconds : 600) * 1000;
    let deadline = Date.now() + timeout;
    let timer: number;
    const channel = new BroadcastChannel('diary-lock');
    function check(event?: Event) {
      if (locking.current) return;
      if (Date.now() >= deadline || event?.type === 'message') {
        lock();
        return;
      }
      if (event?.isTrusted && ['keydown', 'pointerdown', 'input', 'wheel'].includes(event.type)) {
        deadline = Date.now() + timeout;
      }
      clearTimeout(timer);
      timer = window.setTimeout(check, Math.min(deadline - Date.now(), 2147483647));
    }
    const events = ['keydown', 'pointerdown', 'input', 'wheel', 'focus', 'pageshow'];
    events.forEach((name) => window.addEventListener(name, check, true));
    document.addEventListener('visibilitychange', check);
    channel.onmessage = check;
    check();
    return () => {
      clearTimeout(timer);
      events.forEach((name) => window.removeEventListener(name, check, true));
      document.removeEventListener('visibilitychange', check);
      channel.close();
    };
  }, []);
  useLayoutEffect(() => {
    if (!shield || busy || rescue) return;
    let active = true;
    void (async () => {
      const result = await sync.flush(true);
      if (!active) return;
      if (result.clean || result.local) leave(false, false);
      else {
        const bytes = await sync.backup();
        if (active) {
          sync.close();
          setRescue(bytes);
        }
      }
    })().catch(() => fail('Sicherung fehlgeschlagen. Tab offen lassen und erneut versuchen.'));
    return () => {
      active = false;
    };
  }, [shield, busy, rescue]);

  async function run(action: () => Promise<void>) {
    if (busy) return;
    scan.abort();
    block(true);
    fail('');
    try {
      await action();
    } catch (e) {
      fail(message(e));
    } finally {
      block(false);
    }
  }
  async function backup() {
    const task = notices.show({ title: 'Backup erstellen' }, 500);
    try {
      backupFile(await sync.backup(task.progress));
    } finally {
      task.close();
    }
  }
  function reload() {
    if (
      !confirm(
        'Änderungen synchronisieren und neu laden? Der Tresor wird gesperrt. Offene Formularentwürfe gehen verloren.',
      )
    )
      return;
    void run(async () => {
      const result = await sync.flush(true);
      if (result.clean && !locking.current) location.reload();
    });
  }
  function exit(logout: boolean) {
    void run(async () => {
      const result = await sync.flush(true);
      if (!result.clean) {
        if (!result.local) {
          await backup();
          if (
            !confirm(
              'Weder Upload noch lokaler Speicher verfügbar. Nur schließen, wenn du den Backup-Download geprüft hast. Jetzt schließen?',
            )
          )
            return;
        } else if (
          !confirm(
            'Upload nicht bestätigt. Der verschlüsselte Stand bleibt in diesem Browser zur Wiederherstellung. Trotzdem schließen?',
          )
        )
          return;
      }
      leave(logout);
    });
  }
  function restore(form: HTMLFormElement) {
    const file = form.querySelector<HTMLInputElement>('input[type=file]')!.files?.[0];
    if (!file) return;
    const pass = password(form);
    form.reset();
    void run(async () => {
      const restored = await readBackup(file, pass);
      let adopted = false;
      try {
        if (!(await sync.flush(true)).clean)
          throw Error('Zuerst den aktuellen Stand synchronisieren.');
        if (
          !confirm(
            'Geprüftes Backup einspielen? Alle Notizen, Felder und Einträge werden ersetzt. Das aktuelle Tresor-Passwort bleibt gültig.',
          )
        )
          return;
        await backup();
        if (locking.current) return;
        await publish(csrf, restored.images(), restored.pending);
        restored.copies = restored.pending;
        restored.pending = [];
        if (locking.current) return;
        adopted = true;
        replace({
          book: restored,
          secret: sync.currentSecret,
          revision: sync.base,
          restored: true,
          previousImages: publicRefs(book.images()),
        });
      } finally {
        if (!adopted) restored.close();
      }
    });
  }

  if (shield)
    return (
      <main class="auth">
        <section class="panel stack">
          <h1>Tresor gesperrt</h1>
          {rescue ? (
            <>
              <p role="alert">
                Änderungen sind nur in diesem Tab verfügbar. Lade vor dem Schließen das
                verschlüsselte Backup herunter.
              </p>
              <button onClick={() => backupFile(rescue)}>Backup herunterladen</button>
              <button
                onClick={() => {
                  if (confirm('Backup gesichert? Ungesicherte Änderungen gehen verloren.'))
                    leave(false, false);
                }}
              >
                Zur Anmeldung
              </button>
            </>
          ) : error ? (
            <>
              <p role="alert">{error}</p>
              <button onClick={() => run(async () => {})}>Erneut versuchen</button>
            </>
          ) : (
            <p>Änderungen werden gesichert …</p>
          )}
        </section>
      </main>
    );
  return (
    <>
      <Notifications {...notices} />
      <div class="workspace" inert={busy} aria-busy={busy} onInputCapture={() => fail('')}>
        <aside>
          <Brand />
          <nav>
            {(Object.keys(pages) as Page[]).map((name) => {
              const Icon = pages[name];
              return (
                <button
                  aria-current={page === name ? 'page' : undefined}
                  onClick={() => navigate(name)}
                >
                  <Icon />
                  {name}
                  {name === 'Tagebuch' && large && (
                    <small aria-hidden="true">
                      {format(day, { day: '2-digit', month: '2-digit', year: 'numeric' })}
                    </small>
                  )}
                </button>
              );
            })}
          </nav>
          <div class="account">
            <ProfileButton account={account} />
            <span class="grow" title={user.username}>
              {user.username}
            </span>
            <button class="icon" aria-label="Abmelden" onClick={() => exit(true)}>
              <LogOut />
            </button>
          </div>
          <span class="status" role="status">
            {status.clean ? <CloudCheck /> : <CloudUpload />}
            {status.label}
          </span>
          <button class="lock" onClick={() => exit(false)} aria-label="Sperren">
            <LockKeyhole />
            <span>Sperren</span>
          </button>
        </aside>
        <main>
          {nav.back && (
            <div class="workspace-back">
              <button type="button" class="plain" onClick={() => history.back()}>
                <ArrowLeft />
                Zurück
              </button>
            </div>
          )}
          {page !== 'Tagebuch' && page !== 'Kalender' && (
            <header class="row">
              <h1>{page}</h1>
            </header>
          )}
          {updateAvailable && <UpdateNotice reload={reload} />}
          {book.nearlyFull && (
            <p class="muted">
              Tresor zu mindestens 90 % belegt. Bitte bald ein Backup sichern und Platz schaffen.
            </p>
          )}
          {rejectedText && (
            <div class="stack panel">
              <label>
                Abgewiesener Text zum Kopieren (fehlt im Backup und verfällt beim Sperren)
                <textarea
                  readOnly
                  autoComplete="off"
                  spellcheck={false}
                  rows={3}
                  value={rejectedText}
                />
              </label>
              <button onClick={() => showRejected(undefined)}>Abgewiesenen Text verwerfen</button>
            </div>
          )}
          {(error || status.error) && (
            <div role="alert" class="alert">
              {error || status.error}
              <div class="row wrap">
                {status.error && !status.conflict && (
                  <button
                    onClick={() =>
                      run(async () => {
                        await sync.flush(true);
                      })
                    }
                  >
                    Erneut versuchen
                  </button>
                )}
                <button onClick={() => run(backup)}>Backup exportieren</button>
                {status.error && (
                  <button onClick={() => exit(false)}>
                    {status.conflict ? 'Serverstand laden' : 'Zur Anmeldung'}
                  </button>
                )}
              </div>
            </div>
          )}
          {(page === 'Tagebuch' || page === 'Kalender') && (
            <Journal
              large={large}
              enlarge={enlarge}
              overview={page === 'Kalender'}
              chooseNote={(id) => chooseNote(id, account.value.defaultEditor, true)}
              showCalendar={() => navigate('Kalender')}
              writeDay={() => openDay(nav.current().day)}
              book={book}
              csrf={csrf}
              day={day}
              month={nav.route.month ?? day.slice(0, 7)}
              browse={(month) => nav.navigate({ ...nav.current(), month }, 'replace')}
              select={(day) => nav.navigate({ ...nav.current(), day, month: undefined }, 'replace')}
              openDay={openDay}
              account={account}
              defaultEditor={account.value.defaultEditor}
              readOlderEntries={account.value.readOlderEntries}
              initialMode={nav.route.dayMode}
              rememberMode={nav.rememberDayMode}
              openNote={(target) => {
                const note = linkedNote(book.notes(), target);
                if (note) chooseNote(note.id, account.value.defaultEditor, true);
              }}
              notes={() => navigate('Notizen')}
              fields={() => navigate('Felder')}
            />
          )}
          {page === 'Notizen' && (
            <Notes
              key={nav.restored}
              account={account}
              csrf={csrf}
              book={book}
              focus={focus}
              id={noteId}
              choose={chooseNote}
              openDay={openDay}
              initialMode={nav.route.noteMode}
              initialFolded={nav.route.noteFolded}
              rememberNote={nav.rememberNote}
            />
          )}
          {page === 'Bilder' && (
            <Gallery
              book={book}
              csrf={csrf}
              note={(id) => chooseNote(id, account.value.defaultEditor)}
              openDay={(day) => openDay(day, false)}
            />
          )}
          {page === 'Felder' && <Fields book={book} />}
          {page === 'Sicherung' && (
            <section class="panel stack">
              <h2>Verschlüsseltes Backup</h2>
              <p>
                Enthält alle Notizen, Bildanhänge, Tagesnotizen, Felder und Antworten. Bewahre die
                Datei getrennt vom Tresor-Passwort auf.
              </p>
              {book.images().length > 0 && (
                <small>
                  Bilder ohne Verweis bleiben bis zum nächsten regulären Entsperren im Tresor.
                  Sichere sie bei Bedarf vorher.
                </small>
              )}
              <button class="primary" onClick={() => run(backup)}>
                <Download />
                Backup herunterladen
              </button>
              <hr />
              <h2>Wiederherstellen</h2>
              <p>
                Vor dem Ersetzen wird der aktuelle Stand als Backup heruntergeladen. Dein jetziges
                Tresor-Passwort bleibt erhalten.
              </p>
              <form
                autoComplete="off"
                class="stack"
                onSubmit={(e) => {
                  e.preventDefault();
                  restore(e.currentTarget);
                }}
              >
                <label>
                  Backup-Datei
                  <input type="file" required accept=".diary" />
                </label>
                <Password label="Passwort des Backups" />
                <button>
                  <Upload />
                  Backup prüfen
                </button>
              </form>
              <h2>Passwörter</h2>
              <PasswordChange
                kind="Login"
                change={(old, next) =>
                  run(async () => {
                    await changeLoginPassword(csrf, old, next);
                    notices.show({ kind: 'success', title: 'Login-Passwort geändert' });
                  })
                }
              />
              <PasswordChange
                kind="Tresor"
                change={(old, next) =>
                  run(async () => {
                    await sync.changePassword(old, next);
                    notices.show({ kind: 'success', title: 'Tresor-Passwort geändert' });
                  })
                }
              />
              <LicenseLinks />
            </section>
          )}
          {page === 'Tagebuch' && (
            <footer>
              ← → Tag wechseln · ↑ ↓ Woche wechseln &nbsp; · &nbsp; Umschalt + ← → Monat wechseln
              &nbsp; · &nbsp; H Heute &nbsp; · &nbsp; Strg / ⌘ + K Suche
            </footer>
          )}
        </main>
      </div>
    </>
  );
}
