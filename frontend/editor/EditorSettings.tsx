import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import type { Profile } from '../api';
import { message } from '../common';
import type { AccountProfile } from '../Profile';

export function EditorPreferenceFields({
  draft,
  set,
  busy,
}: {
  draft: Profile;
  set: (profile: Profile) => void;
  busy: boolean;
}) {
  return (
    <>
      <fieldset disabled={busy}>
        <legend>Lesen und Schreiben</legend>
        <label class="row">
          <input
            type="checkbox"
            checked={draft.autoLists ?? true}
            onChange={(e) => set({ ...draft, autoLists: e.currentTarget.checked })}
          />
          Listen in „Visuell“ beim Tippen beginnen
        </label>
        <small>
          Am Absatzanfang mit <code>-</code>, <code>*</code> oder <code>1.</code> und einem
          Leerzeichen beginnen.
        </small>
        <label>
          Schrift für Einträge und Notizen
          <select
            data-font={draft.font ?? 'sans'}
            value={draft.font ?? 'sans'}
            onChange={(e) => {
              const font = e.currentTarget.value;
              set({ ...draft, font: font === 'mono' || font === 'serif' ? font : 'sans' });
            }}
          >
            <option value="sans">DM Sans</option>
            <option value="serif">Source Serif 4</option>
            <option value="mono">IBM Plex Mono</option>
          </select>
        </label>
        <label class="row">
          <input
            type="checkbox"
            checked={draft.serifHeadings ?? true}
            onChange={(e) => set({ ...draft, serifHeadings: e.currentTarget.checked })}
          />
          App-Überschriften mit Serifen
        </label>
        <label class="row">
          <input
            type="checkbox"
            checked={draft.serifMarkdownHeadings ?? false}
            onChange={(e) => set({ ...draft, serifMarkdownHeadings: e.currentTarget.checked })}
          />
          Markdown-Überschriften mit Serifen
        </label>
        <label class="row">
          <input
            type="checkbox"
            checked={draft.accentBold ?? false}
            onChange={(e) => set({ ...draft, accentBold: e.currentTarget.checked })}
          />
          Fettschrift in Akzentfarbe
        </label>
        <label>
          Einfügen in „Visuell“
          <select
            value={draft.pasteMode ?? 'ask'}
            onChange={(e) =>
              set({ ...draft, pasteMode: e.currentTarget.value as Profile['pasteMode'] })
            }
          >
            <option value="ask">Beim nächsten Mal fragen</option>
            <option value="formatted">Mit Formatierung</option>
            <option value="plain">Ohne Formatierung</option>
          </select>
        </label>
        <label>
          Standardeditor
          <select
            value={draft.defaultEditor}
            onChange={(e) => {
              const defaultEditor = e.currentTarget.value === 'source' ? 'source' : 'visual';
              set({ ...draft, defaultEditor });
            }}
          >
            <option value="visual">Visuell</option>
            <option value="source">Markdown</option>
          </select>
        </label>
        <label class="row">
          <input
            type="checkbox"
            checked={draft.readOlderEntries}
            onChange={(e) => set({ ...draft, readOlderEntries: e.currentTarget.checked })}
          />
          Tagebucheinträge, die älter als zwei Tage sind, nur lesen
        </label>
      </fieldset>
      <fieldset disabled={busy}>
        <legend>Tabulatortaste</legend>
        <label class="row leave-link">
          <input
            type="radio"
            name="tabMode"
            checked={draft.tabMode === 'cursor'}
            onChange={() => set({ ...draft, tabMode: 'cursor' })}
          />
          Tabulator am Cursor einfügen
        </label>
        <label class="row leave-link">
          <input
            type="radio"
            name="tabMode"
            checked={draft.tabMode === 'line'}
            onChange={() => set({ ...draft, tabMode: 'line' })}
          />
          Ganze Zeile einrücken
        </label>
        <small>
          Gilt für Notizen und den visuellen Tagebuch-Editor. Tab kann auch Vorschläge übernehmen,
          Tabellenzellen wechseln und Listenpunkte einrücken.
        </small>
      </fieldset>
    </>
  );
}

export function EditorSettings({ account, close }: { account: AccountProfile; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [draft, set] = useState(account.value);
  const [busy, block] = useState(false);
  const [error, fail] = useState('');
  useLayoutEffect(() => {
    dialog.current!.showModal();
  }, []);
  async function save() {
    block(true);
    fail('');
    try {
      await account.save(draft);
      dialog.current?.close();
    } catch (e) {
      fail(message(e));
    } finally {
      block(false);
    }
  }
  return (
    <dialog
      closedby="any"
      ref={dialog}
      class="preferences"
      aria-label="Editor-Einstellungen"
      onCancel={(e) => {
        if (busy) e.preventDefault();
      }}
      onClose={close}
    >
      <h2>Editor-Einstellungen</h2>
      <EditorPreferenceFields draft={draft} set={set} busy={busy} />
      {error && <p role="alert">{error}</p>}
      <div class="row">
        <button disabled={busy} onClick={() => dialog.current?.close()}>
          Abbrechen
        </button>
        <button class="primary grow" disabled={busy || !account.ready} onClick={save}>
          Speichern
        </button>
      </div>
    </dialog>
  );
}
