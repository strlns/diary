import { l } from '../i18n.ts';
import { selectedDay } from '../noteDates';
import { LinkDialog } from './LinkDialog';
import type { VisualLink } from './VisualEditor';
import { useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import { CalendarDays, ImagePlus, Link2, Scissors, Settings2 } from 'lucide-preact';
import { syntaxTree } from '@codemirror/language';
import type { EditorView } from '@codemirror/view';
import type { Book } from '../database';
import { message } from '../common';
import { DateCopy, datePlan } from './DateCopy';
import { DateInsert } from './DateInsert';
import { EditorHelp } from './EditorHelp';
import { EditorSettings } from './EditorSettings';
import type { AccountProfile } from '../Profile';
import { dateTable } from './noteTable';
import { afterVisualBlock, type VisualBlock } from './visualSource';

type Range = { from: number; to: number };
type Picker = { doc: EditorView['state']['doc']; range?: Range };
const stale = 'The note has changed. Reopen the tool.';
const useMarkdown = 'Place the cursor in plain text or choose Edit Markdown.';

export function VisualDiaryTools({
  view,
  block,
  selection,
  book,
  account,
  focus,
  selectedLink,
  formatTools,
  close,
  chooseImage,
  move,
}: {
  view: EditorView;
  block: VisualBlock;
  selection?: Range;
  book: Book;
  account: AccountProfile;
  focus: () => void;
  selectedLink: () => VisualLink | undefined;
  formatTools: (link: ComponentChildren) => ComponentChildren;
  close: () => void;
  chooseImage?: () => void;
  move?: (from: number, to: number) => void;
}) {
  const [editing, edit] = useState<{ link: VisualLink; doc: EditorView['state']['doc'] }>();
  const [calendar, setCalendar] = useState<Picker>();
  const [settings, configure] = useState(false);
  const [error, fail] = useState('');
  const doc = view.state.doc;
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
    if (view.state.doc !== picker.doc || !view.dom.isConnected) throw Error(l(stale));
  }
  function change(picker: Picker, range: Range, insert: string, onSaved: () => void) {
    valid(picker);
    if (doc.sliceString(range.from, range.to) === insert) return;
    view.dispatch({
      changes: { ...range, insert },
      selection: { anchor: range.from + insert.length },
    });
    if (view.state.doc === picker.doc) throw Error(l('Couldn’t save the change.'));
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
  return (
    <>
      {formatTools(
        <button
          type="button"
          class="icon link-tool"
          aria-label={l('Insert link')}
          aria-expanded={!!editing}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() =>
            run(() => {
              const selected = selectedLink();
              if (selected) {
                setCalendar(undefined);
                edit({ link: selected, doc: view.state.doc });
                return;
              }
              if (!linkRange) throw Error(l(useMarkdown));
              setCalendar(undefined);
              const label = doc.sliceString(linkRange.from, linkRange.to);
              const day = selectedDay(label);
              edit({ doc, link: { ...linkRange, label, target: day ? 'diary-day:' + day : '' } });
            })
          }
        >
          <Link2 />
        </button>,
      )}
      <div class="visual-diary-tools">
        <div class="row wrap">
          <button
            type="button"
            class="icon"
            aria-label={l('Insert date')}
            aria-expanded={!!calendar}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              fail('');
              setCalendar(calendar ? undefined : { doc, range: inText });
            }}
          >
            <CalendarDays />
          </button>
          {chooseImage && (
            <button
              type="button"
              class="icon"
              aria-label={l('Insert image')}
              onMouseDown={(e) => e.preventDefault()}
              onClick={chooseImage}
            >
              <ImagePlus />
            </button>
          )}
          {move && cut && doc.sliceString(cut.from, cut.to).trim() && (
            <button
              type="button"
              class="icon"
              aria-label={l('Move selection')}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() =>
                run(() => {
                  valid({ doc });
                  if (doc.sliceString(block.from, block.to) !== block.text)
                    throw Error(l(useMarkdown));
                  move(cut.from, cut.to);
                })
              }
            >
              <Scissors />
            </button>
          )}
          <button
            type="button"
            class="icon"
            aria-haspopup="dialog"
            aria-label={account.failed ? l('Reload profile') : l('Editor settings')}
            disabled={!account.ready && !account.failed}
            onClick={() => (account.failed ? account.reload() : configure(true))}
          >
            <Settings2 />
          </button>
          <EditorHelp visual />
        </div>
        {settings && (
          <EditorSettings
            account={account}
            close={() => {
              configure(false);
              focus();
            }}
          />
        )}
        {editing && (
          <LinkDialog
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
                if (at === undefined) throw Error(l(useMarkdown));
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
                  throw Error(l(useMarkdown));
                change(calendar, calendar.range, dates[0], close);
              }
            }}
          />
        )}
        {!calendar &&
          !editing &&
          !settings &&
          plan &&
          plan.from >= block.from &&
          plan.to <= block.to && (
            <DateCopy plan={plan} view={view} clear={() => {}} focus={focus} applied={close} />
          )}
        {error && <p role="alert">{error}</p>}
      </div>
    </>
  );
}
