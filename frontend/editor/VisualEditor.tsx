import { l, language as locale } from '../i18n.ts';
import { formattedPaste } from './formattedPaste';
import { PasteChoice } from './PasteChoice';
import { visualFocus } from './visualFocus';
import { openExternalLink } from '../linkPrivacy';
import { VisualTableBlock } from './VisualTableBlock';
import { tableSession } from './tableSession';
import { tablesIn, unsupported } from './tableSource';
import { emptyTable } from './noteTable';
import { clipped, selectionAnchor, type Box } from './popupPlacement';
import { DatePopup } from './DatePopup';
import type { Book } from '../database';
import type { Profile } from '../api';
import type { AccountProfile } from '../Profile';
import { LinkDialog } from './LinkDialog';
import {
  VisualLinkMenu,
  linkInSelection,
  trackLinkActivation,
  type LinkActivation,
} from './VisualLinkMenu';
import { linkId, type NoteTarget } from '../noteLinks';
import { calendarDate, dayLink, readDate } from '../noteDates';
import type { MarkdownNode } from '@milkdown/transformer';
import { imageSize } from '../imageMarkdown';
import { dateHintAt } from './dateHint';
import {
  Bold,
  Italic,
  Strikethrough,
  CodeXml,
  Quote,
  List,
  ListOrdered,
  ListChecks,
  IndentIncrease,
  IndentDecrease,
  Minus,
  Undo2,
  Redo2,
  FileCode,
  Table2,
} from 'lucide-preact';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { undo, redo, isolateHistory } from '@codemirror/commands';
import { Transaction as SourceTransaction } from '@codemirror/state';
import type { EditorView as SourceView } from '@codemirror/view';
import type { EditorView } from '@milkdown/prose/view';
import type { Transaction } from '@milkdown/prose/state';
import type { Node } from '@milkdown/prose/model';
import type { VisualBlock } from './visualSource';
import { language } from '@codemirror/language';
import type { SyntaxNode } from '@lezer/common';
import { markdown } from '../markdown';
import {
  imageInsert,
  insertedImageMarkdown,
  type ImagePlacement,
  type PreparedImage,
} from './imageInsert';
import { Fragment as ToolbarFragment, render, type ComponentChildren } from 'preact';
import {
  visualBlocks,
  markdownRuns,
  standaloneImage,
  wikiPieces,
  afterVisualBlock,
} from './visualSource';

type Kit = typeof import('./milkdownVisual');
type RenderMarkdown = (
  host: HTMLElement,
  raw: string,
  locate: () => VisualBlock | undefined,
  inline?: boolean,
) => () => void;
export type RenderImage = (
  host: HTMLElement,
  raw: string,
  save: (raw: string) => void,
  table?: boolean,
) => () => void;
type ImageClipboard = {
  accepts: (id: string) => boolean;
  insert: (files: File[], place: ImagePlacement) => void;
  choose: (place: ImagePlacement) => void;
};
const imageReference = (raw: string) =>
  standaloneImage({ text: raw, from: 0, to: raw.length, locked: true });
const imageDragType = 'application/x-diary-image-move';

function dashListPrefixes(lines: string[]) {
  if (lines.length < 2) return;
  const markers = lines.map((line) => /^( {0,3})- {1,4}(?=\S)/.exec(line));
  const indent = markers[0]?.[1];
  if (indent === undefined || !markers.every((marker) => marker?.[1] === indent)) return;
  return markers.map((marker) => marker![0].length);
}

export type VisualLink = { from: number; to: number; target: string; label: string };

type Action =
  | 'paragraph'
  | 'heading'
  | 'bold'
  | 'italic'
  | 'strike'
  | 'code'
  | 'codeBlock'
  | 'quote'
  | 'bullet'
  | 'ordered'
  | 'task'
  | 'indent'
  | 'outdent'
  | 'rule'
  | 'undo'
  | 'redo';
const unavailable = 'This text can’t be safely opened in Visual mode. Choose Edit Markdown.';
const stale = 'The Markdown text has changed. Switch to Visual again.';
const emptyParagraph = (node: Node) => node.type.name === 'paragraph' && !node.childCount;

function sameNode(left: Node, right: Node): boolean {
  if (left.type !== right.type || left.childCount !== right.childCount) return false;
  const kind = left.type.name;
  // List commands create the structural nodes before their Markdown-only
  // marker, spacing and item-number attributes have been derived.
  if (kind === 'list_item') {
    if (left.attrs.checked !== right.attrs.checked) return false;
  } else if (kind === 'ordered_list') {
    if (left.attrs.order !== right.attrs.order) return false;
  } else if (kind !== 'bullet_list' && !left.sameMarkup(right)) return false;
  if (left.isText) return left.eq(right);
  for (let i = 0; i < left.childCount; i++) {
    if (!sameNode(left.child(i), right.child(i))) return false;
  }
  return true;
}

function sameContent(left: Node, right: Node) {
  // A new top-level empty paragraph is a cursor position until text is entered.
  const children = (node: Node) =>
    Array.from({ length: node.childCount }, (_, i) => node.child(i)).filter(
      (n) => !emptyParagraph(n),
    );
  const a = children(left),
    b = children(right);
  return a.length === b.length && a.every((node, i) => sameNode(node, b[i]));
}

