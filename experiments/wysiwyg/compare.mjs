import { createRequire } from 'node:module'
import { chromium } from '@playwright/test'
import { build } from 'esbuild'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { cpus, platform, arch } from 'node:os'
import { randomBytes } from 'node:crypto'
import assert from 'node:assert/strict'

const read = file => readFileSync(file,'utf8')
const fixture = read('../../WYSIWYG.md').split('~~~md\n')[1].split('~~~')[0]
assert.equal(fixture.match(/Suppe/g).length,2)
const cases = {
  plan: fixture,
  mixed: '| A | B |\n| --- | --- |\n| **Tag** [Ausflug](diary-day:2026-12-24) | _🌍_ |\n',
  day: '[Ausflug](diary-day:2026-12-24) und [[Altbestand]]\n',
  image: '![Fluss](diary-image:22222222-2222-4222-8222-222222222222){height=180 width=320}\n',
  html: 'Vor <strong>Text</strong> nach\n',
  remote: '![extern](https://example.invalid/test.png)\n',
  limits: 'Text '+(' {width=320}'.repeat(4000))+' Ende',
  extras: 'A  \nB 🌍\n\n\n[Info][ref]\n\n[ref]: https://example.invalid/\n\n`[[Code]]`\n',
}
const csp = read('../../public/index.php').match(/header\("Content-Security-Policy: ([^"]+)/)[1]
const origin = 'https://diary.invalid'
const style = read('lab.css')
// Use the app's single CodeMirror instance for both trials, including imported diary helpers.
const app = createRequire(new URL('../../package.json',import.meta.url))
const bundle = async name => (await build({entryPoints:[name+'.js'],bundle:true,write:false,
  alias:name==='browser' ? {'@codemirror/state':app.resolve('@codemirror/state').replace(/\.cjs$/,'.js')} : {},
  minify:true,platform:'browser',define:{'process.env.NODE_ENV':'"production"'}})).outputFiles[0].contents
