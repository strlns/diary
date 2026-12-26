export function iso(date = new Date()) {
  return [
    String(date.getFullYear()).padStart(4, '0'),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}
export function date(value: string) {
  return new Date((value.length === 11 ? '+0' : '') + value + 'T12:00:00');
}
export function offset(value: string, days: number) {
  const d = date(value);
  d.setDate(d.getDate() + days);
  return iso(d);
}
export const longDate = new Intl.DateTimeFormat('de-DE', { dateStyle: 'long' });
export function format(value: string, options: Intl.DateTimeFormatOptions) {
  return date(value).toLocaleDateString('de-DE', options);
}
