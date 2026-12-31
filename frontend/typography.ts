export const defaultWritingFont = 'atkinson';
export const writingFonts = {
  atkinson: 'Atkinson Hyperlegible',
  sans: 'DM Sans',
  nunito: 'Nunito',
  serif: 'Source Serif 4',
  lora: 'Lora',
  alegreya: 'Alegreya',
  garamond: 'EB Garamond',
  bitter: 'Bitter',
  literata: 'Literata',
  mono: 'IBM Plex Mono',
  caveat: 'Caveat',
} as const;

export const headingFonts = { ...writingFonts, space: 'Space Grotesk' };
export const headingGaps = { small: 'Klein', medium: 'Mittel', large: 'Groß' };
export type WritingFont = keyof typeof writingFonts;
export type HeadingFont = keyof typeof headingFonts;
export type HeadingGap = keyof typeof headingGaps;

export function fontFamily(font: HeadingFont) {
  const fallback =
    font === 'mono'
      ? 'monospace'
      : font === 'caveat'
        ? 'cursive'
        : ['space', 'sans', 'atkinson', 'nunito'].includes(font)
          ? 'sans-serif'
          : 'serif';
  return "'" + headingFonts[font] + "', " + fallback;
}
