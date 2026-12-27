import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import type { MarkdownMode } from './editor/MarkdownTabs';

type Page = 'Tagebuch' | 'Notizen' | 'Kalender' | 'Felder' | 'Sicherung';
type Route = { page: Page; day: string; noteId?: number; noteMode?: MarkdownMode };

export function useWorkspaceHistory(initial: Route) {
  // Only an opaque entry marker goes into browser history. The routes live in this unlocked workspace.
  const [session] = useState(() => crypto.randomUUID());
  const [entries] = useState(() => [initial]);
  const index = useRef(0);
  const [visit, show] = useState({ route: initial, back: false, restored: 0 });
  const marker = (entry: number) => ({ diaryHistory: session, entry });
  const current = () => entries[index.current];

  useLayoutEffect(() => {
    history.replaceState(marker(0), '');
    function restore(event: PopStateEvent) {
      const state = event.state;
      const entry =
        state?.diaryHistory === session && Number.isInteger(state.entry) ? state.entry : 0;
      const route = entries[entry] ?? entries[0];
      index.current = entries[entry] ? entry : 0;
      show((previous) => ({ route, back: index.current > 0, restored: previous.restored + 1 }));
    }
    window.addEventListener('popstate', restore);
    return () => window.removeEventListener('popstate', restore);
  }, []);

  function navigate(route: Route, replace = false) {
    const previous = current();
    if (
      previous.page === route.page &&
      previous.day === route.day &&
      previous.noteId === route.noteId
    )
      return;
    if (!replace) {
      const entry = index.current + 1;
      history.pushState(marker(entry), '');
      entries.splice(entry, entries.length - entry, route);
      index.current = entry;
    } else entries[index.current] = route;
    show((previous) => ({ ...previous, route, back: index.current > 0 }));
  }

  function noteMode(mode: MarkdownMode) {
    current().noteMode = mode;
  }
  return { ...visit, current, navigate, noteMode };
}
