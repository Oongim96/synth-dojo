const { chromium } = require('playwright');
const fs = require('fs');
const OUT = (process.env.OUT || '/tmp/shots/out') + '/';
const SYX = [...fs.readFileSync(require('path').join(__dirname, '../../public/mm2-presets/KAIJU-UNE.syx'))];
// 가짜 MIDI 장치: MicroMonsta 2 (펌웨어 3.1.0이라고 대답) + USB 건반
const mock = (syx, withMM2) => {
  const mk = (id, name, type) => ({ id, name, type, state: 'connected', onmidimessage: null });
  const inMM = mk('i1', 'MicroMonsta 2', 'input'), inKB = mk('i2', '내 USB 건반', 'input');
  const outMM = mk('o1', 'MicroMonsta 2', 'output'), outKB = mk('o2', '내 USB 건반', 'output');
  window.__sent = [];
  outMM.send = d => { d = [...d]; window.__sent.push(d);
    const rep = r => setTimeout(() => inMM.onmidimessage && inMM.onmidimessage({ data: new Uint8Array(r) }), 30);
    if (d[0] === 0xF0 && d[6] === 0x7F) rep([0xF0, 0, 0x21, 0x22, 0x4D, 2, 0x3F, 3, 1, 0, 0xF7]);
    if (d[0] === 0xF0 && (d[6] === 0x41 || d[6] === 0x42)) rep(syx); };
  outKB.send = () => {};
  const ins = new Map(withMM2 ? [['i1', inMM], ['i2', inKB]] : [['i2', inKB]]), outs = new Map(withMM2 ? [['o1', outMM], ['o2', outKB]] : [['o2', outKB]]);
  navigator.requestMIDIAccess = async () => ({ inputs: ins, outputs: outs, onstatechange: null, sysexEnabled: true });
};
async function open({ w = 1000, h = 700, hash = '', mm2 = true, dsf = 2 } = {}) {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dsf, locale: 'ko-KR' });
  const p = await ctx.newPage();
  await p.addInitScript(`(${mock.toString()})(${JSON.stringify(SYX)}, ${mm2})`);
  await p.goto('http://127.0.0.1:8123/mm2-editor/index.html' + hash);
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(600);
  return { b, p };
}
// 하늘색 테두리와 번호표를 그 순간에만 그려 넣어요 (에디터 파일은 건드리지 않아요)
async function mark(p, items, big) {
  await p.evaluate(([items, big]) => {
    document.querySelectorAll('.__m').forEach(e => e.remove());
    for (const [sel, n, pad = 3, pos = 'tl'] of items) {
      const els = [].concat(...String(sel).split('|').map(s => [...document.querySelectorAll(s)])); if (!els.length) throw new Error('no ' + sel);
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      els.forEach(e => { const r = e.getBoundingClientRect(); x0 = Math.min(x0, r.left); y0 = Math.min(y0, r.top); x1 = Math.max(x1, r.right); y1 = Math.max(y1, r.bottom); });
      const d = document.createElement('div'); d.className = '__m';
      d.style.cssText = `position:fixed;left:${x0 - pad}px;top:${y0 - pad}px;width:${x1 - x0 + 2 * pad}px;height:${y1 - y0 + 2 * pad}px;border:${big ? 5 : 2.5}px solid #4fd1ff;border-radius:${big ? 14 : 9}px;z-index:99;pointer-events:none;box-sizing:border-box`;
      if (n != null) { const s = big ? 38 : 22; const t = document.createElement('b'); t.textContent = n;
        t.style.cssText = `position:absolute;${pos === 'tr' ? 'right' : 'left'}:${big ? -16 : -9}px;top:${big ? -24 : -11}px;width:${s}px;height:${s}px;border-radius:50%;background:#4fd1ff;color:#06222e;font:700 ${big ? 26 : 14}px/${s}px sans-serif;text-align:center`; d.appendChild(t); }
      document.body.appendChild(d);
    }
  }, [items, !!big]);
}
// 고른 요소들을 감싸는 네모만 잘라서 저장
async function clip(p, sels, name, pad = 12, maxW) {
  const r = await p.evaluate(([sels, pad]) => {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const s of sels) for (const e of document.querySelectorAll(s)) { const r = e.getBoundingClientRect(); if (!r.width) continue; x0 = Math.min(x0, r.left); y0 = Math.min(y0, r.top); x1 = Math.max(x1, r.right); y1 = Math.max(y1, r.bottom); }
    return { x: Math.max(0, x0 - pad), y: Math.max(0, y0 - pad), width: Math.min(innerWidth, x1 + pad) - Math.max(0, x0 - pad), height: Math.min(innerHeight, y1 + pad) - Math.max(0, y0 - pad) };
  }, [sels, pad]);
  if (maxW) r.width = Math.min(r.width, maxW);
  await p.screenshot({ path: OUT + name + '.png', clip: r });
  console.log(name, Math.round(r.width), Math.round(r.height));
}
// 상태 줄: 글자가 있는 만큼만 잘라요
async function stat(p, name) {
  const r = await p.evaluate(() => { const s = document.getElementById('stat'), g = document.createRange(); g.selectNodeContents(s); const t = g.getBoundingClientRect(), b = s.getBoundingClientRect(); return { x: 0, y: b.top, width: Math.min(innerWidth, t.right + 14), height: b.height }; });
  await p.screenshot({ path: OUT + name + '.png', clip: r }); console.log(name, Math.round(r.width), Math.round(r.height));
}
module.exports = { open, mark, clip, stat, OUT };
