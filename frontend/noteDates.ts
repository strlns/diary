import { l, language } from './i18n.ts';
const weekdays = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
const names = ['sonntag', 'montag', 'dienstag', 'mittwoch', 'donnerstag', 'freitag', 'samstag'];
const longDays = names.map((name) => name[0].toUpperCase() + name.slice(1));
const englishDays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const shortDays = englishDays.map((name) => name.slice(0, 3));
const fullNames = [...longDays, ...englishDays];
const weekdayPattern = [...fullNames, ...shortDays, ...weekdays].join('|');
const fullIndex = (name: string) =>
  fullNames.findIndex((day) => day.toLowerCase() === name.toLowerCase()) % 7;
const dayIndex = (name: string) =>
  [...weekdays, ...shortDays, ...fullNames].findIndex(
    (day) => day.toLowerCase() === name.toLowerCase(),
  ) % 7;
const pad = (n: number) => String(n).padStart(2, '0');

export function writtenDate(date: Date, year = true, weekday = true) {
  const prefix = weekday ? (language === 'de' ? weekdays : shortDays)[date.getDay()] + ', ' : '';
  return (
    prefix +
    pad(date.getDate()) +
    '.' +
    pad(date.getMonth() + 1) +
    '.' +
    (year ? date.getFullYear() : '')
  );
}

export function relativeDates(today = new Date()) {
  return (
    language === 'de'
      ? ['heute', 'morgen', 'übermorgen', 'gestern']
      : ['today', 'tomorrow', 'day after tomorrow', 'yesterday']
  ).map((name, i) => {
    const date = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate() + (i === 3 ? -1 : i),
      12,
    );
    return { name, date: writtenDate(date) };
  });
}

const dateLead = new RegExp(
  String.raw`^(?:(?:${weekdayPattern})(?:,\s*|[ \t]+))?(?:\d{1,2}\.\d{1,2}\.|\d{4}-\d{2}-)`,
  'i',
);
export const looksDated = (text: string) => dateLead.test(text);
const datedLine = new RegExp(
  String.raw`^(?:(${weekdayPattern})(,\s*|[ \t]+))?(?:(\d{1,2})\.(\d{1,2})\.(\d{4})?|([1-9]\d{3})-(\d{2})-(\d{2}))(?=[:\s|]|$)`,
  'i',
);

export function offsetDays(date: Date, days: number) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days, 12);
}
export function daysBetween(a: Date, b: Date) {
  const utc = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  return (utc(b) - utc(a)) / 86400000;
}

function weekdayLike(sample: string, index: number) {
  const english = englishDays.some(
    (day) => day.toLowerCase().startsWith(sample.toLowerCase()) && sample.length >= 3,
  );
  const name = (
    english
      ? sample.length === 3
        ? shortDays
        : englishDays
      : sample.length > 2
        ? longDays
        : weekdays
  )[index];
  return sample === sample.toUpperCase()
    ? name.toUpperCase()
    : sample === sample.toLowerCase()
      ? name.toLowerCase()
      : name;
}

// Match only complete, unambiguous date tokens. Keep punctuation and weekday spelling.
// A linked label can omit the year. Its stored target remains authoritative.
export function readDate(text: string, today = new Date()) {
  const link = /^\[([^[\]\n]+)\]\(diary-day:(\d{4}-\d\d-\d\d)\)(?=[:\s|]|$)/.exec(text);
  if (!link) return plainDate(text, today);
  const target = calendarDate(link[2]);
  const label = target && plainDate(link[1], target);
  if (!target || !label || label.token !== link[1] || localDay(label.date) !== link[2]) return;
  return { ...label, token: link[0], linked: true };
}

