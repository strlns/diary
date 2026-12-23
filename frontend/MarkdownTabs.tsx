import { TestTubeDiagonal } from 'lucide-preact';

export type MarkdownMode = 'read'|'source'|'visual';

export function MarkdownTabs({mode,change}:{mode:MarkdownMode;change:(mode:MarkdownMode)=>void}) {
  return <div class="options note-tabs" role="group" aria-label="Markdown-Ansicht">
    <button type="button" aria-pressed={mode==='read'} onClick={()=>change('read')}>Lesen</button>
    <button type="button" aria-pressed={mode==='source'} onClick={()=>change('source')}>MD bearbeiten</button>
    <button type="button" aria-pressed={mode==='visual'} onClick={()=>change('visual')} title="Visuell (Beta)">
      Visuell <TestTubeDiagonal size={16} aria-hidden="true"/>
    </button>
  </div>;
}
