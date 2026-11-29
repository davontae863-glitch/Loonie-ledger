// Daily evening Reel, 2026-11-28: "Drive for work? Write down your odometer." — Tax-season prep #8 (vehicle records).
// Voiced (day-of-year 332, even). STYLE=light|dark (pin_style.py 2026-11-28 video -> light).
// Usage: STYLE=light node marketing/video/daily/2026-11-28.cjs <out.mp4> [preview-dir]
// Facts re-checked on canada.ca 2026-11-28 evening (pages fetched):
//  - CRA "Motor vehicle records" (modified 2026-08-31): "Record the odometer reading of each vehicle at the start and end of the
//    fiscal period."; for each business trip log date, destination, purpose, number of km; best evidence = logbook for the entire
//    year; after one complete base year, a three-month sample logbook can be used if usage is within 10% of the base year.
//  - CRA "Motor vehicle expenses" (modified 2026-08-17): business + personal use -> "you can deduct only the portion of the
//    expenses that relates to earning business income."
// Odometer numbers on screen are illustrative and labelled "Example".
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const OUTFILE = path.resolve(process.argv[2] || 'render.mp4');
const PREVIEW = process.argv[3];
const W = 1080, H = 1920, FPS = 30;
const coin = fs.readFileSync(path.join(__dirname, '../../../site/dist/favicon.svg'), 'utf8');
const STYLE = process.env.STYLE || 'light';
const CSS = `*{box-sizing:border-box;margin:0}html,body{width:${W}px;height:${H}px;overflow:hidden}
body{background:#f5f9f6;font-family:Inter,sans-serif;color:#102a22;position:relative;font-feature-settings:"tnum" 1}
body:before{content:"";position:absolute;inset:0;background-image:linear-gradient(#e3eee7 2px,transparent 2px);background-size:100% 64px;opacity:.6}
.brand{position:absolute;left:72px;top:110px;display:flex;align-items:center;gap:18px;font-weight:700;font-size:40px}
.brand svg{width:64px;height:64px}
.big{position:absolute;left:72px;right:72px;font-family:"Inter Display",Inter,sans-serif;font-weight:800;letter-spacing:-.03em;line-height:1.05}
.cap{position:absolute;left:60px;right:60px;text-align:center;font-weight:800;font-size:64px;line-height:1.12;letter-spacing:-.02em}
.small{position:absolute;left:72px;right:72px;font-size:40px;color:#46605a;line-height:1.4}
.hl{background:#1d5a45;color:#fff;padding:0 .18em;border-radius:.12em;box-decoration-break:clone;-webkit-box-decoration-break:clone}
.bz{color:#9a6b14}.red{color:#b3261e}.grn{color:#1f7a4d}
.card{position:absolute;left:80px;right:80px;background:#fff;border:3px solid #cfe0d6;border-radius:32px;box-shadow:0 40px 80px -30px rgba(16,42,34,.35);overflow:hidden}
.row{display:flex;justify-content:space-between;align-items:center;padding:30px 40px;border-bottom:2px solid #e1ece5;font-size:42px}
.row:last-child{border-bottom:none}
.head{background:#1d5a45;color:#fff;font-weight:700;font-size:34px;padding:24px 40px;display:flex;justify-content:space-between}
.pill{display:inline-block;background:#fff;border:3px solid #9dbcaa;border-radius:999px;padding:18px 34px;font-size:40px;font-weight:700;color:#1d5a45}
.tag{display:inline-block;font-size:30px;font-weight:700;padding:8px 18px;border-radius:12px;background:#dcebe2;color:#1d5a45}
.quote{position:absolute;left:90px;right:90px;border-left:12px solid #9a6b14;padding:10px 0 10px 44px;font-size:56px;font-weight:700;line-height:1.25}` + (STYLE === 'dark' ? fs.readFileSync(path.join(__dirname, '../video-dark.css'), 'utf8') : '');

const clamp = (x) => Math.min(1, Math.max(0, x));
const ease = (x) => 1 - Math.pow(1 - clamp(x), 3);
const fin = (t, s, d = 0.35) => ease((t - s) / d);
const st = (o, dy = 40) => `opacity:${o};transform:translateY(${(1 - o) * dy}px)`;
const brand = `<div class="brand">${coin}Loonie Ledger</div>`;
const money = (n) => (n < 0 ? '−' : '') + '$' + Math.abs(n).toLocaleString('en-CA');