function controller(
  kit: Kit,
  host: HTMLElement,
  source: SourceView,
  fail: (message: string, draft?: string) => void,
  selectionChanged: () => void,
  preferences: () => Pick<Profile, 'tabMode' | 'autoLists'>,
  book: Book,
  renderMarkdown: RenderMarkdown,
  imageClipboard?: ImageClipboard,
  renderImage?: RenderImage,
) {
  const {
    Editor,
    rootCtx,
    editorViewCtx,
    editorViewOptionsCtx,
    defaultValueCtx,
    parserCtx,
    serializerCtx,
    remarkStringifyOptionsCtx,
    commandsCtx,
    docSchema,
    textSchema,
    paragraphAttr,
    paragraphSchema,
    headingIdGenerator,
    headingAttr,
    headingSchema,
    hardbreakAttr,
    hardbreakSchema,
    blockquoteAttr,
    blockquoteSchema,
    codeBlockAttr,
    codeBlockSchema,
    hrAttr,
    hrSchema,
    bulletListAttr,
    bulletListSchema,
    orderedListAttr,
    orderedListSchema,
    listItemAttr,
    listItemSchema,
    emphasisAttr,
    emphasisSchema,
    strongAttr,
    strongSchema,
    inlineCodeAttr,
    inlineCodeSchema,
    extendListItemSchemaForTask,
    strikethroughAttr,
    strikethroughSchema,
    remarkGFMPlugin,
    commonmarkRemark,
    remarkPreserveEmptyLinePlugin,
    splitListItemCommand,
    syncListOrderPlugin,
    taskCheckboxPlugin,
    toggleBlockquoteCommand,
    toggleBulletListCommand,
    toggleOrderedListCommand,
    toggleTaskListCommand,
    baseKeymap,
    setBlockType,
    toggleMark,
    liftListItem,
    sinkListItem,
    NodeSelection,
    TextSelection,
    Fragment,
    Slice,
    $nodeSchema,
    $markSchema,
    $remark,
  } = kit;

  const locations = new WeakMap<HTMLElement, () => VisualBlock | undefined>();
  let snapshot = source.state.doc;
  let current = source.state.sliceDoc();
  let view: EditorView | undefined;
  let live = true;
  let escapeTab = false;
  let structure = false;
  let wrote = false;
  let editingTable = false;
  let caret: HTMLElement | undefined;
  function clearCaret() {
    caret?.remove();
    caret = undefined;
  }
  let draggedImage: { doc: Node; node: Node; pos: number } | undefined;
  const check = () => {
    if (!live || !source.dom.isConnected || source.state.doc !== snapshot) throw Error(l(stale));
  };
  const calendarLink = $markSchema('calendar_link', () => ({
    attrs: { href: {}, title: { default: null } },
    inclusive: false,
    toDOM: (mark) => [
      'span',
      { 'data-day': mark.attrs.href.slice(10), class: 'visual-day-link' },
      0,
    ],
    parseMarkdown: {
      match: (node) =>
        node.type === 'link' &&
        typeof node.url === 'string' &&
        node.url.startsWith('diary-day:') &&
        !!calendarDate(node.url.slice(10)),
      runner: (state, node, type) => {
        state.openMark(type, { href: node.url, title: node.title ?? null });
        state.next(node.children);
        state.closeMark(type);
      },
    },
    toMarkdown: {
      match: (mark) => mark.type.name === 'calendar_link',
      runner: (state, mark) => {
        state.withMark(mark, 'link', undefined, { url: mark.attrs.href, title: mark.attrs.title });
      },
    },
  }));
  const parseInline = $remark('diary-inline', () => () => (root, file) => {
    const source = String(file.value);
    function walk(parent: MarkdownNode) {
      const children = parent.children ?? [];
      for (let i = 0; i < children.length; i++) {
        const node = children[i];
        const start = node.position?.start.offset,
          end = node.position?.end.offset;
        const rawSource =
          start === undefined || end === undefined ? undefined : source.slice(start, end);
        if (
          node.type === 'text' &&
          rawSource === node.value &&
          rawSource?.includes('[[') &&
          parent.type !== 'link'
        ) {
          const pieces = wikiPieces(rawSource);
          if (!pieces.some((piece) => piece.link)) continue;
          children.splice(
            i,
            1,
            ...pieces.map(({ raw, link }) => ({
              type: link ? 'diaryNoteLink' : 'text',
              value: raw,
            })),
          );
          i += pieces.length - 1;
        } else if (
          node.type === 'link' &&
          typeof node.url === 'string' &&
          linkId(node.url) &&
          rawSource
        ) {
          children[i] = { ...node, type: 'diaryNoteLink', value: rawSource };
        } else if (node.type === 'image' && renderImage) {
          if (start === undefined || end === undefined) continue;
          const next = children[i + 1];
          const size =
            next?.type === 'text' && next.position?.start.offset === end
              ? imageSize(source.slice(end))
              : undefined;
          const suffix =
            size && typeof next.value === 'string' && next.value.startsWith(size.raw)
              ? size.raw
              : '';
          const raw = source.slice(start, end) + suffix;
          if (!imageReference(raw)) continue;
          children[i] = { ...node, type: 'diaryImage', value: raw };
          if (suffix) {
            next.value = String(next.value).slice(suffix.length);
            if (!next.value) children.splice(i + 1, 1);
            else if (next.position?.start.offset !== undefined) {
              next.position.start.offset += suffix.length;
              next.position.start.column += suffix.length;
            }
          }
        } else walk(node);
      }
    }
    walk(root as unknown as MarkdownNode);
  });
  const noteLink = $nodeSchema('diary_note_link', () => ({
    inline: true,
    group: 'inline',
    atom: true,
    selectable: false,
    attrs: { raw: {} },
    toDOM: (node) => ['span', {}, node.attrs.raw],
    parseMarkdown: {
      match: (node) => node.type === 'diaryNoteLink',
      runner: (state, node, type) => {
        state.addNode(type, { raw: node.value });
      },
    },
    toMarkdown: {
      match: (node) => node.type.name === 'diary_note_link',
      runner: (state, node) => {
        state.addNode('html', undefined, node.attrs.raw);
      },
    },
  }));
  const diaryImage = $nodeSchema('diary_image', () => ({
    inline: true,
    group: 'inline',
    atom: true,
    attrs: { raw: {} },
    toDOM: () => ['span'],
    parseMarkdown: {
      match: (node) => node.type === 'diaryImage',
      runner: (state, node, type) => {
        state.addNode(type, { raw: node.value });
      },
    },
    toMarkdown: {
      match: (node) => node.type.name === 'diary_image',
      runner: (state, node) => {
        state.addNode('html', undefined, node.attrs.raw);
      },
    },
  }));
  const preservedMarkdown = $nodeSchema('preserved_markdown', () => ({
    group: 'block',
    atom: true,
    selectable: false,
    isolating: true,

    attrs: { raw: {} },
    toDOM: () => ['div'],
    parseMarkdown: { match: () => false, runner: () => {} },
    toMarkdown: {
      match: (node) => node.type.name === 'preserved_markdown',
      runner: (state, node) => {
        state.addNode('html', undefined, node.attrs.raw);
      },
    },
  }));
  const focus = visualFocus(host);
  const editor = Editor.make()
    .config((ctx) => {
      ctx.set(rootCtx, host);
      ctx.update(remarkStringifyOptionsCtx, (options) => ({
        ...options,
        handlers: {
          ...options.handlers,
          // A whitespace-only line starts a new block instead of a hard break.
          break: (_node, _parent, _state, { before }) =>
            !before || before.endsWith('\n') ? '\\\n' : '  \n',
        },
      }));
      // Keep editing disabled until the source has passed the round-trip check.
      ctx.set(defaultValueCtx, '');
      ctx.set(editorViewOptionsCtx, {
        handleScrollToSelection: focus.handleScrollToSelection,
        editable: () => false,
        attributes: {
          tabindex: '0',
          'aria-label': l('Visual text'),
          role: 'textbox',
          'aria-multiline': 'true',
        },
        dispatchTransaction: dispatch,
        nodeViews: {
          diary_note_link(node, _view, getPos) {
            const dom = document.createElement('span');
            dom.className = 'visual-note-link';
            dom.contentEditable = 'false';
            const locate = () => {
              const pos = getPos();
              if (pos === undefined) return;
              check();
              const mapped = visualBlockAt(pos);
              if (!mapped) return;
              const { block, child, local } = mapped;
              const siblings: number[] = [];
              child.descendants((candidate, at) => {
                if (candidate.type === node.type && candidate.attrs.raw === node.attrs.raw)
                  siblings.push(at);
              });
              const matches = linksIn(
                block,
                (candidate) => block.text.slice(candidate.from, candidate.to) === node.attrs.raw,
              );
              const match = matches[siblings.indexOf(local)];
              if (matches.length === siblings.length && match)
                return { ...match, text: node.attrs.raw, locked: false };
            };
            locations.set(dom, locate);
            const destroy = renderMarkdown(dom, node.attrs.raw, locate, true);
            dom.addEventListener('mousedown', (e) => e.preventDefault());
            return {
              dom,
              destroy,
              ignoreMutation: () => true,
              stopEvent: (e) => e.type === 'click' || e.type === 'mousedown',
            };
          },
          diary_image(node, view, getPos) {
            const dom = document.createElement('span');
            dom.className = 'visual-image';
            dom.contentEditable = 'false';
            const canDrag =
              !!imageClipboard && matchMedia('(hover: hover) and (pointer: fine)').matches;
            dom.draggable = canDrag;
            const destroy = renderImage?.(dom, node.attrs.raw, (raw) => {
              const pos = getPos();
              if (pos === undefined || view.state.doc.nodeAt(pos) !== node || !imageReference(raw))
                throw Error(l(stale));
              if (raw === node.attrs.raw) return;
              structure = true;
              const prev = view.state.doc;
              try {
                view.dispatch(view.state.tr.setNodeMarkup(pos, undefined, { raw }));
              } finally {
                structure = false;
              }
              if (view.state.doc === prev) throw Error(l('Couldn’t save the display size.'));
              view.focus();
            });
            dom.addEventListener(canDrag ? 'click' : 'mousedown', (e) => {
              if (e.button !== 0 || !(e.target instanceof HTMLImageElement)) return;
              const pos = getPos();
              if (pos === undefined) return;
              e.preventDefault();
              view.dispatch(view.state.tr.setSelection(NodeSelection.create(view.state.doc, pos)));
              view.focus();
            });
            if (canDrag) {
              dom.addEventListener('dragstart', (e) => {
                const pos = getPos();
                if (
                  !(e.target instanceof Element) ||
                  e.target.closest('button') ||
                  pos === undefined ||
                  !e.dataTransfer ||
                  editingTable
                ) {
                  e.preventDefault();
                  return;
                }
                draggedImage = { doc: view.state.doc, node, pos };
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData(imageDragType, 'move');
                e.stopPropagation();
              });
              dom.addEventListener('dragend', () => {
                clearCaret();
                draggedImage = undefined;
              });
            }
            return {
              dom,
              destroy,
              ignoreMutation: () => true,
              stopEvent: (e) => e.target instanceof HTMLElement && e.target !== dom,
            };
          },
          preserved_markdown(node, view, getPos) {
            const dom = document.createElement('div');
            dom.className = 'preserved-markdown';
            dom.contentEditable = 'false';
            const locate = () => {
              const position = getPos();
              if (position === undefined) return;
              let index = 0;
              view.state.doc.forEach((previous, offset) => {
                if (
                  offset < position &&
                  previous.type === node.type &&
                  previous.attrs.raw === node.attrs.raw
                )
                  index++;
              });
              // A whole run can also be preserved after a failed round trip.
              return markdownRuns(current).filter((b) => b.text === node.attrs.raw)[index];
            };
            locations.set(dom, locate);
            const destroy = renderMarkdown(dom, node.attrs.raw, locate);
            const article = dom.querySelector('article');
            const table =
              article &&
              tablesIn(node.attrs.raw, article).find(
                (target) => target.valid && target.source === node.attrs.raw,
              );
            const controls = table ? document.createElement('div') : undefined;
            if (table && controls) {
              dom.prepend(controls);
              render(
                <VisualTableBlock
                  renderImage={renderImage}
                  book={book}
                  table={table.table}
                  begin={() => {
                    const block = locate();
                    if (!block) throw Error(l(stale));
                    return beginTable(block, table.table);
                  }}
                />,
                controls,
              );
            }
            dom.addEventListener('mousedown', (e) => {
              if (
                e.target instanceof Element &&
                e.target.closest('[data-day],[data-wiki],a[data-link-source]')
              )
                e.preventDefault();
            });
            dom.addEventListener('mousedown', (e) => {
              if (
                e.button !== 0 ||
                !imageClipboard ||
                !imageReference(node.attrs.raw) ||
                !(e.target instanceof HTMLImageElement)
              )
                return;
              const pos = getPos();
              if (pos === undefined) return;
              e.preventDefault();
              view.dispatch(view.state.tr.setSelection(NodeSelection.create(view.state.doc, pos)));
              view.focus();
            });
            return {
              dom,
              destroy() {
                if (controls) render(null, controls);
                destroy();
              },
              ignoreMutation: () => true,
              stopEvent: (e) =>
                e.type === 'click' ||
                e.type === 'mousedown' ||
                (e.target instanceof Element && !!e.target.closest('.visual-table')),
            };
          },
        },
        handleKeyDown(v, e) {
          if (e.isComposing || v.composing) return false;
          const key = e.key.toLowerCase(),
            leave = escapeTab;
          escapeTab = key === 'escape';
          if ((e.metaKey || e.ctrlKey) && (key === 'z' || key === 'y')) {
            act(e.shiftKey || key === 'y' ? 'redo' : 'undo');
            return true;
          }
          if ((e.metaKey || e.ctrlKey) && (key === 'b' || key === 'i')) {
            act(key === 'b' ? 'bold' : 'italic');
            return true;
          }
          if (key === 'tab') {
            if (leave) return false;
            if (act(e.shiftKey ? 'outdent' : 'indent')) return true;
            if (e.shiftKey) return false;
            const line = preferences().tabMode === 'line';
            const from = line ? v.state.selection.$from.start() : undefined;
            v.dispatch(v.state.tr.insertText(line ? '  ' : '\t', from));
            return true;
          }
          if (e.metaKey || e.ctrlKey || e.altKey) return false;
          const { $head, empty } = v.state.selection;
          // At the start of prose, move directly into the empty paragraph
          // created above it by Enter, independent of browser line navigation.
          if (
            key === 'arrowup' &&
            !e.shiftKey &&
            empty &&
            $head.depth === 1 &&
            !$head.parentOffset &&
            $head.parent.type.name === 'paragraph' &&
            $head.parent.content.size > 0
          ) {
            const previous = v.state.doc.resolve($head.before()).nodeBefore;
            if (previous && emptyParagraph(previous)) {
              const selection = TextSelection.create(v.state.doc, $head.before() - 1);
              v.dispatch(v.state.tr.setSelection(selection).scrollIntoView());
              return true;
            }
          }
          if (empty && $head.depth === 1 && (key === 'backspace' || key === 'delete')) {
            const backward = key === 'backspace';
            const atEdge = backward
              ? !$head.parentOffset
              : $head.parentOffset === $head.parent.content.size;
            const index = $head.index(0) + (backward ? -1 : 1);
            // Keep the caret in text beside an image or another protected block.
            if (atEdge && v.state.doc.maybeChild(index)?.type.name === 'preserved_markdown')
              return true;
          }
          if (key === 'enter') {
            structure = true;
            try {
              if (e.shiftKey && v.state.selection.$from.parent.type.name !== 'code_block') {
                v.dispatch(
                  v.state.tr.replaceSelectionWith(v.state.schema.nodes.hardbreak.create()),
                );
                return true;
              }
              if (editor.ctx.get(commandsCtx).call(splitListItemCommand.key)) return true;
              return baseKeymap.Enter(v.state, v.dispatch, v);
            } finally {
              structure = false;
            }
          }
          return baseKeymap[e.key]?.(v.state, v.dispatch, v) ?? false;
        },
        handleTextInput(v, from, to, text) {
          if (text !== ' ' || v.composing || from !== to || preferences().autoLists === false)
            return false;
          const { state } = v;
          const $from = state.doc.resolve(from);
          if ($from.depth !== 1 || $from.parent.type !== state.schema.nodes.paragraph) return false;
          const block = $from.parent;
          const marker = block.firstChild?.text;
          if (
            block.childCount !== 1 ||
            block.firstChild?.marks.length ||
            !marker ||
            $from.parentOffset !== marker.length ||
            !/^(?:[-*]|1\.)$/.test(marker)
          )
            return false;
          const key = marker === '1.' ? toggleOrderedListCommand.key : toggleBulletListCommand.key;
          return runListCommand(key, state.tr.delete($from.start(), from));
        },
        handleDOMEvents: {
          copy: (v, e) => copyImage(v, e, false),
          cut: (v, e) => copyImage(v, e, true),
          beforeinput(_v, e) {
            if (e.inputType !== 'historyUndo' && e.inputType !== 'historyRedo') return false;
            e.preventDefault();
            act(e.inputType === 'historyUndo' ? 'undo' : 'redo');
            return true;
          },
        },
      });
    })
    .use(
      [
        preservedMarkdown,
        calendarLink,
        noteLink,
        parseInline,
        ...(renderImage ? [diaryImage] : []),
        docSchema,
        textSchema,
        paragraphAttr,
        paragraphSchema,
        headingIdGenerator,
        headingAttr,
        headingSchema,
        hardbreakAttr,
        hardbreakSchema,
        blockquoteAttr,
        blockquoteSchema,
        codeBlockAttr,
        codeBlockSchema,
        hrAttr,
        hrSchema,
        bulletListAttr,
        bulletListSchema,
        orderedListAttr,
        orderedListSchema,
        listItemAttr,
        listItemSchema,
        emphasisAttr,
        emphasisSchema,
        strongAttr,
        strongSchema,
        inlineCodeAttr,
        inlineCodeSchema,
        extendListItemSchemaForTask,
        strikethroughAttr,
        strikethroughSchema,
        remarkGFMPlugin,
        commonmarkRemark.filter((p) => !remarkPreserveEmptyLinePlugin.includes(p)),
        splitListItemCommand,
        syncListOrderPlugin,
        taskCheckboxPlugin,
        toggleBlockquoteCommand,
        toggleBulletListCommand,
        toggleOrderedListCommand,
        toggleTaskListCommand,
      ].flat(),
    );
  const parseMarkdown = (text: string) => editor.ctx.get(parserCtx)(text);
  function parse(text: string) {
    const schema = view!.state.schema;
    const nodes: Node[] = [];
    for (const part of markdownRuns(text)) {
      if (!part.text.trim()) continue;
      if (!part.locked) {
        try {
          const parsed = parseMarkdown(part.text);
          if (
            parsed &&
            markdown(part.text).html === markdown(editor.ctx.get(serializerCtx)(parsed)).html
          ) {
            parsed.forEach((node) => nodes.push(node));
            continue;
          }
        } catch {
          /* Preserve Markdown outside the visual schema. */
        }
      }
      nodes.push(schema.nodes.preserved_markdown.create({ raw: part.text }));
    }
    if (nodes[0]?.type === schema.nodes.preserved_markdown)
      nodes.unshift(schema.nodes.paragraph.create());
    const last = nodes.at(-1);
    if (!last || last.type === schema.nodes.preserved_markdown)
      nodes.push(schema.nodes.paragraph.create());
    return schema.nodes.doc.create(null, nodes);
  }
  function serializable(doc: Node) {
    // An empty task item has no portable Markdown representation. Keep it
    // in the editor as a cursor position until the user enters its text.
    function forMarkdown(node: Node): Node | null {
      const kind = node.type.name;
      if (
        kind === 'list_item' &&
        node.attrs.checked != null &&
        node.childCount === 1 &&
        emptyParagraph(node.child(0))
      )
        return null;
      // Trailing whitespace and a pending Shift+Enter become representable
      // in Markdown only once text follows. Keep them in the live view.
      if (kind === 'paragraph' || kind === 'heading') {
        let end = node.content.size;
        for (let i = node.childCount - 1; i >= 0; i--) {
          const child = node.child(i);
          if (child.type.name === 'hardbreak') end -= child.nodeSize;
          else {
            const spaces = child.text?.match(/[ \t]+$/)?.[0].length ?? 0;
            end -= spaces;
            if (spaces !== child.nodeSize) break;
          }
        }
        if (end < node.content.size) return node.cut(0, end);
      }
      if (node.isLeaf || node.isTextblock) return node;
      const children: Node[] = [];
      node.forEach((child) => {
        const retained = forMarkdown(child);
        if (retained) children.push(retained);
      });
      if (!children.length && (kind === 'bullet_list' || kind === 'ordered_list')) return null;
      return node.copy(Fragment.fromArray(children));
    }
    return forMarkdown(doc)!;
  }
  const serialize = (doc: Node) =>
    editor.ctx.get(serializerCtx)(serializable(doc)).replace(/\n+$/, '');

  function write(next: string, typing: boolean, image?: PreparedImage) {
    check();
    if (next === current) return;
    let left = 0,
      right = 0;
    const limit = Math.min(current.length, next.length);
    while (left < limit && current[left] === next[left]) left++;
    while (
      right < limit - left &&
      current[current.length - right - 1] === next[next.length - right - 1]
    )
      right++;
    const from = left,
      insert = next.slice(left, next.length - right);
    source.dispatch({
      changes: { from, to: current.length - right, insert },
      selection: { anchor: from + insert.length },
      annotations: [
        ...(typing
          ? [
              SourceTransaction.userEvent.of('input.type'),
              ...(!wrote ? [isolateHistory.of('before')] : []),
            ]
          : [isolateHistory.of('full')]),
        ...(image ? [imageInsert.of(image)] : []),
      ],
    });
    if (source.state.doc === snapshot) throw Error(l('Change not saved. Check available storage.'));
    snapshot = source.state.doc;
    current = next;
    wrote = true;
  }

  function copyImage(view: EditorView, event: ClipboardEvent, cut: boolean) {
    const { selection } = view.state;
    if (
      !imageClipboard ||
      !(selection instanceof NodeSelection) ||
      !['diary_image', 'preserved_markdown'].includes(selection.node.type.name) ||
      !imageReference(selection.node.attrs.raw)
    )
      return false;
    event.preventDefault();
    const raw = selection.node.attrs.raw;
    const node = view.nodeDOM(selection.from);
    const img =
      node instanceof Element && node.querySelector<HTMLImageElement>('img[src^="blob:"]');
    const doc = view.state.doc;
    try {
      if (!img) throw Error(l('The image isn’t available yet.'));
      if (!navigator.clipboard?.write || typeof ClipboardItem !== 'function')
        throw Error(l('This browser can’t copy image data to the clipboard.'));
      const item = new ClipboardItem({
        'image/png': imageAsPng(img),
        'text/plain': new Blob([raw], { type: 'text/plain' }),
      });
      void navigator.clipboard.write([item]).then(
        () => {
          if (!cut || !live) return;
          if (doc !== view.state.doc || !selection.eq(view.state.selection)) {
            fail(l('Image copied. Select it again to cut it.'));
            return;
          }
          view.dispatch(view.state.tr.deleteSelection().setMeta('paste', true).scrollIntoView());
        },
        () => {
          if (live) fail(l('Couldn’t copy image data to the clipboard.'));
        },
      );
    } catch (e) {
      fail(e instanceof Error ? e.message : l('Couldn’t copy the image.'));
    }
    return true;
  }

  async function imageAsPng(img: HTMLImageElement) {
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    try {
      const context = canvas.getContext('2d');
      if (!context) throw Error(l('Couldn’t read the image as a PNG.'));
      context.drawImage(img, 0, 0);
      return await new Promise<Blob>((resolve, reject) =>
        canvas.toBlob((blob) =>
          blob ? resolve(blob) : reject(Error(l('Couldn’t read the image as a PNG.'))),
        ),
      );
    } finally {
      canvas.width = canvas.height = 0;
    }
  }

  function dispatch(tr: Transaction, image?: PreparedImage) {
    if (!live || !view || editingTable) return;
    let proposed: string | undefined;
    try {
      check();
      if (tr.docChanged) {
        const { paragraph, preserved_markdown } = view.state.schema.nodes;
        if (tr.doc.firstChild?.type === preserved_markdown) tr.insert(0, paragraph.create());
        if (tr.doc.lastChild?.type === preserved_markdown)
          tr.insert(tr.doc.content.size, paragraph.create());
      }
      const state = view.state.apply(tr);
      if (!state.doc.eq(view.state.doc)) {
        const next = serialize(state.doc);
        proposed = next;
        const parsed = parse(next);
        if (!parsed || !sameContent(serializable(state.doc), parsed) || next.length > 256000)
          throw Error(
            l(
              'The last change wasn’t saved because converting to Markdown would change the content.',
            ),
          );
        write(
          next,
          !structure &&
            tr.steps.length === 1 &&
            state.doc.childCount === view.state.doc.childCount &&
            tr.steps[0].toJSON().stepType === 'replace' &&
            !tr.getMeta('paste'),
          image,
        );
        fail('');
      }
      focus.update(view, state);
      selectionChanged();
    } catch (e) {
      view.updateState(view.state);
      fail(e instanceof Error ? e.message : l(unavailable), proposed);
    }
  }

  function history(back: boolean) {
    check();
    return (back ? undo : redo)({ state: source.state, dispatch: applySource });
  }

  function applySource(tr: SourceTransaction) {
    const next = tr.state.sliceDoc();
    const doc = parse(next);
    source.dispatch(tr);
    if (source.state.doc === snapshot) throw Error(l('Change not saved.'));
    snapshot = source.state.doc;
    wrote = false;

    current = next;
    const active = view!;
    const pos = Math.min(active.state.selection.head, doc.content.size);
    const replacement = active.state.tr.replaceWith(0, active.state.doc.content.size, doc.content);
    active.updateState(
      active.state.apply(
        replacement.setSelection(TextSelection.near(replacement.doc.resolve(pos))),
      ),
    );
    selectionChanged();
  }

  function insertDate(start: number, end: number, insert: string) {
    try {
      check();
      if (!view || view.composing) return;
      const { state } = view;
      const paragraph = parseMarkdown(insert)?.firstChild;
      if (!paragraph?.isTextblock || !state.doc.resolve(start).sameParent(state.doc.resolve(end)))
        return;
      const inherited = state.doc.resolve(start).marksAcross(state.doc.resolve(end)) ?? [];
      const nodes: Node[] = [];
      paragraph.forEach((node) =>
        nodes.push(node.mark(inherited.reduce((marks, mark) => mark.addToSet(marks), node.marks))),
      );
      const transaction = state.tr.replaceWith(start, end, Fragment.fromArray(nodes));
      transaction.setSelection(
        TextSelection.create(transaction.doc, start + paragraph.content.size),
      );
      transaction.setStoredMarks(null);
      structure = true;
      try {
        dispatch(
          matchMedia('(pointer:coarse)').matches ? transaction : transaction.scrollIntoView(),
        );
      } finally {
        structure = false;
      }
    } catch (e) {
      fail(e instanceof Error ? e.message : l(unavailable));
    }
  }

  function bulletList() {
    const { state } = view!;
    const command = editor.ctx.get(commandsCtx).get(toggleBulletListCommand.key)();
    const { selection, schema } = state;
    if (selection instanceof NodeSelection || selection.empty) return command(state, dispatch);

    const { from, to } = selection;
    const { paragraph, hardbreak, list_item } = schema.nodes;
    if (selection.$from.blockRange(selection.$to, (node) => node.firstChild?.type === list_item))
      return command(state, dispatch);

    const breaks: number[] = [];
    state.doc.nodesBetween(from, to, (node, pos, parent) => {
      if (node.type === list_item) return false;
      if (node.type === hardbreak && parent?.type === paragraph && pos + 1 < to) breaks.push(pos);
    });
    // Keep unselected lines of the first and last paragraph outside the list.
    if (breaks.length && selection instanceof TextSelection) {
      const { $from, $to } = selection;
      let before: number | undefined, after: number | undefined;
      if ($from.parent.type === paragraph)
        $from.parent.forEach((node, offset) => {
          if (node.type === hardbreak && offset < $from.parentOffset)
            before = $from.start() + offset;
        });
      if ($to.parent.type === paragraph)
        $to.parent.forEach((node, offset) => {
          if (after === undefined && node.type === hardbreak && offset + 1 >= $to.parentOffset)
            after = $to.start() + offset;
        });
      if (before !== undefined) breaks.unshift(before);
      if (after !== undefined) breaks.push(after);
    }

    const tr = state.tr;
    for (const pos of breaks.reverse()) tr.delete(pos, pos + 1).split(pos);
    if (breaks.length && selection instanceof TextSelection) {
      const start = tr.mapping.map(from, 1);
      const end = tr.mapping.map(to, -1);
      const backwards = selection.anchor > selection.head;
      tr.setSelection(
        TextSelection.create(tr.doc, backwards ? end : start, backwards ? start : end),
      );
    }

    // Pasted prose can carry layout indentation. Existing list items already
    // have a hierarchy and do not participate in this normalization.
    const range = tr.selection;
    const indents: { start: number; size: number }[] = [];
    const selected: { start: number; text: string }[] = [];
    let wholeParagraphs = true;
    tr.doc.nodesBetween(range.from, range.to, (node, pos) => {
      if (node.type === list_item) {
        wholeParagraphs = false;
        return false;
      }
      if (node.type !== paragraph || pos + 1 === range.to) return;
      const text = node.textBetween(0, node.content.size, '', '\0');
      const start = pos + 1;
      if (
        range.from <= start &&
        range.to >= start + node.content.size &&
        !node.firstChild?.marks.some((mark) => mark.type.spec.code)
      )
        selected.push({ start, text });
      else wholeParagraphs = false;
      const size = /^[ \t\u00a0]+/.exec(text)?.[0].length;
      if (size) indents.push({ start, size });
      return false;
    });
    const { $from, $to } = range;
    const prefixes =
      wholeParagraphs &&
      (($from.depth === 1 &&
        $to.depth === 1 &&
        selected.length === $to.index(0) - $from.index(0) + 1) ||
        (range.from === 0 &&
          range.to === tr.doc.content.size &&
          selected.length === tr.doc.childCount)) &&
      dashListPrefixes(selected.map(({ text }) => text));
    const remove = prefixes
      ? selected.map(({ start }, index) => ({ start, size: prefixes[index] }))
      : indents;
    for (const { start, size } of remove.reverse()) tr.delete(start, start + size);
    if (!tr.docChanged) return command(state, dispatch);
    return runListCommand(toggleBulletListCommand.key, tr);
  }

  function runListCommand(
    key: typeof toggleBulletListCommand.key | typeof toggleOrderedListCommand.key,
    tr: Transaction,
  ) {
    const command = editor.ctx.get(commandsCtx).get(key)();
    return command(view!.state.apply(tr), (list) => {
      for (const step of list.steps) tr.step(step);
      dispatch(tr.setSelection(list.selection.getBookmark().resolve(tr.doc)).scrollIntoView());
    });
  }

  function outdent() {
    const { state } = view!;
    const { paragraph, hardbreak, list_item } = state.schema.nodes;
    if (liftListItem(list_item)(state, dispatch)) return true;
    const { $from, from, to } = state.selection;
    const tr = state.tr;
    state.doc.nodesBetween($from.parent.isTextblock ? $from.start() - 1 : from, to, (node, pos) => {
      if (node.type === list_item) return false;
      if (node.type !== paragraph) return;
      const start = pos + 1;
      const starts = [0];
      node.forEach((child, offset) => {
        if (child.type === hardbreak) starts.push(offset + 1);
      });
      for (const [index, offset] of starts.entries()) {
        if (
          start + (starts[index + 1] ?? node.content.size + 1) <= from ||
          start + offset > to ||
          (from !== to && start + offset === to)
        )
          continue;
        const prefix = node.textBetween(offset, Math.min(offset + 2, node.content.size), '', '\0');
        const size = /^(?:\t|[ \u00a0]{1,2})/.exec(prefix)?.[0].length;
        if (size) tr.delete(tr.mapping.map(start + offset), tr.mapping.map(start + offset + size));
      }
      return false;
    });
    if (!tr.docChanged) return false;
    dispatch(tr);
    return true;
  }

  function act(action: Action, level = 2) {
    if (!live || !view || view.composing || editingTable) return false;
    const { state, dispatch } = view;
    const { nodes, marks } = state.schema;
    structure = true;
    try {
      check();
      const manager = editor.ctx.get(commandsCtx);
      switch (action) {
        case 'undo':
        case 'redo':
          return history(action === 'undo');
        case 'paragraph':
          return setBlockType(nodes.paragraph)(state, dispatch);
        case 'heading': {
          const { empty, $from } = state.selection;
          const block = $from.parent;
          // An empty first line before prose becomes a separate heading.
          // Keep the entire operation in one Markdown history entry.
          if (
            empty &&
            $from.depth === 1 &&
            !$from.parentOffset &&
            block.type === nodes.paragraph &&
            block.firstChild?.type === nodes.hardbreak &&
            block.maybeChild(1)?.isText &&
            block.textContent.trim()
          ) {
            const tr = state.tr
              .delete($from.pos, $from.pos + 1)
              .split($from.pos)
              .setNodeMarkup($from.before(), nodes.heading, { level });
            dispatch(tr.setSelection(TextSelection.create(tr.doc, $from.pos)));
            return true;
          }
          return setBlockType(nodes.heading, { level })(state, dispatch);
        }
        case 'codeBlock':
          return setBlockType(nodes.code_block, {
            language: state.selection.$from.parent.attrs.language ?? '',
          })(state, dispatch);
        case 'bold':
          return toggleMark(marks.strong)(state, dispatch);
        case 'italic':
          return toggleMark(marks.emphasis)(state, dispatch);
        case 'strike':
          return toggleMark(marks.strike_through)(state, dispatch);
        case 'code':
          return toggleMark(marks.inlineCode)(state, dispatch);
        case 'quote':
          return manager.call(toggleBlockquoteCommand.key);
        case 'bullet':
          return bulletList();
        case 'ordered':
          return manager.call(toggleOrderedListCommand.key);
        case 'task':
          return manager.call(toggleTaskListCommand.key);
        case 'indent':
          return sinkListItem(nodes.list_item)(state, dispatch);
        case 'outdent':
          return outdent();
        case 'rule':
          dispatch(state.tr.replaceSelectionWith(nodes.hr.create()));
          return true;
      }
    } catch (e) {
      fail(e instanceof Error ? e.message : l(unavailable));
      return false;
    } finally {
      structure = false;
    }
  }

  const ready = editor.create().then(() => {
    if (!live) return;
    check();
    view = editor.ctx.get(editorViewCtx);
    const doc = parse(current);
    const tr = view.state.tr.replaceWith(0, view.state.doc.content.size, doc.content);
    view.updateState(view.state.apply(tr.setSelection(TextSelection.atStart(tr.doc))));
    view.setProps({ editable: () => !editingTable });
    if (
      !matchMedia('(pointer:coarse)').matches &&
      document.activeElement?.matches('.note-tabs button[aria-pressed=true]')
    )
      view.focus();
  });

  function imagePlacement(): ImagePlacement | undefined {
    if (!live || !view || view.composing || editingTable) return;
    const active = view;
    const { doc, selection } = active.state;
    const pos = selection.head;
    const parent = doc.resolve(pos).parent;
    if (!parent.inlineContent || parent.type.spec.code) {
      fail(l('Place the cursor in text to insert an image.'));
      return;
    }
    return (image) => {
      if (!live || active.state.doc !== doc || editingTable)
        throw Error(l('Image not inserted. The note has changed.'));
      const { state } = active;
      const node = state.schema.nodes.diary_image.create({
        raw: insertedImageMarkdown(image),
      });
      const tr = state.tr.insert(pos, node);
      dispatch(
        tr.setSelection(TextSelection.create(tr.doc, pos + node.nodeSize)).setMeta('paste', true),
        image,
      );
      if (active.state.doc !== doc) active.focus();
    };
  }

  function imageDropPosition(e: DragEvent) {
    if (
      !view ||
      !draggedImage ||
      editingTable ||
      draggedImage.doc !== view.state.doc ||
      !e.dataTransfer?.types.includes(imageDragType)
    )
      return;
    const start = TextSelection.atStart(view.state.doc);
    const first = view.coordsAtPos(start.from);
    const atStart =
      start.$from.parent.inlineContent &&
      (e.clientY < first.top || (e.clientY <= first.bottom && e.clientX <= first.left + 10));
    const hit = atStart
      ? { pos: start.from }
      : view.posAtCoords({ left: e.clientX, top: e.clientY });
    if (
      !hit ||
      hit.pos === draggedImage.pos ||
      hit.pos === draggedImage.pos + draggedImage.node.nodeSize
    )
      return;
    const parent = view.state.doc.resolve(hit.pos).parent;
    if (parent.inlineContent && !parent.type.spec.code) return hit.pos;
  }

  function sourceRange(visual?: { from: number; to: number }) {
    if (editingTable) return;
    check();
    if (!view || view.composing) return;
    const { state } = view;
    const { from, to } = visual ?? state.selection;
    const $from = state.doc.resolve(from),
      $to = state.doc.resolve(to);
    // Select All may include the boundary positions outside the paragraph.
    if (
      from === 0 &&
      to === state.doc.content.size &&
      state.doc.childCount === 1 &&
      state.doc.firstChild?.isTextblock &&
      current === state.doc.textContent
    ) {
      return { from: 0, to: current.length };
    }
    if (!$from.parent.isTextblock || !$to.parent.isTextblock) return;

    if (
      !current.trim() &&
      Array.from({ length: state.doc.childCount }, (_, i) => state.doc.child(i)).every(
        emptyParagraph,
      )
    ) {
      return { from: 0, to: 0 };
    }
    const start = sourcePosition(from),
      end = from === to ? start : sourcePosition(to);
    if (start !== undefined && end !== undefined && start <= end) return { from: start, to: end };
  }
  function sourcePosition(pos: number) {
    if (!view) return;
    const { state } = view;
    const marker = 'DiaryVisualSelectionProbe';
    if (current.includes(marker)) return;
    const blocks = visualBlocks(current);
    const children = Array.from({ length: state.doc.childCount }, (_, i) => state.doc.child(i));
    if (blocks.length !== children.filter((n) => !emptyParagraph(n)).length) return;
    const index = state.doc.resolve(pos).index(0);
    if (!children[index] || emptyParagraph(children[index])) return;
    const block = blocks[children.slice(0, index).filter((n) => !emptyParagraph(n)).length];
    if (!block || block.locked) return;
    const probeNode = state.tr.insertText(marker, pos, pos).doc.child(index);
    const probe = serialize(state.doc.copy(Fragment.from(probeNode)));
    const at = probe.indexOf(marker);
    // Only accept an exact match within the corresponding Markdown block.
    return at >= 0 && probe.slice(0, at) + probe.slice(at + marker.length) === block.text
      ? block.from + at
      : undefined;
  }
  function selectedLink(): VisualLink | undefined {
    check();
    const nativeLink = linkInSelection(host);
    if (nativeLink) {
      const match = linkAt(nativeLink);
      if (match) return match;
    }
    const rangeInSource = sourceRange();
    if (rangeInSource) {
      const { from, to } = rangeInSource;
      const raw = source.state.sliceDoc(from, to);
      const link = /^\[([^\]\n]+)\]\((diary-day:\d{4}-\d\d-\d\d)\)$/.exec(raw);
      if (link) return { from, to, label: link[1], target: link[2] };
    }
    const selection = getSelection();
    if (!selection || selection.rangeCount !== 1 || selection.isCollapsed) return;
    const range = selection.getRangeAt(0);
    if (!host.contains(range.commonAncestorContainer)) return;
    for (const link of host.querySelectorAll<HTMLElement>('[data-link-source]')) {
      if (
        !range.intersectsNode(link) ||
        !link.textContent ||
        selection.toString() !== link.textContent
      )
        continue;
      const walker = document.createTreeWalker(link, NodeFilter.SHOW_TEXT);
      let text = walker.nextNode();
      if (!text || range.comparePoint(text, 0) !== 0) continue;
      for (let next = walker.nextNode(); next; next = walker.nextNode()) text = next;
      if (range.comparePoint(text, text.textContent?.length ?? 0) !== 0) continue;
      const match = linkAt(link);
      if (match) return match;
    }
  }
  function visualBlockAt(pos: number) {
    if (!view) return;
    const { doc } = view.state;
    const resolved = doc.resolve(pos);
    if (!resolved.depth) return;
    const index = resolved.index(0);
    const child = doc.child(index);
    const blocks = visualBlocks(current);
    const children = Array.from({ length: doc.childCount }, (_, i) => doc.child(i));
    if (blocks.length !== children.filter((node) => !emptyParagraph(node)).length) return;
    const block = blocks[children.slice(0, index).filter((node) => !emptyParagraph(node)).length];
    if (block && !block.locked) return { block, child, local: pos - resolved.start(1) };
  }

  function linksIn(block: VisualBlock, matches: (node: SyntaxNode) => boolean) {
    // The hidden source editor may not have parsed the link yet, especially far
    // below its viewport. Parse just the current block with the same grammar.
    const tree = source.state.facet(language)?.parser.parse(block.text);
    const links: { from: number; to: number }[] = [];
    tree?.iterate({
      enter({ node }) {
        if (['Link', 'LegacyWiki', 'Autolink'].includes(node.name) && matches(node))
          links.push({ from: block.from + node.from, to: block.from + node.to });
      },
    });
    return links;
  }

  function linkAt(link: HTMLElement): VisualLink | undefined {
    check();
    if (!view || editingTable || !link.textContent) return;
    const label = link.textContent;
    if (link.matches('.visual-day-link') && link.dataset.day) {
      const mapped = visualBlockAt(view.posAtDOM(link, 0));
      if (!mapped) return;
      const { block, child, local } = mapped;
      const target = 'diary-day:' + link.dataset.day;
      const runs: { from: number; to: number }[] = [];
      child.descendants((node, at) => {
        if (
          !node.isInline ||
          !node.marks.some(
            (mark) => mark.type.name === 'calendar_link' && mark.attrs.href === target,
          )
        )
          return;
        const to = at + node.nodeSize;
        const last = runs.at(-1);
        if (last?.to === at) last.to = to;
        else runs.push({ from: at, to });
      });
      const hit = runs.findIndex((run) => run.from <= local && local < run.to);
      if (hit < 0) return;
      const matches = linksIn(block, (node) => {
        const url = node.getChild('URL');
        if (!url) return false;
        const href = block.text.slice(url.from, url.to);
        return href === target || href === '<' + target + '>';
      });
      if (matches.length === runs.length)
        return { ...matches[hit], target, label: child.textBetween(runs[hit].from, runs[hit].to) };
    }
    const atom = link.closest<HTMLElement>('.preserved-markdown,.visual-note-link');
    const block = atom && locations.get(atom)?.();
    if (!atom || !block) return;
    const raw = link.dataset.linkSource;
    const matches = linksIn(block, (node) => block.text.slice(node.from, node.to) === raw);
    const siblings = Array.from(atom.querySelectorAll<HTMLElement>('[data-link-source]')).filter(
      (el) => el.dataset.linkSource === raw,
    );
    if (matches.length !== siblings.length) return;
    const match = matches[siblings.indexOf(link)];
    if (match) return { ...match, target: link.dataset.linkTarget?.slice(1) ?? '', label };
  }
  function replaceLink(link: VisualLink, insert: string) {
    check();
    if (source.state.sliceDoc(link.from, link.to) === insert) return;
    applySource(
      source.state.update({
        changes: { from: link.from, to: link.to, insert },
        annotations: isolateHistory.of('full'),
      }),
    );
  }
  function beginTable(block: VisualBlock, table: HTMLTableElement) {
    check();
    if (
      !view ||
      editingTable ||
      view.composing ||
      current.slice(block.from, block.to) !== block.text
    )
      throw Error(l(stale));
    const session = tableSession(source, block.from, block.text, table);
    const outer = view;
    editingTable = true;
    outer.setProps({ editable: () => false });
    selectionChanged();
    return {
      session,
      close(focus = true) {
        if (!live) return;
        editingTable = false;
        try {
          if (source.state.doc !== snapshot) {
            const next = source.state.sliceDoc();
            const doc = parse(next);
            const cursor = Math.min(outer.state.selection.head, doc.content.size);
            snapshot = source.state.doc;
            current = next;
            wrote = false;
            const tr = outer.state.tr.replaceWith(0, outer.state.doc.content.size, doc.content);
            outer.updateState(
              outer.state.apply(tr.setSelection(TextSelection.near(tr.doc.resolve(cursor)))),
            );
          }
          fail('');
        } catch {
          fail(l(unsupported));
        } finally {
          outer.setProps({ editable: () => true });
          if (focus) outer.focus();
          selectionChanged();
        }
      },
    };
  }

  function addTable(block?: VisualBlock) {
    if (!view || view.composing || editingTable) return;
    try {
      check();
      const at = afterVisualBlock(source, block);
      if (at === undefined) throw Error(l('Can’t insert a table here. Choose Edit Markdown.'));
      const prefix = at ? '\n\n' : '';
      const suffix = at < current.length ? '\n\n' : '';
      const insert = prefix + emptyTable + suffix;
      applySource(
        source.state.update({
          changes: { from: at, insert },
          annotations: isolateHistory.of('full'),
        }),
      );
      for (const widget of host.querySelectorAll<HTMLElement>('.preserved-markdown')) {
        if (locations.get(widget)?.()?.from !== at + prefix.length) continue;
        widget.querySelector<HTMLTableCellElement>('table th')?.click();
        break;
      }
    } catch (e) {
      fail(e instanceof Error ? e.message : l(unsupported));
    }
  }

  return {
    ready,
    act,
    addTable,
    insertDate,
    sourceRange,
    selectedLink,
    linkAt,
    replaceLink,
    editingTable: () => editingTable,
    prose: () => view,
    sourceBlock: (): VisualBlock => ({
      from: 0,
      to: current.length,
      text: current,
      locked: false,
    }),
    focus: () => view?.focus(),
    chooseImage() {
      const place = imagePlacement();
      if (place) imageClipboard?.choose(place);
    },
    dragImageOver(e: DragEvent) {
      const pos = imageDropPosition(e);
      if (pos === undefined || !view) return clearCaret();
      const bounds = view.coordsAtPos(pos);
      if (!caret) {
        caret = document.createElement('span');
        caret.className = 'image-drop-caret';
        document.body.append(caret);
      }
      caret.style.left = bounds.left + 'px';
      caret.style.top = bounds.top + 'px';
      caret.style.height = Math.max(16, bounds.bottom - bounds.top) + 'px';
      e.preventDefault();
      e.dataTransfer!.dropEffect = 'move';
    },
    clearCaret,
    dropImage(e: DragEvent) {
      clearCaret();
      const pos = imageDropPosition(e);
      const origin = draggedImage;
      draggedImage = undefined;
      if (pos === undefined || !origin || !view) return;
      const tr = view.state.tr.delete(origin.pos, origin.pos + origin.node.nodeSize);
      const target = tr.mapping.map(pos);
      tr.insert(target, origin.node);
      dispatch(tr.setSelection(NodeSelection.create(tr.doc, target)).setMeta('paste', true));
      view.focus();
    },
    paste(
      data: DataTransfer | null,
      mode: Profile['pasteMode'],
      ask: (insert: (formatted: boolean) => void) => void,
    ) {
      if (!view || view.composing || !data) return;
      const text = data.getData('text/plain');
      const raw = text.trim();
      const image = imageReference(raw);
      const files = !imageClipboard
        ? []
        : data.files.length
          ? Array.from(data.files)
          : Array.from(data.items, (item) => item.getAsFile()).filter((file) => file !== null);
      if (
        imageClipboard &&
        image &&
        (!files.length || imageClipboard.accepts(image.id)) &&
        !view.state.selection.$from.parent.type.spec.code
      ) {
        const { state } = view;
        const node = state.schema.nodes.diary_image.create({ raw });
        view.dispatch(
          state.tr.replaceSelectionWith(node, false).setMeta('paste', true).scrollIntoView(),
        );
        return;
      }
      if (imageClipboard && files.length) {
        const place = imagePlacement();
        if (place) imageClipboard.insert(files, place);
        return;
      }
      const html = data.getData('text/html');
      const { doc, selection } = view.state;
      const code = selection.$from.parent.type.spec.code;
      function insert(formatted: boolean) {
        if (!live || !view || view.state.doc !== doc || !view.state.selection.eq(selection)) return;
        const plain = text.replace(/\r\n?|\u2028/g, '\n').replace(/\u2029/g, '\n\n');
        const lines = plain.replace(/^\n+|\n+$/g, '').split('\n');
        const { $from, $to } = selection;
        const prefixes =
          !code &&
          !plain.includes('\0') &&
          $from.depth === 1 &&
          $to.depth === 1 &&
          $from.parent.type.name === 'paragraph' &&
          $to.parent.type.name === 'paragraph' &&
          dashListPrefixes(lines);
        if (formatted && html && !code) {
          try {
            const value = formattedPaste(html);
            if (value && value.length <= 256000) {
              const parsed = parse(value);
              const inline =
                parsed.childCount === 1 && parsed.firstChild?.type.name === 'paragraph';
              const slice = new Slice(parsed.content, inline ? 1 : 0, inline ? 1 : 0);
              const tr = view.state.tr.replaceSelection(slice).setMeta('paste', true);
              let textOnly = true;
              let protectedBlock = false;
              if (prefixes)
                parsed.descendants((node) => {
                  if (node.type.name === 'preserved_markdown') protectedBlock = true;
                  if (
                    node.marks.length ||
                    (!node.isText && !['paragraph', 'hardbreak'].includes(node.type.name))
                  )
                    textOnly = false;
                });
              if (
                !(prefixes && (textOnly || protectedBlock)) &&
                sameContent(serializable(tr.doc), parse(serialize(tr.doc)))
              ) {
                dispatch(tr.scrollIntoView());
                return;
              }
            }
          } catch {
            /* Unsupported structures fall back to the clipboard's plain text. */
          }
        }
        if (!text || text.includes('\0')) return;
        if (prefixes) {
          try {
            const { schema, tr } = view.state;
            const { bullet_list, list_item, paragraph } = schema.nodes;
            const list = bullet_list.create(
              { marker: '-', spread: false },
              lines.map((line, index) =>
                list_item.create(
                  { spread: false },
                  paragraph.create(null, schema.text(line.slice(prefixes[index]).trimEnd())),
                ),
              ),
            );
            if ($from.sameParent($to) && !$from.parent.content.size) {
              const start = $from.before();
              tr.replaceWith(start, $from.after(), list);
              tr.setSelection(TextSelection.near(tr.doc.resolve(start + list.nodeSize), -1));
            } else tr.replaceSelection(new Slice(Fragment.from(list), 0, 0));
            if (sameContent(serializable(tr.doc), parse(serialize(tr.doc)))) {
              dispatch(tr.setMeta('paste', true).scrollIntoView());
              return;
            }
          } catch {
            /* Fall back to plain text if the structure does not round-trip. */
          }
        }
        if (code || !plain.includes('\n')) return view.pasteText(plain);
        const { schema, tr } = view.state;
        const paragraphs = plain
          .replace(/^\n+|\n+$/g, '')
          .split(/\n(?:[ \t]*\n)+/)
          .map((part) => {
            const content: Node[] = [];
            for (const line of part.split('\n')) {
              if (content.length) content.push(schema.nodes.hardbreak.create());
              if (line) content.push(schema.text(line));
            }
            return schema.nodes.paragraph.create(null, content);
          });
        tr.replaceSelection(new Slice(Fragment.fromArray(paragraphs), 1, 1));
        dispatch(tr.setMeta('paste', true).scrollIntoView());
      }
      if (code || mode === 'plain' || mode === 'formatted') insert(mode === 'formatted');
      else if (text || html) ask(insert);
    },
    destroy() {
      clearCaret();
      live = false;
      focus.release();
      void ready
        .catch(() => {})
        .then(() => editor.destroy())
        .catch(() => {});
    },
  };
}

