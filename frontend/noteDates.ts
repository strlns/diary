const weekdays = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
const pad = (n: number) => String(n).padStart(2, '0');

export function writtenDate(date: Date, year = true, weekday = true) {
  const prefix = weekday ? weekdays[date.getDay()] + ', ' : '';
  return prefix + pad(date.getDate()) + '.' + pad(date.getMonth()+1) + '.' + (year ? date.getFullYear() : '');
}

export function relativeDates(today = new Date()) {
  return ['heute', 'morgen', 'übermorgen', 'gestern'].map((name, i) => {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + (i === 3 ? -1 : i), 12);
    return { name, date: writtenDate(date) };
  });
}

// Without a year, use the nearest matching calendar date. Never change the source automatically.
function nextDate(text: string, today: Date) {
  const match = /^(?:(So|Mo|Di|Mi|Do|Fr|Sa),\s*)?(\d{1,2})\.(\d{1,2})\.(\d{4})?(:?)(?=\s|$)/i.exec(text);
  if (!match) return;
  const [, weekday, day, month, year, colon] = match;
  const candidates = year ? [+year] : Array.from({length: 17}, (_, i) => today.getFullYear() + i - 8);
  const dates = candidates.map(y => new Date(y, +month-1, +day, 12))
    .filter(d => d.getDate() === +day && d.getMonth() === +month-1 &&
      (!weekday || weekdays[d.getDay()].toLowerCase() === weekday.toLowerCase()) && (!year || d.getFullYear() === +year));
  const next = dates.sort((a,b) => Math.abs(+a - +today) - Math.abs(+b - +today))[0];
  if (!next) return;
  next.setDate(next.getDate()+1);
  if (next.getFullYear() <= 9999) return {date:next, year:!!year, weekday:!!weekday, colon};
}

export const listPrefix = /^\s*(?:[-*+]|\d+[.)])\s+(?:\[[ xX]\]\s+)?/;
export function followingDay(line: string, today = new Date()) {
  const marker = listPrefix.exec(line);
  if (!marker) return;
  const next = nextDate(line.slice(marker[0].length),today);
  if (next) return writtenDate(next.date,next.year,next.weekday)+next.colon+' ';
}

const names = ['sonntag','montag','dienstag','mittwoch','donnerstag','freitag','samstag'];
export function dateChoices(input: string, today = new Date()) {
  const term = input.toLowerCase();
  const year = today.getFullYear();
  const month = today.getMonth();
  const day = today.getDate();
  const offset = (days: number) => new Date(year,month,day+days,12);
  if (/^d[+-]\d{1,3}$/.test(term)) return [{name:term,date:writtenDate(offset(Number(term.slice(1))))}];
  const parts = /^(\d{1,2})\.(\d{1,2})(?:\.(\d{4})?)?$/.exec(term);
  if (parts) {
    const [,d,m,y] = parts;
    const date = new Date(y ? +y : year,+m-1,+d,12);
    if (+d !== date.getDate() || +m !== date.getMonth()+1 || date.getFullYear() < 1000) return [];
    return [{name:term,date:writtenDate(date)}];
  }
  const options = relativeDates(today);
  for (let i=1;i<=7;i++) {
    const date = offset(i);
    options.push({name:names[date.getDay()],date:writtenDate(date)});
  }
  return options.filter(o=>o.name.startsWith(term));
}

// Resolve partial dates in local calendar time. A neighbouring date takes
// precedence over the clock, especially in plans crossing New Year.
export function completeDate(fragment: string, previous = '', today = new Date()) {
  const match = /^(?:(So|Mo|Di|Mi|Do|Fr|Sa), *)?(\d{1,2})\.(\d{0,2})(\.?)(\d{0,3})$/i.exec(fragment);
  if (!match) return;
  const [,weekday,day,month,dot,year] = match;
  if ((!month && dot) || (!dot && year) || +day < 1 || +day > 31) return;
  const next = nextDate(previous,today);
  if (!weekday && (!next || next.date.getDate() !== +day)) return;
  const anchor = next?.date ?? today;
  const results: Date[] = [];
  const radius = weekday ? 12 : 0;
  for (let i=-radius;i<=radius;i++) {
    const date = new Date(anchor.getFullYear(),anchor.getMonth()+i,+day,12);
    if (date.getDate() !== +day || date.getFullYear()<1000 || date.getFullYear()>9999) continue;
    if (weekday && weekdays[date.getDay()].toLowerCase() !== weekday.toLowerCase()) continue;
    const mm = pad(date.getMonth()+1);
    if (dot ? +month !== +mm : !mm.startsWith(month)) continue;
    if (!String(date.getFullYear()).startsWith(year)) continue;
    results.push(date);
  }
  const best = results.sort((a,b)=>Math.abs(+a - +anchor) - Math.abs(+b - +anchor))[0];
  if (!best) return;
  const withYear = !next || next.year || !!year;
  const tail = (dot ? '' : pad(best.getMonth()+1).slice(month.length)+'.')
    + (withYear ? String(best.getFullYear()).slice(year.length) : '');
  if (tail) return fragment+tail;
}

export function dateRange(from: string, to: string) {
  const parse = (s: string) => {
    const d = new Date(s+'T12:00:00');
    if (!/^[1-9]\d{3}-\d\d-\d\d$/.test(s) ||
        [d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-') !== s) throw Error('Bitte gültige Daten wählen.');
    return d;
  };
  const date = parse(from), end = parse(to);
  if (end < date) throw Error('Das Ende liegt vor dem Beginn.');
  const dates: string[] = [];
  while (date <= end) {
    if (dates.length === 366) throw Error('Bitte höchstens 366 Tage auswählen.');
    dates.push(writtenDate(date));
    date.setDate(date.getDate()+1);
  }
  return dates;
}
