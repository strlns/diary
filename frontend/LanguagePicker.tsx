import { Globe2 } from 'lucide-preact';
import { l, language, languages, setLanguage, suggestLanguage, type Language } from './i18n.ts';

export function LanguagePicker({ prompt = false }: { prompt?: boolean }) {
  const ask = prompt && suggestLanguage;
  const label = ask ? l('Choose language') : l('Language');
  return (
    <label class={'language-picker' + (ask ? ' suggest' : '')}>
      <Globe2 aria-hidden="true" />
      <span>{label}</span>
      <select
        aria-label={label}
        value={ask ? '' : language}
        onChange={(event) => setLanguage(event.currentTarget.value as Language)}
      >
        {ask && (
          <option value="" disabled>
            English / Deutsch
          </option>
        )}
        {Object.entries(languages).map(([code, name]) => (
          <option value={code} lang={code}>
            {name}
          </option>
        ))}
      </select>
    </label>
  );
}
