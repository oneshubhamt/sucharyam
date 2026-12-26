/**
 * Builds the study's reader (SECURITY §4) into one HTML file with its script and styles inside it, so that the researcher can
 * keep it on her computer and open it with no address and no network. The page's own policy lets it reach nothing and run
 * only that script; it is no part of the app, and is never staged.
 */

import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { build, type Plugin } from 'esbuild';
import { RELEASE_CONFIG } from '../release.config.ts';
import { KIT_BUNDLING, STYLES_ENTRY, editionPlugin, invariant } from './build-app.ts';
import { ROOT, relativeTo } from './repo.ts';

export const READER_ENTRY = 'source/reader.ts';

/** The computer's own letters do for one page in English, and keep the file small. */
const withoutFonts: Plugin = {
  name: 'without-fonts',
  setup(builder) {
    builder.onLoad({ filter: /[\\/]fonts\.css$/ }, () => ({ contents: '', loader: 'css' }));
  },
};

const hashOf = (text: string): string => `'sha256-${createHash('sha256').update(text).digest('base64')}'`;

export interface ReaderBuild {
  /** The one file. */
  readonly file: string;
  /** Every source file in it. */
  readonly inputs: readonly string[];
}

export async function buildReader({ outDir }: { readonly outDir: string }): Promise<ReaderBuild> {
  const out = path.resolve(ROOT, outDir);
  const place = relativeTo(ROOT, out);
  invariant(place === 'dist/reader' || place.startsWith('.tmp/'), `Refusing to build the reader into ${place}: use dist/reader or .tmp/.`);
  const { study } = RELEASE_CONFIG.editions;
  const result = await build({
    ...KIT_BUNDLING,
    absWorkingDir: ROOT,
    plugins: [...KIT_BUNDLING.plugins, editionPlugin(study), withoutFonts],
    entryPoints: { reader: READER_ENTRY, base: STYLES_ENTRY },
    format: 'iife',
    minify: true,
    write: false,
    outdir: out,
  });
  const textOf = (end: string): string => {
    const [found, ...more] = result.outputFiles.filter((file) => file.path.endsWith(end));
    invariant(found !== undefined && more.length === 0, `The reader must bundle to one ${end} file.`);
    return found.text;
  };
  const [script, styles] = [textOf('.js'), textOf('.css')];
  invariant(!/<\/script/iu.test(script) && !/<\/style/iu.test(styles), 'The reader must hold no closing tag.');
  const policy = `default-src 'none'; script-src ${hashOf(script)}; style-src ${hashOf(styles)}`;
  const page = [
    '<!doctype html>',
    '<html lang="en">',
    '<head>',
    '<meta charset="utf-8" />',
    `<meta http-equiv="Content-Security-Policy" content="${policy}" />`,
    '<meta name="viewport" content="width=device-width, initial-scale=1" />',
    `<title>${study.name}</title>`,
    `<style>${styles}</style>`,
    '</head>',
    `<body><div id="app"></div><script>${script}</script></body>`,
    '</html>',
    '',
  ].join('\n');
  const file = path.join(out, `${study.name}-reader.html`);
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(file, page, 'utf8');
  return { file, inputs: Object.keys(result.metafile.inputs).sort() };
}
