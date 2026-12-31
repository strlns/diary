import { usePages } from '../lists';
import { OverflowText } from '../OverflowText';
import { Checkbox } from '../Checkbox';
import { useState } from 'preact/hooks';
import { Archive, ArchiveRestore, ArrowDown, ArrowUp, Pencil, Plus } from 'lucide-preact';
import { IconPicker } from './IconPicker';
import { type Field, type Book } from '../database';

function Edit({ book, field, done }: { book: Book; field?: Field; done: () => void }) {
  const [kind, setKind] = useState(field?.kind ?? 'text');
  const [name, setName] = useState(field?.name ?? '');
  const [yes, setYes] = useState(field?.yes ?? '');
  const [no, setNo] = useState(field?.no ?? '');
  const [allDays, setAllDays] = useState(field?.empty_all_days === 1);
  const [empty, setEmpty] = useState(field?.empty_icon ?? '');

  return (
    <form
      autoComplete="off"
      class="panel stack"
      onSubmit={(e) => {
        e.preventDefault();
        if (
          book.saveField(
            {
              name,
              kind,
              yes,
              no: kind === 'choice' ? no : '',
              empty_all_days: kind === 'choice' && allDays ? 1 : 0,
              empty_icon: kind === 'choice' ? empty : '',
            },
            field?.id,
          )
        )
          done();
      }}
    >
      <h2>{field ? 'Feld bearbeiten' : 'Neues Feld'}</h2>
      <label>
        Bezeichnung
        <input
          required
          autoFocus
          maxLength={100}
          value={name}
          onInput={(e) => setName(e.currentTarget.value)}
        />
      </label>
      <label>
        Feldtyp
        <select
          disabled={!!field}
          value={kind}
          onChange={(e) => setKind(e.currentTarget.value as Field['kind'])}
        >
          <option value="text">Mehrzeiliger Text</option>
          <option value="choice">Ja/Nein-Frage</option>
        </select>
      </label>
      {field && (
        <small>
          Für einen anderen Typ das Feld archivieren und ein neues anlegen. Name und Zeichen gelten
          auch für frühere Tage.
        </small>
      )}
      <div class="pickers">
        <IconPicker label={kind === 'choice' ? 'Bei Ja' : 'Bei Text'} value={yes} choose={setYes} />
        {kind === 'choice' && <IconPicker label="Bei Nein" value={no} choose={setNo} />}
        {kind === 'choice' && <IconPicker label="Falls leer" value={empty} choose={setEmpty} />}
      </div>
      {kind === 'choice' && empty && (
        <Checkbox label="„Offen“ für alle Tage anzeigen" checked={allDays} onChange={setAllDays} />
      )}
      <div class="row">
        <button class="primary" disabled={!name.trim()}>
          Feld speichern
        </button>
        <button type="button" onClick={done}>
          Abbrechen
        </button>
      </div>
    </form>
  );
}

export function Fields({ book }: { book: Book }) {
  const [edit, setEdit] = useState<Field | 'new'>();
  const all = book.fields();
  const active = all.filter((f) => !f.archived);
  const { visible, controls, offset } = usePages([...active, ...all.filter((f) => f.archived)]);
  if (edit)
    return (
      <Edit book={book} field={edit === 'new' ? undefined : edit} done={() => setEdit(undefined)} />
    );
  return (
    <section class="panel stack field-panel">
      <div class="row wrap">
        <button class="primary" onClick={() => setEdit('new')}>
          <Plus />
          Neues Feld
        </button>
      </div>
      <p>
        Du legst fest, welche Zeichen im Kalender erscheinen. „Falls leer“ zeigt ein Zeichen für
        offene Fragen, ohne eine Antwort zu speichern. Archivierte Felder behalten ihre früheren
        Antworten.
      </p>
      {controls}
      {visible.map((f, i) => (
        <div class="row field" key={f.id}>
          <div class="grow">
            <b>
              <OverflowText text={f.name} />
            </b>
            <small>
              {f.archived ? 'Archiviert · ' : ''}
              {f.kind === 'choice' ? 'Ja / Nein' : 'Text'}
              {f.yes && (f.kind === 'text' ? ' · Ausgefüllt ' : ' · Ja ') + f.yes}
              {f.no && ' · Nein ' + f.no}
              {f.empty_icon && ' · Offen ' + f.empty_icon}
            </small>
          </div>
          {!f.archived && (
            <>
              <button
                class="icon"
                aria-label={f.name + ' nach oben'}
                disabled={!(offset + i)}
                onClick={() => book.swap(f, active[offset + i - 1])}
              >
                <ArrowUp />
              </button>
              <button
                class="icon"
                aria-label={f.name + ' nach unten'}
                disabled={offset + i === active.length - 1}
                onClick={() => book.swap(f, active[offset + i + 1])}
              >
                <ArrowDown />
              </button>
            </>
          )}
          <button class="icon" aria-label={f.name + ' bearbeiten'} onClick={() => setEdit(f)}>
            <Pencil />
          </button>
          <button
            class="icon"
            aria-label={f.name + (f.archived ? ' reaktivieren' : ' archivieren')}
            onClick={() => book.archive(f)}
          >
            {f.archived ? <ArchiveRestore /> : <Archive />}
          </button>
        </div>
      ))}
    </section>
  );
}
