import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { Check, ImagePlus, Ellipsis, Pencil, ArrowLeftRight } from 'lucide-preact';
import { profile, saveProfile, type Profile, type Scheme } from './api';
import { message } from './common';
import { resize } from './images';
import { Landscape } from './Landscape';

const colors = {
  indigo: 'Indigo',
  mint: 'Minze',
  berry: 'Beere',
  amber: 'Bernstein',
  ocean: 'Ozean',
};
const moreColors = {
  lilac: 'Flieder',
  coral: 'Koralle',
  lime: 'Limette',
  sand: 'Sand',
  ice: 'Eis',
};
const scenes = {
  lake: 'Mondsee',
  dawn: 'Abendrot',
  aurora: 'Nordlicht',
  coast: 'Küste',
  desert: 'Dünen',
  forest: 'Wald',
  peaks: 'Gipfel',
  orbit: 'Orbit',
};
const themes: Record<keyof typeof scenes, Scheme> = {
  lake: 'indigo',
  dawn: 'amber',
  aurora: 'mint',
  coast: 'ocean',
  desert: 'coral',
  forest: 'lime',
  peaks: 'ice',
  orbit: 'lilac',
};
function tone(r: number, g: number, b: number) {
  const max = Math.max(r, g, b),
    chroma = max - Math.min(r, g, b);
  if (!chroma) return 'indigo';
  const hue =
    ((max === r ? (g - b) / chroma : max === g ? 2 + (b - r) / chroma : 4 + (r - g) / chroma) * 60 +
      360) %
    360;
  return hue < 14 || hue >= 285
    ? 'berry'
    : hue < 80
      ? 'amber'
      : hue < 175
        ? 'mint'
        : hue < 225
          ? 'ocean'
          : 'indigo';
}
function colorTheme(color = baseColor) {
  return tone(
    parseInt(color.slice(1, 3), 16),
    parseInt(color.slice(3, 5), 16),
    parseInt(color.slice(5, 7), 16),
  );
}
const initial: Profile = {
  revision: 0,
  tabMode: 'cursor',
  defaultEditor: 'visual',
  readOlderEntries: true,
  art: 'lake',
  photo: null,
  scheme: 'auto',
};

function dominant(bitmap: ImageBitmap): Scheme {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 32;
  const ctx = canvas.getContext('2d');
  if (!ctx) return 'indigo';
  ctx.drawImage(bitmap, 0, 0, 32, 32);
  const pixels = ctx.getImageData(0, 0, 32, 32).data;
  const weights = { indigo: 0, mint: 0, berry: 0, amber: 0, ocean: 0 };
  for (let i = 0; i < pixels.length; i += 4) {
    const r = pixels[i],
      g = pixels[i + 1],
      b = pixels[i + 2];
    const max = Math.max(r, g, b),
      chroma = max - Math.min(r, g, b);
    if (chroma < 20) continue;
    weights[tone(r, g, b)] += chroma;
  }
  return (Object.keys(weights) as (keyof typeof weights)[]).reduce((a, b) =>
    weights[b] > weights[a] ? b : a,
  );
}

function useAppearance(value: Profile) {
  const blob = useMemo(
    () =>
      value.photo
        ? new Blob([Uint8Array.from(atob(value.photo), (c) => c.charCodeAt(0))], {
            type: 'image/jpeg',
          })
        : null,
    [value.photo],
  );
  const [url, setUrl] = useState('');
  const [sample, setSample] = useState<Scheme>('indigo');
  useLayoutEffect(() => {
    if (!blob) {
      setUrl('');
      return;
    }
    const src = URL.createObjectURL(blob);
    setUrl(src);
    let active = true;
    createImageBitmap(blob)
      .then((bitmap) => {
        try {
          if (active) setSample(dominant(bitmap));
        } finally {
          bitmap.close();
        }
      })
      .catch(() => {
        if (active) setSample('indigo');
      });
    return () => {
      active = false;
      URL.revokeObjectURL(src);
    };
  }, [blob]);
  const auto: Scheme =
    value.art === 'photo'
      ? sample
      : value.art === 'color'
        ? colorTheme(value.color)
        : themes[value.art];
  return { url, auto, theme: value.scheme === 'auto' ? auto : value.scheme };
}

