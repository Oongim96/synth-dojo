// Vital 화면 그림과 "Vital에서는" 안내.
// 배치와 글자는 Vital 공개 소스(github.com/mtytel/vital, src/interface/editor_sections 의 resized()와
// default.vitalskin 값)에서 계산한 기본 창 1400x820 기준이에요. 실제 화면 캡처를 베낀 것이 아니라 직접 그린 SVG예요.
const BG = '#262a2d', BODY = '#4c4f52', HEAD = '#3e4245', DARK = '#1d2125', INK = '#d3d6d6', DIM = '#9a9fa3', ON = '#aa88ff', MOD = '#1de9b6', HI = '#ffb347';
const R = (x, y, w, h, f, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${o}/>`;
const T = (x, y, s, t, f = INK, a = 'middle', w = 600, o = '') => `<text x="${x}" y="${y}" font-size="${s}" fill="${f}" text-anchor="${a}" font-weight="${w}" ${o}>${t}</text>`;
const num = (x, y, n) => n ? `<circle cx="${x}" cy="${y}" r="7.5" fill="${HI}" stroke="#1d2125" stroke-width="1"/>${T(x, y + 3.2, 9.5, n, '#1d2125', 'middle', 800)}` : '';
// 강조: 주황 테두리와 번호. hi = {키: 번호 또는 ''}
const mark = (hi, k, x, y, w, h, bx, by) => k in hi ? R(x - 1.5, y - 1.5, w + 3, h + 3, 'none', `stroke="${HI}" stroke-width="2.2" rx="4"`) + num(bx ?? x + w, by ?? y, hi[k]) : '';
const knob = (x, y, lab, v = .5, r = 11, col = ON) => { const a = (-135 + v * 270) * Math.PI / 180, p = t => [x + (r + 2.5) * Math.sin(t), y - (r + 2.5) * Math.cos(t)], s = p(-135 * Math.PI / 180), e = p(a), e2 = p(135 * Math.PI / 180);
  return `<path d="M${s[0].toFixed(1)} ${s[1].toFixed(1)}A${r + 2.5} ${r + 2.5} 0 1 1 ${e2[0].toFixed(1)} ${e2[1].toFixed(1)}" fill="none" stroke="#2c3033" stroke-width="2.2" stroke-linecap="round"/>` + (v > .01 ? `<path d="M${s[0].toFixed(1)} ${s[1].toFixed(1)}A${r + 2.5} ${r + 2.5} 0 ${v > 2 / 3 ? 1 : 0} 1 ${e[0].toFixed(1)} ${e[1].toFixed(1)}" fill="none" stroke="${col}" stroke-width="2.2" stroke-linecap="round"/>` : '') +
    `<circle cx="${x}" cy="${y}" r="${r - 2}" fill="#33373a"/><line x1="${x}" y1="${y}" x2="${(x + (r - 3) * Math.sin(a)).toFixed(1)}" y2="${(y - (r - 3) * Math.cos(a)).toFixed(1)}" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>` + (lab ? T(x, y + r + 13, 7.5, lab, INK) : ''); };
const box = (x, y, w, h, a, b, lab) => R(x, y, w, h, DARK, 'rx="3"') + (b == null ? T(x + w / 2, y + h / 2 + 3, 9, a) : T(x + w / 4, y + h / 2 + 3, 9, a) + `<line x1="${x + w / 2}" y1="${y + 3}" x2="${x + w / 2}" y2="${y + h - 3}" stroke="${BODY}"/>` + T(x + w * .75, y + h / 2 + 3, 9, b)) + (lab ? T(x + w / 2, y + h + 9, 7.5, lab, INK) : '');
const selr = (x, y, w, t, h = 13) => R(x, y, w, h, HEAD, 'rx="6"') + T(x + 6, y + h / 2 + 3, 8, '‹', DIM) + T(x + w - 6, y + h / 2 + 3, 8, '›', DIM) + T(x + w / 2, y + h / 2 + 2.8, 7.2, t);
const power = (x, y, on = true) => `<circle cx="${x}" cy="${y}" r="4.2" fill="none" stroke="${on ? ON : DIM}" stroke-width="1.6"/><line x1="${x}" y1="${y - 5.5}" x2="${x}" y2="${y - 1}" stroke="${on ? ON : DIM}" stroke-width="1.6" stroke-linecap="round"/>`;
const fig = (cls, vb, body, label, cap) => `<figure class="fig vt ${cls}"><svg viewBox="0 0 ${vb}" role="img" aria-label="${label}"><rect width="100%" height="100%" fill="${BG}" rx="5"/>${body}</svg><figcaption>${cap}</figcaption></figure>`;
const wavePath = (fn, x, y, w, h) => { let d = ''; for (let i = 0; i <= 60; i++) d += (i ? 'L' : 'M') + (x + i / 60 * w).toFixed(1) + ' ' + (y + h / 2 - fn(i / 60) * h * .42).toFixed(1); return d; };
const saw = t => 1 - 2 * ((t * 2) % 1);

// ---------- 전체 창 (위치 찾기용). 좌표는 1400x820의 절반 ----------
const MAPR = { TABS: [44, 0, 190, 24, '탭'], PRESET: [240, 2, 233, 20, '프리셋'], MACRO: [5, 24, 34, 278, ''], WHL: [5, 304, 34, 68, ''], OSC1: [44, 24, 352, 68, 'OSC 1'], OSC2: [44, 94, 352, 68, 'OSC 2'], OSC3: [44, 164, 352, 68, 'OSC 3'], SMP: [44, 234, 352, 35.5, 'SMP'],
  F1: [44, 274.5, 174, 110.5, 'FILTER 1'], F2: [222, 274.5, 174, 110.5, 'FILTER 2'], ENV: [401, 24, 294, 106.5, 'ENV 1 ~ 6'], LFO: [401, 132.5, 294, 142, 'LFO 1 ~ 8'], RND: [401, 276.5, 156, 71, 'RANDOM'], KBMOD: [559, 276.5, 136, 71, ''],
  VOICE: [401, 349.5, 156, 35.5, 'VOICES · BEND'], GLIDE: [559, 349.5, 136, 35.5, 'GLIDE · LEGATO'], KEYS: [44, 390, 651, 18, ''] };
export function vmap(hi = {}, cap = '', arrow) {
  let s = R(0, 0, 700, 24, DARK) + T(22, 15, 8, 'V', ON, 'middle', 800);
  ['VOICE', 'EFFECTS', 'MATRIX', 'ADVANCED'].forEach((t, i) => s += T(68 + i * 47, 15, 6.5, t, i ? DIM : INK));
  s += R(240, 3, 233, 18, HEAD, 'rx="3"') + T(356, 15, 7, 'Init Preset') + T(250, 15, 8, '≡', DIM) + R(480, 6, 100, 12, HEAD, 'rx="2"') + R(590, 3, 104, 18, DARK, `stroke="${HEAD}" rx="2"`);
  for (const k in MAPR) { const [x, y, w, h, t] = MAPR[k]; if (k === 'TABS' || k === 'PRESET') continue; s += R(x, y, w, h, BODY, 'rx="3"') + (t ? T(x + w / 2, y + h / 2 + 3.5, w > 160 ? 15 : 9.5, t, INK, 'middle', 700) : ''); }
  for (let i = 0; i < 4; i++) s += `<circle cx="22" cy="${52 + i * 70}" r="9" fill="${HEAD}"/>` + T(22, 76 + i * 70, 5, 'MACRO ' + (i + 1), DIM);
  s += T(22, 322, 5, 'PITCH WHL', DIM) + T(22, 352, 5, 'MOD WHL', DIM) + R(8, 374, 12, 32, HEAD, 'rx="2"') + R(24, 374, 12, 32, HEAD, 'rx="2"');
  ['NOTE', 'VELOCITY', 'LIFT', 'OCT NOTE', 'PRESSURE', 'SLIDE', 'STEREO', 'RANDOM'].forEach((t, i) => s += R(560 + (i % 4) * 34, 277.5 + (i > 3 ? 35.5 : 0), 33, 34.5, '#2c3033') + T(576.5 + (i % 4) * 34, 298 + (i > 3 ? 35.5 : 0), 4.6, t, INK));
  for (let i = 0; i < 38; i++) s += R(45 + i * 17.1, 391, 16.1, 16, '#d9dde2');
  // 모듈레이션 소스 탭(왼쪽 세로 줄)
  s += R(401, 24, 34, 106.5, '#2c3033') + R(401, 132.5, 34, 142, '#2c3033') + R(401, 276.5, 34, 71, '#2c3033');
  for (let i = 0; i < 3; i++) s += T(418, 45 + i * 35.5, 5.5, 'ENV ' + (i + 1), MOD);
  for (let i = 0; i < 4; i++) s += T(418, 153 + i * 35.5, 5.5, 'LFO ' + (i + 1), MOD);
  let n = '';
  for (const k in hi) { const [x, y, w, h] = MAPR[k]; s += R(x, y, w, h, 'rgba(255,179,71,.16)', `stroke="${HI}" stroke-width="2.4" rx="3"`); n += num(x + 9, y + 9, hi[k]); }
  if (arrow) { const [x1, y1, x2, y2] = arrow; s += `<defs><marker id="vtar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="${HI}"/></marker></defs><path d="M${x1} ${y1}Q${(x1 + x2) / 2} ${Math.min(y1, y2) - 30} ${x2} ${y2}" fill="none" stroke="${HI}" stroke-width="2.6" stroke-dasharray="6 4" marker-end="url(#vtar)"/><circle cx="${x1}" cy="${y1}" r="4" fill="${HI}"/>`; }
  return fig('wide', '700 410', s + n, 'Vital 전체 화면에서의 위치', (cap ? cap + ' · ' : '') + 'Vital 전체 화면. 주황색이 지금 볼 곳이에요.');
}

// ---------- 오실레이터 한 줄 (350 x 136) ----------
export function vosc(hi = {}, cap = '', o = 1, opt = {}) {
  const { wt = 'Init', dest = 'FILTER ' + (o === 1 ? 1 : 2), uni = '1v', det = '20%', tr = '0', tu = '0', dist = '---', on = true, fn = saw, frame = 0 } = opt;
  let s = R(0, 0, 350, 136, BODY, 'rx="4"') + R(0, 0, 18, 136, HEAD, 'rx="4"') + power(9, 11, on) + T(9, 78, 8.5, 'OSC ' + o, INK, 'middle', 700, 'transform="rotate(-90 9 78)"');
  s += box(24, 7, 54, 18, tr, tu, 'PITCH') + knob(38, 68, 'LEVEL', .7) + knob(66, 68, 'PAN', .5) + selr(24, 116, 54, dest);
  s += R(84, 6, 134, 124, DARK, 'rx="3"') + selr(86, 8, 130, wt, 12) + `<path d="${wavePath(fn, 92, 30, 118, 84)}" fill="none" stroke="${ON}" stroke-width="2"/>` + T(93, 126, 6.5, '2D', DIM) + T(210, 126, 8, '✎', DIM);
  s += R(221.5, 6, 5, 124, '#2c3033', 'rx="2.5"') + R(219, 120 - frame * 108, 10, 6, '#fff', 'rx="2"');
  s += box(234, 7, 54, 18, uni, det, 'UNISON') + box(292, 7, 54, 18, '180', '100%', 'PHASE');
  s += knob(261, 70, '', 0, 12) + knob(319, 70, '', 0, 12) + selr(234, 116, 54, '---') + selr(292, 116, 54, dist);
  s += mark(hi, 'on', 2, 3, 14, 16, 18, 4) + mark(hi, 'pitchL', 24, 7, 27, 18, 24, 7) + mark(hi, 'pitchR', 51, 7, 27, 18, 78, 7) + mark(hi, 'pitch', 24, 7, 54, 18) + mark(hi, 'level', 24, 52, 28, 40, 24, 52) + mark(hi, 'dest', 24, 116, 54, 13, 24, 116) + mark(hi, 'name', 86, 8, 130, 12, 86, 8) + mark(hi, 'wave', 90, 28, 122, 88, 151, 72)
    + mark(hi, 'frame', 217, 6, 14, 124, 224, 68) + mark(hi, 'uniL', 234, 7, 27, 18, 234, 7) + mark(hi, 'uniR', 261, 7, 27, 18, 288, 7) + mark(hi, 'dist', 292, 116, 54, 13, 346, 116) + mark(hi, 'distK', 304, 55, 30, 30, 334, 55);
  return fig('', '350 136', s, `Vital의 OSC ${o} 줄`, cap || `Vital의 OSC ${o} 줄`);
}

// ---------- 샘플(SMP) 줄: 노이즈 ----------
export function vsmp(hi = {}, cap = '') {
  let s = R(0, 0, 350, 50, BODY, 'rx="4"') + R(0, 0, 18, 50, HEAD, 'rx="4"') + power(9, 11, true) + T(9, 38, 7, 'SMP', INK, 'middle', 700, 'transform="rotate(-90 9 38)"');
  s += box(24, 6, 54, 16, '0', '0', '') + selr(24, 32, 54, 'FILTER 1', 12) + R(84, 5, 180, 40, DARK, 'rx="3"') + selr(86, 7, 176, 'White Noise', 11);
  let d = 'M90 32'; for (let i = 1; i < 56; i++) d += 'L' + (90 + i * 3) + ' ' + (32 + Math.sin(i * 12.9898) * 43758.5453 % 1 * 9).toFixed(1); s += `<path d="${d}" fill="none" stroke="${ON}" stroke-width="1.2"/>`;
  s += knob(292, 20, 'LEVEL', .7, 9) + knob(326, 20, 'PAN', .5, 9);
  s += mark(hi, 'on', 2, 3, 14, 16, 18, 4) + mark(hi, 'name', 86, 7, 176, 11, 86, 7) + mark(hi, 'level', 279, 6, 26, 40, 279, 6) + mark(hi, 'dest', 24, 32, 54, 12, 24, 32);
  return fig('', '350 50', s, 'Vital의 SMP 줄', cap || 'Vital의 SMP(샘플) 줄. 오실레이터 세 줄 바로 아래에 있어요.');
}

// ---------- 필터 (348 x 221 → 그림은 348 x 200) ----------
export function vfilt(hi = {}, cap = '', opt = {}) {
  const { model = 'Analog : 12dB', cut = .62, res = .25, on = true } = opt, gx = 6, gy = 34, gw = 318, gh = 84, cx = gx + cut * gw;
  let s = R(0, 0, 348, 200, BODY, 'rx="4"') + R(0, 0, 348, 18, HEAD, 'rx="4"') + power(11, 9.5, on) + T(40, 12.5, 8.5, 'FILTER 1', INK, 'middle', 700) + selr(100, 3, 150, model, 12);
  s += R(40, 22, 268, 5, '#2c3033', 'rx="2.5"') + R(40, 20.5, 6, 8, '#fff', 'rx="2"') + R(gx, gy, gw, gh, DARK, 'rx="3"');
  s += `<path d="M${gx} ${gy + 34}L${cx - 40} ${gy + 34}Q${cx - 8} ${gy + 34 - res * 46} ${cx} ${gy + 34 - res * 60}Q${cx + 12} ${gy + 40} ${cx + 60} ${gy + gh}L${gx} ${gy + gh}z" fill="rgba(170,136,255,.22)" stroke="${ON}" stroke-width="1.8"/>`;
  s += R(331, gy - 2, 5, gh + 4, '#2c3033', 'rx="2.5"') + R(328.5, gy + gh - res * gh - 3, 10, 6, '#fff', 'rx="2"') + R(gx, 123, gw, 5, '#2c3033', 'rx="2.5"') + R(cx - 3, 121.5, 6, 8, '#fff', 'rx="2"');
  [['OSC1', 6, 138, 1], ['OSC2', 72, 138, 0], ['OSC3', 6, 157, 0], ['SMP', 72, 157, 0], ['FIL2', 39, 176, 0]].forEach(a => s += R(a[1], a[2], 60, 16, a[3] ? ON : '#33373a', 'rx="8"') + T(a[1] + 30, a[2] + 11, 7.5, a[0], a[3] ? '#1d2125' : DIM, 'middle', 700));
  s += knob(178, 158, 'DRIVE', .2, 12) + knob(243, 158, 'MIX', 1, 12) + knob(308, 158, 'KEY TRK', .5, 12);
  s += mark(hi, 'on', 3, 2, 16, 15, 3, 2) + mark(hi, 'model', 100, 3, 150, 12, 250, 3) + mark(hi, 'blend', 38, 19, 272, 11, 310, 24) + mark(hi, 'graph', gx, gy, gw, gh, gx + gw / 2, gy + 14) + mark(hi, 'cut', gx, 119, gw, 13, gx, 125) + mark(hi, 'res', 326, gy - 2, 15, gh + 4, 333, gy + gh / 2)
    + mark(hi, 'in1', 6, 138, 60, 16, 6, 138) + mark(hi, 'in2', 72, 138, 60, 16, 132, 138) + mark(hi, 'drive', 163, 142, 30, 44, 163, 142) + mark(hi, 'mix', 228, 142, 30, 44, 228, 142) + mark(hi, 'keytrk', 293, 142, 30, 44, 293, 142);
  return fig('', '348 200', s, 'Vital의 FILTER 1', cap || 'Vital의 FILTER 1. 화면 가운데 아래 왼쪽이에요.');
}

// ---------- 모듈레이션 영역 공통: 왼쪽 세로 탭 ----------
const tabs = (names, sel, h, hi) => names.map((t, i) => { const th = h / names.length, y = i * th; return R(0, y, 44, th - 1, i === sel ? BODY : '#2c3033') + T(22, y + th / 2 + 1, 7.5, t, i === sel ? INK : DIM, 'middle', 700) + T(22, y + th / 2 + 11, 8, '✥', MOD) + (hi && 'tab' + (i + 1) in hi ? mark(hi, 'tab' + (i + 1), 2, y + 2, 40, th - 5, 44, y + 6) : ''); }).join('');
export function venv(hi = {}, cap = '', opt = {}) {
  const { n = 1, a = .06, d = .3, su = .6, r = .15 } = opt, gx = 50, gy = 6, gw = 294, gh = 78, x0 = gx + 8, xa = x0 + a * 180 + 4, xd = xa + d * 120 + 6, xs = xd + 50, xr = xs + r * 200 + 6, top = gy + 10, bot = gy + gh - 6, ys = bot - (bot - top) * su;
  let s = R(0, 0, 350, 150, BODY, 'rx="4"') + tabs(['ENV 1', 'ENV 2', 'ENV 3'], n - 1, 150, hi) + R(gx, gy, gw, gh, DARK, 'rx="3"');
  s += `<path d="M${x0} ${bot}L${xa} ${top}Q${xa + (xd - xa) * .3} ${ys} ${xd} ${ys}L${xs} ${ys}Q${xs + (xr - xs) * .3} ${bot} ${xr} ${bot}" fill="rgba(170,136,255,.2)" stroke="${ON}" stroke-width="2"/>` + [[xa, top], [xd, ys], [xr, bot]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="${DARK}" stroke="#fff" stroke-width="1.6"/>`).join('');
  ['DELAY', 'ATTACK', 'HOLD', 'DECAY', 'SUSTAIN', 'RELEASE'].forEach((t, i) => s += knob(76 + i * 48.5, 108, t, [0, a * 2, 0, d, su, r * 2][i], 11));
  s += mark(hi, 'graph', gx, gy, gw, gh, gx + gw - 8, gy + 8) + ['dl', 'at', 'ho', 'de', 'su', 're'].map((k, i) => mark(hi, k, 61 + i * 48.5, 92, 30, 44, 61 + i * 48.5, 92)).join('') + mark(hi, 'pa', xa - 7, top - 7, 14, 14, xa + 12, top) + mark(hi, 'pd', xd - 7, ys - 7, 14, 14, xd + 12, ys - 8) + mark(hi, 'pr', xr - 7, bot - 7, 14, 14, xr + 12, bot - 8);
  return fig('', '350 150', s, 'Vital의 엔벨로프', cap || 'Vital의 ENV. 화면 오른쪽 위예요.');
}
export function vlfo(hi = {}, cap = '', opt = {}) {
  const { n = 1, freq = '1/4', mode = 'Trigger' } = opt, gx = 50, gy = 22, gw = 294, gh = 80;
  let s = R(0, 0, 350, 172, BODY, 'rx="4"') + tabs(['LFO 1', 'LFO 2', 'LFO 3', 'LFO 4'], n - 1, 172, hi) + R(50, 4, 294, 14, HEAD, 'rx="3"') + T(60, 14, 8, '✎', DIM) + T(300, 14, 7, '‹ Triangle ›', INK) + T(205, 14, 7, '8 - 1', DIM) + R(gx, gy, gw, gh, DARK, 'rx="3"');
  s += `<path d="M${gx + 4} ${gy + gh - 6}L${gx + gw / 2} ${gy + 8}L${gx + gw - 4} ${gy + gh - 6}" fill="rgba(170,136,255,.18)" stroke="${ON}" stroke-width="2"/>`;
  s += R(52, 112, 66, 22, DARK, 'rx="3"') + T(85, 126, 8.5, mode) + T(85, 146, 7.5, 'MODE') + R(124, 112, 84, 22, DARK, 'rx="3"') + T(158, 126, 9, freq) + T(198, 126, 9, '♩', DIM) + T(166, 146, 7.5, 'FREQUENCY');
  s += knob(236, 122, 'FADE IN', 0, 10) + knob(282, 122, 'DELAY', 0, 10) + knob(326, 122, 'STEREO', .5, 10);
  s += mark(hi, 'graph', gx, gy, gw, gh, gx + gw - 8, gy + 8) + mark(hi, 'mode', 52, 112, 66, 22, 52, 112) + mark(hi, 'freq', 124, 112, 70, 22, 124, 112) + mark(hi, 'sync', 190, 112, 18, 22, 208, 112) + mark(hi, 'shape', 262, 5, 78, 12, 340, 5);
  return fig('', '350 172', s, 'Vital의 LFO', cap || 'Vital의 LFO. 화면 오른쪽 가운데예요.');
}

// ---------- 끌어다 놓기: 왼쪽 탭에서 목적지로 ----------
export function vdrag(src, dst, cap = '') {
  const S = { ENV2: [418, 80], LFO1: [418, 151], LFO2: [418, 186], VEL: [593, 295], MODW: [22, 350] }, D = { CUT: [130, 338], PITCH: [78, 34], LEVEL: [70, 62] };
  const h = {}; h[{ ENV2: 'ENV', LFO1: 'LFO', LFO2: 'LFO', VEL: 'KBMOD', MODW: 'WHL' }[src]] = 1; h[{ CUT: 'F1', PITCH: 'OSC1', LEVEL: 'OSC1' }[dst]] = 2;
  return vmap(h, cap, [...S[src], ...D[dst]]);
}

// ---------- 보이스 · 글라이드 (화면 오른쪽 아래) ----------
export function vvoice(hi = {}, cap = '', opt = {}) {
  const { voices = '8', legato = false } = opt;
  let s = R(0, 0, 186, 71, BODY, 'rx="4"') + R(190, 0, 160, 71, BODY, 'rx="4"');
  s += box(8, 18, 34, 22, voices, null, 'VOICES') + box(46, 18, 34, 22, '2', null, 'BEND') + knob(112, 28, 'VEL TRK', .5, 11) + knob(156, 28, 'SPREAD', 1, 11);
  s += knob(216, 26, 'GLIDE', 0, 11) + knob(258, 26, 'SLOPE', .5, 11);
  [['ALWAYS GLIDE', 6, 0], ['OCTAVE SCALE', 27, 0], ['LEGATO', 48, legato]].forEach(a => s += R(284, a[1], 60, 17, a[2] ? ON : '#33373a', 'rx="8.5"') + T(314, a[1] + 11.5, 6.6, a[0], a[2] ? '#1d2125' : INK, 'middle', 700));
  s += mark(hi, 'voices', 8, 18, 34, 22, 8, 18) + mark(hi, 'glide', 202, 10, 28, 44, 202, 10) + mark(hi, 'legato', 284, 48, 60, 17, 284, 48) + mark(hi, 'always', 284, 6, 60, 17, 284, 6);
  return fig('', '350 71', s, 'Vital의 보이스와 글라이드', cap || 'Vital 화면 오른쪽 아래, 건반 바로 위예요.');
}

// ---------- EFFECTS 탭 ----------
export function vfx(hi = {}, cap = '') {
  const L = ['CHORUS', 'COMPRESSOR', 'DELAY', 'DISTORTION', 'EQ', 'FILTER', 'FLANGER', 'PHASER', 'REVERB'], onI = { 0: 1, 2: 1, 8: 1 };
  let s = R(0, 0, 350, 22, DARK) + ['VOICE', 'EFFECTS', 'MATRIX', 'ADVANCED'].map((t, i) => T(34 + i * 66, 14.5, 8, t, i === 1 ? INK : DIM) + (i === 1 ? R(8, 19.5, 52, 2.5, ON) : '')).join('');
  L.forEach((t, i) => s += R(4, 28 + i * 19, 70, 17, BODY, 'rx="3"') + power(13, 36.5 + i * 19, !!onI[i]) + T(46, 39.3 + i * 19, 5.6, t, onI[i] ? INK : DIM));
  const P = (y, t, ks) => R(80, y, 266, 54, BODY, 'rx="4"') + R(80, y, 16, 54, HEAD, 'rx="4"') + power(88, y + 9) + T(88, y + 36, 6.5, t, INK, 'middle', 700, `transform="rotate(-90 88 ${y + 36})"`) + ks.map((k, i) => knob(120 + i * 240 / ks.length, y + 20, k, .4, 9, MOD === k ? MOD : ON)).join('');
  s += P(28, 'CHORUS', ['VOICES', 'FREQUENCY', 'DEPTH', 'FEEDBACK', 'MIX']) + P(86, 'DELAY', ['FREQUENCY', 'FEEDBACK', 'MIX', 'CUTOFF', 'SPREAD']) + P(144, 'REVERB', ['TIME', 'SIZE', 'DELAY', 'CUTOFF', 'MIX']);
  s += mark(hi, 'tab', 8, 4, 52, 16, 60, 4) + mark(hi, 'list', 4, 28, 70, 169, 4, 28) + mark(hi, 'chorus', 4, 28, 70, 17, 74, 28) + mark(hi, 'delay', 4, 66, 70, 17, 74, 66) + mark(hi, 'reverb', 4, 180, 70, 17, 74, 180)
    + mark(hi, 'cmix', 298, 33, 28, 42, 326, 33) + mark(hi, 'dmix', 202, 91, 28, 42, 202, 91) + mark(hi, 'dfb', 154, 91, 28, 42, 154, 91) + mark(hi, 'dfreq', 106, 91, 28, 42, 106, 91) + mark(hi, 'rmix', 298, 149, 28, 42, 326, 149) + mark(hi, 'rtime', 106, 149, 28, 42, 106, 149);
  return fig('', '350 204', s, 'Vital의 EFFECTS 탭', cap || 'Vital의 EFFECTS 탭. 왼쪽 목록에서 켜면 오른쪽에 그 이펙트 칸이 나와요. (칸 안의 노브는 주요한 것만 그렸어요)');
}

// ---------- MATRIX 탭 ----------
export function vmatrix(rows = [], cap = '') {
  const C = [['#', 4, 16], ['SOURCE', 20, 84], ['BIPOLAR', 104, 40], ['STEREO', 144, 36], ['MORPH', 180, 44], ['AMOUNT', 224, 44], ['DESTINATION', 268, 78]];
  let s = R(0, 0, 350, 16, HEAD, 'rx="4"') + C.map(c => T(c[1] + c[2] / 2, 11, 6.4, c[0], INK)).join('');
  for (let i = 0; i < Math.max(4, rows.length + 1); i++) { const r = rows[i], y = 19 + i * 20; s += R(2, y, 346, 18, BODY, 'rx="3"') + T(12, y + 12, 7, i + 1, DIM) + R(22, y + 2.5, 80, 13, DARK, 'rx="3"') + R(270, y + 2.5, 76, 13, DARK, 'rx="3"') + R(228, y + 7, 36, 4, '#2c3033', 'rx="2"');
    if (r) s += T(62, y + 12, 7, r[0], MOD) + T(308, y + 12, 7, r[1]) + R(246, y + 7, r[2] * 18, 4, MOD, 'rx="2"') + R(244 + r[2] * 18, y + 5, 4, 8, '#fff', 'rx="1.5"'); }
  return fig('', `350 ${22 + Math.max(4, rows.length + 1) * 20}`, s, 'Vital의 MATRIX 탭', cap || 'Vital의 MATRIX 탭. 끌어다 놓아 만든 연결이 한 줄씩 보여요.');
}

// ---------- 맨 위 줄: 탭과 프리셋 ----------
export function vhead(hi = {}, cap = '') {
  let s = R(0, 0, 350, 30, DARK, 'rx="4"') + T(14, 20, 12, 'V', ON, 'middle', 800) + ['VOICE', 'EFFECTS', 'MATRIX', 'ADVANCED'].map((t, i) => T(44 + i * 34, 18.5, 5.6, t, i ? DIM : INK)).join('') + R(170, 5, 128, 20, HEAD, 'rx="3"') + T(180, 19, 10, '≡', INK) + T(232, 18.5, 7.5, 'Init Preset') + T(276, 18.5, 8, '‹ ›', DIM) + T(291, 18.5, 7, '💾', DIM, 'middle', 400) + R(304, 9, 42, 12, HEAD, 'rx="2"');
  s += mark(hi, 'menu', 172, 7, 16, 16, 172, 7) + mark(hi, 'name', 190, 7, 72, 16, 262, 7) + mark(hi, 'tabs', 28, 9, 138, 14, 28, 9) + mark(hi, 'fx', 62, 9, 34, 14, 96, 9) + mark(hi, 'matrix', 96, 9, 32, 14, 128, 9);
  return fig('', '350 30', s, 'Vital 맨 위 줄', cap || 'Vital 맨 위 줄: 로고, 탭 네 개, 프리셋 이름.');
}

const src = '<p class="note">그림은 Vital 공개 소스의 화면 배치 코드(github.com/mtytel/vital)를 따라 직접 그렸어요. 색이나 작은 글자는 버전과 스킨에 따라 조금 다를 수 있어요.</p>';
const sin = t => Math.sin(t * 2 * Math.PI * 2), tri = t => { const x = (t * 2) % 1; return x < .5 ? 4 * x - 1 : 3 - 4 * x; }, sqr = t => (t * 2) % 1 < .5 ? .9 : -.9;

// ---------- 강의별 "Vital에서는" (main.js의 CH_MAIN에 나오는 순서 그대로) ----------
export const VT = [
// 0 화면 구성
`${vmap({ OSC1: 1, F1: 2, ENV: 3, LFO: 4, TABS: 5 })}<ol><li><b>가운데 위 세 줄 = 오실레이터</b> OSC 1·2·3. 그 아래 얇은 줄이 SMP(노이즈·샘플)예요.</li><li><b>가운데 아래 = 필터</b> FILTER 1(왼쪽)과 FILTER 2(오른쪽).</li><li><b>오른쪽 위 = 엔벨로프</b> ENV 1~6. 왼쪽 세로 탭으로 골라요. ENV 1이 음량이에요.</li><li><b>오른쪽 가운데 = LFO</b> 1~8. 그 아래는 RANDOM과 NOTE·VELOCITY 같은 건반 정보 칸이에요.</li><li><b>맨 위 탭</b> VOICE(지금 화면) / EFFECTS(이펙트) / MATRIX(연결 표) / ADVANCED.</li></ol><p>맨 왼쪽 세로 줄은 MACRO 1~4와 PITCH WHL·MOD WHL이고, 맨 아래는 건반, 그 바로 위 오른쪽이 VOICES와 GLIDE예요.</p>${src}`,
// 1 Init + 기본 파형
`${vhead({ menu: 1 })}<ol><li>맨 위 프리셋 이름 왼쪽의 <b>≡ 메뉴</b>를 눌러 <b>Initialize Preset</b>을 골라요. 이름이 "Init Preset"으로 바뀌고 OSC 1만 켜진 상태가 돼요.</li></ol>${vosc({ name: 2, frame: 3, wave: '' })}<ol start="2"><li>OSC 1 파형 그림 위쪽의 <b>이름 칸</b>(처음엔 Init, 톱니파)을 눌러 목록에서 <b>Basic Shapes</b>를 골라요. 양옆 ‹ ›로 하나씩 넘겨도 돼요.</li><li>파형 그림 <b>오른쪽의 세로 슬라이더</b>가 웨이브테이블 위치예요. 위아래로 끌면 사인, 삼각, 톱니, 사각 같은 기본 파형으로 차례로 바뀌어요.</li></ol><p>화면 건반을 누르거나 PC 키보드로 소리를 들으면서 바꿔보세요. 파형 그림 왼쪽 아래 <b>2D</b>를 누르면 3D나 스펙트럼 보기로 바뀌어요.</p><p class="note">Basic Shapes는 Vital과 함께 설치되는 기본 웨이브테이블이에요. 목록에 없으면 vital.audio 계정에서 기본 콘텐츠를 받아야 해요. 안에 든 파형의 정확한 순서는 직접 화면에서 확인하세요(소스로 확인하지 못했어요).</p>`,
// 2 디튠
`${vosc({ on: 1, pitchR: 2, dest: 3 }, 'OSC 2 줄 (가운데 위 두 번째 줄)', 2, { tu: '+12', dest: 'FILTER 1' })}<ol><li>OSC 2 줄 맨 왼쪽 위의 <b>전원 동그라미</b>를 눌러 켜요. 보라색이 되면 켜진 거예요.</li><li><b>PITCH 칸의 오른쪽 숫자</b>(센트)를 위로 끌어 +10 ~ +15쯤으로 해요. 왼쪽 숫자는 반음이에요. 더블클릭하면 0으로 돌아가요.</li><li>OSC 2는 처음에 FILTER 2로 가게 되어 있어요. 나중에 필터를 같이 쓰려면 왼쪽 아래 칸을 <b>FILTER 1</b>로 바꿔 두세요.</li></ol>${vosc({ uniL: 4, uniR: 5 }, 'OSC 1 줄의 UNISON', 1, { uni: '4v', det: '20%' })}<ol start="4"><li>다른 방법: 오실레이터마다 있는 <b>UNISON 왼쪽 숫자</b>(목소리 수)를 1v에서 4v로 올려요.</li><li><b>오른쪽 %</b>가 어긋남(디튠) 양이에요. 오실레이터 하나로 같은 "두꺼운" 효과가 나요.</li></ol>`,
// 3 옥타브
`${vosc({ pitchL: 1 }, 'OSC 2 줄', 2, { tr: '+12' })}<ol><li>OSC 2의 <b>PITCH 칸 왼쪽 숫자</b>(반음)를 위로 끌어요. <b>+12</b> = 한 옥타브 위, <b>+7</b> = 5도 위, <b>−12</b> = 한 옥타브 아래.</li><li>칸을 오른쪽 클릭해 <b>Enter Value</b>를 고르면 숫자를 직접 칠 수 있어요. 더블클릭하면 0으로 돌아가요.</li><li>LEVEL 노브로 OSC 2의 크기를 OSC 1보다 조금 작게 하면 자연스럽게 섞여요.</li></ol>`,
// 4 노이즈
`${vmap({ SMP: 1 })}${vsmp({ on: 1, name: 2, level: 3 })}<ol><li>오실레이터 세 줄 아래의 <b>SMP 줄</b> 왼쪽 전원 동그라미를 켜요.</li><li>이름 칸이 <b>White Noise</b>인지 봐요(처음 값이 White Noise예요).</li><li>오른쪽 <b>LEVEL</b> 노브로 노이즈 양을 정해요. 조금만 섞어도 "숨소리" 느낌이 나요.</li></ol>`,
// 5 슈퍼소
`${vosc({ uniL: 1, uniR: 2 }, 'OSC 1 줄', 1, { uni: '7v', det: '30%' })}<ol><li>OSC 1 파형이 톱니(Init)인 상태에서 <b>UNISON 왼쪽 숫자</b>를 7v쯤으로 올려요(최대 16v).</li><li><b>오른쪽 %</b>를 올릴수록 넓고 거칠어지고, 내릴수록 단단해져요. 20~35%에서 시작해 보세요.</li><li>이게 MM2의 Sup1·Sup2(슈퍼소)와 같은 원리예요.</li></ol>`,
// 6 웨이브테이블
`${vosc({ name: 1, frame: 2, wave: '' }, 'OSC 1 줄', 1, { wt: 'Basic Shapes', fn: t => Math.sin(t * 4 * Math.PI) * .6 + tri(t) * .4, frame: .4 })}<ol><li>Vital은 모든 오실레이터가 웨이브테이블이에요. <b>이름 칸</b>을 눌러 다른 웨이브테이블을 골라요.</li><li>파형 그림 <b>오른쪽 세로 슬라이더</b>가 읽는 위치예요. MM2의 shp와 같은 역할이에요. 끌면 파형 조각 사이를 부드럽게 옮겨 가요.</li><li>이 슬라이더에 LFO를 끌어다 놓으면 음색이 저절로 움직여요(LFO 장에서 해요).</li></ol>`,
// 7 FM
`${vosc({ dist: 1, distK: 2 }, 'OSC 1 줄 오른쪽 아래', 1, { dist: 'FM <- OSC 2', fn: t => Math.sin(t * 4 * Math.PI + 2.2 * Math.sin(t * 12 * Math.PI)) })}<ol><li>OSC 1 줄 <b>오른쪽 아래 끝의 칸</b>(처음엔 ---)을 눌러 <b>FM &lt;- OSC 2</b>를 골라요. OSC 2가 OSC 1을 흔든다는 뜻이에요.</li><li>그 위의 <b>노브</b>가 FM 양이에요. 올릴수록 금속성 배음이 늘어요.</li><li>OSC 2는 켜져 있어야 해요. OSC 2의 PITCH 왼쪽 숫자(반음)를 +12, +19로 바꾸면 음색이 크게 달라져요. OSC 2 소리 자체를 안 들으려면 OSC 2의 LEVEL을 0으로 해요.</li></ol>`,
// 8 컷오프
`${vmap({ F1: 1 })}${vfilt({ on: 1, in1: 2, cut: 3, graph: '' })}<ol><li>FILTER 1 제목 왼쪽의 <b>전원 동그라미</b>를 켜요. 꺼져 있으면 소리가 필터를 그냥 지나가요.</li><li>아래 <b>OSC1</b> 버튼이 켜져(보라색) 있는지 봐요. 켜진 오실레이터만 이 필터를 거쳐요. OSC 2도 쓰면 <b>OSC2</b>도 켜요.</li><li>그래프 <b>바로 아래 가로 슬라이더</b>가 컷오프예요. 왼쪽으로 끌면 어두워져요. 그래프를 직접 잡고 좌우로 끌어도 같아요.</li></ol>`,
// 9 레조넌스
`${vfilt({ res: 1, drive: 2, mix: 3, graph: '' }, '', { res: .7 })}<ol><li>그래프 <b>오른쪽 세로 슬라이더</b>가 레조넌스예요. 올리면 컷오프 자리에 뾰족한 봉우리가 생겨요. 그래프를 위아래로 끌어도 같아요.</li><li><b>DRIVE</b>는 필터에 넣는 세기(거칠기)예요.</li><li><b>MIX</b>는 필터를 거친 소리의 비율이에요. 100%(끝까지)로 두세요.</li></ol>`,
// 10 필터 종류
`${vfilt({ model: 1, blend: 2 }, '', { model: 'Analog : 24dB' })}<ol><li>제목 줄의 <b>이름 칸</b>(예: Analog : 12dB)을 누르면 목록이 떠요. 왼쪽이 모델(Analog, Dirty, Ladder, Digital, Diode, Formant, Comb, Phaser), 오른쪽이 기울기(12dB, 24dB 등)예요. MM2의 LP2 ≈ <b>12dB</b>, LP4 ≈ <b>24dB</b>.</li><li>제목 아래 <b>가로 슬라이더</b>로 로우패스 ↔ 밴드패스 ↔ 하이패스를 연속으로 바꿔요. 맨 왼쪽이 로우패스예요.</li></ol>`,
// 11 ENV 1
`${vmap({ ENV: 1 })}${venv({ tab1: 1, pa: 2, pd: 3, pr: 4, dl: 5, ho: 5 })}<ol><li>화면 오른쪽 위에서 왼쪽 세로 탭 <b>ENV 1</b>을 눌러요. ENV 1은 항상 음량에 연결되어 있어요.</li><li>그래프의 <b>첫 번째 점</b>을 좌우로 끌면 ATTACK(소리가 올라오는 시간).</li><li><b>두 번째 점</b>을 좌우로 끌면 DECAY, 위아래로 끌면 SUSTAIN.</li><li><b>마지막 점</b>을 좌우로 끌면 RELEASE(손을 뗀 뒤 사라지는 시간).</li><li>아래 노브로도 같아요. Vital에만 있는 <b>DELAY와 HOLD는 0</b>으로 두면 MM2의 ADSR과 같아져요.</li></ol>`,
// 12 엔벨로프 모양
`${venv({ at: 1, su: 2, re: 3 }, '패드 모양의 예', { a: .5, d: .3, su: .8, r: .5 })}<ol><li><b>패드</b>: ATTACK을 길게(0.5초 이상), SUSTAIN 높게, RELEASE 길게.</li><li><b>플럭</b>: ATTACK 0, DECAY 짧게, <b>SUSTAIN을 바닥</b>으로.</li><li><b>리드</b>: ATTACK 거의 0, SUSTAIN 높게, RELEASE 짧게.</li></ol><p>노브 위에서 더블클릭하면 처음 값으로 돌아가요. 그래프 오른쪽 위의 돋보기를 끌면 시간 축을 늘리거나 줄여 볼 수 있어요.</p>`,
// 13 ENV 2 → 컷오프
`${vdrag('ENV2', 'CUT', 'ENV 2 탭을 FILTER 1의 컷오프로 끌기')}<ol><li>오른쪽 위 세로 탭에서 <b>ENV 2</b> 글자(✥ 표시가 있는 칸)를 누른 채로 끌어요. 끌기 시작하면 놓을 수 있는 곳이 화면에 표시돼요.</li><li>FILTER 1 그래프 아래 <b>컷오프 슬라이더</b> 위에 놓아요.</li></ol>${venv({ tab2: 3, de: 4, su: 4 }, 'ENV 2', { n: 2, a: 0, d: .35, su: .1, r: .15 })}<ol start="3"><li>연결되면 ENV 2 탭 아래와 컷오프 슬라이더 옆에 <b>작은 동그란 손잡이</b>가 생겨요. 그걸 위아래로 끌면 "얼마나 열지"(양)가 정해져요. 연결을 지우려면 컷오프 슬라이더를 오른쪽 클릭해 <b>Disconnect from ENV 2</b>를 골라요.</li><li>ENV 2의 DECAY를 짧게, SUSTAIN을 낮게 하고 컷오프를 낮추면 "뾰옹" 하고 열렸다 닫혀요.</li></ol>`,
// 14 LFO → 피치
`${vdrag('LFO1', 'PITCH', 'LFO 1 탭을 OSC 1의 PITCH로 끌기')}<ol><li>오른쪽 가운데 세로 탭의 <b>LFO 1</b>을 누른 채 끌어서 OSC 1의 <b>PITCH 칸 오른쪽 숫자(센트)</b> 위에 놓아요.</li><li>생긴 작은 동그란 손잡이로 양을 아주 조금만 줘요. 많이 주면 음이 크게 출렁여요.</li></ol>${vlfo({ freq: 3, sync: 4, mode: 5 }, '', { freq: '1/8' })}<ol start="3"><li>LFO 아래 <b>FREQUENCY</b>가 속도예요. 처음엔 박자 단위(1/4, 1/8…)예요.</li><li>그 옆 <b>음표 그림</b>을 누르면 Seconds(초), Tempo, Tempo Dotted, Tempo Triplets, Keytrack 중에 고를 수 있어요. 비브라토는 Seconds로 바꾸고 5~6Hz쯤이 자연스러워요.</li><li><b>MODE</b>는 Trigger(칠 때마다 처음부터), Sync(곡 박자에 맞춤) 등이에요.</li></ol>${vmatrix([['LFO 1', 'Osc 1 Tune', .3]])}<p>맨 위 <b>MATRIX</b> 탭에서 지금까지 만든 연결을 표로 보고 고칠 수 있어요.</p>`,
// 15 LFO → 컷오프
`${vdrag('LFO2', 'CUT', 'LFO 2 탭을 FILTER 1의 컷오프로 끌기')}<ol><li><b>LFO 2</b> 탭을 끌어서 FILTER 1의 <b>컷오프 슬라이더</b>에 놓아요.</li><li>작은 동그란 손잡이로 양을 정해요. 컷오프를 중간쯤으로 내려 둬야 움직임이 잘 들려요.</li></ol>${vlfo({ tab2: '', graph: 3, shape: 4, freq: 5 }, '', { n: 2, freq: '1/4' })}<ol start="3"><li>LFO 그래프는 직접 그릴 수 있어요. 더블클릭하면 점이 생기고, 점을 끌어 모양을 바꿔요.</li><li>오른쪽 위 <b>이름 칸의 ‹ ›</b>로 미리 만든 모양(Triangle, Sin, Saw 등)을 골라요. MM2로 옮길 거면 이런 기본 모양만 쓰세요.</li><li>FREQUENCY를 1/4, 1/8로 하면 곡 템포에 맞춰 "와우와우" 해요.</li></ol>`,
// 16 벨로시티·모드휠
`${vdrag('VEL', 'CUT', 'VELOCITY 칸을 컷오프로 끌기')}<ol><li><b>VELOCITY</b>는 화면 오른쪽, RANDOM 옆의 작은 칸 8개(NOTE, VELOCITY, LIFT, OCT NOTE / PRESSURE, SLIDE, STEREO, RANDOM) 중 하나예요. LFO 탭처럼 끌어서 컷오프에 놓으면 세게 칠수록 밝아져요.</li></ol>${vdrag('MODW', 'CUT', 'MOD WHL 칸을 컷오프로 끌기')}<ol start="2"><li><b>MOD WHL</b>(모드휠)과 PITCH WHL은 화면 맨 왼쪽 세로 줄, MACRO 네 개 아래에 있어요. 같은 방법으로 끌어다 놓아요.</li><li>"모드휠을 올릴 때만 비브라토"는 LFO 1 → PITCH 연결을 만든 뒤, <b>MOD WHL을 그 연결의 작은 손잡이 위에 끌어다 놓으면</b> 돼요. MM2의 lfo1*whl과 같은 효과예요.</li></ol>`,
// 17 이펙트
`${vhead({ fx: 1 })}${vfx({ chorus: 2, delay: 2, reverb: 2, dfreq: 3, dfb: 3, dmix: 4, rmix: 4 })}<ol><li>맨 위의 <b>EFFECTS</b> 탭을 눌러요.</li><li>왼쪽 목록에서 <b>CHORUS, DELAY, REVERB</b>의 전원 동그라미를 켜요. 켠 이펙트만 오른쪽에 칸이 나와요. 목록을 위아래로 끌면 거는 순서가 바뀌어요.</li><li>DELAY: <b>FREQUENCY</b>가 간격(박자), <b>FEEDBACK</b>이 반복 횟수예요.</li><li>각 칸의 <b>MIX</b>가 그 이펙트의 양이에요. 리버브 MIX는 생각보다 적게(20% 안팎) 거세요.</li></ol><p>MM2로 옮길 생각이면 MM2에도 있는 코러스, 딜레이, 리버브, EQ만 쓰세요.</p>`,
// 18 모노·레가토·글라이드
`${vmap({ VOICE: 1, GLIDE: 2 })}${vvoice({ voices: 1, legato: 2, glide: 3 }, '', { voices: '1', legato: true })}<ol><li>화면 오른쪽 아래 <b>VOICES</b> 숫자를 아래로 끌어 <b>1</b>로 하면 한 번에 한 음만 나요(모노).</li><li>오른쪽 끝의 <b>LEGATO</b> 버튼을 켜면 음을 이어 칠 때 엔벨로프가 다시 시작하지 않아서 매끄럽게 이어져요.</li><li><b>GLIDE</b> 노브가 음 사이를 미끄러지는 시간이에요. ALWAYS GLIDE를 끄면 이어 칠 때만 미끄러져요.</li></ol>`,
// 19 전략
`<ul><li>Vital로 먼저 빠르게 가설을 시험하고, 맞는 방향을 찾으면 MM2로 옮겨요.</li><li>옮길 때는 화면에서 값을 차례로 읽어요: OSC 파형과 PITCH → FILTER 종류·컷오프·레조넌스 → ENV 1·2의 A·D·S·R → MATRIX 탭의 연결 → EFFECTS.</li><li>MM2에 없는 기능(필터 2개 동시 사용, DISTORTION·COMPRESSOR·FLANGER·PHASER, 직접 그린 LFO 모양)은 쓰지 마세요.</li></ul>${vhead({ matrix: 1 }, 'MATRIX 탭에 모든 연결이 모여 있어서 옮겨 적기 편해요.')}`,
// 20 스플릿
`<ul><li>Vital 하나에는 건반을 나누는 기능이 없어요. 합주용 스플릿은 MM2나 건반(RD-88) 쪽에서 해요.</li><li>Vital은 집에서 음색을 설계하는 연습장으로 쓰세요.</li></ul>`,
];
