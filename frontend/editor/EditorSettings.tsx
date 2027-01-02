import { l } from '../i18n.ts';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import type { Profile } from '../api';
import {
  defaultWritingFont,
  defaultMarkdownFont,
  markdownFonts,
  markdownFontFamily,
  type MarkdownFont,
  fontFamily,
  headingFonts,
  headingGaps,
  writingFonts,
} from '../typography';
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
        <legend>{l('Reading and writing')}</legend>
        <label class="row">
          <input
            type="checkbox"
            checked={draft.autoLists ?? true}
            onChange={(e) => set({ ...draft, autoLists: e.currentTarget.checked })}
          />
          {l('Start lists as you type in Visual mode')}
        </label>
        <small>
          {l('At the start of a paragraph, type')} <code>-</code>, <code>*</code> {l('or')}{' '}
          <code>1.</code> {l('followed by a space.')}
        </small>
        <div class="type-settings">
          {(
            [
              ['font', l('Font for entries and notes'), writingFonts],
              ['headingFont', l('App headings'), headingFonts],
              ['textHeadingFont', l('Headings in text'), headingFonts],
            ] as const
          ).map(([field, label, options]) => {
            const selected = draft[field] ?? defaultWritingFont;
            return (
              <label key={field}>
                {label}
                <select
                  data-font={selected}
                  style={{ '--writing-font': fontFamily(selected) }}
                  value={selected}
                  onChange={(e) => {
                    const font = e.currentTarget.value;
                    if (Object.hasOwn(options, font)) set({ ...draft, [field]: font });
                  }}
                >
                  {Object.entries(options).map(([id, name]) => (
                    <option key={id} value={id}>
                      {name}
                    </option>
                  ))}
                </select>
              </label>
            );
          })}
          <label>
            {l('Space below')}
            <select
              value={draft.headingGap}
              onChange={(e) =>
                set({ ...draft, headingGap: e.currentTarget.value as Profile['headingGap'] })
              }
            >
              {Object.entries(headingGaps).map(([id, label]) => (
                <option key={id} value={id}>
                  {l(label)}
                </option>
              ))}
            </select>
          </label>
          <label>
            {l('Font for the Markdown editor')}
            <select
              value={draft.markdownFont ?? defaultMarkdownFont}
              style={{ fontFamily: markdownFontFamily(draft.markdownFont) }}
              onChange={(e) =>
                set({ ...draft, markdownFont: e.currentTarget.value as MarkdownFont })
              }
            >
              {Object.entries(markdownFonts).map(([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label class="row">
          <input
            type="checkbox"
            checked={draft.accentBold ?? false}
            onChange={(e) => set({ ...draft, accentBold: e.currentTarget.checked })}
          />
          {l('Use accent color for bold text')}
        </label>
        <label>
          {l('Pasting in Visual mode')}
          <select
            value={draft.pasteMode ?? 'ask'}
            onChange={(e) =>
              set({ ...draft, pasteMode: e.currentTarget.value as Profile['pasteMode'] })
            }
          >
            <option value="ask">{l('Ask next time')}</option>
            <option value="formatted">{l('Keep formatting')}</option>
            <option value="plain">{l('Paste as plain text')}</option>
          </select>
        </label>
        <label>
          {l('Default editor')}
          <select
            value={draft.defaultEditor}
            onChange={(e) => {
              const defaultEditor = e.currentTarget.value === 'source' ? 'source' : 'visual';
              set({ ...draft, defaultEditor });
            }}
          >
            <option value="visual">{l('Visual')}</option>
            <option value="source">Markdown</option>
          </select>
        </label>
        <label class="row">
          <input
            type="checkbox"
            checked={draft.readOlderEntries}
            onChange={(e) => set({ ...draft, readOlderEntries: e.currentTarget.checked })}
          />
          {l('Make diary entries older than two days read-only')}
        </label>
      </fieldset>
      <fieldset disabled={busy}>
        <legend>{l('Tab key')}</legend>
        <label class="row leave-link">
          <input
            type="radio"
            name="tabMode"
            checked={draft.tabMode === 'cursor'}
            onChange={() => set({ ...draft, tabMode: 'cursor' })}
          />
          {l('Insert a tab at the cursor')}
        </label>
        <label class="row leave-link">
          <input
            type="radio"
            name="tabMode"
            checked={draft.tabMode === 'line'}
            onChange={() => set({ ...draft, tabMode: 'line' })}
          />
          {l('Indent the whole line')}
        </label>
        <small>
          {l(
            'Applies to notes and the visual diary editor. Tab also accepts suggestions, moves between table cells and indents list items.',
          )}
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
      aria-label={l('Editor settings')}
      onCancel={(e) => {
        if (busy) e.preventDefault();
      }}
      onClose={close}
    >
      <h2>{l('Editor settings')}</h2>
      <EditorPreferenceFields draft={draft} set={set} busy={busy} />
      {error && <p role="alert">{error}</p>}
      <div class="row">
        <button disabled={busy} onClick={() => dialog.current?.close()}>
          {l('Cancel')}
        </button>
        <button class="primary grow" disabled={busy || !account.ready} onClick={save}>
          {l('Save')}
        </button>
      </div>
    </dialog>
  );
}