function plainDate(text: string, today: Date) {
  const match = datedLine.exec(text);
  if (!match) return;
  const [token, weekday, separator, d, m, y, isoYear, isoMonth, isoDay] = match;
  const year = y || isoYear,
    month = m || isoMonth,
    day = d || isoDay;
  const candidates = year
    ? [+year]
    : Array.from({ length: 17 }, (_, i) => today.getFullYear() + i - 8);
  const date = candidates
    .map((n) => new Date(n, +month - 1, +day, 12))
    .filter(
      (t) =>
        t.getDate() === +day &&
        t.getMonth() === +month - 1 &&
        t.getFullYear() >= 1000 &&
        t.getFullYear() <= 9999 &&
        (!weekday || t.getDay() === dayIndex(weekday)) &&
        (!year || t.getFullYear() === +year),
    )
    .sort((a, b) => Math.abs(+a - +today) - Math.abs(+b - +today))[0];
  if (!date) return;
  function format(t: Date) {
    const prefix = weekday ? weekdayLike(weekday, t.getDay()) + separator : '';
    const dd = String(t.getDate()).padStart(day.length, '0'),
      mm = String(t.getMonth() + 1).padStart(month.length, '0');
    return (
      prefix +
      (isoYear
        ? t.getFullYear() + '-' + mm + '-' + dd
        : dd + '.' + mm + '.' + (year ? t.getFullYear() : ''))
    );
  }
  return { date, year: !!year, token, format, linked: false };
}

function nextDate(text: string, today: Date) {
  const item = readDate(text, today);
  if (item && offsetDays(item.date, 1).getFullYear() <= 9999)
    return { date: offsetDays(item.date, 1), year: item.year };
}

export const listPrefix = /^\s*(?:[-*+]|\d+[.)])\s+(?:\[[ xX]\]\s+)?/;
const weekdayOnly = new RegExp(`^(${weekdayPattern})(?=[:\\s]|$)`, 'i');

// Most recent sibling first. Recognize a weekly cadence only with evidence.
export function listSuggestion(lines: string[], today = new Date()) {
  const rows = [];
  for (const line of lines) {
    const marker = listPrefix.exec(line);
    if (!marker) break;
    const text = line.slice(marker[0].length);
    const item = readDate(text, today);
    const label = weekdayOnly.exec(text)?.[1];
    if (!item && (!label || /^\s+\d/.test(text.slice(label.length)))) break;
    const token = item?.token ?? label!;
    rows.push({
      item,
      token,
      index: item ? item.date.getDay() : dayIndex(token),
      suffix: text[token.length] === ':' ? ': ' : ' ',
    });
  }
  const last = rows[0];
  if (!last) return;
  // A dated sequence must run forwards within the same week or into the next.
  const indices = [last.index];
  for (let i = 1; i < rows.length; i++) {
    const earlier = rows[i].item,
      later = rows[i - 1].item;
    if (!!earlier !== !!later) break;
    if (earlier && later) {
      const gap = daysBetween(earlier.date, later.date);
      if (gap < 1 || gap > 7) break;
    }
    indices.push(rows[i].index);
  }
  let target: number | undefined;
  for (let n = 1; n <= 7 && n * 2 <= indices.length; n++) {
    if (
      indices.slice(0, n).every((v, i) => v === indices[n + i]) &&
      new Set(indices.slice(0, n)).size === n
    ) {
      target = indices[n - 1];
      break;
    }
  }
  // One Mo/Mi/Fr cycle is distinctive. Keep consecutive dates daily until a pattern repeats.
  if (target === undefined && indices.length >= 3) {
    const week = [1, 3, 5];
    const end = week.indexOf(last.index);
    if (
      end >= 0 &&
      indices.slice(0, 4).every((v, i) => v === week[(end - i + week.length) % week.length])
    ) {
      target = week[(end + 1) % week.length];
    }
  }
  if (target !== undefined) {
    const delta = (target - last.index + 7) % 7 || 7;
    const date = last.item && offsetDays(last.item.date, delta);
    if (date && date.getFullYear() > 9999) return;
    return {
      date,
      text:
        (last.item && date ? last.item.format(date) : weekdayLike(last.token, target)) +
        last.suffix,
      pattern: true,
    };
  }
  if (!last.item) return;
  const date = offsetDays(last.item.date, 1);
  if (date.getFullYear() <= 9999)
    return { date, text: last.item.format(date) + last.suffix, pattern: false };
}

