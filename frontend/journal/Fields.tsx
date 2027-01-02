import { FieldIcon } from './FieldIcon';
import { l } from '../i18n.ts';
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
  const [yes, setYes] = useState({ value: field?.yes ?? '', colors: field?.yes_colors ?? '' });
  const [no, setNo] = useState({ value: field?.no ?? '', colors: field?.no_colors ?? '' });
  const [allDays, setAllDays] = useState(field?.empty_all_days === 1);
  const [empty, setEmpty] = useState({
    value: field?.empty_icon ?? '',
    colors: field?.empty_colors ?? '',
  });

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
              yes: yes.value,
              yes_colors: yes.colors,
              no: kind === 'choice' ? no.value : '',
              no_colors: kind === 'choice' ? no.colors : '',
              empty_all_days: kind === 'choice' && allDays ? 1 : 0,
              empty_icon: kind === 'choice' ? empty.value : '',
              empty_colors: kind === 'choice' ? empty.colors : '',
            },
            field?.id,
          )
        )
          done();
      }}
    >
      <h2>{field ? l('Edit field') : l('New field')}</h2>
      <label>
        {l('Label')}
        <input
          required
          autoFocus
          maxLength={100}
          value={name}
          onInput={(e) => setName(e.currentTarget.value)}
        />
      </label>
      <label>
        {l('Field type')}
        <select
          disabled={!!field}
          value={kind}
          onChange={(e) => setKind(e.currentTarget.value as Field['kind'])}
        >
          <option value="text">{l('Multiline text')}</option>
          <option value="choice">{l('Yes/no question')}</option>
        </select>
      </label>
      {field && (
        <small>
          {l(
            'To change the type, archive this field and create a new one. Names and symbols also apply to past days.',
          )}
        </small>
      )}
      <div class="pickers">
        <IconPicker
          label={kind === 'choice' ? l('If yes') : l('If filled in')}
          selection={yes}
          choose={setYes}
        />
        {kind === 'choice' && <IconPicker label={l('If no')} selection={no} choose={setNo} />}
        {kind === 'choice' && (
          <IconPicker label={l('If empty')} selection={empty} choose={setEmpty} />
        )}
      </div>
      {kind === 'choice' && empty.value && (
        <Checkbox
          label={l('Also show the symbol today and on future days')}
          checked={allDays}
          onChange={setAllDays}
        />
      )}
      <div class="row">
        <button class="primary" disabled={!name.trim()}>
          {l('Save field')}
        </button>
        <button type="button" onClick={done}>
          {l('Cancel')}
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
          {l('New field')}
        </button>
      </div>
      <p>
        {l(
          'Choose which symbols appear on the calendar. “If empty” displays a symbol for unanswered questions without saving an answer. Archived fields keep their past answers.',
        )}
      </p>
      {controls}
      {visible.map((f, i) => (
        <div class="row field" key={f.id}>
          <div class="grow">
            <b>
              <OverflowText text={f.name} />
            </b>
            <small>
              {f.archived ? l('Archived · ') : ''}
              {f.kind === 'choice' ? l('Yes / No') : 'Text'}
              {f.yes && (
                <>
                  {f.kind === 'text' ? l(' · Filled in ') : l(' · Yes ')}
                  <FieldIcon value={f.yes} colors={f.yes_colors} />
                </>
              )}
              {f.no && (
                <>
                  {l(' · No ')}
                  <FieldIcon value={f.no} colors={f.no_colors} />
                </>
              )}
              {f.empty_icon && (
                <>
                  {l(' · Open ')}
                  <FieldIcon value={f.empty_icon} colors={f.empty_colors} />
                </>
              )}
            </small>
          </div>
          {!f.archived && (
            <>
              <button
                class="icon"
                aria-label={l('Move {name} up', { name: f.name })}
                disabled={!(offset + i)}
                onClick={() => book.swap(f, active[offset + i - 1])}
              >
                <ArrowUp />
              </button>
              <button
                class="icon"
                aria-label={l('Move {name} down', { name: f.name })}
                disabled={offset + i === active.length - 1}
                onClick={() => book.swap(f, active[offset + i + 1])}
              >
                <ArrowDown />
              </button>
            </>
          )}
          <button
            class="icon"
            aria-label={l('Edit {name}', { name: f.name })}
            onClick={() => setEdit(f)}
          >
            <Pencil />
          </button>
          <button
            class="icon"
            aria-label={l(f.archived ? 'Restore {name}' : 'Archive {name}', { name: f.name })}
            onClick={() => book.archive(f)}
          >
            {f.archived ? <ArchiveRestore /> : <Archive />}
          </button>
        </div>
      ))}
    </section>
  );
}