const harness = await bundle('browser')
mkdirSync('out',{recursive:true})
const browser = await chromium.launch({channel:'chrome'})
const comparison = {}
const environment = {chrome:browser.version(),cpu:cpus()[0].model,platform:platform(),arch:arch(),node:process.version}
console.log(environment)
let failed = false
try {
  for (const name of ['tiptap','milkdown']) {
    const script = await bundle(name)
    const result = {environment,gzipBytes:gzipSync(script).length,cases:{},issues:[]}
    const page = await browser.newPage({viewport:{width:1400,height:940},serviceWorkers:'block'})
    page.setDefaultTimeout(4000)
    const nonce = randomBytes(18).toString('base64')
    const assets = new Map([
      [origin+'/', ['text/html','<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="/lab.css"><main></main><pre hidden></pre><script src="/editor.js"></script><script src="/browser.js"></script>']],
      [origin+'/editor.js',['application/javascript',Buffer.from(script)]],
      [origin+'/browser.js',['application/javascript',Buffer.from(harness)]],
      [origin+'/lab.css',['text/css',style]],
    ])
    await page.route('**/*',route=>{
      const url = route.request().url()
      const asset = assets.get(url)
      if (!asset) { result.issues.push(url); return route.abort() }
      return route.fulfill({contentType:asset[0],body:asset[1],headers:{'Content-Security-Policy':csp.replace('$styleNonce',nonce)}})
    })
    page.on('pageerror',e=>result.issues.push(e.message))
    await page.addInitScript(()=>{
      window.violations = []
      document.addEventListener('securitypolicyviolation',e=>window.violations.push([e.violatedDirective,e.blockedURI]))
    })
    const start = () => page.goto(origin)
    const open = (body,kind='table') => page.evaluate(([body,kind])=>lab.open(body,kind),[body,kind])
    const snapshot = () => page.evaluate(()=>lab.snapshot())
    const violations = () => page.evaluate(()=>window.violations)
    const cell = (row,column) => page.locator('main tr').nth(row).locator('td,th').nth(column)
    const replace = async (target,value)=>{
      await target.dblclick()
      await page.keyboard.insertText(value)
    }
    try {
      for (const [label,input] of Object.entries(cases)) {
        await start()
        const before = performance.now()
        await open(input,'raw')
        const elapsed = performance.now()-before
        const raw = await snapshot()
        if (label==='plan') {
          await replace(cell(2,1),'Pasta')
          raw.edited = (await snapshot()).exported
        }
        // Allow CSP events queued by image loading to arrive before the next navigation.
        await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
        const record = {identical:input===raw.exported,sameRendering:raw.html===raw.renderedExport,
          sameLinks:JSON.stringify(raw.targets)===JSON.stringify(raw.exportedTargets),
          violations:await violations()}
        result.cases[label] = label==='limits' ? {...record,elapsed} : {...record,input,...raw}
      }
      await start()
      await open(fixture)
      const trial = result.table = {}
      for(let i=0;i<10;i++) await page.evaluate(async()=>{ lab.showSource(); await lab.visual() })
      trial.initial = await snapshot()
      await replace(cell(2,1),'Pasta')
      trial.cell = await snapshot()
      await page.keyboard.press('Tab')
      trial.tab = await page.evaluate(()=>lab.active())
      await page.keyboard.press('Shift+Tab')
      trial.back = await page.evaluate(()=>lab.active())
      trial.inserted = await page.evaluate(()=>lab.addRow())
      trial.row = await snapshot()
      await cell(3,0).click()
      const date = await page.evaluate(()=>lab.nextDay())
      await page.keyboard.insertText(date)
      trial.date = await snapshot()
      await page.screenshot({path:'out/'+name+'.png'})
      await page.setViewportSize({width:390,height:844})
      trial.mobileFits = await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)
      await page.screenshot({path:'out/'+name+'-390.png'})
      trial.history = []
      await page.evaluate(()=>lab.showSource())
      for(const action of ['undo','undo','undo','redo','redo','redo']) {
        await page.keyboard.press(action==='undo'?'ControlOrMeta+z':'ControlOrMeta+Shift+z')
        trial.history.push(await page.locator('pre').textContent())
      }
      await page.evaluate(()=>lab.visual())
      trial.reopened = await snapshot()
      const edited = fixture.replace('22.12.2026 | Suppe','22.12.2026 | Pasta')
      const row = edited.replace('\n\n![','\n|  |  |  |\n\n![')
      const dated = row.replace('|  |  |  |','| Mi, 23.12.2026 |  |  |')
      await replace(cell(1,2),'Falsch')
      const blocked = await snapshot()
      await cell(2,1).dblclick()
      const paste = await page.evaluate(()=>lab.transfer('paste'))
      const drop = await page.evaluate(()=>lab.transfer('drop'))
      const copied = await snapshot()
      trial.protection = {paste,drop,errors:copied.errors,after:copied.text}
      trial.violations = await violations()
      trial.checks = {
        untouched:trial.initial.text===fixture && !trial.initial.changes && !trial.initial.depth,
        exactCell:trial.cell.text===edited, exactRow:trial.row.text===row, exactDate:trial.date.text===dated,
        navigation:trial.tab===2 && trial.back===1,
        history:JSON.stringify(trial.history)===JSON.stringify([row,edited,fixture,edited,row,dated]),
        reopened:trial.reopened.text===dated && trial.reopened.rows[3]?.[0]==='Mi, 23.12.2026',
        protected:blocked.text===dated && blocked.errors.includes('Complex cell'),
        clipboard:paste && drop && copied.text===dated.replace('Pasta','Brot') && !copied.images.filter(Boolean).length,
        references:trial.date.html.includes('data-width="320"') && trial.date.html.includes('data-height="180"') &&
          trial.date.html.includes('<code>a|b</code>') && trial.date.html.includes('align="center"') &&
          JSON.stringify(trial.date.targets)===JSON.stringify(trial.initial.targets) && trial.initial.targets.length===2,
        mobile:trial.mobileFits, clean:!trial.violations.length && !trial.date.errors.length,
      }
      console.log(name,result.gzipBytes,trial.checks)
      if (Object.values(trial.checks).includes(false)) failed = true
      await page.setViewportSize({width:1400,height:940})
      const large = ['| Tag | Essen | Link |','| :--- | :---: | ---: |',...Array.from({length:366},(_,i)=>'| '+i+' | Suppe | Text |')].join('\n')
      await start()
      result.large = await page.evaluate(async body=>{
        const begin = performance.now()
        await lab.open(body,'table')
        const first = document.querySelector('td')
        first.getBoundingClientRect()
        first.closest('[contenteditable]').focus()
        if (!document.activeElement.isContentEditable) throw Error('Editor not ready')
        return {openMs:performance.now()-begin}
      },large)
      await cell(180,1).click()
      const times = []
      for(let i=0;i<100;i++) {
        await page.evaluate(()=>{window.begin = performance.now()})
        await page.keyboard.press('x')
        times.push(await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(performance.now()-window.begin))))))
      }
      const sorted = times.toSorted((a,b)=>a-b)
      Object.assign(result.large,{p95:sorted[94],median:sorted[49],times,violations:await violations(),...await page.evaluate(()=>lab.status())})
      assert.equal(result.large.changes,100)
      assert.equal(result.large.length,large.length+100)
      assert.ok(result.large.p95<100,'p95 exceeds 100 ms')
      assert.equal(result.large.errors.length,0)
      assert.equal(result.large.violations.length,0)
      assert.equal(result.issues.length,0)
      console.log(name,result.large.openMs,result.large.p95,result.issues)
      comparison[name] = {
        gzipBytes:result.gzipBytes, openMs:result.large.openMs, p95:result.large.p95,
        raw:Object.fromEntries(Object.entries(result.cases).map(([key,v])=>[key,{
          identical:v.identical, sameRendering:v.sameRendering, sameLinks:v.sameLinks, violations:v.violations,
          input:v.input, exported:v.exported, edited:v.edited, hrefs:v.hrefs,
          ...(key==='limits' ? {ms:v.elapsed, comparison:'Text + 4000 × " {width=320}" + Ende'} : {}),
        }])),
        table:{checks:trial.checks,afterEdit:trial.cell.text,afterRow:trial.row.text,afterDate:trial.date.text,
          undoRedo:trial.history.map(s=>[fixture,edited,row,dated].indexOf(s))},
      }
    } catch (e) {
      console.error(name,e.message)
      failed = true
      result.error = e.message
    } finally {
      writeFileSync('out/'+name+'.json',JSON.stringify(result,null,2))
      await page.close()
    }
  }
} finally { await browser.close() }
if (failed) process.exitCode = 1
else writeFileSync('out/comparison.json',JSON.stringify({environment,...comparison},null,2)+'\n')
