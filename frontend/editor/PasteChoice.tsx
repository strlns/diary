import { l } from '../i18n.ts';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import type { AccountProfile } from '../Profile';
import { message } from '../common';

export function PasteChoice({
  account,
  finish,
}: {
  account: AccountProfile;
  finish: (formatted?: boolean) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [busy, block] = useState(false);
  const [error, fail] = useState('');
  useLayoutEffect(() => dialog.current!.showModal(), []);
  async function choose(formatted: boolean) {
    block(true);
    try {
      if (account.ready)
        await account.save({ ...account.value, pasteMode: formatted ? 'formatted' : 'plain' });
      if (dialog.current?.isConnected) finish(formatted);
    } catch (e) {
      fail(message(e));
      block(false);
    }
  }
  return (
    <dialog
      class="link-dialog paste-choice"
      closedby="any"
      ref={dialog}
      aria-label={l('Insert')}
      aria-describedby="paste-choice-hint"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) finish();
      }}
    >
      <div class="stack">
        <h2>{l('How would you like to paste from now on?')}</h2>
        <small id="paste-choice-hint">
          {l(
            '“Keep formatting” preserves basic formatting like bold text, lists and headings. You can change this in editor settings.',
          )}
        </small>
        {error && <p role="alert">{error}</p>}
        <div class="row wrap">
          <button disabled={busy} onClick={() => choose(true)}>
            {l('Keep formatting')}
          </button>
          <button disabled={busy} onClick={() => choose(false)}>
            {l('Paste as plain text')}
          </button>
          <button class="plain" disabled={busy} onClick={() => finish()}>
            {l('Cancel')}
          </button>
        </div>
      </div>
    </dialog>
  );
}
