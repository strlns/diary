import { Annotation } from '@codemirror/state';
import type { prepareImage } from '../images';

export type PreparedImage = Awaited<ReturnType<typeof prepareImage>>;
export type ImagePlacement = (image: PreparedImage) => void;
export const imageInsert = Annotation.define<PreparedImage>();
