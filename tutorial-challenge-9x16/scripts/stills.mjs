import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'path';
const times = process.argv.slice(2).map(Number);
const b = await bundle({entryPoint: path.resolve('src/index.ts')});
const comp = await selectComposition({serveUrl: b, id: 'Tutorial', inputProps: {withAudio: false}, browserExecutable: '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell'});
for (const t of times) {
  await renderStill({composition: comp, serveUrl: b, frame: Math.round(t * 30), output: `out/st/f_${t}.png`, inputProps: {withAudio: false}, browserExecutable: '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell', chromiumOptions: {gl: 'swangle'}});
  console.log('ok', t);
}