export function followingDay(line: string, today = new Date()) {
  return listSuggestion([line], today)?.text;
}

export function dateChoices(input: string, today = new Date()) {
  const term = input.toLowerCase();
  const year = today.getFullYear();
  const month = today.getMonth();
  const day = today.getDate();
  const offset = (days: number) => new Date(year, month, day + days, 12);
  const parts = /^(\d{1,2})\.(\d{1,2})(?:\.(\d{4})?)?$/.exec(term);
  if (parts) {
    const [, d, m, y] = parts;
    const date = new Date(y ? +y : year, +m - 1, +d, 12);
    if (+d !== date.getDate() || +m !== date.getMonth() + 1 || date.getFullYear() < 1000) return [];
    return [{ name: term, date: writtenDate(date) }];
  }
  const options = relativeDates(today);
  for (let i = 1; i <= 7; i++) {
    const date = offset(i);
    options.push({
      name: language === 'de' ? names[date.getDay()] : englishDays[date.getDay()].toLowerCase(),
      date: writtenDate(date),
    });
  }
  return options.filter((o) => o.name.startsWith(term));
}

// A full weekday is unambiguous. Short names need a comma to avoid ordinary words like "so".
export const dateFragment = new RegExp(
  String.raw`(?:^|[\s|(])((?:${fullNames.join('|')})|(?:${weekdayPattern})(?:, *| +(?=\d))(?:\d{1,2}(?:\.[\d.]{0,6})?)?|\d{1,2}\.[\d.]{0,6})$`,
  'i',
);
const partialDate = new RegExp(
  String.raw`^(?:(${weekdayPattern})(?:, *| +))?(\d{1,2})\.(\d{0,2})(\.?)(\d{0,3})$`,
  'i',
);
const weekdayStart = new RegExp(String.raw`^(${weekdayPattern})(, *| +)(\d{0,2})$`, 'i');

// Resolve partial dates in local calendar time. A neighbouring date takes
// precedence over the clock, especially in plans crossing New Year.
export function completeDate(fragment: string, previous = '', today = new Date()) {
  const next = nextDate(previous, today);
  const start = weekdayStart.exec(fragment);
  const index = start ? dayIndex(start[1]) : fullIndex(fragment);
  if (index >= 0) {
    const earliest =
      next?.date ?? new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1, 12);
    const date = new Date(earliest);
    date.setDate(date.getDate() + ((index - date.getDay() + 7) % 7));
    if (date.getFullYear() > 9999) return;
    const digits = start?.[3] ?? '';
    const text = writtenDate(date, next?.year ?? true, false);
    if (!text.startsWith(digits)) return;
    const separator = !start ? ', ' : !digits && start[2] === ',' ? ' ' : '';
    return fragment + separator + text.slice(digits.length);
  }
  const match = partialDate.exec(fragment);
  if (!match) return;
  const [, weekday, day, month, dot, year] = match;
  if ((!month && dot) || (!dot && year) || +day < 1 || +day > 31) return;
  if (!weekday && (!next || next.date.getDate() !== +day)) return;
  const anchor = next?.date ?? today;
  const results: Date[] = [];
  const radius = weekday ? 12 : 0;
  for (let i = -radius; i <= radius; i++) {
    const date = new Date(anchor.getFullYear(), anchor.getMonth() + i, +day, 12);
    if (date.getDate() !== +day || date.getFullYear() < 1000 || date.getFullYear() > 9999) continue;
    if (weekday && date.getDay() !== dayIndex(weekday)) continue;
    const mm = pad(date.getMonth() + 1);
    if (dot ? +month !== +mm : !mm.startsWith(month)) continue;
    if (!String(date.getFullYear()).startsWith(year)) continue;
    results.push(date);
  }
  const best = results.sort((a, b) => Math.abs(+a - +anchor) - Math.abs(+b - +anchor))[0];
  if (!best) return;
  const withYear = !next || next.year || !!year;
  const tail =
    (dot ? '' : pad(best.getMonth() + 1).slice(month.length) + '.') +
    (withYear ? String(best.getFullYear()).slice(year.length) : '');
  if (tail) return fragment + tail;
}

