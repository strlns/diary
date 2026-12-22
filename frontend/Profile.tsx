import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { Check, ImagePlus, Palette, Pencil } from 'lucide-preact';
import { profile, saveProfile, type Profile, type Scheme } from './api';
import { message } from './common';
import { resize } from './images';
import { Landscape } from './Landscape';

const colors = { indigo:'Indigo', mint:'Minze', berry:'Beere', amber:'Bernstein', ocean:'Ozean' };
const scenes = { lake:'Mondsee', dawn:'Abendrot', aurora:'Nordlicht' };
const initial: Profile = { revision:0, tabMode:'cursor', art:'lake', photo:null, scheme:'auto' };

function dominant(bitmap: ImageBitmap): Scheme {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 32;
  const ctx = canvas.getContext('2d');
  if (!ctx) return 'indigo';
  ctx.drawImage(bitmap,0,0,32,32);
  const pixels = ctx.getImageData(0,0,32,32).data;
  const weights = { indigo:0, mint:0, berry:0, amber:0, ocean:0 };
  for (let i=0; i<pixels.length; i+=4) {
    const r=pixels[i], g=pixels[i+1], b=pixels[i+2];
    const max=Math.max(r,g,b), chroma=max-Math.min(r,g,b);
    if (chroma < 20) continue;
    const hue = ((max===r ? (g-b)/chroma : max===g ? 2+(b-r)/chroma : 4+(r-g)/chroma)*60+360)%360;
    const key = hue<14 || hue>=285 ? 'berry' : hue<80 ? 'amber' : hue<175 ? 'mint' : hue<225 ? 'ocean' : 'indigo';
    weights[key] += chroma;
  }
  return (Object.keys(weights) as Scheme[]).reduce((a,b)=>weights[b]>weights[a]?b:a);
}

function useAppearance(value: Profile) {
  const blob = useMemo(()=>value.photo ? new Blob([Uint8Array.from(atob(value.photo), c=>c.charCodeAt(0))],
    {type:'image/jpeg'}) : null,[value.photo]);
  const [url,setUrl] = useState('');
  const [sample,setSample] = useState<Scheme>('indigo');
  useLayoutEffect(()=>{
    if (!blob) { setUrl(''); return; }
    const src = URL.createObjectURL(blob);
    setUrl(src);
    let active = true;
    createImageBitmap(blob).then(bitmap=>{
      try { if (active) setSample(dominant(bitmap)); }
      finally { bitmap.close(); }
    }).catch(()=>{ if (active) setSample('indigo'); });
    return ()=>{ active=false; URL.revokeObjectURL(src); };
  },[blob]);
  const auto: Scheme = value.art==='photo' ? sample : value.art==='dawn' ? 'amber' : value.art==='aurora' ? 'mint' : 'indigo';
  return {url, auto, theme:value.scheme==='auto' ? auto : value.scheme};
}

export function useProfile(csrf?: string) {
  const [loaded,set] = useState<{csrf:string; value:Profile}>();
  const [failed,fail] = useState(false);
  const [retry,refresh] = useState(0);
  useEffect(()=>{
    let active=true;
    set(undefined); fail(false);
    if (csrf) profile(csrf).then(value=>{ if (active) set({csrf,value}); })
      .catch(()=>{ if (active) fail(true); });
    return ()=>{ active=false; };
  },[csrf,retry]);
  const current = csrf && loaded?.csrf===csrf ? loaded.value : undefined;
  const value = current ?? initial;
  const {url,theme} = useAppearance(value);
  useLayoutEffect(()=>{ document.documentElement.dataset.theme = theme; },[theme]);
  async function save(next:Profile) {
    if (!csrf || !current) return;
    const saved = await saveProfile(csrf,next,current);
    set(prev=>prev===loaded ? {csrf,value:saved} : prev);
  }
  return {value, url, ready:!!current, failed, reload:()=>refresh(n=>n+1), save};
}
export type AccountProfile = ReturnType<typeof useProfile>;

export function Artwork({art,url}:{art:Profile['art'];url?:string}) {
  return <div class={'scene '+art}>
    {art==='lake' && <Landscape/>}
    {art==='photo' && url && <img src={url} alt="Eigenes Willkommensbild"/>}
  </div>;
}

