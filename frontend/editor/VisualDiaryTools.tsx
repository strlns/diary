import { selectedDay } from '../noteDates';
import { VisualLinkDialog } from './VisualLinkDialog';
import type { VisualLink } from './VisualEditor';
import { useState } from 'preact/hooks';
import { CalendarDays, ImagePlus, Link2, Scissors } from 'lucide-preact';
import { syntaxTree } from '@codemirror/language';
import type { EditorView } from '@codemirror/view';
import type { Book, Note } from '../database';
import { message } from '../common';
import { DateCopy, datePlan } from './DateCopy';
import { DateInsert } from './DateInsert';
import { EditorHelp } from './EditorHelp';
import { linkChoices } from './noteCompletion';
import type { LinkDraft } from '../noteLinks';
import { dateTable } from './noteTable';
import { afterVisualBlock, type VisualBlock } from './visualSource';

type Range = { from: number; to: number };
type Picker = { doc: EditorView['state']['doc']; range?: Range };
const stale = 'Die Notiz hat sich geändert. Öffne das Werkzeug erneut.';
const useMarkdown = 'Setze den Cursor in einfachen Text oder verwende MD bearbeiten.';

export function VisualDiaryTools({
  view,
  block,
  selection,
  book,
  focus,
  selectedLink,
  close,
  chooseImage,
  create,
  move,
}: {
  view: EditorView;
  block: VisualBlock;
  selection?: Range;
  book: Book;
  focus: () => void;
  selectedLink: () => VisualLink | undefined;
  close: () => void;
  chooseImage?: (block: VisualBlock) => void;
  create?: (draft: LinkDraft) => void;
  move?: (from: number, to: number) => void;
}) {
  const [editing, edit] = useState<{ link: VisualLink; doc: EditorView['state']['doc'] }>();
  const [link, setLink] = useState<Picker>();
  const [calendar, setCalendar] = useState<Picker>();
  const [query, search] = useState('');
  const [error, fail] = useState('');
  const doc = view.state.doc;
  const closeLink = () => {
    setLink(undefined);
    focus();
  };
  const closeCalendar = () => {
    setCalendar(undefined);
    focus();
  };
  const exact = selection && doc.sliceString(block.from, block.to) === block.text;
  let plain = exact;
  if (selection && exact) {
    for (
      let node = syntaxTree(view.state).resolveInner(selection.from, -1);
      node.parent;
      node = node.parent
    ) {
      if (['FencedCode', 'CodeBlock', 'InlineCode', 'HTMLBlock'].includes(node.name)) plain = false;
    }
  }
  const inText = plain ? selection : undefined;
  const linkRange =
    inText && !doc.sliceString(inText.from, inText.to).includes('\n') ? inText : undefined;
  const plan =
    selection && exact
      ? selection.from === selection.to
        ? datePlan(view.state, block.from, block.to, false)
        : datePlan(view.state, selection.from, selection.to, false)
      : undefined;
  const cut = exact && selection.from !== selection.to ? selection : undefined;
  function valid(picker: Picker) {
    if (view.state.doc !== picker.doc || !view.dom.isConnected) throw Error(stale);
  }
  function change(picker: Picker, range: Range, insert: string, onSaved: () => void) {
    valid(picker);
    if (doc.sliceString(range.from, range.to) === insert) return;
    view.dispatch({
      changes: { ...range, insert },
      selection: { anchor: range.from + insert.length },
    });
    if (view.state.doc === picker.doc) throw Error('Änderung konnte nicht gespeichert werden.');
    onSaved();
  }
  function run(action: () => void) {
    fail('');
    try {
      action();
    } catch (e) {
      fail(message(e));
    }
  }
  const options =
    link?.range &&
    linkChoices(
      book.notes(),
      (n: Note) => book.ensureLinkId(n),
      create,
      link.range.from,
      link.range.to,
      query,
    ).options;
  return (
    <div class="visual-diary-tools">
      <div class="row wrap">
        <button
          type="button"
          class="icon"
          title="Link einfügen"
          aria-label="Link einfügen"
          aria-expanded={!!link}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() =>
            run(() => {
              const selected = selectedLink();
              if (selected) {
                setLink(undefined);
                setCalendar(undefined);
                edit({ link: selected, doc: view.state.doc });
                return;
              }
              if (!linkRange) throw Error(useMarkdown);
              setCalendar(undefined);
              const label = doc.sliceString(linkRange.from, linkRange.to);
              const day = selectedDay(label);
              if (day) {
                setLink(undefined);
                edit({ doc, link: { ...linkRange, label, target: 'diary-day:' + day } });
                return;
              }
              search('');
              setLink(link ? undefined : { doc, range: linkRange });
            })
          }
        >
          <Link2 />
        </button>
        <button
          type="button"
          class="icon"
          title="Datum einfügen"
          aria-label="Datum einfügen"
          aria-expanded={!!calendar}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            fail('');
            setLink(undefined);
            setCalendar(calendar ? undefined : { doc, range: inText });
          }}
        >
          <CalendarDays />
        </button>
        {chooseImage && (
          <button
            type="button"
            class="icon"
            title="Bild einfügen"
            aria-label="Bild einfügen"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => chooseImage(block)}
          >
            <ImagePlus />
          </button>
        )}
        {move && cut && doc.sliceString(cut.from, cut.to).trim() && (
          <button
            type="button"
            class="icon"
            title="Auswahl in neue Notiz"
            aria-label="In neue Notiz verschieben"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() =>
              run(() => {
                valid({ doc });
                if (doc.sliceString(block.from, block.to) !== block.text) throw Error(useMarkdown);
                move(cut.from, cut.to);
              })
            }
          >
            <Scissors />
          </button>
        )}
        {chooseImage && <EditorHelp visual />}
      </div>
      {editing && (
        <VisualLinkDialog
          link={editing.link}
          book={book}
          close={() => {
            edit(undefined);
            focus();
          }}
          save={(value) => {
            change(editing, editing.link, value, close);
            edit(undefined);
          }}
        />
      )}
      {options && (
        <div
          class="stack visual-links"
          onKeyDown={(e) => {
            if (e.key === 'Escape') closeLink();
          }}
        >
          <label>
            Notiz oder Kalendertag
            <input
              autoFocus
              type="search"
              value={query}
              maxLength={160}
              onInput={(e) => search(e.currentTarget.value)}
            />
          </label>
          <div class="list">
            {options.map((option, i) => (
              <button
                type="button"
                key={i}
                onClick={() =>
                  run(() => {
                    valid(link!);
                    const range = link!.range!;
                    if (typeof option.apply === 'function') {
                      view.dispatch({ selection: { anchor: range.from, head: range.to } });
                      option.apply(view, option, range.from, range.to);
                    } else {
                      change(link!, range, option.apply ?? option.label, close);
                      return;
                    }
                    if (view.state.doc !== link!.doc) close();
                  })
                }
              >
                {option.label}
                {option.detail && <small>{option.detail}</small>}
              </button>
            ))}
          </div>
          <button type="button" onClick={closeLink}>
            Linkauswahl schließen
          </button>
        </div>
      )}
      {calendar && (
        <DateInsert
          selected={
            calendar.range && calendar.doc.sliceString(calendar.range.from, calendar.range.to)
          }
          table={false}
          close={closeCalendar}
          insert={(dates, range) => {
            valid(calendar);
            if (range) {
              const at = afterVisualBlock(view, block);
              if (at === undefined) throw Error(useMarkdown);
              change(
                calendar,
                { from: at, to: at },
                (at ? '\n\n' : '') + dateTable(dates).trimEnd(),
                close,
              );
            } else {
              if (
                !calendar.range ||
                doc.lineAt(calendar.range.from).number !== doc.lineAt(calendar.range.to).number
              )
                throw Error(useMarkdown);
              change(calendar, calendar.range, dates[0], close);
            }
          }}
        />
      )}
      {!calendar && !link && plan && plan.from >= block.from && plan.to <= block.to && (
        <DateCopy plan={plan} view={view} clear={() => {}} focus={focus} applied={close} />
      )}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
