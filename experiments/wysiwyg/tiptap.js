import { Editor } from '@tiptap/core'
import { Markdown } from '@tiptap/markdown'
import { StarterKit } from '@tiptap/starter-kit'
import { TaskList, TaskItem } from '@tiptap/extension-list'
import { TableKit } from '@tiptap/extension-table'
import { Image } from '@tiptap/extension-image'

window.mount = (element, content) => {
  const editor = new Editor({
    element, content, contentType: 'markdown', injectCSS: false,
    extensions: [
      StarterKit.configure({
        undoRedo: false,
        link: { openOnClick: false, autolink: false, protocols: ['diary-note', 'diary-day'] },
      }),
      TaskList, TaskItem.configure({ nested: true }), TableKit, Image.configure({ inline: true }), Markdown,
    ],
  })
  return {
    view: editor.view,
    serialize: () => editor.getMarkdown(),
    addRow: () => editor.commands.addRowAfter(),
    close: () => editor.destroy(),
  }
}