export function ProfileButton({account,edit=false}:{account:AccountProfile;edit?:boolean}) {
  const [open,show] = useState(false);
  const title = account.failed ? 'Profil erneut laden' : edit ? 'Willkommensbild ändern' : 'Profil und Farben';
  return <>
    <button type="button" class={edit?'icon edit-art':'icon'} disabled={!account.ready && !account.failed}
      aria-label={title} title={title} aria-haspopup="dialog" onClick={()=>account.failed ? account.reload() : show(true)}>
      {edit ? <Pencil/> : <Palette/>}
    </button>
    {open && <Preferences account={account} close={()=>show(false)}/>}
  </>;
}

function Preferences({account,close}:{account:AccountProfile;close:()=>void}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [draft,set] = useState(account.value);
  const [busy,block] = useState(false);
  const [error,fail] = useState('');
  const {url,auto,theme} = useAppearance(draft);
  useLayoutEffect(()=>{ dialog.current!.showModal(); },[]);
  async function run(action:()=>Promise<void>) {
    block(true); fail('');
    try { await action(); } catch(e) { fail(message(e)); } finally { block(false); }
  }
  async function upload(file: File) {
    const bytes = await resize(file,true);
    let binary='';
    for (let i=0;i<bytes.length;i+=8192) binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
    set({...draft,art:'photo',photo:btoa(binary)});
  }
  return <dialog class="preferences" aria-label="Profil und Farben" ref={dialog} data-theme={theme}
      onCancel={e=>{ if (busy) e.preventDefault(); }} onClose={close}>
    <h2>Profil und Farben</h2>
    <fieldset disabled={busy}>
      <legend>Willkommensbild</legend>
      <div class="scenes">
        {(Object.keys(scenes) as (keyof typeof scenes)[]).map(art=>
          <button aria-pressed={draft.art===art} onClick={()=>set({...draft,art})}>
            <Artwork art={art}/>{scenes[art]}{draft.art===art && <Check/>}
          </button>)}
      </div>
      <div class="row">
        {draft.photo && <button class="photo-choice" aria-label="Eigenes Bild" aria-pressed={draft.art==='photo'}
          onClick={()=>set({...draft,art:'photo'})}><Artwork art="photo" url={url}/>{draft.art==='photo' && <Check/>}</button>}
        <label class="file grow"><ImagePlus/>Eigenes Bild wählen
          <input type="file" accept="image/jpeg,image/png" onChange={e=>{
            const file=e.currentTarget.files?.[0]; e.currentTarget.value='';
            if (file) void run(()=>upload(file));
          }}/>
        </label>
      </div>
      <small>JPEG oder PNG bis 16 MiB. Das Bild liegt nach dem Speichern unverschlüsselt im Konto und ist vor dem Entsperren sichtbar.</small>
      {account.value.photo && draft.art!=='photo' && <small>Speichern entfernt dein eigenes Bild aus dem Profil.</small>}
    </fieldset>
    <fieldset disabled={busy}>
      <legend>Farbschema</legend>
      <button class="auto-color" aria-pressed={draft.scheme==='auto'} onClick={()=>set({...draft,scheme:'auto'})}>
        {draft.scheme==='auto' && <Check/>}Aus Bild wählen · {colors[auto]}
      </button>
      <div class="swatches">
        {(Object.keys(colors) as Scheme[]).map(scheme=>
          <button aria-pressed={draft.scheme===scheme} onClick={()=>set({...draft,scheme})}>
            <span data-theme={scheme}>{draft.scheme===scheme && <Check/>}</span>{colors[scheme]}
          </button>)}
      </div>
    </fieldset>
    {error && <p role="alert">{error}</p>}
    <div class="row">
      <button disabled={busy} onClick={()=>dialog.current?.close()}>Abbrechen</button>
      <button class="primary grow" disabled={busy} onClick={()=>run(async()=>{
        await account.save({...draft,photo:draft.art==='photo'?draft.photo:null});
        dialog.current?.close();
      })}>Speichern</button>
    </div>
  </dialog>;
}
