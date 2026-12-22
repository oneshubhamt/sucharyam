/**
 * The app's icon files, each drawn from the one drawing, `source/icons/app-icon.svg`. The home screen
 * needs PNG files, which are kept in the repository so that the build needs no browser. `npm run icons`
 * draws them again after the drawing changes, and a browser test holds them to it.
 *
 * `cropped` icons are cut to a shape by the phone (Android's maskable icons, every iPhone icon), so the
 * ground runs to the edge; the rest keep the drawing's own rounded corners.
 */

export const DRAWING = 'source/icons/app-icon.svg';

export interface IconFile {
  readonly file: string;
  readonly size: number;
  readonly cropped: boolean;
}

export const ICON_FILES: readonly IconFile[] = [
  { file: 'source/icons/icon-192.png', size: 192, cropped: false },
  { file: 'source/icons/icon-512.png', size: 512, cropped: false },
  { file: 'source/icons/icon-maskable-192.png', size: 192, cropped: true },
  { file: 'source/icons/icon-maskable-512.png', size: 512, cropped: true },
  { file: 'source/icons/apple-touch-icon.png', size: 180, cropped: true },
];

/** The drawing as an icon file needs it: `cropped` squares the ground's corners, so nothing shows behind it. */
export function drawingFor(svg: string, icon: IconFile): string {
  const squared = svg.replace(/ rx="\d+"/u, '');
  if (squared === svg) throw new Error(`${DRAWING} must give its ground rounded corners (rx).`);
  return icon.cropped ? squared : svg;
}
