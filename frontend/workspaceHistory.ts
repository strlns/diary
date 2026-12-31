import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { noteIdPattern } from './noteLinks';
import { iso, ordinal, offset } from './calendarDates';
import type { Book, Note } from './database';
import type { MarkdownMode } from './editor/MarkdownTabs';

type Page = 'Tagebuch' | 'Notizen' | 'Kalender' | 'Bilder' | 'Felder' | 'Sicherung';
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

function fragment(route: Route) {
  const module = '#/' + route.page.toLowerCase();
  if (route.page === 'Tagebuch' || route.page === 'Kalender')
    return module + '/' + route.day.slice(0, 4) + '-' + String(ordinal(route.day)).padStart(3, '0');
  return route.page === 'Notizen' && route.noteLink && noteIdPattern.test(route.noteLink)
    ? module + '/' + route.noteLink
    : module;
}

function readRoute(book: Book): Route | undefined {
  const match = /^#\/(tagebuch|kalender|notizen|bilder|felder|sicherung)(?:\/([^/]+))?$/.exec(
    location.hash,
  );
  if (!match) return;
  const [, name, value] = match;
  const page = (name[0].toUpperCase() + name.slice(1)) as Page;
  const day = iso();
  if (!value) return { page, day };
  if (page === 'Notizen' && noteIdPattern.test(value)) {
    const noteId = book.resolveNoteId(0, value);
    return { page, day, noteId, noteLink: noteId === undefined ? undefined : value };
  }
  if ((page === 'Tagebuch' || page === 'Kalender') && /^[1-9]\d{3}-\d{3}$/.test(value)) {
    const year = value.slice(0, 4),
      n = Number(value.slice(5));
    if (n >= 1 && n <= ordinal(year + '-12-31'))
      return { page, day: offset(year + '-01-01', n - 1) };
  }
}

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
  // Editor state and database row ids stay in this unlocked workspace.
  const [session] = useState(() => crypto.randomUUID());
  const [entries] = useState<Array<{ route: Route; back: boolean }>>(() => [
    { route: saved ? resume(book, saved) : (readRoute(book) ?? resume(book)), back: false },
  ]);
  const index = useRef(0);
  const [visit, show] = useState({ ...entries[0], restored: 0 });
  const marker = (entry: number) => ({ diaryHistory: session, entry });
  const current = () => entries[index.current].route;

  useLayoutEffect(() => {
    history.replaceState(marker(0), '', fragment(current()));
    function restore(event: PopStateEvent) {
      const state = event.state;
      if (!state) {
        const route = readRoute(book) ?? current();
        const entry = index.current + 1;
        entries.splice(entry, entries.length - entry, { route, back: false });
        history.replaceState(marker(entry), '', fragment(route));
        index.current = entry;
        show((previous) => ({ route, back: false, restored: previous.restored + 1 }));
        return;
      }
      const entry =
        state?.diaryHistory === session && Number.isInteger(state.entry) ? state.entry : 0;
      const restored = entries[entry] ?? entries[0];
      index.current = entries[entry] ? entry : 0;
      history.replaceState(marker(index.current), '', fragment(restored.route));
      show((previous) => ({ ...restored, restored: previous.restored + 1 }));
    }
    window.addEventListener('popstate', restore);
    return () => {
      window.removeEventListener('popstate', restore);
      history.replaceState(null, '', location.pathname + location.search);
    };
  }, []);

  function navigate(route: Route, kind: 'standard' | 'detail-link' | 'replace' = 'standard') {
    const previous = current();
    if (
      previous.page === route.page &&
      previous.day === route.day &&
      previous.month === route.month &&
      previous.noteId === route.noteId
    ) {
      if (kind === 'standard' && entries[index.current].back) {
        entries[index.current].back = false;
        show((previous) => ({ ...previous, back: false }));
      }
      return;
    }
    if (previous.day !== route.day || previous.page !== route.page) route.dayMode = undefined;
    if (previous.page !== route.page) route.noteFolded = undefined;
    if (route.page === 'Notizen' && route.noteId !== previous.noteId)
      route.noteLink = book.notes().find((n) => n.id === route.noteId)?.link_id;
    const back =
      kind === 'detail-link' ||
      (kind === 'replace' && previous.day === route.day && entries[index.current].back);
    if (kind !== 'replace') {
      const entry = index.current + 1;
      history.pushState(marker(entry), '', fragment(route));
      entries.splice(entry, entries.length - entry, { route, back });
      index.current = entry;
    } else {
      entries[index.current] = { route, back };
      history.replaceState(marker(index.current), '', fragment(route));
    }
    show((previous) => ({ ...previous, route, back }));
  }

  function rememberNote(note: Note | undefined, mode: MarkdownMode, folded: boolean) {
    const route = current();
    route.noteId = note?.id;
    route.noteLink = note?.link_id;
    route.noteMode = mode;
    route.noteFolded = folded;
    if (route.page === 'Notizen' && location.hash !== fragment(route))
      history.replaceState(marker(index.current), '', fragment(route));
  }
  function rememberDayMode(mode: MarkdownMode) {
    current().dayMode = mode;
  }
  return { ...visit, current, navigate, rememberNote, rememberDayMode };
}
