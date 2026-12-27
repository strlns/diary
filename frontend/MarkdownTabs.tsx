export type MarkdownMode = 'read' | 'source' | 'visual';
export type DefaultEditor = Exclude<MarkdownMode, 'read'>;

const labels = { source: 'MD bearbeiten', visual: 'Visuell', read: 'Lesen' };
const orders = {
  visual: ['visual', 'source', 'read'],
  source: ['source', 'visual', 'read'],
} as const;

export function MarkdownTabs({
  mode,
  change,
  defaultEditor,
  readOnly = false,
}: {
  mode: MarkdownMode;
  change: (mode: MarkdownMode) => void;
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
          onClick={() => change(tab)}
        >
          {labels[tab]}
        </button>
      ))}
    </div>
  );
}
