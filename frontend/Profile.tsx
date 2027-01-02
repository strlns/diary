import { LanguagePicker } from './LanguagePicker';
import { l } from './i18n.ts';
import { EditorPreferenceFields } from './editor/EditorSettings';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { Check, ImagePlus, Ellipsis, Pencil, ArrowLeftRight } from 'lucide-preact';
import { defaultWritingFont, fontFamily, markdownFontFamily } from './typography';
import { profile, saveProfile, type Profile, type Scheme } from './api';
import { message } from './common';
import { resize } from './images';
import { Landscape } from './Landscape';

const colors = {
  indigo: 'Indigo',
  mint: 'Mint',
  berry: 'Berry',
  amber: 'Amber',
  ocean: 'Ocean',
};
const moreColors = {
  lilac: 'Lilac',
  coral: 'Coral',
  lime: 'Lime',
  sand: 'Sand',
  ice: 'Ice',
};
const scenes = {
  lake: 'Moonlit lake',
  dawn: 'Sunset',
  aurora: 'Northern lights',
  coast: 'Coast',
  desert: 'Dunes',
  forest: 'Forest',
  peaks: 'Peaks',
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
  headingFont: 'serif',
  textHeadingFont: 'space',
  headingGap: 'medium',
  tabMode: 'cursor',
  autoLists: true,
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
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.dataset.font = value.font ?? defaultWritingFont;
    root.style.setProperty('--writing-font', fontFamily(value.font ?? defaultWritingFont));
    root.style.setProperty('--markdown-font', markdownFontFamily(value.markdownFont));
    root.style.setProperty('--heading-font', fontFamily(value.headingFont));
    root.style.setProperty('--text-heading-font', fontFamily(value.textHeadingFont));
    root.dataset.headingGap = value.headingGap;
    root.toggleAttribute('data-accent-bold', !!value.accentBold);
  }, [
    theme,
    value.font,
    value.markdownFont,
    value.headingFont,
    value.textHeadingFont,
    value.headingGap,
    value.accentBold,
  ]);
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
      {art === 'photo' && url && <img src={url} alt={l('Custom welcome image')} />}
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
          {custom && !gradient && <Check />}
          {l('Custom color')}
        </button>
        <button aria-pressed={!!gradient} onClick={() => choose({ gradient: true })}>
          {gradient && <Check />}
          {l('Gradient')}
        </button>
      </div>
      <div class="color-stops">
        <input
          type="color"
          aria-label={l('Background color')}
          title={l('Background color')}
          value={start}
          onInput={(e) => choose({ color: e.currentTarget.value, gradient: !!gradient })}
        />
        <Artwork art="color" palette={{ ...draft, gradient: !!gradient }} />
        {gradient && (
          <>
            <input
              type="color"
              aria-label={l('End color')}
              title={l('End color')}
              value={end}
              onInput={(e) => choose({ endColor: e.currentTarget.value })}
            />
            <button
              class="icon"
              aria-label={l('Swap colors')}
              onClick={() => choose({ color: end, endColor: start })}
            >
              <ArrowLeftRight />
            </button>
          </>
        )}
      </div>
      {gradient && (
        <label class="angle">
          {l('Direction')}
          <input
            type="range"
            min="0"
            max="360"
            value={angle}
            aria-label={l('Direction')}
            aria-valuetext={angle + l(' degrees')}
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
    ? l('Reload profile')
    : edit
      ? l('Change welcome image')
      : l('Profile and colors');
  return (
    <>
      <button
        type="button"
        class={edit ? 'icon edit-art' : 'icon avatar'}
        disabled={!account.ready && !account.failed}
        aria-label={title}
        data-hint={account.ready ? title + l(' · Customize colors, fonts and headings') : title}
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
            {l(options[scheme])}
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
    const { bytes } = await resize(file, true);
    let binary = '';
    for (let i = 0; i < bytes.length; i += 8192)
      binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
    set({ ...draft, art: 'photo', photo: btoa(binary) });
  }
  return (
    <dialog
      closedby="any"
      class="preferences"
      aria-label={l('Profile and colors')}
      ref={dialog}
      data-theme={theme}
      onCancel={(e) => {
        if (busy) e.preventDefault();
      }}
      onClose={close}
    >
      <div class="row wrap profile-heading">
        <h2 class="grow">{l('Profile and colors')}</h2>
        <LanguagePicker />
      </div>
      <div class="profile-columns">
        <div>
          <fieldset disabled={busy}>
            <legend>{l('Welcome image')}</legend>
            <div class="scenes">
              {(Object.keys(scenes) as (keyof typeof scenes)[]).map((art) => (
                <button
                  key={art}
                  aria-pressed={draft.art === art}
                  onClick={() => set({ ...draft, art })}
                >
                  <Artwork art={art} />
                  {l(scenes[art])}
                  {draft.art === art && <Check />}
                </button>
              ))}
            </div>
            <ColorPicker draft={draft} set={set} />
            <div class="row">
              {draft.photo && (
                <button
                  class="photo-choice"
                  aria-label={l('Custom image')}
                  aria-pressed={draft.art === 'photo'}
                  onClick={() => set({ ...draft, art: 'photo' })}
                >
                  <Artwork art="photo" url={url} />
                  {draft.art === 'photo' && <Check />}
                </button>
              )}
              <label class="file grow">
                <ImagePlus />
                {l('Choose a custom image')}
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
              {l(
                'JPEG or PNG up to 16 MiB. Once saved, this image is stored unencrypted in your account and visible before you unlock your vault.',
              )}
            </small>
            {account.value.photo && draft.art !== 'photo' && (
              <small>{l('Saving will remove your custom profile image.')}</small>
            )}
          </fieldset>
          <fieldset disabled={busy}>
            <legend>{l('Color scheme')}</legend>
            <div class="row">
              <button
                class="auto-color grow"
                aria-pressed={draft.scheme === 'auto'}
                onClick={() => set({ ...draft, scheme: 'auto' })}
              >
                {draft.scheme === 'auto' && <Check />}
                {draft.art === 'color' ? l('Automatic') : l('Pick from image')} ·{' '}
                {l({ ...colors, ...moreColors }[auto])}
              </button>
              <button
                class="icon"
                aria-label={l('More color schemes')}
                aria-expanded={more}
                onClick={() => expand(!more)}
              >
                <Ellipsis />
              </button>
            </div>
            {palette(colors)}
            {more && palette(moreColors)}
          </fieldset>
        </div>
        <div>
          <EditorPreferenceFields draft={draft} set={set} busy={busy} />
        </div>
      </div>
      {error && <p role="alert">{error}</p>}
      <div class="row">
        <button disabled={busy} onClick={() => dialog.current?.close()}>
          {l('Cancel')}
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
          {l('Save')}
        </button>
      </div>
    </dialog>
  );
}