// hookScene() from batch.cjs, plus a small series kicker above the hook and inline highlight via <b class="h">.
function hookScene(lines, kicker) {
  return (t) => {
    const z = 1 + 0.06 * ease(t / 0.6), bar = ease(t / 0.5);
    const D = STYLE === 'dark', bg = D ? '#102a22' : '#f5f9f6', ink = D ? '#fff' : '#102a22', hi = D ? '#e0b25a' : '#9a6b14', sub2 = D ? '#cfe7da' : '#46605a', barc = D ? '#9a6b14' : '#1d5a45';
    return `<div style="position:absolute;inset:0;background:${bg}"></div>
    <div style="position:absolute;left:60px;right:60px;top:380px;height:1000px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;transform:scale(${z});transform-origin:50% 50%">
      ${kicker ? `<div style="margin-bottom:48px;font-size:40px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:${sub2}">${kicker}</div>` : ''}
      <div style="font-family:'Inter Display',Inter,sans-serif;font-weight:800;letter-spacing:-.03em;line-height:1.05;font-size:128px;color:${ink}">
        ${lines.map((txt) => `<div>${txt.replace(/<b class="h">/g, `<b style="color:${hi}">`)}</div>`).join('')}
      </div>
      <div style="margin-top:44px;height:14px;width:${560 * bar}px;background:${barc};border-radius:7px"></div>
    </div>`;
  };
}

const D = STYLE === 'dark';
const panel = D ? '#16382d' : '#fff', edge = D ? '#2a5a48' : '#cfe0d6', mute = D ? '#a9c7b8' : '#46605a', gold = D ? '#e0b25a' : '#9a6b14', ink = D ? '#fff' : '#102a22', red = D ? '#ff8a80' : '#b3261e', chipbg = D ? '#24503f' : '#dcebe2';
const cap = (t, txt, top = 380) => `<div class="cap" style="top:${top}px;font-size:${txt.length > 34 ? 60 : 66}px;${st(fin(t, 0, 0.25), 20)}">${txt}</div>`;



const odo = (n, label, w = 620) => `<div style="width:${w}px;background:#0b1f19;border:8px solid #24453a;border-radius:28px;padding:26px 30px;box-shadow:0 40px 80px -30px rgba(0,0,0,.5);text-align:center">
  <div style="font-size:30px;font-weight:700;letter-spacing:.08em;color:#9fc3b3;text-transform:uppercase;margin-bottom:12px">${label}</div>
  <div style="display:flex;justify-content:center;gap:10px">${String(Math.round(n)).padStart(6, '0').split('').map((d) => `<span style="display:inline-block;width:${w * 0.13}px;background:#f5f9f6;color:#102a22;border-radius:12px;font-family:monospace;font-size:${w * 0.16}px;font-weight:800;line-height:1.25">${d}</span>`).join('')}</div>
  <div style="margin-top:10px;font-size:26px;color:#9fc3b3">km</div></div>`;
const chk = (txt, o) => `<div style="display:flex;align-items:center;gap:30px;font-size:60px;font-weight:800;color:${ink};opacity:${o};transform:translateX(${(1 - o) * 60}px)"><span style="width:84px;height:84px;border-radius:20px;background:#1f7a4d;color:#fff;display:inline-flex;align-items:center;justify-content:center;font-size:56px">✓</span>${txt}</div>`;
const day = (m, d, o) => `<div style="width:300px;background:${panel};border:5px solid ${edge};border-radius:28px;overflow:hidden;text-align:center;opacity:${o};transform:scale(${0.8 + 0.2 * o})"><div style="background:${D ? '#9a6b14' : '#1d5a45'};color:#fff;font-size:44px;font-weight:800;padding:14px">${m}</div><div style="font-size:150px;font-weight:800;color:${ink};line-height:1.2">${d}</div></div>`;

