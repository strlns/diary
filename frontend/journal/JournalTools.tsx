import { l } from '../i18n.ts';
import type { VisualLink } from '../editor/VisualEditor';
import { LinkDialog } from '../editor/LinkDialog';
import type { Book } from '../database';
import { selectedDay } from '../noteDates';
import { DateInsert } from '../editor/DateInsert';
import { useState } from 'preact/hooks';
import type { RefObject } from 'preact';
import {
  Heading1,
  Heading2,
  Bold,
  Italic,
  Strikethrough,
  CodeXml,
  Quote,
  List,
  ListOrdered,
  ListChecks,
  Link2,
  Table2,
  Undo2,
  Redo2,
} from 'lucide-preact';

const tools = [
  ['Heading 1', Heading1, '# '],
  ['Heading 2', Heading2, '## '],
  ['Bold', Bold, '**', '**'],
  ['Italic', Italic, '*', '*'],
  ['Strikethrough', Strikethrough, '~~', '~~'],
  ['Inline code', CodeXml, '`', '`'],
  ['Quote', Quote, '> '],
  ['List', List, '- '],
  ['Numbered list', ListOrdered, '1. '],
  ['Task list', ListChecks, '- [ ] '],
  ['Insert link', Link2, '['],
  ['Insert table', Table2, '| ', ' |  |\n| --- | --- |\n|  |  |\n'],
] as const;

export function JournalTools({
  input,
  book,
  linkAt,
}: {
  book: Book;
  linkAt: (doc: string, from: number, to: number) => VisualLink | undefined;
  input: RefObject<HTMLTextAreaElement>;
}) {
  const [link, setLink] = useState<VisualLink & { original: string }>();
  const [calendar, setCalendar] = useState<{ from: number; to: number; label: string }>();
  function insert(prefix: string, suffix?: string) {
    const el = input.current!;
    el.focus();
    const { value, selectionStart: start, selectionEnd: end } = el;
    const label = value.slice(start, end);
    if (prefix === '[' && selectedDay(label)) {
      setCalendar({ from: start, to: end, label });
      return;
    }
    if (prefix === '[') {
      const target = linkAt(value, start, end);
      if (target) setLink({ ...target, original: value });
      return;
    }
    const line = value.lastIndexOf('\n', start - 1) + 1;
    const from = suffix === undefined ? Math.min(line, start) : start;
    const selected = value.slice(from, end);
    if (prefix === '| ' && start > line) prefix = '\n' + prefix;
    const text =
      suffix === undefined
        ? selected
            .split('\n')
            .map((part, i) => (prefix === '1. ' ? String(i + 1) + '. ' : prefix) + part)
            .join('\n')
        : prefix + selected + suffix;
    el.setSelectionRange(from, end);
    // Keep the browser's textarea undo history when supported.
    if (!document.execCommand('insertText', false, text)) {
      el.setRangeText(text, from, end, 'end');
      el.dispatchEvent(new Event('input', { bubbles: true }));
    }
    if (suffix) el.setSelectionRange(from + prefix.length, from + prefix.length + selected.length);
  }
  return (
    <>
      <div
        class="tools journal-tools"
        role="group"
        aria-label={l('Markdown tools')}
        onMouseDown={(e) => e.preventDefault()}
      >
        {tools.map(([label, Icon, before, after]) => (
          <button
            type="button"
            class="icon"
            aria-label={l(label)}
            onClick={() => insert(before, after)}
          >
            <Icon />
          </button>
        ))}
        {(
          [
            ['Undo', Undo2, 'undo'],
            ['Redo', Redo2, 'redo'],
          ] as const
        ).map(([label, Icon, command]) => (
          <button
            type="button"
            class="icon"
            aria-label={l(label)}
            onClick={() => {
              input.current?.focus();
              document.execCommand(command);
            }}
          >
            <Icon />
          </button>
        ))}
      </div>
      {link && (
        <LinkDialog
          book={book}
          link={link}
          close={() => {
            setLink(undefined);
            input.current?.focus();
          }}
          save={(text) => {
            const el = input.current!;
            if (el.value !== link.original) throw Error(l('Selection changed. Reopen the dialog.'));
            el.focus();
            el.setSelectionRange(link.from, link.to);
            if (!document.execCommand('insertText', false, text)) {
              el.setRangeText(text, link.from, link.to, 'end');
              el.dispatchEvent(new Event('input', { bubbles: true }));
            }
            if (
              el.value !==
              link.original.slice(0, link.from) + text + link.original.slice(link.to)
            )
              throw Error(l('Couldn’t save the link.'));
            setLink(undefined);
          }}
        />
      )}
      {calendar && (
        <DateInsert
          table={false}
          selected={calendar.label}
          linkByDefault
          close={() => {
            setCalendar(undefined);
            input.current?.focus();
          }}
          insert={(dates, range) => {
            const el = input.current!;
            if (el.value.slice(calendar.from, calendar.to) !== calendar.label)
              throw Error(l('Selection changed. Select the date again.'));
            el.focus();
            el.setSelectionRange(calendar.from, calendar.to);
            const text = range ? dates.join('\n') : dates[0];
            if (!document.execCommand('insertText', false, text)) {
              el.setRangeText(text, calendar.from, calendar.to, 'end');
              el.dispatchEvent(new Event('input', { bubbles: true }));
            }
          }}
        />
      )}
    </>
  );
}