export function useProfile(csrf?: string) {
  const [loaded, set] = useState<{ csrf: string; value: Profile }>();
  const [failed, fail] = useState(false);
  const [retry, refresh] = useState(0);
  useEffect(() => {
    let active = true;
    set(undefined);
    fail(false);
    if (csrf)
      profile(csrf)
        .then((value) => {
          if (active) set({ csrf, value });
        })
        .catch(() => {
          if (active) fail(true);
        });
    return () => {
      active = false;
    };
  }, [csrf, retry]);
  const current = csrf && loaded?.csrf === csrf ? loaded.value : undefined;
  const value = current ?? initial;
  const { url, theme } = useAppearance(value);
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.font = value.font ?? 'sans';
    document.documentElement.toggleAttribute('data-serif-headings', value.serifHeadings ?? true);
    document.documentElement.toggleAttribute(
      'data-serif-markdown-headings',
      !!value.serifMarkdownHeadings,
    );
  }, [theme, value.font, value.serifHeadings, value.serifMarkdownHeadings]);
  async function save(next: Profile) {
    if (!csrf || !current) return;
    const saved = await saveProfile(csrf, next, current);
    set((prev) => (prev === loaded ? { csrf, value: saved } : prev));
  }
  return { value, url, ready: !!current, failed, reload: () => refresh((n) => n + 1), save };
}
export type AccountProfile = ReturnType<typeof useProfile>;

const baseColor = '#464984';
const endColor = '#e59ba9';
const defaultAngle = 135;

export function Artwork({
  art,
  url,
  palette,
}: {
  art: Profile['art'];
  url?: string;
  palette?: Pick<Profile, 'color' | 'gradient' | 'endColor' | 'angle'>;
}) {
  const start = palette?.color ?? baseColor;
  const backgroundImage = palette?.gradient
    ? `linear-gradient(${palette.angle ?? defaultAngle}deg, ${start}, ${palette.endColor ?? endColor})`
    : undefined;
  return (
    <div
      class={'scene ' + art}
      style={art === 'color' ? { backgroundColor: start, backgroundImage } : undefined}
    >
      {art === 'lake' && <Landscape />}
      {art === 'photo' && url && <img src={url} alt="Eigenes Willkommensbild" />}
    </div>
  );
}

function ColorPicker({ draft, set }: { draft: Profile; set: (value: Profile) => void }) {
  const custom = draft.art === 'color';
  const gradient = custom && draft.gradient;
  const start = draft.color ?? baseColor;
  const end = draft.endColor ?? endColor;
  const angle = draft.angle ?? defaultAngle;
  function choose(changes: Partial<Profile>) {
    set({ ...draft, art: 'color', ...changes });
  }
  return (
    <div class="custom-color">
      <div class="color-modes">
        <button aria-pressed={custom && !gradient} onClick={() => choose({ gradient: false })}>
          {custom && !gradient && <Check />}Eigene Farbe
        </button>
        <button aria-pressed={!!gradient} onClick={() => choose({ gradient: true })}>
          {gradient && <Check />}Verlauf
        </button>
      </div>
      <div class="color-stops">
        <input
          type="color"
          aria-label="Hintergrundfarbe"
          title="Hintergrundfarbe"
          value={start}
          onInput={(e) => choose({ color: e.currentTarget.value, gradient: !!gradient })}
        />
        <Artwork art="color" palette={{ ...draft, gradient: !!gradient }} />
        {gradient && (
          <>
            <input
              type="color"
              aria-label="Endfarbe"
              title="Endfarbe"
              value={end}
              onInput={(e) => choose({ endColor: e.currentTarget.value })}
            />
            <button
              class="icon"
              aria-label="Farben tauschen"
              title="Farben tauschen"
              onClick={() => choose({ color: end, endColor: start })}
            >
              <ArrowLeftRight />
            </button>
          </>
        )}
      </div>
      {gradient && (
        <label class="angle">
          Richtung
          <input
            type="range"
            min="0"
            max="360"
            value={angle}
            aria-label="Richtung"
            aria-valuetext={angle + ' Grad'}
            onInput={(e) => choose({ angle: e.currentTarget.valueAsNumber })}
          />
          <span>{angle}°</span>
        </label>
      )}
    </div>
  );
}

