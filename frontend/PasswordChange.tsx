import { useState } from 'preact/hooks';

export function PasswordChange({
  kind,
  change,
}: {
  kind: 'Login' | 'Tresor';
  change: (old: string, next: string) => void;
}) {
  const [error, fail] = useState('');
  const title = kind + '-Passwort';
  return (
    <details>
      <summary>{title} ändern</summary>
      <p>
        {kind === 'Login'
          ? 'Andere Sitzungen laufen bei der nächsten Anfrage ab. Dein Tresor-Passwort bleibt gleich.'
          : 'Der Browser verschlüsselt den offenen Tresor neu. Für ältere Backups und Entwürfe brauchst du weiterhin das bisherige Passwort.'}
      </p>
      <form
        class="stack"
        autoComplete="off"
        onInput={() => fail('')}
        onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const [old, next, repeat] = Array.from(
            form.querySelectorAll('input'),
            (input) => input.value,
          );
          if (next !== repeat) return fail('Neue Passwörter stimmen nicht überein.');
          if (next === old) return fail('Wähle ein anderes Passwort.');
          if (kind === 'Tresor' && next.length < 12) return fail('Mindestens 12 Zeichen eingeben.');
          if (kind === 'Login') {
            const size = new TextEncoder().encode(next).length;
            if (size < 12 || size > 72) return fail('Bitte 12–72 UTF-8-Bytes eingeben.');
          }
          if (!confirm(title + ' wirklich ändern?')) return;
          form.reset();
          change(old, next);
        }}
      >
        {['Bisheriges', 'Neues', 'Wiederholung für das neue'].map((label, i) => (
          <label>
            {label} {title}
            <input
              type="password"
              required
              autoComplete={kind === 'Tresor' ? 'off' : i ? 'new-password' : 'current-password'}
            />
          </label>
        ))}
        {error && <p role="alert">{error}</p>}
        <button>{title} speichern</button>
      </form>
    </details>
  );
}
