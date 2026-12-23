import { useLayoutEffect, useState } from 'preact/hooks';
import { CalendarDays, ChevronLeft, ChevronRight, AlignLeft, ListChecks, SlidersHorizontal } from 'lucide-preact';
import { type Book, type Field, indicator, icons } from './database';
import { JournalMarkdown } from './JournalMarkdown';
import type { NoteTarget } from './noteLinks';
import { Landscape } from './Landscape';

export function iso(date = new Date()) {
  return [String(date.getFullYear()).padStart(4,'0'), String(date.getMonth()+1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-');
}
function date(value: string) { return new Date((value.length === 11 ? '+0' : '') + value + 'T12:00:00'); }
function offset(value: string, days: number) {
  const d = date(value);
  d.setDate(d.getDate() + days);
  return iso(d);
}
const longDate = new Intl.DateTimeFormat('de-DE',{dateStyle:'long'});
function format(value: string, options: Intl.DateTimeFormatOptions) {
  return date(value).toLocaleDateString('de-DE', options);
}
function meaning(f: Field, yes?: boolean) {
  return f.name + ' · ' + (f.kind === 'text' ? 'Text vorhanden' : yes === undefined ? 'Offen' : yes ? 'Ja' : 'Nein');
}
type Props = { book: Book; day: string; select: (day: string) => void; notes: () => void; fields: () => void; openNote:(target:NoteTarget)=>void; tabMode:'cursor'|'line' };
export function Journal({ book, day, select, notes, fields, openNote, tabMode }: Props) {
  const [month, setMonth] = useState(day.slice(0,7));
  const first = month + '-01';
  const start = offset(first, -((date(first).getDay()+6)%7));
  const config = book.fields();
  const answers = book.markers(start, offset(start,41));
  const values = new Map(book.answers(day).map(a => [a.field, a.value]));
  const today = iso();
  const jump = (value: string) => {
    if (!/^\d{4}-\d\d-\d\d$/.test(value) || value < '1000-01-01' || value > '9999-12-31') return;
    select(value);
    setMonth(value.slice(0,7));
  };
  function shift(n: number) {
    const d = date(first);
    d.setMonth(d.getMonth()+n);
    if (d.getFullYear() >= 1000 && d.getFullYear() <= 9999) setMonth(iso(d).slice(0,7));
  }
  // Keep the keyboard handler in sync with the displayed date before the next keydown.
  useLayoutEffect(() => {
    function key(e: KeyboardEvent) {
      if (document.querySelector('.workspace[inert], dialog[open]') || (e.target as HTMLElement).closest('input,textarea,select,[contenteditable]') || e.ctrlKey || e.metaKey || e.altKey) return;
      if (!e.shiftKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
        e.preventDefault();
        jump(offset(day,e.key === 'ArrowUp' ? -7 : 7));
      }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        const n = e.key === 'ArrowLeft' ? -1 : 1;
        if (e.shiftKey) shift(n); else jump(offset(day,n));
      }
      if (e.key.toLowerCase() === 'h') jump(iso());
    }
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [day, month]);

  return <div class="journal">
    <section class="panel calendar" aria-label="Monatskalender">
      <div class="banner"><Landscape/>
        <div class="row"><h2>{format(first, { month: 'long', year: 'numeric' })}</h2>
          <button class="icon" aria-label="Voriger Monat" onClick={() => shift(-1)}><ChevronLeft/></button>
          <button class="icon" aria-label="Nächster Monat" onClick={() => shift(1)}><ChevronRight/></button>
        </div>
      </div>
      <div class="grid">
        {['Mo','Di','Mi','Do','Fr','Sa','So'].map(d => <b>{d}</b>)}
        {Array.from({ length: 42 }, (_, i) => {
          const key = offset(start, i);
          const markers = config.flatMap(f => {
            const value = answers.get(key + '/' + f.id);
            const symbol = indicator(f, value);
            return symbol ? [{ symbol, label: meaning(f, value ? value !== 'no' : undefined) }] : [];
          });
          const label = [longDate.format(date(key)), ...markers.map(m => m.label)].join(', ');
          return <button class={'day' + (key.startsWith(month) ? '' : ' outside')} title={label} aria-label={label}
            aria-pressed={key === day} aria-current={key === today ? 'date' : undefined} onClick={() => jump(key)}>
            <span>{date(key).getDate()}</span>
            <small>{markers.slice(0,3).map(m => m.symbol).join('')}{markers.length > 3 && '+'}</small>
          </button>;
        })}
      </div>
      <div class="dates row"><CalendarDays/>
        <input aria-label="Datum auswählen" type="date" value={day} min="1000-01-01" max="9999-12-31"
          onChange={e => jump(e.currentTarget.value)}/>
        <button onClick={() => jump(iso())}>Heute</button>
      </div>
      <details><summary>Kalenderzeichen</summary>
        <p>Der Ring markiert heute, die gefüllte Fläche den gewählten Tag. Ein + zeigt weitere Zeichen an.</p>
        {config.flatMap(f => [f.yes, f.no, f.archived ? '' : f.empty_icon].map((icon,i) => icon && <p><strong>{icon} {icons[icon]}</strong> · {meaning(f,i === 2 ? undefined : i === 0)}</p>))}
      </details>
    </section>
    <section class="panel entry" key={day}>
      <div class="row heading"><div class="grow">
        <small>{day === today ? 'Heute · ' : ''}{format(day, { weekday:'long' })}</small>
        <h2>{format(day, { day:'numeric', month:'long', year:'numeric' })}</h2>
      </div>
        <button class="icon" aria-label="Voriger Tag" onClick={() => jump(offset(day,-1))}><ChevronLeft/></button>
        <button class="icon" aria-label="Nächster Tag" onClick={() => jump(offset(day,1))}><ChevronRight/></button>
      </div>
      <JournalMarkdown book={book} day={day} openNote={openNote} openDay={jump} tabMode={tabMode}/>
      {config.filter(f => !f.archived).map(f => {
        const value = values.get(f.id) ?? '';
        return f.kind === 'text' ? <label key={f.id}><span><AlignLeft/>{f.name}</span>
          <textarea autoComplete="off" rows={2} placeholder="Text eintragen …" value={value}
            onInput={e => book.answer(day,f,e.currentTarget.value)}/></label>
        : <div key={f.id} class="question" role="group" aria-label={f.name}><span><ListChecks/>{f.name}</span>
          <div class="options">{[['','Offen'],['yes','Ja'],['no','Nein']].map(([v,label]) =>
            <button aria-pressed={value === v} onClick={() => book.answer(day,f,v)}>{label}</button>)}</div>
        </div>;
      })}
      {config.filter(f => f.archived && values.has(f.id)).map(f => <div class="archived">
        <small>{f.name} · archiviert</small><p>{f.kind === 'text' ? values.get(f.id) : values.get(f.id)==='yes' ? 'Ja' : 'Nein'}</p>
      </div>)}
      <div class="row wrap"><button class="plain" onClick={notes}><AlignLeft/>Zu den Notizen</button>
      <button class="plain" onClick={fields}><SlidersHorizontal/>Felder anpassen</button></div>
    </section>
  </div>;
}
