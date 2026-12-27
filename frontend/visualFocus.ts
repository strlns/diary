import type { EditorState } from '@milkdown/prose/state';
import type { EditorView } from '@milkdown/prose/view';

export function visualFocus(host: HTMLElement) {
  // ProseMirror may scroll independently of a transaction when restoring
  // the selection after focus. Leave that movement to the touch browser.
  let updating = false;
  return {
    handleScrollToSelection() {
      return !updating && matchMedia('(pointer:coarse)').matches;
    },
    update(view: EditorView, state: EditorState) {
      updating = true;
      try {
        view.updateState(state);
      } finally {
        updating = false;
      }
    },
    release() {
      // Milkdown destroys the view asynchronously, after Preact removes the host.
      const doc = host.ownerDocument;
      const active = doc.activeElement;
      if (active instanceof HTMLElement && host.contains(active)) active.blur();
      const selection = doc.getSelection();
      if (selection && host.contains(selection.anchorNode) && host.contains(selection.focusNode))
        selection.removeAllRanges();
    },
  };
}
