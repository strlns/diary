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
      aria-label="Einfügen"
      aria-describedby="paste-choice-hint"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) finish();
      }}
    >
      <div class="stack">
        <h2>Wie möchtest du künftig einfügen?</h2>
        <small id="paste-choice-hint">
          „Mit Formatierung“ übernimmt grundlegende Formatierung wie Fett, Listen und Überschriften.
          Du kannst deine Wahl in den Editor-Einstellungen ändern.
        </small>
        {error && <p role="alert">{error}</p>}
        <div class="row wrap">
          <button disabled={busy} onClick={() => choose(true)}>
            Mit Formatierung
          </button>
          <button disabled={busy} onClick={() => choose(false)}>
            Ohne Formatierung
          </button>
          <button class="plain" disabled={busy} onClick={() => finish()}>
            Abbrechen
          </button>
        </div>
      </div>
    </dialog>
  );
}
