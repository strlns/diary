import { Editor, rootCtx, defaultValueCtx, editorViewCtx, serializerCtx, commandsCtx } from '@milkdown/kit/core'
import { commonmark } from '@milkdown/kit/preset/commonmark'
import { gfm, addRowAfterCommand } from '@milkdown/kit/preset/gfm'

window.mount = async (element, content) => {
  const editor = await Editor.make().config(ctx => {
    ctx.set(rootCtx, element)
    ctx.set(defaultValueCtx, content)
  }).use(commonmark).use(gfm).create()
  const view = editor.ctx.get(editorViewCtx)
  return {
    view,
    serialize: () => editor.ctx.get(serializerCtx)(view.state.doc),
    addRow: () => editor.ctx.get(commandsCtx).call(addRowAfterCommand.key),
    close: () => editor.destroy(),
  }
}
