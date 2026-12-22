// node render.mjs <scene> --sheet=0,1,2.5 [--q=.3]         -> out/<scene>/sheet.jpg (a grid) and full-size stills out/<scene>/t_*.png
// node render.mjs <scene> --sheet=1.2-1.7                  -> every frame between two times; 1.2-2.4/3 = every third frame
// node render.mjs <scene> --video [--dur=5] [--fps=30]     -> out/<scene>.mp4 and out/<scene>_check.jpg (18 frames of the finished file)
//   --q=.3        fewer passes (three.js scenes only)  --audio=mix.wav   add sound
//   --from= --to= frame range, --noenc = frames only   --resume          keep finished frames (never after changing the scene)
// A scene is scenes/<scene>/index.html with <canvas id="c">, window.ready (promise) and window.renderFrame(t, q).
import puppeteer from 'puppeteer-core';
import http from 'node:http';
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from 'node:fs';
import { join, extname, dirname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
const root = dirname(fileURLToPath(import.meta.url)),
  name = process.argv[2],
  a = Object.fromEntries(
    process.argv.slice(3).map((x) => {
      const [k, v] = x.replace(/^--/, '').split('=');
      return [k, v ?? true];
    }),
  );
if (!name || !existsSync(join(root, 'scenes', name, 'index.html')) || !(a.sheet || a.video)) {
  console.error('usage: node render.mjs <folder in scenes/> --sheet=0,1,2 | --video');
  process.exit(2);
}
const chrome = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
].find((p) => p && existsSync(p));
if (!chrome) {
  console.error('Google Chrome not found. Set CHROME_PATH to its program file.');
  process.exit(2);
}
const fps = +(a.fps || 30),
  q = +(a.q || 1),
  total = Math.round(+(a.dur || 5) * fps),
  dir = join(root, 'out', name),
  fdir = join(dir, 'frames'),
  pad = (i) => `frames/f_${String(i).padStart(4, '0')}.png`;
