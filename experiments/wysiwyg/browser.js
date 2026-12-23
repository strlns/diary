import { EditorState } from '@codemirror/state'
import { history, undo, redo, isolateHistory, undoDepth } from '@codemirror/commands'
import { parser, GFM } from '@lezer/markdown'
import { cells } from '../../frontend/noteTable'
import { markdown } from '../../frontend/markdown'
import { followingDay } from '../../frontend/noteDates'

const root = document.querySelector('main')
const source = document.querySelector('pre')
const lezer = parser.configure(GFM)
let editor, model, changes, errors, mode
const text = () => model.state.sliceDoc()

// Only a single standalone table in the controlled fixtures is passed to the visual editor.
function tableSlice(body) {
  const tables = lezer.parse(body).topNode.getChildren('Table')
  if (tables.length !== 1) throw Error('Expected exactly one table')
  const table = tables[0]
  const rows = [table.getChild('TableHeader'), ...table.getChildren('TableRow')].map(cells)
  if (rows.some(row => row.length !== rows[0].length)) throw Error('Irregular table')
  const value = body.slice(table.from, table.to)
  if (/[<>!]|\[\[/.test(value)) throw Error('Protected table')
  return { rows, value, end: table.to }
}

function matrix(doc) {
  const table = doc.children.find(n => n.type.name === 'table')
  return table?.children.map(row => row.children.map(cell => cell.textContent))
}

// Spike only: one plain cell or one final empty row. Never use a full editor export for saving.
function patch(before, after) {
  const body = text()
  const { rows, end } = tableSlice(body)
  const a = matrix(before), b = matrix(after)
  if (a.length > b.length || rows.length !== a.length || b.some(r => r.length !== rows[0].length)) throw Error('Table mismatch')
  const table = after.children.find(n => n.type.name === 'table')
  const original = before.children.find(n => n.type.name === 'table')
  const edits = []
  for (const [i,row] of a.entries()) {
    for (const [j,old] of row.entries()) {
      const cell = table.child(i).child(j)
      if (cell.eq(original.child(i).child(j))) continue
      if (old === b[i][j] || cell.childCount !== 1 ||
          cell.firstChild.children.some(node=>!node.isText || node.marks.length)) throw Error('Complex cell')
      const {from,to} = rows[i][j]
      const raw = body.slice(from,to)
      if (raw.trim() !== old || /[|\\*_`~<>[\]{}\n]/.test(b[i][j])) throw Error('Complex cell')
      const start = from + (old ? raw.length - raw.trimStart().length : Math.min(1,raw.length))
      edits.push({from:start,to:start+old.length,insert:b[i][j]})
    }
  }
  if (b.length === a.length+1 && b.at(-1).every(v=>!v)) {
    edits.push({from:end,insert:'\n|'+'  |'.repeat(rows[0].length)})
  } else if (a.length !== b.length) throw Error('Unsupported structure')
  if (edits.length !== 1) throw Error('Ambiguous change')
  const tr = model.state.update({changes:edits, annotations:isolateHistory.of('full')})
  const next = tr.state.sliceDoc()
  const checked = tableSlice(next)
  if (checked.rows.length !== b.length || checked.rows.some(row=>row.length !== rows[0].length)) {
    throw Error('Reparse failed')
  }
  model.dispatch(tr)
}

async function visual() {
  await editor?.close()
  root.replaceChildren()
  root.hidden = false
  source.hidden = true
  const body = text()
  editor = await window.mount(root,mode === 'raw' ? body : tableSlice(body).value)
  const view = editor.view
  if (mode === 'raw') return
  const dispatch = view.dispatch.bind(view)
  view.dispatch = tr => {
    if (tr.docChanged) {
      try { patch(view.state.doc,tr.doc) }
      catch (e) { errors.push(e.message); return }
    }
    dispatch(tr)
  }
  // Do not hand clipboard HTML or dragged URLs to either library.
  view.dom.addEventListener('paste',event=>{
    event.preventDefault()
    event.stopImmediatePropagation()
    const value = event.clipboardData.getData('text/plain')
    if (value) view.dispatch(view.state.tr.insertText(value))
  },true)
  view.dom.addEventListener('drop',event=>{
    event.preventDefault()
    event.stopImmediatePropagation()
  },true)
  view.dom.addEventListener('click',event=>{
    if (event.target.closest('a')) event.preventDefault()
  },true)
}

function showSource() {
  root.hidden = true
  source.hidden = false
  source.textContent = text()
}

window.lab = {
  async open(body,kind) {
    mode = kind
    changes = 0
    errors = []
    model = {
      state: EditorState.create({doc:body,extensions:[history()]}),
      dispatch(tr) { model.state = tr.state; changes++ },
    }
    await visual()
  },
  showSource, visual,
  snapshot() {
    const doc = editor.view.state.doc
    const exported = editor.serialize()
    const original = markdown(text()), rendered = markdown(exported)
    return { text:text(), exported, rows:matrix(doc), changes, errors,
      depth:undoDepth(model.state), html:original.html,
      hrefs:[...root.querySelectorAll('a')].map(a=>a.getAttribute('href')),
      images:[...root.querySelectorAll('img')].map(a=>a.getAttribute('src')),
      visible:root.innerText,
      renderedExport:rendered.html,
      targets:original.targets, exportedTargets:rendered.targets }
  },
  addRow: () => editor.addRow(),
  nextDay: () => followingDay('- '+matrix(editor.view.state.doc).at(-2)[0])?.trim(),
  transfer(type) {
    const data = new DataTransfer()
    data.setData('text/plain','Brot')
    data.setData('text/html','<img src="https://example.invalid/test.png"><b>Brot</b>')
    const event = type === 'paste'
      ? new ClipboardEvent(type,{bubbles:true,cancelable:true,clipboardData:data})
      : new DragEvent(type,{bubbles:true,cancelable:true,dataTransfer:data})
    return !editor.view.dom.dispatchEvent(event)
  },
  active() {
    const cell = getSelection().anchorNode?.parentElement?.closest('td,th')
    return cell?.cellIndex
  },
  history(direction) {
    const ok = (direction==='undo' ? undo : redo)(model)
    showSource()
    return ok ? text() : null
  },
  status: () => ({errors,changes,depth:undoDepth(model.state),length:text().length}),
}

// Keep the source history active after the rich view has been hidden.
window.addEventListener('keydown',event=>{
  if (mode!=='table' || !(event.ctrlKey || event.metaKey) || event.key.toLowerCase()!=='z') return
  event.preventDefault()
  event.stopImmediatePropagation()
  window.lab.history(event.shiftKey?'redo':'undo')
},true)
