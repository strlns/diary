import { LanguagePicker } from './LanguagePicker';
import { l, englishKey, language, changes, suggestLanguage, setLanguage } from './i18n.ts';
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
        aria-label={l('How is my vault protected?')}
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
        {l(
          'Your login opens your account. Only your separate vault password decrypts your content in the browser. The server sees encrypted pages, their sizes and when they change.',
        )}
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
      throw Error(l('Encryption requires HTTPS or localhost.'));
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
    if (suggestLanguage) setLanguage(language);
    const pass = user ? password(form) : String(new FormData(form).get('password'));
    if (!user) {
      const name = String(new FormData(form).get('username'));
      await load(await api.login(session!.csrf, name, pass));
      return;
    }
    if (importing) {
      const file = form.querySelector<HTMLInputElement>('input[type=file]')?.files?.[0];
      if (!file) throw Error(l('Choose a .diary file.'));
      form.querySelector<HTMLInputElement>('#password')!.value = '';
      const book = await readBackup(file, pass);
      let adopted = false;
      try {
        if (
          !confirm(
            l(
              'Backup verified. Create the vault for {user} from this file? Your backup password will remain your vault password.',
              { user: user.username },
            ),
          )
        )
          return;
        const server = await api.download(session!.csrf, true);
        if (server.revision) {
          setExists(true);
          throw Error(l('A vault has already been created. Please unlock it.'));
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
      throw Error(l('Enter at least 12 characters and repeat the same password.'));
    }
    const server = await api.download(session!.csrf);
    if (create && server.revision) {
      setExists(true);
      throw Error(l('A vault has already been created. Please unlock it.'));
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
  const formId = !user
    ? 'login'
    : importing
      ? 'import'
      : create
        ? 'create'
        : draft
          ? 'local'
          : 'unlock';
  const action = !user
    ? l('Sign in')
    : importing
      ? l('Verify backup')
      : create
        ? l('Create vault')
        : draft
          ? l('Open local copy')
          : l('Unlock');
  const gateForm = useRef<HTMLFormElement>(null);
  // A new form may mount while the gate is still inert during session loading.
  const activeForm = ready && !vault && !blocked ? formId : undefined;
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
          <LanguagePicker prompt />
          {updateAvailable && <UpdateNotice reload={() => location.reload()} />}
          {user && (
            <div class="row identity">
              <LockKeyhole />
              {user.username}
              <button class="plain" disabled={busy} onClick={() => leave(true)}>
                <LogOut />
                {l('Sign out')}
              </button>
            </div>
          )}
          {ready && (
            <form
              ref={gateForm}
              key={formId}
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
                      ? l('Import backup')
                      : create
                        ? l('Create vault')
                        : l('Unlock vault')}
                  </h1>
                  <p>
                    {importing
                      ? l(
                          'Choose your .diary file. Your backup password will remain your vault password. Verification runs on this device.',
                        )
                      : create
                        ? l(
                            'Choose a password separate from your login. If you lose it, you won’t be able to read your data, even after a login reset.',
                          )
                        : draft
                          ? l(
                              'You’re opening a local backup. If there’s a conflict, the server copy will be preserved.',
                            )
                          : l('Your vault password stays in this browser.')}
                  </p>
                </div>
              )}
              {!user && (
                <label>
                  {l('Username')}
                  <span class="control">
                    <UserRound />
                    <input
                      name="username"
                      required
                      autoComplete="username"
                      autoCapitalize="off"
                      placeholder={l('Your username')}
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
                    l('Back to empty vault')
                  ) : (
                    <>
                      <Upload />
                      {l('Import backup')}
                    </>
                  )}
                </button>
              )}
              {importing && (
                <label>
                  {l('Backup file')}
                  <input type="file" required onChange={() => fail('')} />
                </label>
              )}
              <Password
                label={
                  !user
                    ? l('Login password')
                    : importing
                      ? l('Backup password')
                      : create
                        ? l('Vault password (at least 12 characters)')
                        : l('Vault password')
                }
                login={!user}
              />
              {create && !importing && <Password label={l('Repeat vault password')} confirm />}
              {error && <p role="alert">{l(englishKey(error))}</p>}
              <button class="primary" disabled={busy}>
                {busy ? l('Please wait …') : action}
                <ArrowRight />
              </button>
            </form>
          )}
          {!ready &&
            (error ? (
              <>
                <p role="alert">{l(englishKey(error))}</p>
                <button disabled={busy} onClick={() => run(() => load())}>
                  {l('Try again')}
                </button>
              </>
            ) : (
              l('Loading …')
            ))}
          {user && cacheWarning && (
            <p role="alert">{l('Local recovery isn’t available in this browser.')}</p>
          )}
          {user && drafts.length > 0 && (
            <div class="drafts">
              <h3>{l('Local backups')}</h3>
              <p>{l('Pending changes from this browser. Check other tabs before continuing.')}</p>
              {draft && (
                <button onClick={() => choose(undefined)}>{l('Choose server copy')}</button>
              )}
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
                    {new Date(d.time).toLocaleString(language)}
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
                      if (confirm(l('Permanently delete this local backup?')))
                        void run(async () => {
                          await forget(d);
                          await load();
                        });
                    }}
                  >
                    {l('Delete')}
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
function draw() {
  document.documentElement.lang = language;
  if (help) document.title = l('Writing guide · diary');
  render(
    help ? (
      <>
        <LanguagePicker prompt />
        <HelpPage />
      </>
    ) : (
      <App />
    ),
    document.getElementById('app')!,
  );
}
changes.addEventListener('change', draw);
draw();
