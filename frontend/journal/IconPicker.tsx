import { FieldIcon, fieldIconColors } from './FieldIcon';
import { l } from '../i18n.ts';
import { useRef, useState } from 'preact/hooks';
import { catalogue, favorites, iconName } from '../database';

const groups = [...new Set(catalogue.map((e) => e.group))];

export type IconSelection = { value: string; colors: string };

export function IconPicker({
  label,
  selection: { value, colors },
  choose,
}: {
  label: string;
  selection: IconSelection;
  choose: (selection: IconSelection) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, show] = useState(false);
  const [query, search] = useState('');
  const [category, filter] = useState('');
  const [limit, more] = useState(96);
  const [svg, setSvg] = useState(false);
  const drawing = value.startsWith('svg:');
  const [outline, background] = fieldIconColors(value, colors);
  function select(icon: string) {
    if (icon !== value) choose({ value: icon, colors: '' });
  }
  function pick(drawings: boolean) {
    setSvg(drawings);
    search('');
    filter('');
    more(96);
    show(true);
    dialog.current!.showModal();
  }
  const terms = query.toLowerCase().trim().split(/\s+/);
  const results = open
    ? catalogue.filter(
        (e) =>
          (e.group === 'SVG icons') === svg &&
          (!category || category === e.group) &&
          terms.every((term) => e.search.includes(term)),
      )
    : [];
  return (
    <div class="stack picker">
      <label>
        {label}
        <span class="picker-select">
          <select aria-label={label} value={value} onChange={(e) => select(e.currentTarget.value)}>
            {Object.entries(favorites).map(([v, name]) => (
              <option value={v}>
                {v} {l(name)}
              </option>
            ))}
            {!Object.hasOwn(favorites, value) && (
              <option value={value}>
                {drawing ? iconName(value) : value + ' ' + iconName(value)}
              </option>
            )}
          </select>
          {drawing && (
            <span class="picker-preview" aria-hidden="true">
              <FieldIcon value={value} colors={colors} />
            </span>
          )}
        </span>
      </label>
      <div class="picker-actions">
        <button
          class="plain"
          type="button"
          aria-label={l('All emoji · ') + label}
          onClick={() => pick(false)}
        >
          {l('All emoji')}
        </button>
        <button
          type="button"
          class="plain"
          aria-label={l('SVG icons') + ' · ' + label}
          onClick={() => pick(true)}
        >
          {l('SVG icons')}
        </button>
      </div>
      {drawing && (
        <div class="picker-colors" role="group" aria-label={label}>
          <label>
            {l('Icon outline')}
            <input
              type="color"
              value={outline}
              onInput={(e) => choose({ value, colors: e.currentTarget.value + ':' + background })}
            />
          </label>
          <label>
            {l('Icon background')}
            <input
              type="color"
              value={background}
              onInput={(e) => choose({ value, colors: outline + ':' + e.currentTarget.value })}
            />
          </label>
          {colors && (
            <button type="button" class="plain" onClick={() => choose({ value, colors: '' })}>
              {l('Reset icon colors')}
            </button>
          )}
        </div>
      )}
      <dialog
        closedby="any"
        ref={dialog}
        aria-label={(svg ? l('SVG icons') + ' · ' : l('Emoji for ')) + label}
        onClose={() => show(false)}
      >
        <div class="stack">
          <div class="row">
            <h2 class="grow">{label}</h2>
            <button type="button" onClick={() => dialog.current!.close()}>
              {l('Close')}
            </button>
          </div>
          <input
            aria-label={svg ? l('Search SVG icons') : l('Search emoji')}
            type="search"
            placeholder={svg ? l('Search SVG icons') : l('Search or paste an emoji')}
            value={query}
            onKeyDown={(e) => {
              if (e.key === 'Enter') e.preventDefault();
            }}
            onInput={(e) => {
              search(e.currentTarget.value);
              more(96);
            }}
          />
          {!svg && (
            <select
              aria-label={l('Category')}
              value={category}
              onChange={(e) => {
                filter(e.currentTarget.value);
                more(96);
              }}
            >
              <option value="">{l('All categories')}</option>
              {groups
                .filter((g) => g !== 'SVG icons')
                .map((g) => (
                  <option value={g}>{l(g)}</option>
                ))}
            </select>
          )}
          <small aria-live="polite">
            {results.length} {l('Results')}
          </small>
          <div class={svg ? 'emoji-grid svg-options' : 'emoji-grid'}>
            {results.slice(0, limit).map(({ icon, name }) => (
              <button
                key={icon}
                type="button"
                aria-label={name}
                aria-pressed={value === icon}
                onClick={() => {
                  select(icon);
                  dialog.current!.close();
                }}
              >
                <FieldIcon value={icon} colors={icon === value ? colors : undefined} />
                {svg && <span>{name}</span>}
              </button>
            ))}
          </div>
          {limit < results.length && (
            <button type="button" onClick={() => more(limit + 96)}>
              {l('Show more')}
            </button>
          )}
        </div>
      </dialog>
    </div>
  );
}