const actions = [
  ['bold', 'Bold', Bold],
  ['italic', 'Italic', Italic],
  ['strike', 'Strikethrough', Strikethrough],
  ['code', 'Inline code', CodeXml],
  ['quote', 'Quote', Quote],
  ['bullet', 'Bulleted list', List],
  ['ordered', 'Numbered list', ListOrdered],
  ['task', 'Task list', ListChecks],
  ['indent', 'Indent', IndentIncrease],
  ['outdent', 'Outdent', IndentDecrease],
  ['rule', 'Divider', Minus],
  ['undo', 'Undo', Undo2],
  ['redo', 'Redo', Redo2],
] as const;

function VisualDocument({
  onReady,
  kit,
  source,
  write,
  account,
  renderMarkdown,
  renderImage,
  imageClipboard,
  tools,
  book,
  openNote,
  openDay,
}: {
  book: Book;
  openNote: (target: NoteTarget) => void;
  openDay: (day: string) => void;
  onReady: (focus: () => void) => void;
  kit: Kit;
  source: SourceView;
  write: () => void;
  account: AccountProfile;
  renderMarkdown: RenderMarkdown;
  renderImage?: RenderImage;
  imageClipboard?: ImageClipboard;
  tools?: (
    block: VisualBlock,
    selection: { from: number; to: number } | undefined,
    focus: () => void,
    selectedLink: () => VisualLink | undefined,
    formatTools: (link?: ComponentChildren) => ComponentChildren,
    chooseImage: () => void,
  ) => ComponentChildren;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [pendingPaste, askPaste] = useState<(formatted: boolean) => void>();
  const preferences = useRef(account.value);
  preferences.current = account.value;
  const active = useRef<ReturnType<typeof controller>>();
  const [ready, setReady] = useState(false);
  const [failure, setFailure] = useState<{ message: string; draft?: string }>();
  const [linkMenu, setLinkMenu] = useState<{
    anchor: HTMLElement;
    activation: LinkActivation;
    link: VisualLink;
    doc: SourceView['state']['doc'];
  }>();
  const [editingLink, setEditingLink] = useState<typeof linkMenu>();
  const [, refresh] = useState(0);
  useLayoutEffect(() => {
    const instance = controller(
      kit,
      host.current!,
      source,
      (message, draft) => setFailure(message ? { message, draft } : undefined),
      () => refresh((n) => n + 1),
      () => preferences.current,
      book,
      renderMarkdown,
      imageClipboard,
      renderImage,
    );
    active.current = instance;
    void instance.ready.then(
      () => {
        if (active.current !== instance) return;
        setReady(true);
        onReady(instance.focus);
      },
      () => {
        if (active.current === instance) setFailure({ message: l(unavailable) });
      },
    );
    const stop = trackLinkActivation(
      host.current!,
      (anchor, activation) => {
        try {
          const link = instance.linkAt(anchor);
          if (link?.target)
            setLinkMenu((previous) =>
              previous?.anchor === anchor &&
              previous.doc === source.state.doc &&
              previous.activation === activation
                ? previous
                : { anchor, activation, link, doc: source.state.doc },
            );
        } catch {
          /* The source can change while closing. */
        }
      },
      () => {
        setLinkMenu((previous) => (previous?.activation === 'selection' ? undefined : previous));
      },
    );
    return () => {
      stop();
      active.current = undefined;
      instance.destroy();
    };
  }, []);
  useLayoutEffect(() => {
    active.current?.prose()?.dom.setAttribute('aria-label', l('Visual text'));
  }, [ready, locale]);
  let selection: ReturnType<ReturnType<typeof controller>['sourceRange']>;
  if (ready && tools) {
    try {
      selection = active.current?.sourceRange();
    } catch {
      /* The source can change while closing. */
    }
  }
  let context = active.current?.sourceBlock();
  if (selection && context && selection.from === selection.to) {
    const start = context.from;
    const part = visualBlocks(context.text).find(
      (b) => start + b.from <= selection!.from && start + b.to >= selection!.to,
    );
    if (part) context = { ...part, from: start + part.from, to: start + part.to };
  }
  const state = active.current?.prose()?.state;
  const editingTable = active.current?.editingTable() ?? false;
  const shownLink =
    !editingTable && linkMenu?.anchor.isConnected && linkMenu.doc === source.state.doc
      ? linkMenu
      : undefined;
  const block = state?.selection.$from.sameParent(state.selection.$to)
    ? state.selection.$from.parent
    : undefined;
  const format =
    block?.type.name === 'heading'
      ? String(block.attrs.level)
      : block?.type.name === 'paragraph'
        ? '0'
        : '';
  function pressed(action: Action) {
    if (!state) return;
    const mark = {
      bold: 'strong',
      italic: 'emphasis',
      strike: 'strike_through',
      code: 'inlineCode',
    } as Partial<Record<Action, string>>;
    const name = mark[action];
    if (!name) return;
    const { from, to, empty, $from } = state.selection;
    return empty
      ? (state.storedMarks ?? $from.marks()).some((m) => m.type.name === name)
      : state.doc.rangeHasMark(from, to, state.schema.marks[name]);
  }
  function formatTools(link?: ComponentChildren) {
    return (
      <div class="row visual-tools" role="group" aria-label={l('Formatting')}>
        <select
          aria-label={l('Paragraph style')}
          title={l('Change paragraph style')}
          disabled={!ready}
          value={format}
          onChange={(e) => {
            const level = Number(e.currentTarget.value);
            active.current?.act(level ? 'heading' : 'paragraph', level);
            e.currentTarget.value = format;
            active.current?.focus();
          }}
        >
          <option value="" disabled>
            Format
          </option>
          <option value="0">{l('Paragraph')}</option>
          {[1, 2, 3, 4, 5, 6].map((level) => (
            <option key={level} value={level}>
              {l('Heading')} {level}
            </option>
          ))}
        </select>
        {actions.map(([action, label, Icon]) => (
          <ToolbarFragment key={action}>
            <button
              type="button"
              class="icon"
              aria-label={l(label)}
              disabled={!ready}
              data-action={action}
              aria-pressed={pressed(action)}
              aria-keyshortcuts={
                action === 'bold'
                  ? 'Control+B Meta+B'
                  : action === 'italic'
                    ? 'Control+I Meta+I'
                    : undefined
              }
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                active.current?.act(action);
                active.current?.focus();
              }}
            >
              <Icon />
            </button>
            {action === 'italic' && link}
          </ToolbarFragment>
        ))}
        <button
          type="button"
          class="icon"
          aria-label={l('Code block')}
          disabled={!ready}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            active.current?.act('codeBlock');
            active.current?.focus();
          }}
        >
          <FileCode />
        </button>
        <button
          type="button"
          class="icon"
          aria-label={l('Insert table')}
          disabled={!ready}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => active.current?.addTable(context)}
        >
          <Table2 />
        </button>
      </div>
    );
  }
  return (
    <section class="visual-block-editor" aria-label={l('Visual editing')}>
      <div class="visual-bar" inert={editingTable}>
        {ready && active.current && context && tools
          ? tools(
              context,
              selection,
              () => active.current?.focus(),
              () => active.current?.selectedLink(),
              formatTools,
              () => active.current?.chooseImage(),
            )
          : formatTools()}
      </div>
      {ready && !editingTable && !shownLink && !editingLink && active.current?.prose() && (
        <VisualDates
          insert={active.current.insertDate}
          prose={active.current.prose()!}
          source={source}
          sourceRange={active.current.sourceRange}
        />
      )}
      {pendingPaste && (
        <PasteChoice
          account={account}
          finish={(formatted) => {
            askPaste(undefined);
            if (formatted !== undefined) pendingPaste(formatted);
            requestAnimationFrame(() => active.current?.focus());
          }}
        />
      )}
      <article
        class="visual-document"
        ref={host}
        onPasteCapture={(e) => {
          if (e.target instanceof Element && e.target.closest('.visual-table')) return;
          e.preventDefault();
          e.stopPropagation();
          active.current?.paste(e.clipboardData, account.value.pasteMode, (insert) =>
            askPaste(() => insert),
          );
        }}
        onDropCapture={(e) => {
          if (e.target instanceof Element && e.target.closest('.visual-table')) return;
          e.preventDefault();
          e.stopPropagation();
          active.current?.dropImage(e);
        }}
        onDragLeaveCapture={() => active.current?.clearCaret()}
        onDragOverCapture={(e) => active.current?.dragImageOver(e)}
      />
      {shownLink && (
        <VisualLinkMenu
          anchor={shownLink.anchor}
          activation={shownLink.activation}
          close={(focus) => {
            setLinkMenu(undefined);
            if (focus) active.current?.focus();
          }}
          open={() => {
            const { target } = shownLink.link;
            setLinkMenu(undefined);
            if (shownLink.anchor.hasAttribute('data-wiki')) {
              const id = linkId(target);
              openNote(id ? { id } : { title: target });
            } else if (target.startsWith('diary-day:')) {
              const day = target.slice(10);
              if (calendarDate(day)) openDay(day);
            } else if (/^https?:\/\//i.test(target)) {
              openExternalLink(target);
            }
          }}
          edit={() => {
            setEditingLink(shownLink);
            setLinkMenu(undefined);
          }}
        />
      )}
      {editingLink && (
        <LinkDialog
          link={editingLink.link}
          book={book}
          close={() => {
            setEditingLink(undefined);
            if (editingLink.activation === 'keyboard' || editingLink.activation === 'mouse')
              active.current?.focus();
          }}
          save={(value) => {
            if (source.state.doc !== editingLink.doc || !active.current) throw Error(l(stale));
            active.current.replaceLink(editingLink.link, value);
            setEditingLink(undefined);
            if (editingLink.activation === 'keyboard' || editingLink.activation === 'mouse')
              active.current.focus();
          }}
        />
      )}
      {failure && (
        <div class="visual-warning">
          <p role="alert">{failure.message}</p>
          {failure.draft !== undefined && (
            <label>
              {l('Copy your draft before switching to Markdown.')}
              <textarea readOnly rows={3} value={failure.draft} />
            </label>
          )}
          <button type="button" onClick={write}>
            {l('Continue in Markdown')}
          </button>
        </div>
      )}
    </section>
  );
}

