import { publish } from './images';
import { render } from 'preact';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { ArrowRight, LockKeyhole, LogOut, Upload, UserRound } from 'lucide-preact';
import * as api from './api';
import { forget, list, type Draft } from './cache';
import { same } from './sync';
import { derive, unseal } from './crypto';
import { readBackup, bundle } from './backup';
import { openDatabase } from './database';
import { Workspace, type Vault } from './Workspace';
import type { Route } from './workspaceHistory';
import { useUpdateAvailable } from './release';
import {
  backupFile,
  Brand,
  LicenseLinks,
  message,
  password,
  Password,
  UpdateNotice,
} from './common';
import { Artwork, ProfileButton, useProfile } from './Profile';
import { HelpPage } from './editor/EditorHelp';
import { installDialogFallback } from './dialogs';
import { installTooltips } from './tooltips';
import './styles.css';
import './workspace.css';
import './appearance.css';

function LockInfo() {
  const [visible, show] = useState(false);
  return (
    <div class="info">
      <button
        class="icon"
        type="button"
        aria-label="Wie ist mein Tresor geschützt?"
        aria-describedby="privacy"
        aria-expanded={visible}
        onFocus={() => show(true)}
        onBlur={() => show(false)}
        onMouseEnter={() => show(true)}
        onMouseLeave={() => show(false)}
        onClick={() => show(true)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') show(false);
        }}
      >
        <LockKeyhole />
      </button>
      <span role="tooltip" id="privacy" hidden={!visible}>
        Dein Login öffnet das Konto. Erst dein separates Tresor-Passwort entschlüsselt die Inhalte
        im Browser. Der Server sieht verschlüsselte Seiten, ihre Größe und wann sie sich ändern.
      </span>
    </div>
  );
}

// /session checks both login limits without extending the idle timeout.
function useLockedSession(session: api.Session | undefined, expire: (csrf: string) => void) {
  const [checking, setChecking] = useState(false);
  useLayoutEffect(() => {
    if (!session?.user) return;
    const { csrf, user } = session;
    let stopped = false;
    let pending = false;
    let timer: number;
    function schedule(seconds = 60) {
      clearTimeout(timer);
      timer = window.setTimeout(check, Math.min(Math.max(1, seconds) * 1000, 2147483647));
    }
    async function check() {
      if (document.hidden || pending) return;
      pending = true;
      setChecking(true);
      try {
        const next = await api.session();
        if (stopped) return;
        if (next.csrf !== csrf || next.user?.id !== user.id) expire(csrf);
        else schedule(next.remainingSeconds);
      } catch {
        // A network failure is no evidence of logout. Retry when back online.
        if (!stopped) schedule();
      } finally {
        pending = false;
        if (!stopped) setChecking(false);
      }
    }
    schedule(session.remainingSeconds);
    document.addEventListener('visibilitychange', check);
    const events = ['focus', 'pageshow', 'online'];
    events.forEach((name) => window.addEventListener(name, check));
    return () => {
      stopped = true;
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', check);
      events.forEach((name) => window.removeEventListener(name, check));
      setChecking(false);
    };
  }, [session, expire]);
  return checking;
}

