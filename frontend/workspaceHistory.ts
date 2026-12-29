import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { iso } from './calendarDates';
import type { Book, Note } from './database';
import type { MarkdownMode } from './editor/MarkdownTabs';

type Page = 'Tagebuch' | 'Notizen' | 'Kalender' | 'Felder' | 'Sicherung';
export type Route = {
  page: Page;
  day: string;
  month?: string;
  dayMode?: MarkdownMode;
  large?: boolean;
  noteId?: number;
  noteLink?: string;
  noteMode?: MarkdownMode;
  noteFolded?: boolean;
};

// Resolve only against the newly unlocked book. SQLite can reuse a deleted row id.
function resume(book: Book, saved?: Route): Route {
  if (!saved) return { page: 'Tagebuch', day: iso() };
  if (saved.page !== 'Notizen') return saved;
  const { page, day, noteId, noteLink } = saved;
  if (noteId !== undefined && noteLink !== undefined) {
    const id = book.resolveNoteId(noteId, noteLink);
    if (id !== undefined) return { ...saved, noteId: id };
  }
  return { page, day };
}

export function useWorkspaceHistory(book: Book, saved?: Route) {
  // Only an opaque entry marker goes into browser history. The routes live in this unlocked workspace.
  const [session] = useState(() => crypto.randomUUID());
  const [entries] = useState(() => [resume(book, saved)]);
  const index = useRef(0);
  const [visit, show] = useState({ route: entries[0], back: false, restored: 0 });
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
      previous.month === route.month &&
      previous.noteId === route.noteId
    )
      return;
    if (previous.day !== route.day || previous.page !== route.page) route.dayMode = undefined;
    if (previous.page !== route.page) route.noteFolded = undefined;
    if (!replace) {
      const entry = index.current + 1;
      history.pushState(marker(entry), '');
      entries.splice(entry, entries.length - entry, route);
      index.current = entry;
    } else entries[index.current] = route;
    show((previous) => ({ ...previous, route, back: index.current > 0 }));
  }

  function rememberNote(note: Note | undefined, mode: MarkdownMode, folded: boolean) {
    const route = current();
    route.noteId = note?.id;
    route.noteLink = note?.link_id;
    route.noteMode = mode;
    route.noteFolded = folded;
  }
  function rememberDayMode(mode: MarkdownMode) {
    current().dayMode = mode;
  }
  return { ...visit, current, navigate, rememberNote, rememberDayMode };
}
