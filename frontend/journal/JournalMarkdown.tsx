import { l } from '../i18n.ts';
import { imageInsert } from '../editor/imageInsert';
import type { AccountProfile } from '../Profile';
import { ResizeHandle } from '../ResizeHandle';
import { render } from 'preact';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { history } from '@codemirror/commands';
import { EditorView } from '@codemirror/view';
import { markdown } from '@codemirror/lang-markdown';
import { GFM } from '@lezer/markdown';
import { legacyWiki } from '../noteLinks';
import { JournalSource } from './JournalSource';
import type { Book } from '../database';
import {
  useModeSwitch,
  MarkdownTabs,
  type DefaultEditor,
  type MarkdownMode,
} from '../editor/MarkdownTabs';
import { InlineVisualImage, NoteArticle } from '../notes/Notes';
import type { NoteTarget } from '../noteLinks';
import { VisualEditor } from '../editor/VisualEditor';
import { VisualDiaryTools } from '../editor/VisualDiaryTools';

export function JournalMarkdown({
  book,
  csrf,
  day,
  openNote,
  openDay,
  account,
  defaultEditor,
  readOnly,
  inputId = 'journal-markdown',
  initialMode,
  rememberMode,
}: {
  book: Book;
  csrf: string;
  day: string;
  openNote: (target: NoteTarget) => void;
  openDay: (day: string) => void;
  account: AccountProfile;
  defaultEditor: DefaultEditor;
  readOnly: boolean;
  inputId?: string;
  initialMode?: MarkdownMode;
  rememberMode: (mode: MarkdownMode) => void;
}) {
  const [revision, refresh] = useState(0);
  const [selected, show] = useState<MarkdownMode | undefined>(initialMode);
  const mode = readOnly ? 'read' : (selected ?? defaultEditor);
  const previousDefault = useRef(defaultEditor);
  useLayoutEffect(() => {
    if (previousDefault.current === defaultEditor) return;
    previousDefault.current = defaultEditor;
    show(undefined);
  }, [defaultEditor]);
  useLayoutEffect(() => rememberMode(mode), [mode]);
  const raw = useRef<HTMLTextAreaElement>(null);
  const focusSource = useRef(false);
  const tabs = useModeSwitch((next) => {
    focusSource.current = next === 'source';
    show(next);
  });
  useLayoutEffect(() => {
    if (focusSource.current) raw.current?.focus({ preventScroll: true });
    focusSource.current = false;
  }, [mode]);
  const hidden = useRef<HTMLDivElement>(null);
  const source = useRef<EditorView>();
  const body = book.entry(day);
  useLayoutEffect(() => {
    if (mode !== 'visual') return;
    const view = new EditorView({
      parent: hidden.current!,
      doc: book.entry(day),
      extensions: [
        history(),
        markdown({ extensions: [GFM, legacyWiki], addKeymap: false }),
        EditorView.cspNonce.of(document.getElementById('app')!.dataset.styleNonce!),
      ],
      dispatchTransactions(transactions, active) {
        const updated = transactions.at(-1)?.state;
        const image = transactions[0]?.annotation(imageInsert);
        if (
          updated &&
          transactions.some((tr) => tr.docChanged) &&
          !(image
            ? book.saveImage(day, updated.sliceDoc(), image.meta, image.data)
            : book.setEntry(day, updated.sliceDoc()))
        )
          return;
        active.update(transactions);
      },
    });
    source.current = view;
    return () => {
      source.current = undefined;
      view.destroy();
    };
  }, [mode, book, day]);

  return (
    <section class="journal-markdown">
      <MarkdownTabs
        account={mode === 'visual' ? undefined : account}
        mode={mode}
        defaultEditor={defaultEditor}
        readOnly={readOnly}
        change={tabs.select}
      />
      <div hidden ref={hidden} />
      <div class="paper-content">
        {mode === 'source' && (
          <JournalSource
            inputId={inputId}
            book={book}
            raw={raw}
            body={body}
            save={(value) => book.setEntry(day, value)}
            read={() => book.entry(day)}
          />
        )}
        {mode === 'read' && (
          <NoteArticle
            book={book}
            csrf={csrf}
            body={body}
            open={openNote}
            openDay={openDay}
            empty={l('No daily notes.')}
          />
        )}
        {mode === 'visual' && (
          <div class="visual-note">
            <VisualEditor
              onReady={tabs.visualReady}
              key={revision}
              book={book}
              openNote={openNote}
              openDay={openDay}
              source={() => source.current}
              write={() => show('source')}
              account={account}
              tools={(block, selection, focus, selectedLink, formatTools) => {
                const view = source.current;
                return (
                  view && (
                    <VisualDiaryTools
                      view={view}
                      block={block}
                      selection={selection}
                      account={account}
                      focus={focus}
                      selectedLink={selectedLink}
                      formatTools={formatTools}
                      book={book}
                      close={() => refresh((n) => n + 1)}
                    />
                  )
                );
              }}
              renderImage={(host, markdown, save, table) => {
                render(
                  <InlineVisualImage
                    table={table}
                    props={{ book, csrf, open: openNote, openDay }}
                    raw={markdown}
                    save={save}
                  />,
                  host,
                );
                return () => render(null, host);
              }}
              renderMarkdown={(host, markdown, _locate, inline) => {
                render(
                  <NoteArticle
                    book={book}
                    csrf={csrf}
                    body={markdown}
                    visualPreview
                    inline={inline}
                    open={openNote}
                    openDay={openDay}
                  />,
                  host,
                );
                return () => render(null, host);
              }}
            />
          </div>
        )}
      </div>
      <ResizeHandle pane="paper" />
    </section>
  );
}