function localDay(date: Date) {
  return [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join('-');
}

export function calendarDate(day: string) {
  if (!/^[1-9]\d{3}-\d\d-\d\d$/.test(day)) return;
  const date = new Date(day + 'T12:00:00');
  return localDay(date) === day ? date : undefined;
}

export function dayLink(date: Date, label = writtenDate(date)) {
  return '[' + label + '](diary-day:' + localDay(date) + ')';
}

export function selectedDay(text: string, today = new Date()) {
  const term = text.trim();
  if (!term || term.length > 40) return;
  const choice = dateChoices(term, today).find((option) => option.name === term.toLowerCase());
  const label = choice?.date ?? term;
  const item = plainDate(label, today);
  return item?.token === label ? localDay(item.date) : undefined;
}

export function suggestedLink(label: string, previous = '', today = new Date()) {
  const anchor = nextDate(previous, today)?.date ?? today;
  const item = plainDate(label, anchor);
  return item && item.token === label ? dayLink(item.date, label) : label;
}

// Only resolve complete shortcuts while composing a link. Stored URLs never depend on today.
export function daySuggestion(term: string, today = new Date()) {
  if (!term) return;
  const choice = dateChoices(term, today).find((option) => option.name === term.toLowerCase());
  const date = calendarDate(term) ?? (choice && readDate(choice.date, today)?.date);
  if (date) return { label: writtenDate(date), apply: dayLink(date) };
}

export function dateRange(from: string, to: string, linked = false) {
  const date = calendarDate(from),
    end = calendarDate(to);
  if (!date || !end) throw Error(l('Choose valid dates.'));
  if (end < date) throw Error(l('The end date is before the start date.'));
  const dates: string[] = [];
  while (date <= end) {
    if (dates.length === 366) throw Error(l('Select up to 366 days.'));
    dates.push(linked ? dayLink(date) : writtenDate(date));
    date.setDate(date.getDate() + 1);
  }
  return dates;
}

// A bare day can continue a sequence. A month needs its closing dot.
export function dateOptions(fragment: string, previous = '', today = new Date()) {
  const numeric = /^(\d{1,2})\.(\d{1,2})\.(\d{0,3})$/.exec(fragment);
  if (!numeric) {
    if (/^\d+\.\d+$/.test(fragment)) return [];
    const result = completeDate(fragment, previous, today);
    if (!result) return [];
    const weekday = fullIndex(fragment);
    if (weekday < 0 || nextDate(previous, today)) return [result];
    const days = (today.getDay() - weekday + 7) % 7 || 7;
    const past = offsetDays(today, -days);
    return past.getFullYear() >= 1000
      ? [fragment + ', ' + writtenDate(past, true, false), result]
      : [result];
  }
  const [, day, month, partial] = numeric;
  const sample = readDate(previous, today);
  const anchor = sample ? offsetDays(sample.date, 1) : today;
  const year = anchor.getFullYear();
  const date = new Date(year, +month - 1, +day, 12);
  if (
    year > 9999 ||
    date.getMonth() + 1 !== +month ||
    date.getDate() !== +day ||
    !String(year).startsWith(partial)
  )
    return [];
  const plain = day + '.' + month + '.' + year;
  if (sample && !partial && !/^\d{4}-/.test(sample.token)) {
    const styled = sample.format(date);
    return styled === fragment ? [] : [styled];
  }
  return partial
    ? [plain]
    : [plain, (language === 'de' ? longDays : englishDays)[date.getDay()] + ', ' + plain];
}