function App() {
  const updateAvailable = useUpdateAvailable();
  const [session, setSession] = useState<api.Session>();
  const [vault, open] = useState<Vault>();
  // One view per tab and login, without retaining the workspace, its history or its book.
  const locked = useRef<{ userId: number; csrf: string; route: Route }>();
  const [key, remount] = useState(0);
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [draft, choose] = useState<Draft>();
  const [importMode, setImportMode] = useState(false);
  const [exists, setExists] = useState<boolean>();
  const [error, fail] = useState('');
  const [cacheWarning, warn] = useState(false);
  const [busy, block] = useState(false);
  const [expired, expire] = useState<string>();
  const user = session?.user;
  useLayoutEffect(() => {
    if (user && session) return api.onExpired(session.csrf, () => expire(session.csrf));
  }, [session]);
  useEffect(() => {
    if (!vault && !busy && expired && expired === session?.csrf) {
      expire(undefined);
      setSession(undefined);
      void run(() => load());
    }
  }, [expired, busy, vault, session]);
  const account = useProfile(user ? session?.csrf : undefined);
  const create = user && exists === false && !draft;

  const importing = create && importMode;

  async function load(next?: api.Session) {
    if (!window.isSecureContext || !crypto.subtle)
      throw Error('Für die Verschlüsselung ist HTTPS oder localhost erforderlich.');
    const state = next ?? (await api.session());
    if (locked.current?.userId !== state.user?.id || locked.current?.csrf !== state.csrf)
      locked.current = undefined;
    setImportMode(false);
    setSession(state);
    choose(undefined);
    setDrafts([]);
    setExists(undefined);
    if (state.user) {
      warn(false);
      const local = await list(state.user).catch(() => {
        warn(true);
        return [];
      });
      setDrafts(local);
      const server = await api.download(state.csrf, true);
      setExists(server.revision > 0);
    }
  }
  async function run(action: () => Promise<void>) {
    block(true);
    fail('');
    try {
      await action();
    } catch (e) {
      if (
        e instanceof api.HttpError &&
        (e.status === 403 || e.status === 409 || (e.status === 401 && user))
      ) {
        try {
          await load();
        } catch (error) {
          setSession(undefined);
          fail(message(error));
          return;
        }
        if (user && e.status !== 409) return;
      }
      fail(message(e));
    } finally {
      block(false);
    }
  }
  useEffect(() => {
    void run(() => load());
  }, []);
  useEffect(() => {
    if (vault) return;
    const channel = new BroadcastChannel('diary-lock');
    channel.onmessage = () => {
      void run(() => load());
    };
    return () => channel.close();
  }, [vault]);
  function leave(logout: boolean, broadcast = true, route?: Route) {
    locked.current =
      !logout && route && user && session
        ? { userId: user.id, csrf: session.csrf, route }
        : undefined;
    open(undefined);
    setExists(undefined);
    void run(async () => {
      if (logout) await api.logout(session!.csrf);
      if (broadcast) {
        const channel = new BroadcastChannel('diary-lock');
        channel.postMessage('lock');
        channel.close();
      }
      await load();
    });
  }
  async function submit(form: HTMLFormElement) {
    const pass = user ? password(form) : String(new FormData(form).get('password'));
    if (!user) {
      const name = String(new FormData(form).get('username'));
      await load(await api.login(session!.csrf, name, pass));
      return;
    }
    if (importing) {
      const file = form.querySelector<HTMLInputElement>('input[type=file]')?.files?.[0];
      if (!file) throw Error('Bitte eine .diary-Datei auswählen.');
      form.querySelector<HTMLInputElement>('#password')!.value = '';
      const book = await readBackup(file, pass);
      let adopted = false;
      try {
        if (
          !confirm(
            'Backup geprüft. Den Tresor für ' +
              user.username +
              ' aus dieser Datei anlegen? Das Backup-Passwort bleibt dein Tresor-Passwort.',
          )
        )
          return;
        const server = await api.download(session!.csrf, true);
        if (server.revision) {
          setExists(true);
          throw Error('Inzwischen wurde ein Tresor angelegt. Bitte entsperren.');
        }
        // Fresh salt, and the normal first upload still requires If-Match: 0.
        const secret = await derive(pass);
        await publish(session!.csrf, book.images(), book.pending);
        book.copies = book.pending;
        book.pending = [];
        open({ book, secret, revision: 0 });
        adopted = true;
        setDrafts([]);
        setImportMode(false);
      } finally {
        if (!adopted) book.close();
      }
      return;
    }
    if (create && (pass.length < 12 || pass !== password(form, true))) {
      throw Error('Mindestens 12 Zeichen eingeben und identisch wiederholen.');
    }
    const server = await api.download(session!.csrf);
    if (create && server.revision) {
      setExists(true);
      throw Error('Inzwischen wurde ein Tresor angelegt. Bitte entsperren.');
    }
    if (create) {
      open({ secret: await derive(pass), book: await openDatabase(), revision: 0 });
    } else {
      const { secret, plain } = await unseal(draft?.bytes ?? server.bytes, pass);
      const book = await openDatabase(plain);
      try {
        const recover = draft && !same(server.bytes, draft.bytes) ? draft : undefined;
        book.copies = [...(draft?.copies ?? draft?.pending ?? [])];
        if (draft && !recover) await forget(draft).catch(() => {});
        open({
          book,
          secret,
          revision: recover?.revision ?? server.revision,
          draft: recover,
          initial: recover ? undefined : { bytes: server.bytes, plain },
          scan: !draft,
          resume: locked.current?.route,
        });
        locked.current = undefined;
      } catch (error) {
        book.close();
        throw error;
      }
    }
    setDrafts([]);
    choose(undefined);
  }
  const ready = session && (!user || exists !== undefined);
  const checking = useLockedSession(ready && !vault && !busy ? session : undefined, expire);
  const blocked = busy || checking || (!!expired && expired === session?.csrf);
  const action = !user
    ? 'Anmelden'
    : importing
      ? 'Backup prüfen'
      : create
        ? 'Tresor anlegen'
        : draft
          ? 'Lokalen Stand öffnen'
          : 'Entsperren';
  const gateForm = useRef<HTMLFormElement>(null);
  // A new form may mount while the gate is still inert during session loading.
  const activeForm = ready && !vault && !blocked ? action : undefined;
  useLayoutEffect(() => {
    if (activeForm) gateForm.current?.querySelector('input')?.focus({ preventScroll: true });
  }, [activeForm]);
  if (vault && user)
    return (
      <Workspace
        expired={expired === session?.csrf}
        account={account}
        key={key}
        user={user}
        csrf={session!.csrf}
        vault={vault}
        leave={leave}
        updateAvailable={updateAvailable}
        replace={(v) => {
          open(v);
          remount((k) => k + 1);
        }}
      />
    );
  return (
    <main class={user ? 'auth' : 'auth login'}>
      <div class="welcome">
        {user && (
          <div class="art">
            <Artwork art={account.value.art} palette={account.value} url={account.url} />
            <Brand />
            <ProfileButton account={account} edit />
          </div>
        )}
        <div class="gate" inert={blocked} aria-busy={blocked}>
          {updateAvailable && <UpdateNotice reload={() => location.reload()} />}
          {user && (
            <div class="row identity">
              <LockKeyhole />
              {user.username}
              <button class="plain" disabled={busy} onClick={() => leave(true)}>
                <LogOut />
                Abmelden
              </button>
            </div>
          )}
          {ready && (
            <form
              ref={gateForm}
              key={action}
              class="stack"
              aria-label={action}
              autoComplete={user ? 'off' : 'on'}
              onSubmit={(e) => {
                e.preventDefault();
                const form = e.currentTarget;
                void run(() => submit(form));
              }}
            >
              {!user ? (
                <div class="row login-heading">
                  <h1>diary</h1>
                  <LockInfo />
                </div>
              ) : (
                <div>
                  <h1>
                    {importing
                      ? 'Backup importieren'
                      : create
                        ? 'Tresor anlegen'
                        : 'Tresor entsperren'}
                  </h1>
                  <p>
                    {importing
                      ? 'Wähle deine .diary-Datei. Das Passwort des Backups bleibt dein Tresor-Passwort. Die Prüfung erfolgt auf diesem Gerät.'
                      : create
                        ? 'Wähle ein eigenes Passwort, getrennt vom Login. Bei Verlust bleiben deine Daten unlesbar. Auch ein Login-Reset hilft dann nicht.'
                        : draft
                          ? 'Du öffnest eine lokale Sicherung. Bei einem Konflikt bleibt der Serverstand erhalten.'
                          : 'Dein Tresor-Passwort bleibt in diesem Browser.'}
                  </p>
                </div>
              )}
              {!user && (
                <label>
                  Benutzername
                  <span class="control">
                    <UserRound />
                    <input
                      name="username"
                      required
                      autoComplete="username"
                      autoCapitalize="off"
                      placeholder="Dein Benutzername"
                    />
                  </span>
                </label>
              )}
              {create && (
                <button
                  class="plain"
                  type="button"
                  onClick={() => {
                    fail('');
                    setImportMode(!importing);
                  }}
                >
                  {importing ? (
                    'Zurück zum leeren Tresor'
                  ) : (
                    <>
                      <Upload />
                      Backup importieren
                    </>
                  )}
                </button>
              )}
              {importing && (
                <label>
                  Backup-Datei
                  <input type="file" required onChange={() => fail('')} />
                </label>
              )}
              <Password
                label={
                  !user
                    ? 'Login-Passwort'
                    : importing
                      ? 'Passwort des Backups'
                      : create
                        ? 'Tresor-Passwort (mind. 12 Zeichen)'
                        : 'Tresor-Passwort'
                }
                login={!user}
              />
              {create && !importing && <Password label="Tresor-Passwort wiederholen" confirm />}
              {error && <p role="alert">{error}</p>}
              <button class="primary" disabled={busy}>
                {busy ? 'Bitte warten …' : action}
                <ArrowRight />
              </button>
            </form>
          )}
          {!ready &&
            (error ? (
              <>
                <p role="alert">{error}</p>
                <button disabled={busy} onClick={() => run(() => load())}>
                  Erneut versuchen
                </button>
              </>
            ) : (
              'Laden …'
            ))}
          {user && cacheWarning && (
            <p role="alert">Lokale Wiederherstellung ist in diesem Browser nicht verfügbar.</p>
          )}
          {user && drafts.length > 0 && (
            <div class="drafts">
              <h3>Lokale Sicherungen</h3>
              <p>
                Offene Änderungen aus diesem Browser. Prüfe vor dem Fortfahren auch andere Tabs.
              </p>
              {draft && <button onClick={() => choose(undefined)}>Serverstand wählen</button>}
              {drafts.map((d) => (
                <div class="row wrap" key={d.id}>
                  <button
                    aria-pressed={draft === d}
                    onClick={() => {
                      setImportMode(false);
                      fail('');
                      choose(d);
                    }}
                  >
                    {new Date(d.time).toLocaleString('de-DE')}
                  </button>
                  <button
                    onClick={() =>
                      run(async () =>
                        backupFile(
                          await bundle(session!.csrf, d.bytes, d.images, d.copies ?? d.pending),
                        ),
                      )
                    }
                  >
                    Export
                  </button>
                  <button
                    disabled={busy}
                    onClick={() => {
                      if (confirm('Lokale Sicherung unwiderruflich löschen?'))
                        void run(async () => {
                          await forget(d);
                          await load();
                        });
                    }}
                  >
                    Löschen
                  </button>
                </div>
              ))}
            </div>
          )}
          <LicenseLinks />
        </div>
      </div>
    </main>
  );
}

installDialogFallback();
installTooltips();
const help = location.hash === '#schreibhilfe';
if (help) document.title = 'Schreibhilfe · diary';
render(help ? <HelpPage /> : <App />, document.getElementById('app')!);
