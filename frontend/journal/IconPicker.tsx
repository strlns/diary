import { useRef, useState } from 'preact/hooks';
import { catalogue, favorites, icons } from '../database';

const groups = [...new Set(catalogue.map((e) => e.group))];

export function IconPicker({
  label,
  value,
  choose,
}: {
  label: string;
  value: string;
  choose: (s: string) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, show] = useState(false);
  const [query, search] = useState('');
  const [category, filter] = useState('');
  const [limit, more] = useState(96);
  const terms = query.toLowerCase().trim().split(/\s+/);
  const results = open
    ? catalogue.filter(
        (e) =>
          (!category || category === e.group) && terms.every((term) => e.search.includes(term)),
      )
    : [];
  return (
    <div class="stack picker">
      <label>
        {label}
        <select aria-label={label} value={value} onChange={(e) => choose(e.currentTarget.value)}>
          {Object.entries(favorites).map(([v, name]) => (
            <option value={v}>
              {v} {name}
            </option>
          ))}
          {!Object.hasOwn(favorites, value) && (
            <option value={value}>
              {value} {icons[value]}
            </option>
          )}
        </select>
      </label>
      <button
        class="plain"
        type="button"
        aria-label={'Alle Emojis · ' + label}
        onClick={() => {
          search('');
          filter('');
          more(96);
          show(true);
          dialog.current!.showModal();
        }}
      >
        Alle Emojis
      </button>
      <dialog
        closedby="any"
        ref={dialog}
        aria-label={'Emoji für ' + label}
        onClose={() => show(false)}
      >
        <div class="stack">
          <div class="row">
            <h2 class="grow">{label}</h2>
            <button type="button" onClick={() => dialog.current!.close()}>
              Schließen
            </button>
          </div>
          <input
            aria-label="Emoji suchen"
            type="search"
            placeholder="Suchen oder Emoji einfügen"
            value={query}
            onKeyDown={(e) => {
              if (e.key === 'Enter') e.preventDefault();
            }}
            onInput={(e) => {
              search(e.currentTarget.value);
              more(96);
            }}
          />
          <select
            aria-label="Kategorie"
            value={category}
            onChange={(e) => {
              filter(e.currentTarget.value);
              more(96);
            }}
          >
            <option value="">Alle Kategorien</option>
            {groups.map((g) => (
              <option>{g}</option>
            ))}
          </select>
          <small aria-live="polite">{results.length} Treffer</small>
          <div class="emoji-grid">
            {results.slice(0, limit).map(({ icon, name }) => (
              <button
                key={icon}
                type="button"
                aria-label={name}
                aria-pressed={value === icon}
                onClick={() => {
                  choose(icon);
                  dialog.current!.close();
                }}
              >
                {icon}
              </button>
            ))}
          </div>
          {limit < results.length && (
            <button type="button" onClick={() => more(limit + 96)}>
              Mehr anzeigen
            </button>
          )}
        </div>
      </dialog>
    </div>
  );
}
