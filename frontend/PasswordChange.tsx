import { l, language } from './i18n.ts';
import { useState } from 'preact/hooks';

export function PasswordChange({
  kind,
  change,
}: {
  kind: 'Login' | 'Tresor';
  change: (old: string, next: string) => void;
}) {
  const [error, fail] = useState('');
  const title = kind === 'Login' ? l('Login password') : l('Vault password');
  const password = language === 'en' ? title.toLowerCase() : title;
  return (
    <details>
      <summary>{l('Change {password}', { password })}</summary>
      <p>
        {kind === 'Login'
          ? l(
              'Other sessions will expire on their next request. Your vault password will stay the same.',
            )
          : l(
              'Your browser will re-encrypt the open vault. You’ll still need your old password for earlier backups and drafts.',
            )}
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
          if (next !== repeat) return fail(l('The new passwords don’t match.'));
          if (next === old) return fail(l('Choose a different password.'));
          if (kind === 'Tresor' && next.length < 12)
            return fail(l('Enter at least 12 characters.'));
          if (kind === 'Login') {
            const size = new TextEncoder().encode(next).length;
            if (size < 12 || size > 72) return fail(l('Enter 12–72 UTF-8 bytes.'));
          }
          if (!confirm(l('Change {password}?', { password }))) return;
          form.reset();
          change(old, next);
        }}
      >
        {[l('Current'), l('New'), l('Confirm new')].map((label, i) => (
          <label>
            {label} {password}
            <input
              type="password"
              required
              autoComplete={kind === 'Tresor' ? 'off' : i ? 'new-password' : 'current-password'}
            />
          </label>
        ))}
        {error && <p role="alert">{error}</p>}
        <button>{l('Save {password}', { password })}</button>
      </form>
    </details>
  );
}
