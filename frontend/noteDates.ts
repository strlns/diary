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
export function followingDay(line: string, today = new Date()) {
  const match = /^\s*(?:[-*+]|\d+[.)])\s+(?:\[[ xX]\]\s+)?(?:(So|Mo|Di|Mi|Do|Fr|Sa),\s*)?(\d{1,2})\.(\d{1,2})\.(\d{4})?(:?)\s+\S/.exec(line);
  if (!match) return;
  const [, weekday, day, month, year, colon] = match;
  const candidates = year ? [+year] : Array.from({length: 17}, (_, i) => today.getFullYear() + i - 8);
  const dates = candidates.map(y => new Date(y, +month-1, +day, 12))
    .filter(d => d.getDate() === +day && d.getMonth() === +month-1 &&
      (!weekday || weekdays[d.getDay()] === weekday) && (!year || d.getFullYear() === +year));
  const next = dates.sort((a,b) => Math.abs(+a - +today) - Math.abs(+b - +today))[0];
  if (!next) return;
  next.setDate(next.getDate()+1);
  if (next.getFullYear() <= 9999) return writtenDate(next, !!year, !!weekday) + colon + ' ';
}
