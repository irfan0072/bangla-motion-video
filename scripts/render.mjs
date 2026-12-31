// Renders an HTML page that draws itself from window.render(seconds) to MP4.
// node --experimental-websocket render.mjs page.html out.mp4 <seconds> [fps] [audio.wav]
// node --experimental-websocket render.mjs page.html out.jpg --at 1.5,4,9   (stills)
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const [W, H] = (process.env.SIZE ?? '1080x1920').split('x').map(Number);
const [page, out, length, ...rest] = process.argv.slice(2);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'render-'));
const browsers = new Set(); // closed at the end, also after an error

async function open(n) {
  const dir = path.join(tmp, `c${n}`);
  const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${dir}`,
    '--allow-file-access-from-files', '--hide-scrollbars', '--force-device-scale-factor=1',
    `--window-size=${W},${H}`, 'about:blank'], { stdio: 'ignore' });
  browsers.add(chrome);
  chrome.once('exit', () => browsers.delete(chrome));
  const file = path.join(dir, 'DevToolsActivePort');
  for (let i = 0; !fs.existsSync(file) && i < 200; i++) await new Promise((r) => setTimeout(r, 50));
  await new Promise((r) => setTimeout(r, 100));
  const port = fs.readFileSync(file, 'utf8').split('\n')[0];
  const target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page');
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r) => { ws.onopen = r; });
  let id = 0;
  const waiting = new Map();
  ws.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    if (m.id) { waiting.get(m.id)?.(m); waiting.delete(m.id); }
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    waiting.set(++id, (m) => (m.error ? reject(new Error(`${method}: ${m.error.message}`)) : resolve(m.result)));
    ws.send(JSON.stringify({ id, method, params }));
  });
  const run = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value;
  };
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
  await send('Page.enable');
  await send('Page.navigate', { url: pathToFileURL(path.resolve(page)).href });
  for (let i = 0; i < 200 && !(await run('document.readyState === "complete" && !!window.ready').catch(() => false)); i++) {
    await new Promise((r) => setTimeout(r, 50));
  }
  await run('window.ready'); // fonts and images decoded
  return {
    frame: async (t, quality = 95) => {
      await run(`window.render(${t}); new Promise((r) => requestAnimationFrame(() => r()))`);
      const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality, optimizeForSpeed: true });
      return Buffer.from(shot.data, 'base64');
    },
    close: async () => { chrome.kill(); await once(chrome, 'exit'); },
  };
}
const ffmpeg = async (args, feed) => {
  const p = spawn('ffmpeg', ['-v', 'error', '-y', ...args], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = once(p, 'exit');
  if (feed) await feed(p.stdin);
  p.stdin.end();
  const [code] = await done;
  if (code) throw new Error(`ffmpeg exit ${code}`);
};

try {
  if (length === '--at') {
    const tab = await open(0);
    for (const t of rest[0].split(',')) fs.writeFileSync(out.replace(/(\.\w+)$/, `-${t.padStart(5, '0')}$1`), await tab.frame(+t, 88));
    await tab.close();
  } else {
    const fps = +(rest[0] ?? 30), total = Math.round(+length * fps), workers = Math.min(3, os.cpus().length);
    const parts = await Promise.all(Array.from({ length: workers }, async (_, n) => {
      const from = Math.round((total * n) / workers), to = Math.round((total * (n + 1)) / workers);
      const tab = await open(n), file = path.join(tmp, `${n}.mp4`);
      await ffmpeg(['-f', 'image2pipe', '-framerate', `${fps}`, '-c:v', 'mjpeg', '-i', '-',
        '-vf', 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17',
        '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-threads', '2', file], async (stdin) => {
        for (let f = from; f < to; f++) if (!stdin.write(await tab.frame(f / fps))) await once(stdin, 'drain');
      });
      await tab.close();
      return file;
    }));
    const list = path.join(tmp, 'list.txt');
    fs.writeFileSync(list, parts.map((p) => `file '${p}'`).join('\n'));
    const audio = rest[1];
    await ffmpeg(['-f', 'concat', '-safe', '0', '-i', list, ...(audio ? ['-i', audio, '-c:a', 'aac', '-b:a', '192k', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11,apad', '-ar', '48000', '-t', `${total / fps}`] : []),
      '-c:v', 'copy', '-movflags', '+faststart', out]);
    console.log(`${total} frames -> ${out}`);
  }
} catch (error) {
  console.error(`Render failed. ${error.message}`);
  process.exitCode = 1;
} finally {
  await Promise.all([...browsers].map((b) => { const gone = once(b, 'exit'); b.kill(); return gone; }));
  // Chrome helpers can still be writing for a moment after it exits.
  for (let i = 0; i < 30; i++) {
    try { fs.rmSync(tmp, { recursive: true, force: true }); break; } catch { await new Promise((r) => setTimeout(r, 100)); }
  }
}
