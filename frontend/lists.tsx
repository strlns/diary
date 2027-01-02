import { l } from './i18n.ts';
import { useState } from 'preact/hooks';
import { ChevronLeft, ChevronRight } from 'lucide-preact';

export function usePages<T>(items: T[], size = 50, scope = '', active = -1) {
  const initial = Math.max(0, Math.floor(active / size));
  const [page, setPage] = useState({ scope, index: initial });
  const count = Math.ceil(items.length / size);
  const index = Math.max(0, Math.min(count - 1, page.scope === scope ? page.index : initial));
  const controls = count > 1 && (
    <div class="row pages">
      <button
        type="button"
        aria-label={l('Previous page')}
        disabled={!index}
        onClick={() => setPage({ scope, index: index - 1 })}
      >
        <ChevronLeft />
      </button>
      <small>
        {index + 1} / {count}
      </small>
      <button
        type="button"
        aria-label={l('Next page')}
        disabled={index + 1 === count}
        onClick={() => setPage({ scope, index: index + 1 })}
      >
        <ChevronRight />
      </button>
    </div>
  );
  return { visible: items.slice(index * size, (index + 1) * size), controls, offset: index * size };
}

export function useListSearch(items: string[], label: string, selected?: string) {
  const [query, search] = useState('');
  const term = query.trim().toLowerCase();
  const enabled = items.length > 20;
  const matches = (item: string) =>
    !enabled || !term || item === selected || item.toLowerCase().includes(term);
  const input = enabled && (
    <input
      class="list-search"
      type="search"
      autoComplete="off"
      aria-label={label}
      placeholder={label}
      value={query}
      onInput={(e) => search(e.currentTarget.value)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') e.preventDefault();
      }}
    />
  );
  return { input, matches };
}
