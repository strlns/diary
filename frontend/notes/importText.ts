import { l } from '../i18n.ts';
import { linkLabel } from '../noteLinks.ts';

// Markdown delimiters belong to the converter. Also break bare GFM URLs,
// email addresses and diary table prefixes, even in otherwise plain text.
export function literal(text: string) {
  return linkLabel(text).replace(/([#+:@=-]|\.(?=\S)|(?<=\d)\.)/g, '\\$1');
}

export const maxBody = 256000;

export class ImportError extends Error {}
export function limit() {
  return new ImportError(l('HTML import limit exceeded.'));
}
