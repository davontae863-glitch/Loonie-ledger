// Midday carousel 2026-11-28: TFSA withdrawal: don't put it back in the same year (Canadian money mistake #20).
// Source (fetched 2026-11-28, page modified 2026-02-20): canada.ca 'Withdrawing from a TFSA'
//   https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/tax-free-savings-account/withdraw.html
//   "The amount you withdraw will only be added back as available contribution room on January 1 of the next calendar year."
//   "If you withdraw funds, do not re-contribute them in the same calendar year unless you are sure you have available room."
//   "If you replace a withdrawal and do not have the available room, it is considered an over-contribution."
//   "Any over-contribution you make to your TFSA, even in error, is taxable."
//   "The excess amount in your TFSA is taxable at a rate of 1% per month for as long as the excess amount remains in your account."
//   Issuer reports withdrawals to CRA by end of February of the next year; verify room with your financial institution records.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
// STYLE=light|dark (from `python3 marketing/video/pin_style.py <date> carousel`); output dir = argv[2] or site/src/media
const STYLE = process.env.STYLE || 'light', OUTDIR = process.argv[2] || path.join(__dirname, '../../site/src/media');
const ROOT = path.join(__dirname, '../..');
const W=1080,H=1350, D='2026-11-28';
const coin = fs.readFileSync(ROOT+'/site/dist/favicon.svg','utf8');
const CSS = `*{box-sizing:border-box;margin:0}html,body{width:${W}px;height:${H}px;overflow:hidden}
body{background:#f5f9f6;font-family:Inter,sans-serif;color:#102a22;position:relative}
body:before{content:"";position:absolute;inset:0;background-image:linear-gradient(#e3eee7 2px,transparent 2px);background-size:100% 64px;opacity:.6}
.wrap{position:absolute;inset:0;padding:90px 80px;display:flex;flex-direction:column}
.brand{display:flex;align-items:center;gap:16px;font-weight:700;font-size:36px}.brand svg{width:56px;height:56px}
.big{font-weight:800;letter-spacing:-.03em;line-height:1.05}
.num{flex-shrink:0;display:inline-flex;align-items:center;justify-content:center;width:96px;height:96px;border-radius:50%;background:#1d5a45;color:#fff;font-weight:800;font-size:52px}
.small{font-size:38px;color:#46605a;line-height:1.4}
.bz{color:#9a6b14}.hl{background:#1d5a45;color:#fff;padding:0 .18em;border-radius:.12em}
.card{background:#fff;border:3px solid #cfe0d6;border-radius:28px;box-shadow:0 30px 60px -30px rgba(16,42,34,.35);padding:34px 40px;font-size:38px;line-height:1.4}
.pill{display:inline-block;background:#1d5a45;border-radius:999px;padding:22px 44px;font-size:44px;font-weight:700;color:#fff}
.foot{margin-top:auto;font-size:28px;color:#46605a;display:flex;justify-content:space-between}
.cal{width:200px;border-radius:22px;overflow:hidden;border:3px solid #cfe0d6;background:#fff;text-align:center}
.cal div:first-child{background:#9a6b14;color:#fff;font-weight:800;font-size:38px;padding:8px}.cal div:last-child{font-size:96px;font-weight:800;padding:6px 0 10px}
ul{list-style:none;padding:0}li{padding:14px 0;border-bottom:2px solid #e1ece5}li:last-child{border:none}`
  + (STYLE === 'dark' ? fs.readFileSync(path.join(__dirname, 'carousel-dark.css'), 'utf8') : '');
const brand=`<div class="brand">${coin}Loonie Ledger</div>`;
const foot=(n)=>`<div class="foot"><span>Not tax advice — check CRA for your situation.</span><span>${n}/5</span></div>`;
const slides=[
`${brand}<div class="small bz" style="margin-top:150px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;font-size:34px">Canadian money mistake #20</div>
<div class="big" style="font-size:136px;margin-top:30px">TFSA withdrawal? <span class="bz">Don't put it back yet.</span></div>
<div class="small" style="margin-top:50px">Read this before you re-deposit. Swipe →</div>${foot(1)}`,
`${brand}<div class="big" style="font-size:84px;margin-top:90px">Room comes back <span class="hl">January 1</span></div>
<div class="small" style="margin-top:36px;color:#102a22;font-size:42px">What you take out is added back to your room on January 1 of the <b>next</b> calendar year — not right away.</div>
<div style="display:flex;align-items:center;gap:36px;margin-top:60px">
<div class="cal" style="width:240px"><div>TAKE OUT</div><div style="font-size:60px;padding:24px 0">2026</div></div>
<div class="big bz" style="font-size:56px">room back →</div>
<div class="cal" style="width:240px"><div>JAN 1</div><div style="font-size:60px;padding:24px 0">2027</div></div></div>${foot(2)}`,
`${brand}<div class="big" style="font-size:84px;margin-top:90px">Put it back too soon? <span class="bz">1% a month</span></div>
<div class="card" style="margin-top:50px;font-size:40px"><ul>
<li>Replace a withdrawal without room = <b>over-contribution</b></li>
<li>The excess is taxed <b>1% per month</b> for as long as it stays in</li>
<li>CRA says it's taxable <b>even if it was a mistake</b></li></ul></div>${foot(3)}`,
`${brand}<div class="big" style="font-size:84px;margin-top:90px">Before you <span class="bz">re-deposit</span></div>
<div class="card" style="margin-top:50px;font-size:38px"><ul>
<li><b>Unused room?</b> Same-year re-deposits only fit if you're sure you have room left</li>
<li><b>Write it down:</b> date and amount of every withdrawal</li>
<li><b>Check your records:</b> CRA's room number isn't live — compare with your bank's statements</li></ul></div>${foot(4)}`,
`${brand}<div class="big" style="font-size:92px;margin-top:120px">Took it out this year? <span class="bz">Room's back Jan 1.</span></div>
<div class="small" style="margin-top:44px;color:#102a22;font-size:46px">Did you know this? Reply yes or no. Send this to someone saving in a TFSA.</div>
<div style="margin-top:70px"><span class="pill">Follow for a daily Canadian money tip</span></div>
<div class="small" style="margin-top:40px;color:#102a22">TFSA/RRSP/FHSA Room Tracker — link in bio</div>${foot(5)}`];
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:W,height:H}});
for(let i=0;i<slides.length;i++){await p.setContent(`<style>${CSS}</style><div class="wrap">${slides[i]}</div>`);
const ov=await p.evaluate(()=>{const w=document.querySelector('.wrap');return w.scrollHeight>w.clientHeight});
await p.screenshot({path:path.join(OUTDIR, `${D}-post-${i+1}.jpg`),type:'jpeg',quality:90});console.log(i+1,'overflow',ov);}
await b.close();})();