export function VisualEditor({
  source,
  ...props
}: Omit<Parameters<typeof VisualDocument>[0], 'source' | 'kit'> & {
  source: () => SourceView | undefined;
}) {
  const [kit, setKit] = useState<Kit>();
  const [failed, fail] = useState(false);
  const initial = useRef<SourceView>();
  useLayoutEffect(() => {
    let live = true;
    void import('./milkdownVisual').then(
      (module) => {
        if (!live) return;
        const view = source();
        if (!view) {
          fail(true);
          return;
        }
        initial.current = view;
        setKit(module);
      },
      () => {
        if (live) fail(true);
      },
    );
    return () => {
      live = false;
    };
  }, []);
  if (failed) return <p role="alert">{l('Visual editor unavailable. Choose Edit Markdown.')}</p>;
  if (!kit || !initial.current) return <small>{l('Loading editor …')}</small>;
  return <VisualDocument {...props} source={initial.current} kit={kit} />;
}

function nativeEditorRange(prose: EditorView) {
  const selection = prose.dom.ownerDocument.getSelection();
  if (selection?.rangeCount !== 1) return;
  const dom = selection.getRangeAt(0);
  if (!prose.dom.contains(dom.commonAncestorContainer)) return;
  try {
    const from = prose.posAtDOM(dom.startContainer, dom.startOffset);
    const to = prose.posAtDOM(dom.endContainer, dom.endOffset);
    if (from < 0 || from > to || to > prose.state.doc.content.size) return;
    return {
      dom,
      backwards:
        selection.focusNode === dom.startContainer && selection.focusOffset === dom.startOffset,
      from,
      to,
    };
  } catch {
    /* The browser can retain a selection while editor nodes are replaced. */
  }
}

