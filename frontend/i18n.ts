import { de } from './de.ts';

export const languages = { en: 'English', de: 'Deutsch' } as const;
export type Language = keyof typeof languages;
const key = 'diary.language';
function preference() {
  try {
    const value = localStorage.getItem(key);
    if (value && Object.hasOwn(languages, value)) return value as Language;
  } catch {
    // The preference still works in memory when storage is disabled.
  }
}
const saved = preference();
export let language: Language = saved ?? 'en';
export let suggestLanguage =
  !saved &&
  typeof navigator !== 'undefined' &&
  !!navigator.language &&
  !/^en(-|$)/i.test(navigator.language);
export const changes = new EventTarget();

export function setLanguage(next: Language) {
  language = next;
  suggestLanguage = false;
  try {
    localStorage.setItem(key, next);
  } catch {
    /* Tab only. */
  }
  changes.dispatchEvent(new Event('change'));
}

// Only pass application strings as keys. Values are substituted once, as plain text.
export function l(english: string, values?: Record<string, string | number>): string {
  const text = language === 'de' && Object.hasOwn(de, english) ? de[english] : english;
  return values
    ? text.replace(/\{(\w+)\}/g, (token, name) =>
        Object.hasOwn(values, name) ? String(values[name]) : token,
      )
    : text;
}

// Older PHP responses contain the German wording instead of a message ID.
const keys = new Map(Object.entries(de).map(([key, value]) => [value, key]));
export function englishKey(message: string) {
  return keys.get(message) ?? message;
}
