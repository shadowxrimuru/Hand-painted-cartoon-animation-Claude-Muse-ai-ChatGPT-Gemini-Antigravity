#!/usr/bin/env node
/**
 * render.mjs — headless renderer for Hand-Painted Cartoon Animation v1.
 *
 *   node render.mjs --clip --out=out/video.mp4 [--repeat=3] [--wash] [--fps=24]
 *   node render.mjs --frames [--out=out/frames]     # PNG frames only
 *   node render.mjs --encode --out=out/video.mp4    # encode out/frames
 *   node render.mjs --sheet=0.1,0.8,1.6 --cols=6 --w=320 --out=out/check/sheet.jpg
 *   node render.mjs --strip=2.1:2.6 --cols=6 --w=320 --out=out/check/strip.jpg
 *   node render.mjs --sheet=2.3,2.4 --crop=760,420,500,400 --w=500 --out=out/check/face.jpg
 *   node render.mjs --strip=2.1:2.6 --crop-at=960,700,500,400 --out=out/check/feet.jpg
 *   node render.mjs --still=2.5 --out=out/check/still.jpg
 *   node render.mjs --loop=emotions --out=out/check/emotions.jpg
 *
 * Frames are pure functions of time, so renders are deterministic: the
 * same time always draws the same frame. Contact sheets run about
 * 0.1–1 s per frame — cheap, don't skip the review loop (SKILL.md §3).
 *
 * Needs: Node 20+, `npm install` (playwright), Chromium (npx playwright
 * install chromium), ffmpeg. No GPU needed: flat mode (the default) never
 * touches the GPU-heavy watercolour path.
 */
import { chromium } from 'playwright';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdirSync, writeFileSync, existsSync, readdirSync, rmSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const exec = promisify(execFile);
const DIR = dirname(fileURLToPath(import.meta.url));
const STUDIO = 'file://' + join(DIR, 'studio.html');

function arg(name, def = null) {
  const m = process.argv.find(a => a === '--' + name || a.startsWith('--' + name + '='));
  if (!m) return def;
  if (m === '--' + name) return true;
  return m.slice(name.length + 3);
}
function fail(msg) { console.error('render: ' + msg); process.exit(1); }

const errors = [];
async function openPage(wash, chromePath) {
  const launchOpts = { headless: true, args: ['--no-sandbox', '--force-device-scale-factor=1'] };
  if (chromePath) launchOpts.executablePath = chromePath;
  const browser = await chromium.launch(launchOpts);
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await page.goto(STUDIO, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__ready, null, { timeout: 15000 });
  const meta = await page.evaluate(() => window.__meta);
  if (wash) {
    await page.evaluate(() => { PROJECT.fill = 'wash'; });
    console.log('fill mode: wash (watercolour fills ON — slower, opt-in)');
  } else {
    console.log('fill mode: flat (default — watercolour fills render as flat wash)');
  }
  return { browser, page, meta };
}
function dataUrlToFile(url, out) {
  const b64 = url.split(',')[1];
  writeFileSync(out, Buffer.from(b64, 'base64'));
}
async function encodeFrames(framesDir, out, fps, audio) {
  const args = ['-y', '-framerate', String(fps), '-i', join(framesDir, 'f_%04d.png')];
  if (audio) args.push('-i', audio);
  args.push('-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-movflags', '+faststart');
  if (audio) args.push('-c:a', 'aac', '-shortest');
  args.push(out);
  await exec('ffmpeg', args, { maxBuffer: 64 * 1024 * 1024 });
}

