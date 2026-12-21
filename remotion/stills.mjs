// node stills.mjs <compId> <outDir> <sec,sec,...> [scale] – renders many stills from one bundle
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import path from 'node:path';
const [id, out, list, scale = '0.5'] = process.argv.slice(2);
const browserExecutable = process.env.REMOTION_BROWSER || '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') });
const composition = await selectComposition({ serveUrl, id, browserExecutable });
for (const sec of list.split(',').map(Number)) {
  const frame = Math.min(composition.durationInFrames - 1, Math.round(sec * composition.fps));
  await renderStill({ serveUrl, composition, frame, output: path.join(out, `f_${sec}.jpg`), imageFormat: 'jpeg', scale: Number(scale), browserExecutable, licenseKey: 'free-license' }).catch(e => console.error(sec, e.message));
}
console.log('done', composition.durationInFrames);
