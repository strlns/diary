import { useRef } from 'preact/hooks';

export type MarkdownMode = 'read' | 'source' | 'visual';
export type DefaultEditor = Exclude<MarkdownMode, 'read'>;

const labels = { source: 'MD bearbeiten', visual: 'Visuell', read: 'Lesen' };
const orders = {
  visual: ['visual', 'source', 'read'],
  source: ['source', 'visual', 'read'],
} as const;

// The visual editor loads asynchronously. Only transfer focus if the user
// is still on the tab that requested it.
export function useModeSwitch(change: (mode: MarkdownMode) => void) {
  const pending = useRef<HTMLButtonElement>();
  return {
    select(mode: MarkdownMode, tab: HTMLButtonElement) {
      pending.current = mode === 'visual' ? tab : undefined;
      if (pending.current) tab.focus({ preventScroll: true });
      change(mode);
    },
    visualReady(focus: () => void) {
      if (pending.current === document.activeElement) focus();
      pending.current = undefined;
    },
  };
}

export function MarkdownTabs({
  mode,
  change,
  defaultEditor,
  readOnly = false,
}: {
  mode: MarkdownMode;
  change: (mode: MarkdownMode, tab: HTMLButtonElement) => void;
  defaultEditor: DefaultEditor;
  readOnly?: boolean;
}) {
  return (
    <div class="options note-tabs" role="group" aria-label="Markdown-Ansicht">
      {orders[defaultEditor].map((tab) => (
        <button
          key={tab}
          type="button"
          aria-pressed={mode === tab}
          title={tab === 'visual' ? 'Visuell (Beta)' : undefined}
          disabled={readOnly && tab !== 'read'}
          onClick={(e) => {
            if (tab !== mode) change(tab, e.currentTarget);
          }}
        >
          {labels[tab]}
        </button>
      ))}
    </div>
  );
}