async function main() {
  const wash = !!arg('wash');
  const chromePath = arg('chrome');
  const fps = parseInt(arg('fps', '24'), 10);
  const { browser, page, meta } = await openPage(wash, chromePath);
  const out = arg('out');
  let code = 0;
  try {
    if (arg('clip') || arg('frames')) {
      const repeat = parseInt(arg('repeat', '1'), 10);
      const framesDir = arg('frames') ? (out || 'out/frames') : 'out/frames';
      mkdirSync(framesDir, { recursive: true });
      // Clean stale frames first: ffmpeg encodes EVERY f_*.png in the
      // dir, so a shorter re-render would otherwise keep the tail of an
      // older, longer render (found during verification: a 10 s wash
      // re-render encoded 480 stale flat frames and came out 30 s).
      for (const f of readdirSync(framesDir)) {
        if (/^f_\d+\.png$/.test(f)) rmSync(join(framesDir, f));
      }
      const perClip = Math.round(meta.duration * fps);
      const total = perClip * repeat;
      let drawSum = 0, drawMax = 0, flatSum = 0;
      const t0 = Date.now();
      for (let i = 0; i < total; i++) {
        const t = (i % perClip) / fps;
        const r = await page.evaluate(tt => window.__draw(tt), t);
        drawSum += r.drawMs; drawMax = Math.max(drawMax, r.drawMs); flatSum += r.flatCount;
        await page.screenshot({ path: join(framesDir, 'f_' + String(i).padStart(4, '0') + '.png') });
        if ((i + 1) % 60 === 0) console.log(`  frame ${i + 1}/${total} (${((i + 1) / total * 100).toFixed(0)}%)`);
      }
      const wall = (Date.now() - t0) / 1000;
      console.log(`frames: ${total} (${meta.duration}s x${repeat} @ ${fps}fps)`);
      console.log(`draw: avg ${(drawSum / total).toFixed(1)} ms/frame, max ${drawMax.toFixed(1)} ms/frame`);
      console.log(`wall: ${(wall / total * 1000).toFixed(0)} ms/frame, total ${wall.toFixed(1)}s (${(total / wall).toFixed(1)} fps)`);
      console.log(`watercolour fills flattened: ${flatSum}`);
      if (arg('clip')) {
        if (!out) fail('--clip needs --out=out/video.mp4');
        mkdirSync(dirname(resolve(out)), { recursive: true });
        await encodeFrames(framesDir, out, fps, meta.audio);
        console.log('wrote ' + out);
      }
    } else if (arg('encode')) {
      if (!out) fail('--encode needs --out=out/video.mp4');
      await encodeFrames('out/frames', out, fps, meta.audio);
      console.log('wrote ' + out);
    } else if (arg('sheet') || arg('strip')) {
      if (!out) fail('needs --out=out/check/sheet.jpg');
      const cols = parseInt(arg('cols', '6'), 10);
      const w = parseInt(arg('w', '320'), 10);
      let times;
      if (arg('sheet')) times = String(arg('sheet')).split(',').map(Number);
      else {
        const [a, b] = String(arg('strip')).split(':').map(Number);
        times = [];
        for (let t = a; t <= b + 1e-9; t += 1 / fps) times.push(+t.toFixed(4));
      }
      const crop = arg('crop'), cropAt = arg('crop-at');
      let url;
      if (crop) {
        const c = crop.split(',').map(Number);
        url = await page.evaluate(([ts, cc, ww, cr]) => window.__sheetCrop(ts, cc, ww, cr, null), [times, cols, w, c]);
        if (!url) fail('--crop failed (no frame at one of the times?)');
      } else if (cropAt) {
        const c = cropAt.split(',').map(Number);
        url = await page.evaluate(([ts, cc, ww, cr]) => window.__sheetCrop(ts, cc, ww, null, cr), [times, cols, w, c]);
        if (!url) fail('--crop-at needs a shot with a camera (no camera ran at that time)');
      } else {
        url = await page.evaluate(([ts, cc, ww]) => window.__sheet(ts, cc, ww), [times, cols, w]);
      }
      mkdirSync(dirname(resolve(out)), { recursive: true });
      dataUrlToFile(url, out);
      console.log(`sheet: ${times.length} frames -> ${out}`);
    } else if (arg('still')) {
      if (!out) fail('--still needs --out=out/check/still.jpg');
      const t = parseFloat(arg('still'));
      const url = await page.evaluate(([tt]) => window.__sheet([tt], 1, 1920), [t]);
      mkdirSync(dirname(resolve(out)), { recursive: true });
      dataUrlToFile(url, out);
      console.log(`still t=${t} -> ${out}`);
    } else if (arg('loop')) {
      const name = arg('loop');
      const len = await page.evaluate(n => LOOPS[n] ? LOOPS[n].len || 4 : null, name);
      if (!len) fail('unknown loop: ' + name);
      // A model-sheet loop IS one frame (all 28 emotions, all views and
      // hats). Sheet it at 4 times so the boil/breathing shows, at a
      // readable size — not 97 near-identical frames.
      await page.evaluate(n => window.__setLoop(n), name);
      const times = [0, 1, 2, 3].filter(t => t < len);
      const url = await page.evaluate(([ts, cc, ww]) => window.__sheet(ts, cc, ww), [times, 2, 960]);
      if (out) {
        mkdirSync(dirname(resolve(out)), { recursive: true });
        dataUrlToFile(url, out);
        console.log(`loop ${name}: ${times.length} frames -> ${out}`);
      } else console.log(`loop ${name}: ${times.length} frames (no --out given)`);
    } else {
      console.log('usage: node render.mjs --clip|--frames|--encode|--sheet=...|--strip=a:b|--still=t|--loop=name [--out=...]');
    }
  } catch (e) {
    console.error('render failed: ' + (e && e.message ? e.message : e));
    code = 1;
  } finally {
    await browser.close();
  }
  if (errors.length) {
    console.error('PAGE ERRORS (' + errors.length + '):');
    for (const e of errors.slice(0, 10)) console.error('  ' + e);
    code = 1;
  }
  process.exit(code);
}
main();
