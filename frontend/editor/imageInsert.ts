import { l } from '../i18n.ts';
import { imageMarkdown } from '../imageMarkdown';
import { Annotation } from '@codemirror/state';
import type { prepareImage } from '../images';

export type PreparedImage = Awaited<ReturnType<typeof prepareImage>>;
export type ImagePlacement = (image: PreparedImage) => void;
export const imageInsert = Annotation.define<PreparedImage>();

// Store display dimensions once. The encrypted attachment retains its full prepared resolution.
export function insertedImageMarkdown(image: PreparedImage, table = false) {
  const { width, height } = image.dimensions;
  const scale = Math.min(1, (table ? 144 : 900) / Math.max(width, height));
  return imageMarkdown(image.meta.id, l('Image'), {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  });
}
