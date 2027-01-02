import { l } from '../i18n.ts';
import { Settings } from 'lucide-preact';
import type { AccountProfile } from '../Profile';
import { EditorSettings } from './EditorSettings';
import { useState, useRef } from 'preact/hooks';

export type MarkdownMode = 'read' | 'source' | 'visual';
export type DefaultEditor = Exclude<MarkdownMode, 'read'>;

const labels = { source: 'Edit Markdown', visual: 'Visual', read: 'Read' };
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
  account,
  readOnly = false,
}: {
  mode: MarkdownMode;
  change: (mode: MarkdownMode, tab: HTMLButtonElement) => void;
  defaultEditor: DefaultEditor;
  account?: AccountProfile;
  readOnly?: boolean;
}) {
  const [settings, configure] = useState(false);
  return (
    <>
      <div class="options note-tabs" role="group" aria-label={l('Markdown view')}>
        {orders[defaultEditor].map((tab) => (
          <button
            key={tab}
            type="button"
            aria-pressed={mode === tab}
            title={tab === 'visual' ? l('Visual (Beta)') : undefined}
            disabled={readOnly && tab !== 'read'}
            onClick={(e) => {
              if (tab !== mode) change(tab, e.currentTarget);
            }}
          >
            {l(labels[tab])}
          </button>
        ))}
        {account && (
          <button
            class="icon"
            type="button"
            disabled={!account.ready && !account.failed}
            aria-label={account.failed ? l('Reload profile') : l('Editor settings')}
            onClick={() => (account.failed ? account.reload() : configure(true))}
          >
            <Settings />
          </button>
        )}
      </div>
      {account && settings && <EditorSettings account={account} close={() => configure(false)} />}
    </>
  );
}
