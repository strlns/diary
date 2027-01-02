import { l } from './i18n.ts';
import { linkLabel, noteIdPattern } from './noteLinks';

const dimension =
  /^\{[ \t]*(width|height)=([1-9]\d{0,3})(?:[ \t]+(width|height)=([1-9]\d{0,3}))?[ \t]*\}/;
export type ImageSize = { width?: number; height?: number };

export function imageId(href: string) {
  const id = href.startsWith('diary-image:') ? href.slice(12) : '';
  return noteIdPattern.test(id) ? id : undefined;
}

export function imageSize(source: string) {
  const match = dimension.exec(source);
  if (!match) return;
  const [raw, a, x, b, y] = match;
  if (a === b || +x > 4096 || (b && +y > 4096)) return;
  const size: ImageSize = { [a]: +x };
  if (b) Object.assign(size, { [b]: +y });
  return { raw, size };
}

export function imageMarkdown(id: string, alt = l('Image'), size: ImageSize = {}) {
  const values = (
    [
      ['width', size.width],
      ['height', size.height],
    ] as const
  ).filter(([, n]) => n !== undefined);
  if (
    !noteIdPattern.test(id) ||
    /[\r\n]/.test(alt) ||
    values.some(([, n]) => !Number.isInteger(n) || n! < 1 || n! > 4096)
  ) {
    throw Error(l('Enter dimensions from 1 to 4096 pixels and a single line of alt text.'));
  }
  const suffix = values.length ? '{' + values.map(([key, n]) => key + '=' + n).join(' ') + '}' : '';
  return '![' + linkLabel(alt) + '](diary-image:' + id + ')' + suffix;
}
