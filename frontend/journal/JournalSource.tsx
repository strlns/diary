import { sourceLink } from '../editor/sourceLink';
import type { Book } from '../database';
import type { RefObject } from 'preact';
import { clipped, type Box } from '../editor/popupPlacement';
import { useMemo, useState } from 'preact/hooks';
import { EditorState } from '@codemirror/state';
import { markdown } from '@codemirror/lang-markdown';
import { GFM } from '@lezer/markdown';
import { legacyWiki } from '../noteLinks';
import { dateHintAt, dateTrigger } from '../editor/dateHint';
import { DatePopup } from '../editor/DatePopup';
import { JournalTools } from './JournalTools';

const language = markdown({ extensions: [GFM, legacyWiki], addKeymap: false });

// A textarea has no DOM range for its caret. Measure the same wrapped text
// in a temporary, hidden element, without changing focus or selection.
function measure(input: HTMLTextAreaElement) {
  const mirror = document.createElement('div');
  const style = getComputedStyle(input);
  Object.assign(mirror.style, {
    position: 'fixed',
    visibility: 'hidden',
    top: '0',
    left: '0',
    width: input.clientWidth + 'px',
    boxSizing: 'border-box',
    border: '0',
    letterSpacing: style.letterSpacing,
    tabSize: style.tabSize,
    direction: style.direction,
    fontFamily: style.fontFamily,
    fontSize: style.fontSize,
    fontWeight: style.fontWeight,
    fontStyle: style.fontStyle,
    lineHeight: style.lineHeight,
    padding: style.padding,
    whiteSpace: 'pre-wrap',
    overflowWrap: 'break-word',
  });
  const cursor = document.createElement('span');
  cursor.textContent = input.value.slice(input.selectionStart) || '\u200b';
  mirror.append(input.value.slice(0, input.selectionStart), cursor);
  document.body.append(mirror);
  const pos = cursor.getClientRects()[0] ?? cursor.getBoundingClientRect();
  const origin = mirror.getBoundingClientRect();
  mirror.remove();
  return { x: pos.left - origin.left, y: pos.top - origin.top, height: pos.height };
}

// Text layout is stable across page and textarea scrolls. Never rebuild a
// full offscreen copy of a long entry on every animation frame.
function caretReader() {
  let offset: ReturnType<typeof measure> | undefined;
  let previous = '';
  return (input: HTMLTextAreaElement, clip: Box) => {
    const style = getComputedStyle(input);
    const layout = [
      input.clientWidth,
      style.font,
      style.lineHeight,
      style.letterSpacing,
      style.padding,
      style.tabSize,
      style.direction,
    ].join('|');
    if (!offset || layout !== previous) {
      offset = measure(input);
      previous = layout;
    }
    const box = input.getBoundingClientRect();
    const top = box.top + input.clientTop + offset.y - input.scrollTop;
    const left = box.left + input.clientLeft + offset.x - input.scrollLeft;
    return clipped({ top, left, bottom: top + offset.height, right: left + 1 }, clip);
  };
}

export function JournalSource({
  book,
  inputId,
  raw,
  body,
  save,
  read,
}: {
  book: Book;
  inputId: string;
  raw: RefObject<HTMLTextAreaElement>;
  body: string;
  save: (value: string) => boolean;
  read: () => string;
}) {
  const [hint, show] = useState<ReturnType<typeof dateHintAt>>();
  const caret = useMemo(caretReader, [hint, body]);
  function suggestions(input: HTMLTextAreaElement, composing: boolean) {
    const pos = input.selectionStart;
    if (
      composing ||
      pos !== input.selectionEnd ||
      !dateTrigger(input.value.slice(Math.max(0, pos - 36), pos))
    ) {
      show(undefined);
      return;
    }
    const state = EditorState.create({
      doc: input.value,
      selection: { anchor: pos },
      extensions: [language],
    });
    const available = dateHintAt(state);
    show(available);
    return !!available;
  }
  function accept(index: number) {
    const input = raw.current!;
    show(undefined);
    if (
      !hint ||
      input.selectionStart !== hint.pos ||
      input.selectionEnd !== hint.pos ||
      input.value.slice(hint.from, hint.pos) !== hint.fragment
    )
      return;
    input.setSelectionRange(hint.from, hint.pos);
    if (!document.execCommand('insertText', false, hint.links[index])) {
      input.setRangeText(hint.links[index], hint.from, hint.pos, 'end');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }
  return (
    <div class="source-paper">
      <JournalTools
        book={book}
        input={raw}
        linkAt={(doc, anchor, head) =>
          sourceLink(
            EditorState.create({ doc, selection: { anchor, head }, extensions: [language] }),
          )
        }
      />
      <textarea
        ref={raw}
        id={inputId}
        autoComplete="off"
        rows={4}
        value={body}
        onInput={(e) => {
          if (!save(e.currentTarget.value)) e.currentTarget.value = read();
          suggestions(e.currentTarget, e.isComposing);
        }}
        onPointerDown={(e) => {
          if (e.pointerType === 'mouse') show(undefined);
        }}
        onCompositionStart={() => show(undefined)}
        onCompositionEnd={(e) => suggestions(e.currentTarget, false)}
        onKeyDown={(e) => {
          if (
            e.key === 'ArrowDown' &&
            !hint &&
            !e.shiftKey &&
            !e.ctrlKey &&
            !e.metaKey &&
            !e.altKey &&
            suggestions(e.currentTarget, e.isComposing)
          ) {
            e.preventDefault();
            return;
          }
          if (/^(Arrow|Home|End|Page)/.test(e.key)) show(undefined);
        }}
      />
      {hint && raw.current && (
        <DatePopup
          key={hint.pos + hint.fragment}
          host={raw.current}
          options={hint.options}
          accept={accept}
          close={() => show(undefined)}
          coords={(clip) => {
            const input = raw.current;
            if (input && input.selectionStart === hint.pos && input.selectionEnd === hint.pos)
              return caret(input, clip);
          }}
        />
      )}
    </div>
  );
}
