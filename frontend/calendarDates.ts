import { language } from './i18n.ts';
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
export const longDate = {
  format: (day: Date) => day.toLocaleDateString(language, { dateStyle: 'long' }),
};
export function format(value: string, options: Intl.DateTimeFormatOptions) {
  return date(value).toLocaleDateString(language, options);
}

export function ordinal(day: string) {
  return 1 + (Date.parse(day) - Date.parse(day.slice(0, 4) + '-01-01')) / 86400000;
}

export function calendarWeek(day: string) {
  // The Thursday determines the ISO week-year.
  const thursday = offset(day, 3 - ((date(day).getDay() + 6) % 7));
  return Math.ceil(ordinal(thursday) / 7);
}