mkdirSync(fdir, { recursive: true });
const inside = (base, u) => {
  const f = resolve(base, '.' + u);
  return f.startsWith(resolve(base) + sep) ? f : null;
};
const types = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.wasm': 'application/wasm',
  '.glsl': 'text/plain',
  '.woff2': 'font/woff2',
};
const srv = http.createServer((rq, rs) => {
  const u = decodeURIComponent(new URL(rq.url, 'http://x').pathname);
  if (rq.method === 'POST') {
    const f = inside(dir, u.replace('/save/', '/')),
      b = [];
    if (!f) {
      rs.statusCode = 403;
      return rs.end();
    }
    rq.on('data', (d) => b.push(d));
    rq.on('end', () => {
      writeFileSync(f, Buffer.concat(b));
      rs.end('ok');
    });
    return;
  }
  if (u === '/favicon.ico') {
    rs.statusCode = 204;
    return rs.end();
  }
  const f = inside(root, u.endsWith('/') ? u + 'index.html' : u);
  if (!f || !existsSync(f) || !statSync(f).isFile()) {
    rs.statusCode = 404;
    return rs.end();
  }
  rs.setHeader('content-type', types[extname(f)] || 'application/octet-stream');
  rs.end(readFileSync(f));
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const port = srv.address().port;
const br = await puppeteer.launch({
  executablePath: chrome,
  headless: true,
  protocolTimeout: 600000,
  args: [
    '--ignore-gpu-blocklist',
    '--enable-gpu',
    '--disable-gpu-watchdog',
    ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : process.platform === 'darwin' ? ['--use-angle=metal'] : []),
  ],
});
let bad = 0;
try {
  const pg = await br.newPage();
  await pg.setViewport({ width: 1080, height: 1920 });
  pg.on('pageerror', (e) => {
    bad++;
    console.error('PAGE ERROR', e.message);
  });
  pg.on('console', (m) => console.log('[page]', m.text().slice(0, 1500)));
  pg.on('response', (r) => {
    if (r.status() >= 400 && !r.url().includes('favicon')) {
      bad++;
      console.error(r.status(), r.url());
    }
  });
  await pg.goto(`http://127.0.0.1:${port}/scenes/${name}/`, { waitUntil: 'load' });
  await pg.waitForFunction('window.renderFrame', { timeout: 120000 });
  await pg.evaluate(() => window.ready);
  const shot = (t, file) =>
    pg.evaluate(
      async (t, q, file) => {
        await window.renderFrame(t, q);
        const b = await new Promise((r) => document.getElementById('c').toBlob(r, 'image/png'));
        const r = await fetch('/save/' + file, { method: 'POST', body: b });
        if (!r.ok) throw Error('could not save ' + file);
      },
      t,
      q,
      file,
    );
  const t0 = Date.now();
  let n = 0;
  if (a.sheet) {
    const ts = String(a.sheet)
        .split(',')
        .flatMap((x) => {
          const m = x.match(/^([\d.]+)-([\d.]+)(?:\/(\d+))?$/);
          if (!m) return [Number(x)];
          const r = [];
          for (let i = Math.round(m[1] * fps); i <= Math.round(m[2] * fps); i += +(m[3] || 1)) r.push(i / fps);
          return r;
        }),
      f = (t) => `t_${t.toFixed(3)}.png`;
    if (!ts.length || ts.some((t) => !(t >= 0))) throw Error('bad --sheet: use 0,1,2.5 or 1.2-1.7');
    for (const t of ts) {
      await shot(t, f(t));
      n++;
    }
    if (ts.length > 1)
      execFileSync('ffmpeg', [
        '-v',
        'error',
        '-y',
        ...ts.flatMap((t) => ['-i', join(dir, f(t))]),
        '-filter_complex',
        ts.map((_, i) => `[${i}]scale=320:-2,setsar=1[s${i}]`).join(';') +
          ';' +
          ts.map((_, i) => `[s${i}]`).join('') +
          `concat=n=${ts.length}:v=1:a=0,tile=${Math.min(6, ts.length)}x${Math.ceil(ts.length / 6)}`,
        '-q:v',
        '3',
        '-frames:v',
        '1',
        join(dir, 'sheet.jpg'),
      ]);
  } else {
    for (let i = +(a.from || 0); i < Math.min(+(a.to || total), total); i++) {
      if (a.resume && existsSync(join(dir, pad(i)))) continue;
      await shot(i / fps, pad(i));
      n++;
      if (i % 30 === 0) console.log('frame', i, 'of', total, ((Date.now() - t0) / 1000).toFixed(0) + ' s');
    }
    if (!a.noenc) {
      execFileSync('ffmpeg', [
        '-v',
        'error',
        '-y',
        '-framerate',
        String(fps),
        '-i',
        join(fdir, 'f_%04d.png'),
        ...(a.audio ? ['-i', String(a.audio), '-c:a', 'aac', '-b:a', '256k'] : []),
        '-frames:v',
        String(total),
        '-t',
        String(total / fps),
        '-c:v',
        'libx264',
        '-preset',
        'slow',
        '-crf',
        '14',
        '-vf',
        'scale=out_color_matrix=bt709:out_range=tv',
        '-pix_fmt',
        'yuv420p',
        '-color_primaries',
        'bt709',
        '-color_trc',
        'bt709',
        '-colorspace',
        'bt709',
        '-movflags',
        '+faststart',
        join(root, 'out', name + '.mp4'),
      ]);
      const step = Math.max(1, Math.ceil((total - 1) / 17));
      execFileSync('ffmpeg', [
        '-v',
        'error',
        '-y',
        '-i',
        join(root, 'out', name + '.mp4'),
        '-vf',
        `select='not(mod(n,${step}))+eq(n,${total - 1})',scale=240:-2,tile=6x3`,
        '-fps_mode',
        'passthrough',
        '-frames:v',
        '1',
        '-q:v',
        '3',
        join(root, 'out', name + '_check.jpg'),
      ]);
    }
  }
  console.log(
    `done: ${n} new frames in ${((Date.now() - t0) / 1000).toFixed(0)} s -> ${a.sheet ? join(dir, 'sheet.jpg') : a.noenc ? fdir : join(root, 'out', name + '.mp4')}`,
  );
} finally {
  await br.close();
  srv.close();
}
process.exit(bad ? 1 : 0);
