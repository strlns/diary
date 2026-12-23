import { useState } from 'preact/hooks';
import { BookOpen, Eye, EyeOff, KeyRound, RefreshCw } from 'lucide-preact';
import type { Bytes } from './crypto';

export function LicenseLinks() {
  return <div class="license-links">
    <small>© 2026 diary contributors · Ohne Gewähr</small>
    <div>
      <a href="https://github.com/strlns/diary" target="_blank" rel="noopener noreferrer">Quellcode auf GitHub</a>
      <a href="./license" target="_blank" rel="noopener noreferrer">AGPL-3.0</a>
      <a href="./notices" target="_blank" rel="noopener noreferrer">Drittanbieter</a>
    </div>
  </div>;
}

export function Brand() {
  return <div class="brand"><BookOpen size={29} strokeWidth={1.7}/>diary</div>;
}

export function UpdateNotice({reload}: {reload: () => void}) {
  return <div class="row wrap update-notice" aria-live="polite">
    <small>Update verfügbar</small>
    <button class="plain" type="button" onClick={reload}><RefreshCw/>Neu laden</button>
  </div>;
}

export function Password({ label, login, confirm }: { label: string; login?: boolean; confirm?: boolean }) {
  const [visible, show] = useState(false);
  return <label>{label}
    <span class="control"><KeyRound/>
      <input type={visible ? 'text' : 'password'} required name={login ? 'password' : undefined}
        id={login ? 'login-password' : confirm ? 'confirm' : 'password'} autoComplete={login ? 'current-password' : 'off'}
        spellcheck={false} autoCapitalize="off" placeholder="••••••••••••" aria-label={label}/>
      <button type="button" class="icon" aria-label={visible ? 'Passwort verbergen' : 'Passwort anzeigen'}
        onClick={() => show(!visible)}>{visible ? <EyeOff/> : <Eye/>}</button>
    </span>
  </label>;
}
export function password(form: HTMLFormElement, confirm = false) {
  return form.querySelector<HTMLInputElement>(confirm ? '#confirm' : '#password')!.value;
}
export function saveFile(name: string, data: Bytes | Blob | string) {
  const a = document.createElement('a');
  a.download = name;
  a.href = URL.createObjectURL(new Blob([data], {
    type: typeof data === 'string' ? 'text/markdown;charset=utf-8' : 'application/octet-stream'
  }));
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
export function backupFile(bytes: Bytes | Blob) {
  saveFile('diary-' + new Date().toISOString().replace(/[:.]/g, '-') + '.diary', bytes);
}
export function message(e: unknown) {
  return e instanceof Error ? e.message : 'Vorgang fehlgeschlagen.';
}