function VisualDates({
  prose,
  source,
  sourceRange,
  insert,
}: {
  insert: (from: number, to: number, text: string) => void;
  prose: EditorView;
  source: SourceView;
  sourceRange: (range: { from: number; to: number }) => { from: number; to: number } | undefined;
}) {
  const state = prose.state;
  const sourceDoc = source.state.doc;
  const [dismissed, dismiss] = useState<{ state: typeof state; from: number; to: number }>();
  const [touch, setTouch] = useState(() => matchMedia('(pointer:coarse)').matches);
  const [, refresh] = useState(0);
  useLayoutEffect(() => {
    const doc = prose.dom.ownerDocument;
    let frame = 0;
    function schedule() {
      if (!frame)
        frame = requestAnimationFrame(() => {
          frame = 0;
          refresh((n) => n + 1);
        });
    }
    function pointer(event: PointerEvent) {
      setTouch(event.pointerType === 'touch' || event.pointerType === 'pen');
    }
    doc.addEventListener('selectionchange', schedule);
    prose.dom.addEventListener('compositionend', schedule);
    prose.dom.addEventListener('pointerdown', pointer, true);
    prose.dom.addEventListener('focus', schedule);
    prose.dom.addEventListener('blur', schedule);
    return () => {
      cancelAnimationFrame(frame);
      doc.removeEventListener('selectionchange', schedule);
      prose.dom.removeEventListener('compositionend', schedule);
      prose.dom.removeEventListener('pointerdown', pointer, true);
      prose.dom.removeEventListener('focus', schedule);
      prose.dom.removeEventListener('blur', schedule);
    };
  }, [prose]);

  const native = nativeEditorRange(prose);
  // A native selection can change before ProseMirror publishes its next transaction.
  const nativeSelection = native && !native.dom.collapsed ? native : undefined;
  const visual = native ?? state.selection;
  let range: ReturnType<typeof sourceRange>;
  try {
    if (native && (nativeSelection || prose.hasFocus())) range = sourceRange(visual);
  } catch {
    /* The source can change while closing. */
  }
  const selected =
    range && range.from !== range.to ? sourceDoc.sliceString(range.from, range.to) : '';
  const day = selected && readDate(selected);
  const mark = state.schema.marks;
  const startBlock = state.doc.resolve(visual.from),
    endBlock = state.doc.resolve(visual.to);
  const mayLink =
    day &&
    day.token === selected &&
    startBlock.sameParent(endBlock) &&
    !state.doc.rangeHasMark(visual.from, visual.to, mark.calendar_link) &&
    !state.doc.rangeHasMark(visual.from, visual.to, mark.inlineCode) &&
    startBlock.parent.type.name !== 'code_block';
  const available =
    range && !prose.composing
      ? selected
        ? mayLink
          ? {
              from: range.from,
              pos: range.to,
              fragment: selected,
              options: [l('Link to diary')],
              links: [dayLink(day.date, selected)],
            }
          : undefined
        : dateHintAt(source.state.update({ selection: { anchor: range.from } }).state)
      : undefined;
  const hint =
    dismissed?.state === state && dismissed.from === visual.from && dismissed.to === visual.to
      ? undefined
      : available;
  useLayoutEffect(() => {
    function reopen(e: KeyboardEvent) {
      if (
        !available ||
        hint ||
        prose.composing ||
        e.isComposing ||
        e.key !== 'ArrowDown' ||
        e.shiftKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey
      )
        return;
      e.preventDefault();
      e.stopPropagation();
      dismiss(undefined);
    }
    prose.dom.addEventListener('keydown', reopen, true);
    return () => prose.dom.removeEventListener('keydown', reopen, true);
  });
  function accept(index: number) {
    if (
      !hint ||
      prose.isDestroyed ||
      prose.state.doc !== state.doc ||
      source.state.doc !== sourceDoc ||
      prose.composing
    )
      return;
    const current = nativeEditorRange(prose);
    const end = visual.to,
      start = end - hint.fragment.length;
    if (
      !current ||
      current.from !== visual.from ||
      current.to !== end ||
      start < startBlock.start() ||
      state.doc.textBetween(start, end) !== hint.fragment
    )
      return;
    insert(start, end, hint.links[index]);
    prose.focus();
  }
  function coords(clip: Box) {
    if (
      prose.isDestroyed ||
      prose.state.doc !== state.doc ||
      source.state.doc !== sourceDoc ||
      prose.composing
    )
      return;
    const current = nativeEditorRange(prose);
    if (!current || current.to !== visual.to || current.from !== visual.from) return;
    const { dom, backwards } = current;
    if (selected) {
      const edge = dom.cloneRange();
      edge.collapse(backwards);
      const focus = edge.getClientRects()[0];
      return selectionAnchor(
        Array.from(dom.getClientRects()),
        focus?.height
          ? focus
          : prose.coordsAtPos(backwards ? current.from : current.to, backwards ? 1 : -1),
        clip,
      );
    }
    const rect = dom.getClientRects()[0];
    return clipped(rect?.height ? rect : prose.coordsAtPos(current.to), clip);
  }
  return hint ? (
    <DatePopup
      key={hint.from + ':' + hint.pos + ':' + hint.fragment}
      host={prose.dom}
      options={hint.options}
      accept={accept}
      close={() => dismiss({ state, from: visual.from, to: visual.to })}
      coords={coords}
      touch={touch}
      selection={!!selected}
    />
  ) : null;
}