const scenes = [
  ['hook', 3.0, (t) => hookScene(['Drive for work?', '<b class="h">Write down</b>', 'your odometer.'], 'Tax-season prep #8')(t) +
      `<div style="position:absolute;left:0;right:0;top:1400px;display:flex;justify-content:center;transform:scale(.8)">${odo(41180 + 70 * ease(t / 2.6), 'Odometer · example')}</div>`],
  ['startend', 2.6, (t) => `${brand}${cap(t, 'CRA: record it at the <span class="bz">start and end</span> of your fiscal period', 360)}
    <div style="position:absolute;left:0;right:0;top:760px;display:flex;flex-direction:column;align-items:center;gap:50px">
      <div style="${st(fin(t, 0.25, 0.3))}">${odo(12400, 'Start · example', 560)}</div>
      <div style="${st(fin(t, 0.9, 0.3))}">${odo(41250, 'End · example', 560)}</div>
    </div>`],
  ['calendar', 2.0, (t) => `${brand}${cap(t, 'Calendar&#8209;year business? That\'s <span class="bz">Dec 31</span>…')}
    <div style="position:absolute;left:0;right:0;top:720px;display:flex;justify-content:center;align-items:center;gap:60px">
      ${day('DEC', 31, fin(t, 0.1, 0.3))}
      <div style="font-size:100px;font-weight:800;color:${gold};opacity:${fin(t, 0.6, 0.25)}">→</div>
      ${day('JAN', 1, fin(t, 0.8, 0.3))}
    </div>
    <div class="small" style="top:1230px;text-align:center;font-size:44px;font-weight:700;${st(fin(t, 1.0, 0.25), 20)}">…and a fresh start Jan 1</div>`],
  ['trips', 2.8, (t) => `${brand}${cap(t, 'Then log <span class="bz">every business trip</span>:')}
    <div style="position:absolute;left:170px;top:680px;display:flex;flex-direction:column;gap:56px">
      ${['Date', 'Destination', 'Purpose', 'Kilometres'].map((x, i) => chk(x, fin(t, 0.25 + i * 0.4, 0.25))).join('')}
    </div>`],
  ['share', 2.0, (t) => { const b = ease((t - 0.3) / 0.9);
    return `${brand}${cap(t, 'You claim only the <span class="bz">business part</span>')}
    <div style="position:absolute;left:120px;right:120px;top:760px">
      <div style="font-size:40px;font-weight:700;color:${mute};margin-bottom:20px">Total km · example</div>
      <div style="height:120px;border-radius:24px;background:${chipbg};overflow:hidden;border:4px solid ${edge}"><div style="height:100%;width:${62 * b}%;background:${D ? '#e0b25a' : '#1d5a45'}"></div></div>
      <div style="display:flex;justify-content:space-between;margin-top:24px;font-size:44px;font-weight:800;color:${ink}"><span style="opacity:${fin(t, 1.0, 0.25)}">Business</span><span style="color:${mute};opacity:${fin(t, 1.2, 0.25)}">Personal</span></div>
    </div>
    <div class="small" style="top:1250px;text-align:center;font-size:40px;font-weight:700;${st(fin(t, 1.3, 0.25), 20)}">Your log is the proof</div>`; }],
  ['sample', 2.8, (t) => `${brand}${cap(t, 'Kept a full year? Later, a <span class="bz">3&#8209;month sample</span> can work', 360)}
    <div style="position:absolute;left:0;right:0;top:780px;display:flex;justify-content:center;gap:18px">
      ${Array.from({ length: 12 }, (_, i) => `<div style="width:62px;height:${i < 3 ? 260 : 200}px;border-radius:14px;background:${i < 3 ? (D ? '#e0b25a' : '#1d5a45') : chipbg};border:3px solid ${edge};opacity:${fin(t, 0.15 + i * 0.05, 0.2)}"></div>`).join('')}
    </div>
    <div class="big" style="top:1170px;text-align:center;font-size:72px;${st(fin(t, 1.0, 0.25), 20)}">if it's <span class="bz">within 10%</span></div>`],
  ['end', 2.4, (t) => `${brand}
    <div class="big" style="top:440px;font-size:96px;${st(fin(t, 0.0, 0.2))}">Log trips, see your <span class="bz">business-use %</span></div>
    <div class="small" style="top:860px;font-size:52px;font-weight:700;color:${ink};${st(fin(t, 0.2))}">Complete Bundle · vehicle log included</div>
    <div style="position:absolute;left:72px;top:1080px;${st(fin(t, 0.35))}"><span class="pill">Get it at Loonie Ledger</span></div>
    <div class="small" style="top:1500px;font-size:32px;${st(fin(t, 0.5))}">Not tax advice. Check CRA for your situation.</div>`],
];

async function main() {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  const set = (inner) => page.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body>${inner}</body></html>`);
  if (PREVIEW) {
    fs.mkdirSync(PREVIEW, { recursive: true });
    for (const [n, secs, fn] of scenes) for (const tt of [0, secs / 2, secs - 0.05]) {
      await set(fn(tt)); await page.screenshot({ path: path.join(PREVIEW, `${n}-${tt.toFixed(1)}.png`) });
    }
    await browser.close(); return;
  }
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-r', String(FPS), '-movflags', '+faststart', OUTFILE]);
  const done = new Promise((res, rej) => ff.on('close', (c) => (c === 0 ? res() : rej(new Error('ffmpeg ' + c)))));
  for (const [, secs, fn] of scenes) {
    const n = Math.round(secs * FPS);
    for (let f = 0; f < n; f++) {
      const t = f / FPS, fade = clamp((secs - t) / 0.25);
      await set(`<div style="position:absolute;inset:0;opacity:${fade}">${fn(t)}</div>`);
      const buf = await page.screenshot({ type: 'jpeg', quality: 92 });
      if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    }
  }
  ff.stdin.end(); await done; await browser.close();
  console.log('wrote', OUTFILE);
}
main().catch((e) => { console.error(e); process.exit(1); });