export function ProfileButton({
  account,
  edit = false,
}: {
  account: AccountProfile;
  edit?: boolean;
}) {
  const [open, show] = useState(false);
  const title = account.failed
    ? 'Profil erneut laden'
    : edit
      ? 'Willkommensbild ändern'
      : 'Profil und Farben';
  return (
    <>
      <button
        type="button"
        class={edit ? 'icon edit-art' : 'icon avatar'}
        disabled={!account.ready && !account.failed}
        aria-label={title}
        title={account.ready ? title + ' · Farben, Schrift und Überschriften anpassen' : title}
        aria-haspopup="dialog"
        onClick={() => (account.failed ? account.reload() : show(true))}
      >
        {edit ? (
          <Pencil />
        ) : (
          <span aria-hidden="true">
            <Artwork art={account.value.art} palette={account.value} url={account.url} />
          </span>
        )}
      </button>
      {open && <Preferences account={account} close={() => show(false)} />}
    </>
  );
}

function Preferences({ account, close }: { account: AccountProfile; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [draft, set] = useState(account.value);
  const [more, expand] = useState(account.value.scheme in moreColors);
  function palette(options: Record<string, string>) {
    return (
      <div class="swatches">
        {(Object.keys(options) as Scheme[]).map((scheme) => (
          <button
            key={scheme}
            aria-pressed={draft.scheme === scheme}
            onClick={() => set({ ...draft, scheme })}
          >
            <span data-theme={scheme}>{draft.scheme === scheme && <Check />}</span>
            {options[scheme]}
          </button>
        ))}
      </div>
    );
  }
  const [busy, block] = useState(false);
  const [error, fail] = useState('');
  const { url, auto, theme } = useAppearance(draft);
  useLayoutEffect(() => {
    dialog.current!.showModal();
  }, []);
  async function run(action: () => Promise<void>) {
    block(true);
    fail('');
    try {
      await action();
    } catch (e) {
      fail(message(e));
    } finally {
      block(false);
    }
  }
  async function upload(file: File) {
    const bytes = await resize(file, true);
    let binary = '';
    for (let i = 0; i < bytes.length; i += 8192)
      binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
    set({ ...draft, art: 'photo', photo: btoa(binary) });
  }
  return (
    <dialog
      class="preferences"
      aria-label="Profil und Farben"
      ref={dialog}
      data-theme={theme}
      onCancel={(e) => {
        if (busy) e.preventDefault();
      }}
      onClose={close}
    >
      <h2>Profil und Farben</h2>
      <fieldset disabled={busy}>
        <legend>Willkommensbild</legend>
        <div class="scenes">
          {(Object.keys(scenes) as (keyof typeof scenes)[]).map((art) => (
            <button
              key={art}
              aria-pressed={draft.art === art}
              onClick={() => set({ ...draft, art })}
            >
              <Artwork art={art} />
              {scenes[art]}
              {draft.art === art && <Check />}
            </button>
          ))}
        </div>
        <ColorPicker draft={draft} set={set} />
        <div class="row">
          {draft.photo && (
            <button
              class="photo-choice"
              aria-label="Eigenes Bild"
              aria-pressed={draft.art === 'photo'}
              onClick={() => set({ ...draft, art: 'photo' })}
            >
              <Artwork art="photo" url={url} />
              {draft.art === 'photo' && <Check />}
            </button>
          )}
          <label class="file grow">
            <ImagePlus />
            Eigenes Bild wählen
            <input
              type="file"
              accept="image/jpeg,image/png"
              onChange={(e) => {
                const file = e.currentTarget.files?.[0];
                e.currentTarget.value = '';
                if (file) void run(() => upload(file));
              }}
            />
          </label>
        </div>
        <small>
          JPEG oder PNG bis 16 MiB. Das Bild liegt nach dem Speichern unverschlüsselt im Konto und
          ist vor dem Entsperren sichtbar.
        </small>
        {account.value.photo && draft.art !== 'photo' && (
          <small>Speichern entfernt dein eigenes Bild aus dem Profil.</small>
        )}
      </fieldset>
      <fieldset disabled={busy}>
        <legend>Farbschema</legend>
        <div class="row">
          <button
            class="auto-color grow"
            aria-pressed={draft.scheme === 'auto'}
            onClick={() => set({ ...draft, scheme: 'auto' })}
          >
            {draft.scheme === 'auto' && <Check />}
            {draft.art === 'color' ? 'Automatisch' : 'Aus Bild wählen'} ·{' '}
            {{ ...colors, ...moreColors }[auto]}
          </button>
          <button
            class="icon"
            aria-label="Weitere Farbschemata"
            title="Weitere Farbschemata"
            aria-expanded={more}
            onClick={() => expand(!more)}
          >
            <Ellipsis />
          </button>
        </div>
        {palette(colors)}
        {more && palette(moreColors)}
      </fieldset>
      <fieldset disabled={busy}>
        <legend>Lesen und Schreiben</legend>
        <label>
          Schrift für Einträge und Notizen
          <select
            data-font={draft.font ?? 'sans'}
            value={draft.font ?? 'sans'}
            onChange={(e) => {
              const font = e.currentTarget.value;
              set({ ...draft, font: font === 'mono' || font === 'serif' ? font : 'sans' });
            }}
          >
            <option value="sans">DM Sans</option>
            <option value="serif">Source Serif 4</option>
            <option value="mono">IBM Plex Mono</option>
          </select>
        </label>
        <label class="row">
          <input
            type="checkbox"
            checked={draft.serifHeadings ?? true}
            onChange={(e) => set({ ...draft, serifHeadings: e.currentTarget.checked })}
          />
          App-Überschriften mit Serifen
        </label>
        <label class="row">
          <input
            type="checkbox"
            checked={draft.serifMarkdownHeadings ?? false}
            onChange={(e) => set({ ...draft, serifMarkdownHeadings: e.currentTarget.checked })}
          />
          Markdown-Überschriften mit Serifen
        </label>
        <label>
          Standardeditor
          <select
            value={draft.defaultEditor}
            onChange={(e) => {
              const defaultEditor = e.currentTarget.value === 'source' ? 'source' : 'visual';
              set({ ...draft, defaultEditor });
            }}
          >
            <option value="visual">Visuell</option>
            <option value="source">Markdown</option>
          </select>
        </label>
        <label class="row">
          <input
            type="checkbox"
            checked={draft.readOlderEntries}
            onChange={(e) => set({ ...draft, readOlderEntries: e.currentTarget.checked })}
          />
          Tagebucheinträge, die älter als zwei Tage sind, nur lesen
        </label>
      </fieldset>
      {error && <p role="alert">{error}</p>}
      <div class="row">
        <button disabled={busy} onClick={() => dialog.current?.close()}>
          Abbrechen
        </button>
        <button
          class="primary grow"
          disabled={busy}
          onClick={() =>
            run(async () => {
              await account.save({ ...draft, photo: draft.art === 'photo' ? draft.photo : null });
              dialog.current?.close();
            })
          }
        >
          Speichern
        </button>
      </div>
    </dialog>
  );
}
