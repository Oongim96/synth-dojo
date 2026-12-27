import { mged } from './mged.js';
// MM2 본체 조작 / MonstaGuru 에디터 안내: 내용과 그림
// 본체: 공식 매뉴얼 v3.1.1과 공식 제품 사진 기준. 에디터: monstaguru.com 3.0 화면과 안내문 기준.
// 그림은 실제 배치를 보고 직접 그린 SVG예요. 제조사·제작자의 이미지 파일은 쓰지 않아요.

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const HI = '#4fd1ff', OR = '#ff7a1a', PB = '#1c1e21', PT = '#e9ecef';

// 아래 줄 버튼 9개: [이름(흰 글씨), 길게 눌렀을 때(주황 글씨), 가로 위치]
const BTN = [['OSC', 'MIXER', 30], ['FILTER', 'DRIVE', 67], ['ENV', 'VOICE', 104], ['LFO', 'PROGRAM', 140], ['MATRIX', 'COMBI', 177], ['ARP', 'SYSTEM', 213], ['FX', 'UTILITY', 251], ['A', '', 287], ['B', '', 324]];
const ENCX = [90, 148, 207, 265];

// 앞면 그림. 공식 제품 사진과 같은 배치예요.
// hi = {컨트롤 이름: 표시할 동작}. 이름: LCD, E1~E4, F, Q, M, VOL, NO, YES, OSC, FILTER, ENV, LFO, MATRIX, ARP, FX, A, B
export function panel(hi = {}, cap = '') {
  const on = k => k in hi, st = k => on(k) ? `stroke="${HI}" stroke-width="3"` : 'stroke="#4a4f57" stroke-width="1.2"';
  const tag = (k, x, y) => on(k) && hi[k] ? `<g><rect x="${x - hi[k].length * 4.6 - 5}" y="${y - 8}" width="${hi[k].length * 9.2 + 10}" height="13" rx="6.5" fill="${HI}"/><text x="${x}" y="${y + 2}" text-anchor="middle" font-size="8.5" font-weight="700" fill="#06202b">${esc(hi[k])}</text></g>` : '';
  const knob = (k, x, y, r) => `<circle cx="${x}" cy="${y}" r="${r + 5}" fill="none" stroke="#6b7078" stroke-width="1" stroke-dasharray="1 3"/><circle cx="${x}" cy="${y}" r="${r}" fill="#0c0d0f" ${st(k)}/><line x1="${x}" y1="${y}" x2="${x + r * .45}" y2="${y - r * .8}" stroke="${PT}" stroke-width="2"/>`;
  let s = `<svg viewBox="0 0 360 264" role="img" aria-label="MicroMonsta 2 앞면"><rect x="1" y="1" width="358" height="262" rx="6" fill="${PB}" stroke="#000"/>`;
  s += [[77, 'USB'], [121, 'MIDI IN'], [267, 'AUDIO OUT']].map(a => `<text x="${a[0]}" y="13" text-anchor="middle" font-size="6.5" font-weight="700" fill="${PT}">${a[1]}</text>`).join('');
  // 노브 F, Q (왼쪽) / VOLUME, M (오른쪽)
  s += knob('F', 32, 52, 14) + `<text x="52" y="72" font-size="8" font-weight="700" fill="${OR}">F</text>` + knob('Q', 32, 114, 14) + `<text x="52" y="134" font-size="8" font-weight="700" fill="${OR}">Q</text>`;
  s += knob('VOL', 327, 52, 14) + `<text x="327" y="82" text-anchor="middle" font-size="6.5" font-weight="700" fill="${PT}">VOLUME</text>` + knob('M', 327, 116, 14) + `<text x="347" y="137" font-size="8" font-weight="700" fill="${OR}">M</text>`;
  // 화면
  s += `<text x="100" y="52" font-size="8.5" font-weight="700" fill="${OR}">MicroMonsta 2</text><text x="182" y="52" font-size="6" font-weight="700" fill="${PT}">DUAL POLYSYNTH</text><rect x="96" y="57" width="175" height="52" rx="3" fill="#05070a" ${st('LCD')}/><text x="110" y="79" font-size="13" font-family="ui-monospace,Menlo,Consolas,monospace" fill="#dfeaff">P101 INIT</text><text x="110" y="98" font-size="13" font-family="ui-monospace,Menlo,Consolas,monospace" fill="#dfeaff" xml:space="preserve"> a1  r1 dlv rlv</text>`;
  // 엔코더 4개 (화면 바로 아래)
  ENCX.forEach((x, i) => { const k = 'E' + (i + 1), nx = 128 + i * 33.7; s += `<line x1="${nx}" y1="126" x2="${x}" y2="140" stroke="${OR}" stroke-width="1" stroke-dasharray="1.5 2"/><circle cx="${nx}" cy="122" r="5" fill="${PT}"/><text x="${nx}" y="124.6" text-anchor="middle" font-size="7" font-weight="700" fill="#111">${i + 1}</text><circle cx="${x}" cy="155" r="17" fill="#0c0d0f" ${st(k)}/>${tag(k, x, 156)}`; });
  s += `<text x="119" y="160" text-anchor="middle" font-size="5.5" font-weight="700" fill="${PT}">EDIT</text><text x="119" y="167" text-anchor="middle" font-size="5.5" font-weight="700" fill="${PT}">KNOBS</text>`;
  // Alt/No (왼쪽), A+B/Yes (오른쪽)
  s += `<circle cx="30" cy="169" r="8" fill="${PT}" ${st('NO')}/><text x="13" y="160" text-anchor="middle" font-size="6.5" font-weight="700" fill="${PT}">Alt</text><text x="13" y="176" text-anchor="middle" font-size="6.5" font-weight="700" fill="${PT}">No</text>${tag('NO', 34, 187)}`;
  s += `<circle cx="325" cy="169" r="8" fill="${PT}" ${st('YES')}/><text x="345" y="163" text-anchor="middle" font-size="6.5" font-weight="700" fill="${PT}">A+B</text><text x="345" y="176" text-anchor="middle" font-size="6.5" font-weight="700" fill="${PT}">Yes</text>${tag('YES', 322, 187)}`;
  // 아래 줄 버튼
  BTN.forEach(b => { const [k, o, x] = b; s += `<circle cx="${x}" cy="199" r="2" fill="${k === 'A' ? OR : '#3a3d42'}"/><circle cx="${x}" cy="213" r="8" fill="${on(k) ? HI : PT}" ${st(k)}/><text x="${x}" y="231" text-anchor="middle" font-size="${k.length > 5 ? 6 : 6.8}" font-weight="700" fill="${PT}">${k}</text>${o ? `<text x="${x}" y="241" text-anchor="middle" font-size="5.6" font-weight="700" fill="${OR}">${o}</text>` : ''}${tag(k, x, 254)}`; });
  s += `<text x="305.5" y="226" text-anchor="middle" font-size="5" font-weight="700" fill="${PT}">2X=</text><text x="305.5" y="232" text-anchor="middle" font-size="5" font-weight="700" fill="${PT}">LOAD</text><rect x="283" y="236" width="45" height="7" fill="${OR}"/><text x="305.5" y="241.8" text-anchor="middle" font-size="5.6" font-weight="700" fill="#111">SAVE</text></svg>`;
  return `<figure class="fig">${s}<figcaption>${cap ? cap + ' · ' : ''}MM2 앞면. 하늘색이 지금 쓰는 곳이에요.</figcaption></figure>`;
}

// 화면과 그 아래 엔코더 그림. l1, l2 = 화면 두 줄, enc = 엔코더 1~4가 하는 일('' = 안 씀)
export function lcd(l1, l2, enc = [], cap = '') {
  let s = `<svg viewBox="0 0 320 ${enc.length ? 128 : 68}" role="img" aria-label="MM2 화면: ${esc(l1)} / ${esc(l2)}"><rect x="0" y="0" width="320" height="${enc.length ? 128 : 68}" rx="6" fill="${PB}"/><rect x="8" y="6" width="304" height="54" rx="4" fill="#05070a" stroke="#4a4f57"/>`;
  [l1, l2].forEach((l, r) => { s += `<text x="20" y="${28 + r * 23}" font-size="17" font-family="ui-monospace,Menlo,Consolas,monospace" fill="#dfeaff" xml:space="preserve" textLength="${Math.min(16, l.length) * 17.5}" lengthAdjust="spacingAndGlyphs">${esc(l)}</text>`; });
  enc.forEach((e, i) => { const x = 46 + i * 76; s += `<line x1="${x}" y1="60" x2="${x}" y2="72" stroke="${e ? HI : '#4a4f57'}" stroke-width="1.5"/><circle cx="${x}" cy="86" r="12" fill="#0c0d0f" stroke="${e ? HI : '#4a4f57'}" stroke-width="${e ? 2.5 : 1.2}"/><text x="${x}" y="90" text-anchor="middle" font-size="10" font-weight="700" fill="${e ? HI : '#777'}">${i + 1}</text><text x="${x}" y="116" text-anchor="middle" font-size="9.5" fill="${e ? PT : '#777'}">${esc(e || '안 씀')}</text>`; });
  return `<figure class="fig lcdf">${s}</svg>${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>`;
}

// 누르는 방법 배지
export const g = { tap: '<span class="ges">탭</span>', hold: '<span class="ges h">길게</span>', dbl: '<span class="ges d">두 번 탭</span>', alt: '<span class="ges a">Alt 누른 채</span>' };

// 뒷면 연결 그림 (단자 순서는 위에서 본 사진과 같아요)
const rear = `<figure class="fig"><svg viewBox="0 0 360 150" role="img" aria-label="뒷면 단자와 연결"><rect x="40" y="14" width="280" height="46" rx="6" fill="${PB}"/><text x="180" y="11" text-anchor="middle" font-size="9" fill="var(--dim)">MM2 뒷면 (위에서 본 순서)</text>
${[[90, 'USB', '전원 + USB MIDI'], [150, 'MIDI IN', '3.5mm TRS (Type A)'], [270, 'AUDIO OUT', '3.5mm 스테레오']].map(a => `<rect x="${a[0] - 22}" y="27" width="44" height="20" rx="4" fill="#0c0d0f" stroke="${HI}" stroke-width="1.8"/><text x="${a[0]}" y="40" text-anchor="middle" font-size="7" font-weight="700" fill="${PT}">${a[1]}</text><line x1="${a[0]}" y1="47" x2="${a[0]}" y2="92" stroke="var(--acc)" stroke-width="1.5" stroke-dasharray="3 3"/><text x="${a[0]}" y="76" text-anchor="middle" font-size="7.5" fill="var(--dim)" paint-order="stroke" stroke="var(--card)" stroke-width="3">${a[2]}</text>`).join('')}
${[[90, '보조배터리·충전기', '5V, 500mA 이상', '또는 컴퓨터'], [180, '건반의 MIDI OUT', '동봉 어댑터 사용', ''], [270, '헤드폰·믹서', '건반의 외부 입력', '']].map((a, i) => `<rect x="${a[0] - 40}" y="92" width="80" height="50" rx="7" fill="var(--card)" stroke="var(--line)"/><text x="${a[0]}" y="108" text-anchor="middle" font-size="8.5" font-weight="700" fill="var(--ink)">${a[1]}</text><text x="${a[0]}" y="121" text-anchor="middle" font-size="7.5" fill="var(--dim)">${a[2]}</text><text x="${a[0]}" y="133" text-anchor="middle" font-size="7.5" fill="var(--dim)">${a[3]}</text>`).join('')}<line x1="150" y1="84" x2="180" y2="92" stroke="var(--acc)" stroke-width="1.5" stroke-dasharray="3 3"/></svg><figcaption>뒷면 단자 세 개와 연결하는 곳</figcaption></figure>`;

// ---------- MonstaGuru 에디터 그림 ----------
// 실제 에디터 3.0 화면의 섹션 위치 그대로예요. hi = 강조할 섹션 이름들
const EDS = [['PROGRAM', 0, 24, 129, 56], ['OSCILLATOR 1', 133, 24, 151, 56], ['OSCILLATOR 2', 287, 24, 152, 56], ['OSCILLATOR 3', 442, 24, 151, 56],
  ['VOICE', 0, 83, 129, 109], ['FILTER & MIX', 133, 83, 257, 109], ['EFFECTS', 394, 83, 199, 109],
  ['MODULATION MATRIX', 0, 195, 507, 103], ['KNOBS', 511, 195, 82, 103],
  ['ENVELOPE 1', 0, 301, 138, 56], ['ENVELOPE 2', 142, 301, 138, 56], ['ENVELOPE 3', 284, 301, 138, 56], ['OPERATORS', 426, 301, 167, 104],
  ['LFO 1', 0, 360, 138, 45], ['LFO 2', 142, 360, 138, 45], ['LFO 3', 284, 360, 138, 45],
  ['ARPEGGIATOR', 0, 408, 356, 100], ['SCALE & CHORDS', 359, 408, 234, 100]];
// 에디터 전체 화면. 실제 화면에서 잰 컨트롤을 그대로 그리고(mged), hi에 든 섹션에 하늘색 테두리를 쳐요. 'OSCILLATOR'처럼 앞부분만 쓰면 그 이름으로 시작하는 섹션 전부예요.
export function edmap(hi = [], cap = '') {
  const mark = []; hi.forEach(k => { if (['AB', 'LIB', 'GEAR'].includes(k)) mark.push(k); else EDS.forEach(e => { if (e[0].startsWith(k)) mark.push(e[0]); }); });
  return mged({}, null, (cap ? cap + ' · ' : '') + 'MonstaGuru 에디터 3.0 화면 (컨트롤 위치와 이름은 실제 화면에서 잰 것)', mark);
}
// 섹션 하나를 크게 그리기. rows: ['btns',[..]] ['sel','값','이름표'] ['knobs',[..]] ['head','제목'] ['chk','이름'] ['field','값'] ['cols',[[비율,rows],..]]
function draw(rows, x, y, w, hi) {
  let s = '', yy = y; const H = k => hi.includes(k);
  for (const r of rows) {
    const [t, a, b] = r;
    if (t === 'btns') { const bw = (w - (a.length - 1) * 4) / a.length; a.forEach((n, i) => { s += `<rect x="${x + i * (bw + 4)}" y="${yy}" width="${bw}" height="15" rx="${b ? 0 : 7.5}" fill="${b === n ? OR : b ? '#1b3550' : '#b9bcc2'}" stroke="${H(n) ? HI : 'none'}" stroke-width="3"/><text x="${x + i * (bw + 4) + bw / 2}" y="${yy + 10.8}" text-anchor="middle" font-size="8" font-weight="700" fill="${b ? PT : '#111'}">${esc(n)}</text>`; }); yy += 21; }
    else if (t === 'sel') { const lw = b ? Math.min(w * .45, b.length * 6.2 + 8) : 0; if (b) s += `<text x="${x}" y="${yy + 11}" font-size="9" fill="${PT}">${esc(b)}</text>`; s += `<rect x="${x + lw}" y="${yy}" width="${w - lw}" height="15" fill="#1b3550" stroke="${H(b || a) ? HI : 'none'}" stroke-width="3"/><text x="${x + lw + 4}" y="${yy + 11}" font-size="8.5" font-family="ui-monospace,monospace" fill="#8fd0ff">${esc(a)}</text><path d="M${x + w - 11} ${yy + 6}l3 3 3-3" fill="none" stroke="${PT}" stroke-width="1.3"/>`; yy += 20; }
    else if (t === 'knobs') { const kw = w / a.length, big = b === 'big'; a.forEach((n, i) => { const cx = x + kw * i + kw / 2, rr = big ? 17 : 11; s += `<circle cx="${cx}" cy="${yy + rr + 2}" r="${rr}" fill="#1a1c1f" stroke="${H(n) ? HI : '#55595f'}" stroke-width="${H(n) ? 3 : 2}"/><path d="M${cx - rr * .7} ${yy + rr * 1.7 + 2}A${rr} ${rr} 0 0 1 ${cx + rr * .1} ${yy + 2}" fill="none" stroke="${OR}" stroke-width="2.2"/><line x1="${cx}" y1="${yy + rr + 2}" x2="${cx + rr * .1}" y2="${yy + 5}" stroke="${PT}" stroke-width="1.5"/><text x="${cx}" y="${yy + rr * 2 + 14}" text-anchor="middle" font-size="8.5" fill="${PT}">${esc(n)}</text>`; }); yy += (big ? 34 : 22) + 22; }
    else if (t === 'head') { s += `<rect x="${x}" y="${yy}" width="${w}" height="12" fill="none" stroke="#777"/><text x="${x + w / 2}" y="${yy + 9}" text-anchor="middle" font-size="7.5" fill="${PT}">${esc(a)}</text>`; yy += 17; }
    else if (t === 'chk') { s += `<rect x="${x}" y="${yy}" width="10" height="10" fill="#1b3550" stroke="${H(a) ? HI : 'none'}" stroke-width="3"/><text x="${x + 15}" y="${yy + 9}" font-size="9" fill="${PT}">${esc(a)}</text>`; yy += 16; }
    else if (t === 'field') { s += `<rect x="${x}" y="${yy}" width="${w}" height="17" fill="#1b3550"/><text x="${x + 4}" y="${yy + 13}" font-size="11" font-weight="700" font-family="ui-monospace,monospace" fill="#8fd0ff">${esc(a)}</text>`; yy += 22; }
    else if (t === 'cols') { let cx = x, mh = 0; a.forEach(c => { const cw = w * c[0] - 4, [cs, ch] = draw(c[1], cx, yy, cw, hi); s += cs; mh = Math.max(mh, ch - yy); cx += w * c[0]; }); yy += mh; }
  }
  return [s, yy];
}
export function sec(title, rows, hi = [], cap = '', W = 300) {
  const [body, h] = draw(rows, 8, 24, W - 16, hi);
  return `<figure class="fig ${W > 320 ? 'wide' : 'lcdf'}"><svg viewBox="0 0 ${W} ${h + 4}" role="img" aria-label="에디터의 ${esc(title)} 섹션"><rect width="${W}" height="${h + 4}" fill="#111315"/><rect width="${W}" height="9" fill="${OR}"/><rect x="${W / 2 - title.length * 4 - 5}" y="-1" width="${title.length * 8 + 10}" height="12" fill="#232527"/><text x="${W / 2}" y="9.5" text-anchor="middle" font-size="11" font-weight="700" fill="${OR}">${esc(title)}</text>${body}</svg><figcaption>${cap || '에디터의 ' + title + ' 섹션'}</figcaption></figure>`;
}
// 에디터 섹션별 실제 구성
const S = {
  PROGRAM: [['btns', ['LOAD', 'SAVE', 'INIT', 'SEND', 'FETCH']], ['cols', [[.7, [['field', 'INIT'], ['sel', 'User1', 'Category']]], [.3, [['knobs', ['Tempo']]]]]]],
  OSC: n => [['sel', n === 1 ? 'Sawtooth' : 'Wavetable 5'], ['knobs', ['Shape', 'Coarse', 'Fine', 'Mix']]],
  VOICE: [['sel', 'Modern', 'Assign Mode'], ['sel', 'Off', 'Phase Reset'], ['knobs', ['Unison', 'Vc Det', 'Osc Det']], ['cols', [[.34, [['head', 'GLIDE'], ['knobs', ['Time']]]], [.66, [['head', 'PITCH BEND'], ['knobs', ['Down', 'Up']]]]]]],
  FILTER: [['cols', [[.24, [['knobs', ['Cutoff'], 'big'], ['knobs', ['Reso']]]], [.76, [['sel', 'Lowpass 4'], ['btns', ['MM2', 'Vintage'], 'MM2'], ['knobs', ['Env', 'Env Vel', 'Keyb', 'FM']], ['head', 'MIX'], ['knobs', ['Noise', 'Drive', 'EQ', 'Vel', 'Mix']]]]]]],
  FX: [['cols', [[.42, [['head', 'PAN'], ['sel', 'Diffused'], ['knobs', ['Spread']], ['head', 'CHORUS'], ['sel', 'Off']]], [.58, [['head', 'DELAY'], ['sel', 'Modulated 1'], ['knobs', ['Time', 'Feedb', 'Send']], ['head', 'REVERB'], ['knobs', ['Decay', 'Mod', 'Send']]]]]]],
  MATRIX: [['cols', [[.5, [['head', 'MATRIX 1'], ['cols', [[.66, [['sel', 'LFO1*Wheel'], ['sel', 'Pitch']]], [.34, [['knobs', ['Amount']]]]]]]], [.5, [['head', 'MATRIX 2'], ['cols', [[.66, [['sel', 'Off'], ['sel', 'Off']]], [.34, [['knobs', ['Amount']]]]]]]]]]],
  KNOBS: [['sel', 'SYSTEM', 'F Knob'], ['sel', 'SYSTEM', 'Q Knob'], ['sel', 'SYSTEM', 'M Knob'], ['sel', 'SYSTEM', 'Enc 1'], ['sel', 'SYSTEM', 'Enc 2'], ['sel', 'SYSTEM', 'Enc 3'], ['sel', 'SYSTEM', 'Enc 4']],
  ENV: [['knobs', ['Attack', 'Decay', 'Sustain', 'Release']], ['chk', 'Reset to Zero']],
  LFO: [['cols', [[.78, [['sel', 'Sine'], ['btns', ['Voice', 'Once', 'Key', 'Free'], 'Voice']]], [.22, [['knobs', ['Speed']]]]]]],
  OPS: [['cols', [[.78, [['sel', 'Off', 'Lag Source']]], [.22, [['knobs', ['Time']]]]]], ['sel', 'Off', 'Mult 1 Source A'], ['sel', 'Off', 'Mult 1 Source B'], ['sel', 'Off', 'Mult 2 Source A'], ['sel', 'Off', 'Mult 2 Source B']],
  ARP: [['cols', [[.2, [['chk', 'Enable'], ['chk', 'Latch']]], [.3, [['sel', 'Up', 'Style'], ['sel', '1/16', 'Speed']]], [.5, [['knobs', ['Gate', 'Octs', 'Length']]]]]], ['sel', 'Bipolar', 'Mod Polarity'], ['sel', 'Program', 'Mod Target'], ['head', '스텝 1~8 (아래에 9~16이 한 줄 더 있어요)'], ['cols', [1, 2, 3, 4, 5, 6, 7, 8].map(() => [.125, [['sel', 'Auto'], ['sel', 'Mid']]])]],
  SCALE: [['cols', [[.5, [['chk', 'MIDI Input'], ['chk', 'Chord Expand'], ['sel', 'C', 'Key'], ['sel', 'Ionian (Major)', 'Scale']]], [.5, [['sel', 'Off', 'Chord 1'], ['sel', 'Off', 'Chord 2'], ['sel', 'Off', 'Chord 3']]]]]],
  BANK: [['btns', ['LOAD', 'SAVE', 'CLEAR', 'SEND', 'RECEIVE']], ['sel', 'Bank 1', 'Name'], ['sel', 'Select Sort Order', 'Sort'], ['head', 'PRESETS'], ['field', '000 MyLead   [A] [B]'], ['field', '001 MyPad    [A] [B]']]
};
const map = `<table class="tbl"><thead><tr><th>버튼</th><th>${g.tap} 흰 글씨</th><th>${g.hold} 주황 글씨</th></tr></thead><tbody>
<tr><td>OSC</td><td>OSC1 → OSC2 → OSC3</td><td>MIXER</td></tr>
<tr><td>FILTER</td><td>필터 주 화면 → 보조 화면</td><td>DRIVE</td></tr>
<tr><td>ENV</td><td>엔벨로프</td><td>VOICE (V01~V07)</td></tr>
<tr><td>LFO</td><td>LFO</td><td>PROGRAM (P01~P13)</td></tr>
<tr><td>MATRIX</td><td>매트릭스 → 연산자 → 모드 노브</td><td>COMBI (콤비 모드에서만)</td></tr>
<tr><td>ARP</td><td>아르페지에이터 → 패턴</td><td>SYSTEM (S01~S26)</td></tr>
<tr><td>FX</td><td>딜레이 → 리버브</td><td>UTILITY (U01~U05)</td></tr></tbody></table>`;
const SRC = '<p class="note">출처: Audiothingies MicroMonsta 2 User Manual v3.1.1, 공식 제품 사진.</p>';

// 유니즌 그림: 보이스 12개를 한 음에 몇 개씩 쓰는지
const figUni = `<figure class="fig"><svg viewBox="0 0 320 112" role="img" aria-label="보이스 12개를 uni 값만큼씩 묶어 한 음에 써요">${[1, 2, 3, 6].map((u, r) => { let x = 52, b = ''; for (let i = 0; i < 12; i++) { if (i && i % u === 0) x += 5; b += `<rect x="${x}" y="${8 + r * 26}" width="13" height="16" rx="3" fill="${Math.floor(i / u) % 2 ? '#2b6f8f' : HI}"/>`; x += 15; } return `<text x="4" y="${21 + r * 26}" font-size="11" font-weight="700" fill="currentColor">uni ${u}</text>${b}<text x="316" y="${21 + r * 26}" text-anchor="end" font-size="11" fill="currentColor">${12 / u}음</text>`; }).join('')}</svg><figcaption>네모 하나가 보이스 하나, 같은 색 묶음이 건반 하나예요 (음색 하나만 쓸 때)</figcaption></figure>`;

// ---------------- MM2 본체만으로 조작하기 (이 안내만으로 처음부터 끝까지) ----------------
export const MMH = [
  // ---------------- 본체만으로 ----------------
  { g: 'MM2 본체 조작', n: '구성과 연결', s: [
    { t: '앞면에 있는 것', k: '화면 하나, 그 아래 엔코더 4개, 양옆 노브 4개, 맨 아래 버튼 9개, 양쪽 끝 No/Yes 버튼이 전부예요.',
      h: panel({}, '앞면 전체') + `<ul><li><b>가운데 위 화면:</b> 2줄 × 16글자. 위 줄에 이름, 아래 줄에 값이 나와요.</li><li><b>화면 아래 큰 노브 4개(EDIT KNOBS):</b> 엔코더 1~4예요. 화면의 네 칸을 왼쪽부터 하나씩 맡아요. 끝없이 돌아가요.</li><li><b>왼쪽 위아래 F·Q:</b> 컷오프와 레조넌스. <b>오른쪽 위 VOLUME</b>은 음량, <b>오른쪽 아래 M</b>은 모드 노브예요.</li><li><b>맨 아래 버튼 9개:</b> 왼쪽부터 OSC, FILTER, ENV, LFO, MATRIX, ARP, FX, A, B. 흰 글씨 아래의 주황 글씨는 길게 눌렀을 때의 메뉴예요. 버튼 위에 LED가 있어요.</li><li><b>왼쪽 끝 Alt/No, 오른쪽 끝 A+B/Yes:</b> 취소와 확인, 그리고 내장 키보드와 Alt 화면에 써요.</li><li>A·B 버튼 아래의 <b>2X=LOAD</b>는 두 번 탭하면 불러오기, 주황 <b>SAVE</b>는 길게 누르면 저장이라는 뜻이에요.</li></ul>` + SRC },
    { t: '뒷면과 전원', k: 'USB 하나로 전원과 MIDI가 같이 가고, 소리는 3.5mm 출력으로만 나와요.',
      h: rear + `<ul><li>전원은 USB로 받아요. 5V, 500mA 이상인 충전기나 보조배터리, 또는 컴퓨터 USB 포트를 써요.</li><li>컴퓨터 USB로 전원을 받으면 "웅" 하는 그라운드 루프 잡음이 생길 수 있어요. 매뉴얼은 USB 아이솔레이터나 그라운드 리프트가 있는 DI를 권해요.</li><li>외부 건반은 MIDI OUT을 MM2의 MIDI IN에 연결해요. 3.5mm TRS(Type A)라서 동봉된 어댑터를 써요.</li><li>연결할 때는 먼저 VOL을 내려두세요.</li></ul>`,
      c: ['전원을 연결하고 화면에 프로그램 이름이 뜨는 걸 봤다'] },
    { t: '소리가 지나가는 길', k: '오실레이터 3개 → 믹서 → 필터 → 드라이브·앰프 → 이펙트. 버튼 순서도 거의 이 순서예요.',
      h: `<div class="flow"><div>OSC 1·2·3<small>+ 노이즈</small></div><i>→</i><div>MIXER<small>섞기</small></div><i>→</i><div>FILTER<small>깎기</small></div><i>→</i><div>DRIVE·VCA<small>거칠기·음량</small></div><i>→</i><div>FX<small>코러스·EQ·딜레이·리버브</small></div></div><p>여기에 엔벨로프 3개(ENV1 음량, ENV2 필터, ENV3 자유), LFO 3개, 매트릭스 12줄이 값을 움직여요.</p><ul><li>보이스는 12개예요. 음색 하나면 12음, 두 음색(A와 B)을 같이 쓰면 6음씩이에요.</li><li>프로그램은 P000~P299의 300칸, 콤비는 C00~C99의 100칸이에요.</li></ul>` + SRC }
  ] },
  { g: 'MM2 본체 조작', n: '화면과 버튼', s: [
    { t: '화면 읽기: 네 칸과 엔코더 네 개', k: '위 줄 이름 아래에 있는 값을, 같은 자리의 엔코더가 바꿔요.',
      h: lcd('FLTR cut res env', 'LP2  100  32 +12', ['종류', '컷오프', '레조넌스', 'ENV2 양'], '필터 주 화면의 예') + `<p>화면이 작아도 규칙은 하나예요. <b>왼쪽에서 n번째 칸 = 엔코더 n.</b> 위 그림이면 엔코더 2를 돌릴 때 cut(컷오프) 값 100이 바뀌어요.</p><ul><li>천천히 돌리면 한 칸씩, 같은 방향으로 빨리 돌리면 크게 움직이는 파라미터가 많아요.</li><li>여러 쪽으로 된 메뉴(VOICE, PROGRAM, SYSTEM 등)에서는 <b>엔코더 1이 쪽 번호</b>(V01, S02 같은 것)를 넘겨요.</li></ul>`,
      c: ['아무 화면에서 엔코더 1~4가 각각 어느 값을 바꾸는지 확인했다'] },
    { t: '누르는 방법 세 가지', k: '탭은 흰 글씨, 길게는 주황 글씨, 두 번 탭은 불러오기예요.',
      h: `<table class="tbl"><thead><tr><th>버튼</th><th>${g.tap}</th><th>${g.hold}</th><th>${g.dbl}</th></tr></thead><tbody>
<tr><td>섹션 버튼 7개</td><td>흰 글씨 화면, 다시 탭하면 다음 쪽</td><td>주황 글씨 화면</td><td>없음</td></tr>
<tr><td>A</td><td>퀵 에디트(프로그램 A)</td><td>프로그램 A 저장</td><td>프로그램 A 불러오기</td></tr>
<tr><td>B</td><td>퀵 에디트(프로그램 B)</td><td>프로그램 B 저장</td><td>프로그램 B 불러오기</td></tr>
<tr><td>Alt/No</td><td>내장 키보드 켜고 끄기 (편집 화면 유지)</td><td>이전 프로그램 불러오기 (퀵 에디트에서만)</td><td>없음</td></tr>
<tr><td>A+B/Yes</td><td>내장 키보드 켜고 끄기 (키보드 설정 표시)</td><td>다음 프로그램 불러오기 (퀵 에디트에서만)</td><td>콤비 불러오기 (콤비 모드)</td></tr></tbody></table>
<p>"길게"로 인정되는 시간은 SYSTEM <b>S13</b>(BUT HoldTime)에서 200~500ms로 바꿀 수 있어요.</p><p class="note">B는 모노팀브럴 모드와 Only A 콤비에서는 꺼져 있어요.</p>` + SRC },
    { t: '버튼 지도', k: '음색은 흰 글씨 메뉴에서 만들고, 설정과 관리는 주황 글씨 메뉴에서 해요.',
      h: panel({ OSC: '', FILTER: '', ENV: '', LFO: '', MATRIX: '', ARP: '', FX: '' }, '섹션 버튼 7개와 그 아래 주황 글씨') + map + `<p class="note">기기에 인쇄된 주황 글씨 그대로예요. DRIVE는 MIXER 화면에서 Alt를 눌러도 보여요.</p>`,
      c: ['OSC를 길게 눌러 MIXER를 열어봤다', 'ARP를 길게 눌러 SYSTEM을 열어봤다'] },
    { t: 'Alt 화면: 짝이 되는 화면으로 잠깐 다녀오기', k: 'Alt를 누르고 있는 동안만 짝 화면이 보이고, 떼면 돌아와요.',
      h: panel({ NO: '누른 채' }, 'Alt/No를 누르고 있는 동안') + `<table class="tbl"><thead><tr><th>지금 화면</th><th>${g.alt} 보이는 화면</th></tr></thead><tbody>
<tr><td>OSC1~3</td><td>MIXER</td></tr><tr><td>MIXER</td><td>DRIVE</td></tr><tr><td>DRIVE</td><td>MIXER</td></tr>
<tr><td>FILTER 주 화면</td><td>ENV2 (필터 엔벨로프)</td></tr><tr><td>FILTER 보조 화면</td><td>OSC3</td></tr>
<tr><td>MATRIX 줄</td><td>그 줄의 소스 화면 (ENV, LFO, Lag, Mult)</td></tr>
<tr><td>ARP 주 화면</td><td>P02 (아르페지오 켜기·래치·템포)</td></tr><tr><td>ARP 패턴</td><td>P03</td></tr>
<tr><td>FX</td><td>P04 (코러스, EQ)</td></tr><tr><td>내장 키보드 설정</td><td>코드와 Expand</td></tr></tbody></table>` + SRC,
      c: ['필터 화면에서 Alt를 누른 채 ENV2 값을 바꿔봤다'] },
    { t: '퀵 에디트: 전원을 켜면 나오는 화면', k: 'A나 B를 탭하면 프로그램 이름과 번호가 보여요. 엔코더 네 개가 바로 값을 돌려요.',
      h: panel({ A: '탭', E1: 'a1', E2: 'r1', E3: 'dlv', E4: 'rlv' }, '퀵 에디트') + lcd('P101 INIT', '  a1  r1 dlv rlv', ['ENV1 어택', 'ENV1 릴리즈', '딜레이 양', '리버브 양'], '매뉴얼의 화면 예. 아래 줄은 기본 배정이에요') + `<ul><li>전원을 켜면 이 화면이 나와요. 위 줄에 프로그램 이름과 번호가 있고, 아르페지에이터가 켜져 있으면 그 상태도 보여요.</li><li>기본으로 엔코더 1은 <b>a1</b>(ENV1 어택), 2는 <b>r1</b>(ENV1 릴리즈), 3은 <b>dlv</b>(딜레이로 보내는 양), 4는 <b>rlv</b>(리버브로 보내는 양)예요.</li><li>이 네 칸은 프로그램마다 P12·P13에서, 또는 기기 전체로 S16·S17에서 바꿀 수 있어요.</li><li>다른 화면에서 돌아오려면 A나 B를 탭해요.</li></ul>` + SRC,
      c: ['A를 탭해 퀵 에디트 화면을 봤다', '엔코더 1로 a1을 바꿔 소리가 커지는 시간이 달라지는 걸 들었다'] },
    { t: '노브 F·Q·M', k: 'F와 Q는 어느 화면에서든 컷오프와 레조넌스를 바로 움직여요.',
      h: panel({ F: '돌리기', Q: '돌리기', M: '' }, '실시간 노브') + `<ul><li><b>F:</b> 컷오프, <b>Q:</b> 레조넌스, <b>M:</b> 매트릭스의 "mod knob" 소스. M은 매트릭스에 연결돼 있어야 효과가 나요.</li><li>프로그램을 불러온 직후에는 노브를 돌리기 전까지 저장된 값이 유지돼요.</li><li>SYSTEM <b>S14</b>(POT MODE): <b>Jump</b>는 돌리는 순간 노브 위치로 값이 뛰고, <b>Scale</b>은 저장된 값에서부터 부드럽게 이어져요.</li><li>노브가 맡는 파라미터는 프로그램별(P11) 또는 전체(S15)로 바꿀 수 있어요.</li></ul>` + SRC }
  ] },
  { g: 'MM2 본체 조작', n: '소리 내기와 음색 관리', s: [
    { t: '건반 없이 소리 내기: 내장 키보드', k: 'A+B/Yes를 탭하면 OSC~FX 버튼 7개가 건반이 돼요.',
      h: panel({ YES: '탭', OSC: '', FILTER: '', ENV: '', LFO: '', MATRIX: '', ARP: '', FX: '' }, '내장 키보드') + lcd('C   maj off  +0', '', ['루트 음', '스케일', '코드', '옥타브'], '내장 키보드 설정에서 엔코더가 하는 일 (화면 글자는 예시)') + `<ul><li><b>A+B/Yes 탭:</b> 키보드 설정 화면이 보이면서 건반이 돼요. 다시 탭하면 끝나요.</li><li><b>Alt/No 탭:</b> 지금 편집 화면은 그대로 두고 버튼만 건반이 돼요. 값을 바꾸면서 소리를 들을 때 좋아요.</li><li>버튼 7개는 고른 스케일의 일곱 음이에요. 코드를 고르면 버튼 하나로 화음이 나요.</li><li>소리가 안 나면 SYSTEM <b>S18</b>(Int MIDI KBD)이 on인지, 보이스 모드(V01)가 Modern이나 Vintage인지 보세요.</li></ul>` + SRC,
      c: ['내장 키보드로 일곱 음을 눌러봤다', 'Alt/No로 편집 화면을 유지한 채 소리를 냈다'] },
    { t: '프리셋 불러오기', k: 'A를 두 번 탭하고 엔코더 4로 고른 뒤 Yes.',
      h: panel({ A: '두 번 탭', E1: '분류', E3: '10칸씩', E4: '1칸씩', YES: '확정' }, '불러오기') + lcd('A:OctaBass  P012', '', [], '불러오기 화면의 예') + `<ol><li><b>A</b>를 ${g.dbl}해요.</li><li><b>엔코더 4</b>로 한 칸씩, <b>엔코더 3</b>으로 10칸씩 넘겨요. <b>엔코더 1</b>은 분류(flt) 필터예요.</li><li>고르는 동안 건반이나 OSC~FX 버튼으로 미리 들어볼 수 있어요.</li><li><b>Yes</b>로 확정, <b>No</b>로 원래 소리로 돌아가요.</li></ol>` + SRC,
      c: ['프리셋을 불러오고 No로 되돌려봤다'] },
    { t: '저장하기', k: 'A를 길게 누르고, 엔코더 4로 저장할 칸을 확인한 뒤 Yes.',
      h: panel({ A: '길게', E1: '글자 위치', E2: '글자', E3: '무작위', E4: '저장 칸', YES: '확정' }, '저장') + lcd('[S]tarDust  SAVE', '', [], '저장 화면의 예. 괄호가 지금 고치는 글자예요.') + `<ol><li>A를 탭해 퀵 에디트로 돌아간 뒤 <b>A</b>를 ${g.hold} 눌러요.</li><li>엔코더 1로 글자 위치, 2로 글자, 3으로 무작위 이름, <b>4로 저장할 칸</b>을 골라요.</li><li><b>Yes</b>로 저장, <b>No</b>로 취소해요. 고른 칸의 원래 음색은 덮어써져요.</li></ol><p class="note">공장 음색은 P000~P119에 있어요. 연습용은 P120 이후의 빈 칸에 저장하면 안전해요.</p>` + SRC,
      c: ['빈 칸에 이름을 붙여 저장했다'] },
    { t: '처음부터 만들기: 초기화', k: 'FX를 길게 눌러 UTILITY의 U01에서 Yes를 길게.',
      h: panel({ FX: '길게', E1: 'U01', YES: '길게' }, '초기화') + `<ol><li><b>FX</b>를 ${g.hold} 눌러 UTILITY를 열어요.</li><li>엔코더 1로 <b>U01</b>(Init Current)을 골라요.</li><li><b>Yes</b>를 ${g.hold} 누르면 지금 편집 중인 프로그램이 기본 소리가 돼요.</li></ol><p>저장하지 않은 편집은 사라져요. 저장된 칸은 바뀌지 않아요.</p>` + SRC,
      c: ['U01로 초기화했다'] },
    { t: '조심할 것: 퀵 로드', k: '퀵 에디트에서 No나 Yes를 길게 누르면 확인 없이 옆 프로그램이 불려와요.',
      h: panel({ NO: '길게 = 이전', YES: '길게 = 다음' }, '퀵 로드') + `<ul><li>퀵 에디트 화면에서 <b>No를 길게</b> 누르면 이전, <b>Yes를 길게</b> 누르면 다음 프로그램을 바로 불러와요.</li><li><b>확인도 되돌리기도 없어요.</b> 저장하지 않은 편집이 사라져요.</li><li>공연 중 음색 넘기기에는 편하지만, 음색을 만들 때는 저장을 먼저 하세요.</li></ul>` + SRC }
  ] },
  { g: 'MM2 본체 조작', n: '음색 만들기', s: [
    { t: '오실레이터 화면', k: 'OSC를 탭할 때마다 OSC1 → 2 → 3. 네 칸은 알고리즘, shp, coa, fin이에요.',
      h: panel({ OSC: '탭' }) + lcd('OSC1 shp coa fin', 'Saw   52  +0  -5', ['알고리즘(파형)', 'shp 모양', 'coa 반음', 'fin 센트']) + `<p>위 줄의 짧은 글자가 아래 값의 이름이에요. 뜻을 먼저 읽고 나서 돌려요.</p><table class="tbl wrap mean"><thead><tr><th>화면 글자</th><th>원래 말</th><th>무슨 뜻</th></tr></thead><tbody>
<tr><td>아래 줄 왼쪽</td><td>Algorithm</td><td>오실레이터가 내는 소리의 종류예요. Saw는 톱니, Squr는 사각이에요.</td></tr>
<tr><td>shp</td><td>Shape</td><td>고른 종류 안에서 파형의 모양을 바꾸는 칸이에요. 0~127. FM 종류에서는 FM의 양, 웨이브테이블에서는 읽는 위치예요.</td></tr>
<tr><td>coa</td><td>Coarse</td><td>음높이를 반음 단위로 옮겨요. 반음은 바로 옆 건반까지의 거리예요. +12면 한 옥타브 위, −12면 한 옥타브 아래. 범위는 −24~+24예요.</td></tr>
<tr><td>fin</td><td>Fine</td><td>음높이를 센트 단위로 아주 조금 옮겨요. 센트는 반음을 100으로 나눈 단위예요. 범위는 −25~+25. 두 오실레이터를 살짝 어긋나게 해서 소리를 두껍게 만들 때 써요.</td></tr></tbody></table>
<ul><li><b>알고리즘:</b> Sine, SinF, SinH, TrPs, TrSw, TrSq, Saw, Sup1, Sup2, SwHs, Squr, SqHs</li><li>OSC1에만: <b>fmSi, fmTr, fmSw, fmSq</b> (FM). OSC2·3에만: <b>WT01~WT48</b> (웨이브테이블)</li><li>종류마다 shp가 하는 일의 자세한 표는 다음 장 <b>화면 글자 뜻</b>에 있어요.</li></ul>` + SRC,
      c: ['OSC 화면의 shp, coa, fin이 무슨 뜻인지 말할 수 있다', 'OSC1을 Saw로, OSC2를 Saw + fin +10으로 맞췄다'] },
    { t: '믹서와 드라이브', k: 'OSC를 길게 눌러 MIXER. 레벨이 0인 오실레이터는 들리지 않아요.',
      h: panel({ OSC: '길게' }) + lcd('MIX1 mx2 mx3 nze', ' 84   65   0  25', ['OSC1 음량', 'OSC2 음량', 'OSC3 음량', '노이즈']) + `<table class="tbl wrap mean"><thead><tr><th>화면 글자</th><th>원래 말</th><th>무슨 뜻</th></tr></thead><tbody>
<tr><td>MIX1</td><td>Mix 1</td><td>OSC1의 음량이에요. 0~127. 0이면 OSC1이 안 들려요.</td></tr>
<tr><td>mx2</td><td>Mix 2</td><td>OSC2의 음량이에요. OSC2 화면에서 파형을 골라도 mx2가 0이면 안 들려요.</td></tr>
<tr><td>mx3</td><td>Mix 3</td><td>OSC3의 음량이에요.</td></tr>
<tr><td>nze</td><td>Noise</td><td>화이트 노이즈의 음량이에요. 음높이 없이 "쉬" 하는 소리예요.</td></tr></tbody></table>
<p>FILTER를 ${g.hold} 누르거나, MIXER에서 ${g.alt} DRIVE가 보여요.</p>` + lcd('         drv mix', '          32  +3', ['', '', 'drv 드라이브', 'mix 출력']) + `<table class="tbl wrap mean"><thead><tr><th>화면 글자</th><th>원래 말</th><th>무슨 뜻</th></tr></thead><tbody>
<tr><td>drv</td><td>Drive</td><td>소리를 일부러 찌그러뜨려 거칠고 두껍게 하는 양이에요. off, 1~127.</td></tr>
<tr><td>mix</td><td>Program volume</td><td>이 프로그램의 출력 음량이에요. −24~+24. 너무 올리면 출력에서 찌그러질 수 있어요. 믹서의 MIX1과는 다른 값이에요.</td></tr></tbody></table>` + SRC,
      c: ['mx2를 올려 OSC2가 섞이는 걸 들었다'] },
    { t: '필터', k: 'FILTER 주 화면은 종류·cut·res·env, 보조 화면은 응답·kbd·fm3이에요.',
      h: panel({ FILTER: '탭', F: '', Q: '' }) + lcd('FLTR cut res env', 'LP2  100  32 +12', ['종류', 'cut 0~255', 'res 0~127', 'env −99~+99']) + `<table class="tbl wrap mean"><thead><tr><th>화면 글자</th><th>원래 말</th><th>무슨 뜻</th></tr></thead><tbody>
<tr><td>LP2 같은 종류</td><td>Filter type</td><td>무엇을 통과시키는지예요. LP는 로우패스(높은 쪽을 깎음), HP는 하이패스, BP는 밴드패스, Not는 노치, Pha는 페이저예요. LP 뒤 숫자가 클수록 더 가파르게 깎아요.</td></tr>
<tr><td>cut</td><td>Cutoff</td><td>컷오프예요. 필터가 깎기 시작하는 높이예요. 로우패스에서 내리면 어두워져요. 노브 F도 기본 배정에서는 이 값을 돌려요.</td></tr>
<tr><td>res</td><td>Resonance</td><td>레조넌스예요. 컷오프 바로 그 높이를 강조해요. 올리면 "뾰옹" 하는 울림이 생겨요. 노브 Q도 기본 배정에서는 이 값을 돌려요.</td></tr>
<tr><td>env</td><td>Envelope amount</td><td>ENV2가 컷오프를 움직이는 양이에요. +면 누를 때마다 필터가 열렸다 닫히고, 0이면 ENV2를 바꿔도 필터는 그대로예요. 주 화면에서 ${g.alt} ENV2가 바로 보여요.</td></tr></tbody></table>` + lcd('FLTR     kbd fm3', 'MM2       34  15', ['응답 MM2/VNT', '', 'kbd 키 트래킹', 'fm3 OSC3 FM'], 'FILTER를 한 번 더 탭하면 보조 화면') + `<table class="tbl wrap mean"><thead><tr><th>화면 글자</th><th>원래 말</th><th>무슨 뜻</th></tr></thead><tbody>
<tr><td>MM2 / VNT</td><td>Response / Vintage</td><td>필터의 성격이에요. MM2는 레조넌스를 올려도 저음이 유지되게 보정하고, VNT(빈티지)는 절반만 보정해요.</td></tr>
<tr><td>kbd</td><td>Keyboard tracking</td><td>높은 건반을 칠수록 컷오프도 따라 올라가게 하는 정도예요. 0~100%.</td></tr>
<tr><td>fm3</td><td>Filter FM</td><td>OSC3가 컷오프를 아주 빠르게 흔드는 양이에요. 올리면 거칠고 지글거려요.</td></tr></tbody></table>` + SRC,
      c: ['cut, res, env가 무슨 뜻인지 말할 수 있다', 'LP2에서 cut을 내리며 어두워지는 걸 들었다', 'env를 +60으로 올리고 Alt로 ENV2를 짧게 만들어 "뽀옹" 소리를 냈다'] },
    { t: '엔벨로프와 보이스', k: 'ENV1은 음량, ENV2는 필터, ENV3은 자유. ENV를 길게 누르면 VOICE예요.',
      h: panel({ ENV: '탭 / 길게' }) + lcd('ADSR3       ENV3', ' 42   64  32  32', ['A 어택', 'D 디케이', 'S 서스테인', 'R 릴리즈'], '엔벨로프 화면의 예 (값은 0~127)') + `<table class="tbl wrap mean"><thead><tr><th>화면 글자</th><th>원래 말</th><th>무슨 뜻</th></tr></thead><tbody>
<tr><td>A</td><td>Attack</td><td>건반을 누른 뒤 소리가 최대까지 올라가는 시간이에요.</td></tr>
<tr><td>D</td><td>Decay</td><td>최대에서 서스테인 높이까지 내려가는 시간이에요.</td></tr>
<tr><td>S</td><td>Sustain</td><td>건반을 누르고 있는 동안 유지되는 높이예요. 이 칸만 시간이 아니라 크기예요.</td></tr>
<tr><td>R</td><td>Release</td><td>손을 뗀 뒤 소리가 사라지는 시간이에요.</td></tr></tbody></table>
<p>ENV를 ${g.hold} 누르면 VOICE 메뉴예요. 엔코더 1로 쪽을 넘겨요.</p><table class="tbl wrap mean"><thead><tr><th>쪽</th><th>화면 글자</th><th>무슨 뜻</th></tr></thead><tbody>
<tr><td>V01</td><td>assign, uni</td><td>assign은 보이스를 어떻게 나눌지(Modern, Vintage, Mono, Legato)예요. uni는 유니즌, 건반 하나에 보이스를 몇 개 겹칠지(1, 2, 3, 6)예요.</td></tr>
<tr><td>V02</td><td>pansprd, gld</td><td>pansprd는 좌우로 펴는 양이에요. gld는 글라이드, 음과 음 사이에서 음높이가 미끄러지는 시간이에요.</td></tr>
<tr><td>V03</td><td>vce, osc</td><td>vce는 보이스끼리의 음높이 어긋남, osc는 칠 때마다 OSC2·3이 조금씩 어긋나는 양이에요.</td></tr>
<tr><td>V04</td><td>dwn, up</td><td>피치 벤드 휠을 내리거나 올렸을 때 몇 반음 움직이는지예요.</td></tr>
<tr><td>V05</td><td>vca, flt</td><td>건반 세기가 음량(vca)과 필터 엔벨로프 양(flt)에 미치는 정도예요.</td></tr>
<tr><td>V06</td><td>env1 2 3</td><td>엔벨로프 리셋. on이면 새로 칠 때 0에서 다시 시작해요.</td></tr>
<tr><td>V07</td><td>Phase Reset</td><td>오실레이터 위상 리셋. on이면 칠 때마다 파형이 같은 지점에서 출발해요.</td></tr></tbody></table>
<p class="note">유니즌을 올리면 동시에 낼 수 있는 음 수가 줄어요. 유니즌 6이면 한 음색일 때 2음이에요.</p>` + SRC,
      c: ['A, D, S, R과 uni, gld가 무슨 뜻인지 말할 수 있다', 'V01에서 Legato로 바꾸고 gld를 올려 미끄러지는 리드를 쳐봤다'] },
    { t: 'LFO와 매트릭스', k: 'LFO는 매트릭스에 연결해야 들려요. 한 줄 = 소스 하나 → 목적지 하나 × 양.',
      h: panel({ MATRIX: '탭', LFO: '' }) + lcd('M01 Src:lfo1*whl', 'Dst:ptch Amt: +8', ['줄 M01~M12', '목적지 Dst', '소스 Src', '양 −99~+99']) + lcd('LFO1 wav spd mod', 'bi sin    48 vce', ['wav 파형', 'wav 파형', 'spd 속도', 'mod 모드']) + `<table class="tbl wrap mean"><thead><tr><th>화면 글자</th><th>원래 말</th><th>무슨 뜻</th></tr></thead><tbody>
<tr><td>wav</td><td>Waveform</td><td>LFO가 흔드는 모양이에요. 앞의 bi는 원래 값의 위아래, uni는 한쪽으로만 움직여요.</td></tr>
<tr><td>spd</td><td>Speed</td><td>흔드는 속도예요. 127 위로 올리면 /4, /8 같은 템포 싱크 값이 돼요.</td></tr>
<tr><td>mod</td><td>Mode</td><td>LFO가 언제 시작하는지예요. vce 음마다 따로, one 한 번만, key 칠 때마다 처음부터, fre 계속 돎.</td></tr>
<tr><td>Src</td><td>Source</td><td>움직이는 쪽이에요. lfo1, env3, modwheel 같은 이름이에요.</td></tr>
<tr><td>Dst</td><td>Destination</td><td>움직여질 값이에요. ptch는 음높이, cuto는 컷오프, vca는 음량이에요.</td></tr>
<tr><td>Amt</td><td>Amount</td><td>움직이는 양과 방향이에요. −99~+99. 0이면 연결이 없는 것과 같아요.</td></tr></tbody></table>
<p>매뉴얼에 나오는 기본 레시피예요.</p><table class="tbl"><thead><tr><th>효과</th><th>LFO 파형</th><th>매트릭스</th></tr></thead><tbody>
<tr><td>비브라토</td><td>bi sin</td><td>lfo1 → ptch, 작은 + 값</td></tr>
<tr><td>필터 움직임</td><td>uni ad_A</td><td>lfo1 → cuto, + 값 (컷오프는 낮게)</td></tr>
<tr><td>트레몰로</td><td>uni ad_A, 모드 vce</td><td>lfo1 → vca, <b>− 값</b></td></tr></tbody></table>
<ul><li>매트릭스 줄에서 ${g.alt} 그 줄의 소스(LFO, ENV 등) 화면이 보여요.</li><li>MATRIX를 다시 탭하면 연산자(Lag, Mult1, Mult2), 한 번 더 탭하면 모드 노브 화면이에요.</li><li><b>lfo1*whl</b>처럼 *가 붙은 소스는 "LFO1 × 모드휠"이에요. 휠을 올릴 때만 비브라토가 걸려요. knb는 M 노브예요.</li></ul>` + SRC,
      c: ['Src, Dst, Amt가 무슨 뜻인지 말할 수 있다', 'M01에 lfo1 → ptch로 비브라토를 만들었다', 'M02에 lfo2 → cuto로 필터 움직임을 만들었다'] },
    { t: '이펙트', k: 'FX를 탭하면 딜레이, 한 번 더 탭하면 리버브. Alt를 누르면 코러스와 EQ.',
      h: panel({ FX: '탭' }) + lcd('DLAY tim fbk lvl', 'dig   64  40  30', ['종류', 'tim 시간', 'fbk 피드백', 'lvl 음량'], '값은 예시') + lcd('REVB dcy mod lvl', '      70  20  25', ['', 'dcy 길이', 'mod 흔들림', 'lvl 음량'], '값은 예시') + `<table class="tbl wrap mean"><thead><tr><th>화면 글자</th><th>원래 말</th><th>무슨 뜻</th></tr></thead><tbody>
<tr><td>tim</td><td>Time</td><td>메아리가 돌아오는 간격이에요. 127 위로 올리면 /8, /4 같은 템포 싱크가 돼요. 싱크 최대 길이는 1초예요.</td></tr>
<tr><td>fbk</td><td>Feedback</td><td>메아리를 다시 딜레이에 넣는 양이에요. 올릴수록 여러 번 되풀이돼요.</td></tr>
<tr><td>lvl</td><td>Level</td><td>딜레이나 리버브로 보내는 양이에요. 0이면 그 이펙트가 안 들려요.</td></tr>
<tr><td>dcy</td><td>Decay</td><td>리버브 울림이 사라지는 시간이에요. 작으면 작은 방, 크면 큰 홀 같아요.</td></tr>
<tr><td>mod</td><td>Modulation</td><td>리버브 울림 안에서 음높이를 살짝 흔드는 양이에요. LFO 화면의 mod(모드)와는 다른 글자예요.</td></tr>
<tr><td>cho</td><td>Chorus</td><td>P04의 코러스예요. off, 1, 2, 1+2.</td></tr>
<tr><td>eq</td><td>EQ</td><td>P04의 톤 조절이에요. −는 고음 깎기, +는 저음 깎기, 0은 안 걸림.</td></tr></tbody></table>
<ul><li><b>딜레이 종류:</b> dig(깨끗한 메아리), lpf1, lpf2(반복할수록 어두워짐), mod1, mod2(흔들림), pp1, pp2(좌우 핑퐁)</li><li>FX 화면에서 ${g.alt} P04가 보여요.</li></ul>` + SRC,
      c: ['tim, fbk, lvl, dcy가 무슨 뜻인지 말할 수 있다', '딜레이를 템포 싱크(/8.)로 맞춰봤다'] },
    { t: '아르페지에이터', k: 'ARP 화면에서 Alt를 누른 채 P02에서 켜요.',
      h: panel({ ARP: '탭' }) + lcd('ARPG gte oct spd', 'up    64   1 /16', ['방식', 'gte 길이', 'oct 옥타브', 'spd 속도'], '값은 예시') + `<table class="tbl wrap mean"><thead><tr><th>화면 글자</th><th>원래 말</th><th>무슨 뜻</th></tr></thead><tbody>
<tr><td>up 같은 방식</td><td>Direction</td><td>음을 어떤 순서로 낼지예요. up은 낮은 음에서 높은 음으로, dwn은 반대, rnd는 아무 순서, asp는 친 순서예요.</td></tr>
<tr><td>gte</td><td>Gate</td><td>한 음을 한 칸 길이 중 얼마 동안 울릴지예요. 낮으면 톡톡 끊기고, 높으면 다음 음까지 이어져요.</td></tr>
<tr><td>oct</td><td>Octaves</td><td>누른 음들을 몇 옥타브 위까지 더 되풀이할지예요. 0~3.</td></tr>
<tr><td>spd</td><td>Speed</td><td>한 칸의 길이예요. /16이면 16분음표마다 다음 음이 나요.</td></tr>
<tr><td>arp</td><td>Arp on/off</td><td>P02의 켜기 스위치예요. off면 ARP 화면 값을 바꿔도 자동 연주가 시작되지 않아요.</td></tr>
<tr><td>lat</td><td>Latch</td><td>래치. 켜면 건반에서 손을 떼도 계속 연주해요.</td></tr>
<tr><td>bpm</td><td>Beats per minute</td><td>1분에 몇 박인지예요. 아르페지오 빠르기가 이 템포를 따라요.</td></tr></tbody></table>
<ul><li>켜고 끄기, 래치, 템포는 ARP 주 화면에서 ${g.alt} P02에 있어요.</li><li>ARP를 한 번 더 탭하면 16스텝 패턴 화면이에요. 스텝마다 모듈레이션 값과 음 동작을 정해요.</li></ul>` + SRC }
    ,{ t: '따라 하기: 본체만으로 리드 음색 하나 만들기', k: '초기화 → OSC → MIXER → FILTER → ENV → MATRIX → FX → 저장. 단계마다 만지는 글자의 뜻을 먼저 적었어요.',
      h: `<ol>
<li><b>초기화:</b> FX ${g.hold} → 엔코더 1로 U01 → Yes ${g.hold}. U01은 Init Current, 지금 편집 중인 소리를 기본 소리로 되돌리는 기능이에요.</li>
<li><b>소리 낼 준비:</b> Alt/No를 ${g.tap}하면 OSC~FX 버튼이 건반이 돼요. 값을 바꿀 때는 Alt/No를 다시 탭해요. (외부 건반이 있으면 이 단계는 건너뛰어요.)</li>
<li><b>OSC1:</b> OSC ${g.tap} → 엔코더 1로 Saw. Saw는 톱니파, 밝은 리드의 기본 재료예요.</li>
<li><b>OSC2:</b> OSC를 한 번 더 ${g.tap} → 엔코더 1로 Saw, 엔코더 4를 +10. 엔코더 4의 이름은 <b>fin</b>(Fine)이고, 음높이를 센트 단위로 아주 조금 옮기는 칸이에요. +10이면 OSC2가 OSC1보다 10센트 높아서, 둘이 같이 울릴 때 "우웅" 출렁이며 두꺼워져요.</li>
<li><b>MIXER:</b> OSC ${g.hold} → 엔코더 2를 90 근처로. 엔코더 2의 이름은 <b>mx2</b>이고, OSC2의 음량이에요. 0이면 OSC2는 안 들려요.</li>
<li><b>FILTER:</b> FILTER ${g.tap} → 엔코더 1로 LP2, 엔코더 2를 200, 엔코더 3을 15. LP2는 높은 쪽을 깎는 로우패스예요. 엔코더 2는 <b>cut</b>(컷오프, 깎기 시작하는 높이), 엔코더 3은 <b>res</b>(레조넌스, 컷오프 근처를 강조하는 양)예요.</li>
<li><b>ENV1:</b> ENV ${g.tap} → A 0, D 64, S 115, R 15. A는 커지는 시간, D는 내려가는 시간, S는 누르는 동안의 높이, R은 손을 뗀 뒤 남는 시간이에요.</li>
<li><b>모노와 글라이드:</b> ENV ${g.hold} → V01에서 엔코더 3으로 Legato → 엔코더 1로 V02 → 엔코더 4를 15. Legato는 한 번에 한 음만 내고 이어 치면 부드럽게 넘어가는 방식이에요. 엔코더 4의 이름은 <b>gld</b>(Glide)이고, 음높이가 미끄러지는 시간이에요.</li>
<li><b>비브라토:</b> MATRIX ${g.tap} → M01에서 엔코더 3으로 Src lfo1*whl, 엔코더 2로 Dst ptch, 엔코더 4로 Amt +8. Src는 움직이는 쪽, Dst는 움직여질 값, Amt는 양이에요. lfo1*whl은 "LFO1 × 모드휠", ptch는 음높이라서, 휠을 올리면 음높이가 가늘게 떨려요.</li>
<li><b>딜레이:</b> FX ${g.tap} → 엔코더 4를 25, 엔코더 3을 30. 엔코더 4는 <b>lvl</b>(보내는 양), 엔코더 3은 <b>fbk</b>(메아리를 다시 넣는 양)예요. FX를 한 번 더 탭 → 리버브 lvl 15. 리버브의 lvl은 울림으로 보내는 양이에요.</li>
<li><b>밝기 맞추기:</b> 소리를 내면서 노브 F를 돌려 정해요. F는 기본 배정에서 cut(컷오프)을 돌려요.</li>
<li><b>저장:</b> A ${g.tap} → A ${g.hold} → 엔코더 4로 빈 칸(P120 이후) → Yes.</li></ol>` + panel({ FX: '1', OSC: '3~5', FILTER: '6', ENV: '7~8', MATRIX: '9', A: '12' }, '누르는 순서') + `<p class="note">숫자는 범위 안에서 고른 출발 값이에요. 기기에서 소리를 들으면서 맞추세요. 각 화면의 글자 뜻과 돌려 보는 순서는 앞의 화면 장에 다 있어요.</p>`,
      c: ['순서대로 따라 해서 리드 음색을 만들고 저장했다'] }
  ] },
  { g: 'MM2 본체 조작', n: '합주 준비와 백업', s: [
    { t: 'SYSTEM에서 꼭 볼 것', k: 'ARP를 길게 눌러 SYSTEM. 바꾼 뒤 ARP를 다시 길게 눌러 저장해요.',
      h: panel({ ARP: '길게', E1: '쪽', E4: '값' }) + `<table class="tbl"><tbody>
<tr><td>S01</td><td>모드: monotimbral / bitimbral / combi</td></tr>
<tr><td>S02</td><td>MIDI 채널 1~15 또는 MPE</td></tr>
<tr><td>S03</td><td>MIDI Feedbck: Off / CC / NRPN / NRPN + SysEx (본체 조작을 USB로 내보내기, 기본 Off)</td></tr>
<tr><td>S04</td><td>클럭: int / mid / usb</td></tr>
<tr><td>S10</td><td>오디오 출력: stereo (A+B) / mono (A:L, B:R)</td></tr>
<tr><td>S11</td><td>마스터 튠 432~445Hz</td></tr>
<tr><td>S12</td><td>화면 대비</td></tr>
<tr><td>S13</td><td>"길게" 인정 시간 200~500ms</td></tr>
<tr><td>S14</td><td>노브 반응: Jump / Scale</td></tr>
<tr><td>S18</td><td>내장 키보드 on / off</td></tr></tbody></table>
<ul><li>SYSTEM 설정은 <b>ARP를 다시 길게</b> 누르면 저장돼요. 본체에서 프로그램을 불러올 때도 같이 저장돼요.</li><li>펌웨어를 올리면 SYSTEM 설정이 기본값으로 돌아가요. S01, S02, S10을 다시 확인하세요.</li><li>S10을 mono (A:L, B:R)로 두고 케이블 한쪽만 쓰면 음색 하나가 안 들려요.</li></ul>` + SRC,
      c: ['S02의 MIDI 채널을 내 건반과 맞췄다', 'S10이 stereo (A+B)인지 확인했다'] },
    { t: '콤비: 건반 나누기와 겹치기', k: 'S01을 combi로 바꾸고, MATRIX를 길게 눌러 C01에서 splitAB를 골라요.',
      h: panel({ MATRIX: '길게', E3: 'mode', E4: 'spl' }) + `<div class="kbsplit"><div>A<small>스플릿 음보다 아래</small></div><div>B<small>스플릿 음부터 위</small></div></div><table class="tbl"><tbody>
<tr><td>C01</td><td>mode: only A / stackAB(겹치기) / splitAB(나누기) / multiAB(채널 나누기), <b>spl</b> 스플릿 음</td></tr>
<tr><td>C02</td><td>A 음량(엔코더 3), B 음량(엔코더 4)</td></tr>
<tr><td>C03</td><td>A·B 옥타브 이동 (±2)</td></tr><tr><td>C04</td><td>템포</td></tr>
<tr><td>C05~C08</td><td>피치 벤드, 모드휠, 애프터터치, 서스테인 페달을 A+B / A / B 중 어디에 보낼지</td></tr></tbody></table>
<ol><li>ARP 길게 → S01을 <b>combi</b>로. 이때 저장 안 한 편집은 사라지니 먼저 저장하세요.</li><li>A를 두 번 탭해 왼손 음색, B를 두 번 탭해 리드 음색을 불러와요.</li><li>MATRIX 길게 → C01에서 splitAB와 스플릿 음을 정해요.</li><li>C02에서 두 음색 음량을 맞춰요.</li><li><b>A를 길게</b> → 이름 → Yes → 엔코더 4로 콤비 칸 → Yes로 저장해요. 콤비 설정과 두 프로그램이 함께 저장돼요.</li><li>불러올 때는 <b>A+B/Yes를 두 번 탭</b>해요.</li></ol>` + SRC,
      c: ['splitAB 콤비를 만들어 저장했다', '저장한 콤비를 다시 불러왔다'] },
    { t: '백업과 초기화', k: '큰 변경 전에는 U03으로 프로그램을 컴퓨터에 보내 두세요.',
      h: panel({ FX: '길게', E1: 'U01~U05', YES: '길게' }) + `<table class="tbl"><tbody>
<tr><td>U01</td><td>Init Current: 편집 중인 프로그램 초기화</td></tr>
<tr><td>U02</td><td>Dump Current: 편집 중인 프로그램을 USB MIDI SysEx로 보내기</td></tr>
<tr><td>U03</td><td>Dump Several: 범위를 정해 여러 프로그램 보내기</td></tr>
<tr><td>U04</td><td>Import Pgms: 컴퓨터에서 보낸 프로그램 받기 (시작 칸 지정)</td></tr>
<tr><td>U05</td><td>Init System: SYSTEM 설정만 기본값으로</td></tr></tbody></table>
<ul><li>U02~U04는 컴퓨터의 SysEx 프로그램과 함께 써요. 화면의 "Done"은 컴퓨터가 받았다는 확인이 아니에요.</li><li><b>공장 초기화</b>(전원을 켤 때 A + B + Yes)는 확인 없이 모든 프로그램과 콤비를 지워요. 설정만 되돌리려면 U05를 쓰세요.</li><li>펌웨어를 올리기 전에는 프로그램과 콤비를 먼저 백업하라고 매뉴얼이 안내해요.</li></ul>` + SRC,
      c: ['내 음색을 백업하는 방법을 정했다'] }
  ] },
  // ---------------- 쓰다가 물어본 것: 질문이 생길 때마다 이 장 끝에 쪽을 하나씩 더해요 ----------------
  { g: 'MM2 본체 조작', n: '쓰다가 물어본 것', s: [
    { t: 'VOICE의 uni 숫자를 올리면?', k: '건반 하나에 보이스를 여러 개 겹쳐서 내요. 소리는 두꺼워지고, 동시에 낼 수 있는 음 수는 줄어요.',
      h: panel({ ENV: '길게', E1: 'V01', E4: 'uni' }) + lcd('V01   assign uni', 'VOIC  Modern   1', ['쪽 V01', '3과 같음', 'assign 모드', 'uni']) + `<p><b>보이스</b>는 MM2 안에서 소리를 내는 한 벌(오실레이터 3개 + 필터 + 앰프)이고, 모두 12개 있어요. <b>uni</b>(유니즌)는 건반 하나를 눌렀을 때 그 보이스를 몇 개 겹쳐 쓸지 정하는 숫자예요. 고를 수 있는 값은 1, 2, 3, 6이에요.</p>` + figUni + `<table class="tbl"><thead><tr><th>uni</th><th>음색 하나만 쓸 때</th><th>A와 B를 같이 쓸 때 (콤비)</th></tr></thead><tbody>
<tr><td>1</td><td>12음</td><td>6음</td></tr><tr><td>2</td><td>6음</td><td>3음</td></tr><tr><td>3</td><td>4음</td><td>2음</td></tr><tr><td>6</td><td>2음</td><td>1음</td></tr></tbody></table>
<ul><li><b>두꺼워지는 이유:</b> 겹친 보이스들이 서로 조금씩 다른 음높이로 울려서예요. 그 어긋남의 양은 <b>V03의 vce</b>(보이스 디튠)가 정해요. vce가 0이면 보이스 디튠이 꺼지니까, uni를 올릴 때는 vce도 같이 확인하세요.</li><li><b>좌우로 넓히기:</b> <b>V02</b>의 팬 스프레드 양을 올리면 겹친 보이스가 좌우로 퍼져요. 모드가 <b>dif</b>면 음마다 자리가 달라지고, <b>bal</b>이면 음 하나가 가운데에 오도록 좌우로 나뉘어요.</li><li><b>음이 끊기는 경우:</b> 보이스를 다 쓰고 있을 때 새 음을 치면 가장 오래된 음이 끊겨요. uni 6으로 화음을 치면 두 음까지만 남아요.</li><li>assign이나 uni를 바꾸는 순간 울리던 음이 끊겨요. 바꾼 뒤 다시 치세요.</li></ul>
<p><b>해보기</b></p><ol><li>ENV를 ${g.hold} 눌러 VOICE로 가고, 엔코더 1로 <b>V01</b>을 골라요.</li><li>엔코더 4로 uni를 1 → 3으로 올리고 같은 음을 쳐서 비교해요.</li><li>엔코더 1로 <b>V03</b>으로 가서 엔코더 3으로 vce를 0, 24, 60으로 바꿔 보며 두께가 어떻게 달라지는지 들어요.</li><li>리드처럼 한 음씩 칠 때는 uni 3이나 6, 화음을 칠 때는 1이나 2가 음이 덜 끊겨요.</li></ol>
<p class="note box">매뉴얼은 유니즌을 Modern, Vintage 모드 기준으로만 설명해요. Mono, Legato에서 uni가 어떻게 동작하는지는 매뉴얼에 없어서 직접 들어서 확인해야 해요.</p>
<p class="note">출처: Audiothingies MicroMonsta 2 User Manual v3.1.1, 7.11.1 V01 Voice mode, 7.11.2 V02, 7.11.3 V03 Detune, 부록 Parameter guide의 Voice unison과 Pan mode.</p>`,
      c: ['uni를 1과 3으로 바꿔 가며 같은 음을 비교했다', 'V03의 vce를 바꿔 두께가 달라지는 걸 들었다'] },
    { t: '매트릭스에 연결해 쓰는 건 뭐고, M 노브는 뭘 조절해요?', k: '매트릭스는 "무엇이 → 무엇을 → 얼마나" 움직일지 잇는 연결판이에요. M 노브는 그 연결판에 꽂아 쓰는 손잡이라서, 연결한 줄이 없으면 돌려도 소리가 안 바뀌어요.',
      h: `<p><b>1. 매트릭스에 연결해서 쓰는 것</b></p><div class="flow"><div>소스 Src<small>움직이는 쪽</small></div><i>→</i><div>양 Amt<small>−99 ~ +99</small></div><i>→</i><div>목적지 Dst<small>움직여지는 값</small></div></div><p>LFO, ENV3, 벨로시티(건반 세기), 애프터터치, 모드휠 같은 것들은 혼자서는 소리를 바꾸지 않아요. 매트릭스에서 "이걸로 저걸 움직여라" 하고 한 줄을 만들어야 효과가 들려요. 줄은 프로그램마다 12개(M01~M12)예요. ENV1(음량)과 ENV2(필터)만 처음부터 연결돼 있어요.</p>` + lcd('M01 Src:lfo1*whl', 'Dst:ptch Amt: +8', ['줄 M01~M12', '목적지 Dst', '소스 Src', '양 Amt'], '매뉴얼의 예: LFO1 × 모드휠 → 음높이. 휠을 올리면 비브라토가 걸려요') + `<table class="tbl wrap"><thead><tr><th>하고 싶은 것</th><th>Src</th><th>Dst</th><th>Amt</th></tr></thead><tbody>
<tr><td>항상 걸리는 비브라토</td><td class="nb">lfo1</td><td class="nb">ptch</td><td>작은 +</td></tr>
<tr><td>필터가 저절로 열렸다 닫히기</td><td class="nb">lfo1</td><td class="nb">cuto</td><td>+</td></tr>
<tr><td>세게 칠수록 밝게</td><td class="nb">velocity</td><td class="nb">cuto</td><td>+</td></tr></tbody></table>
<p>Amt가 0에서 멀수록 많이 움직이고, − 값이면 반대 방향으로 움직여요.</p>
<p><b>2. M 노브가 조절하는 것</b></p>` + panel({ M: '돌리기', MATRIX: '탭' }) + `<p>M은 기본 상태에서 특정 값을 직접 바꾸는 노브가 아니에요. <b>mod knob</b>이라는 소스의 값(0~127)을 바꿔요. 이 소스를 매트릭스에서 어디에 연결했느냐에 따라 M이 하는 일이 정해져요. 그래서 프리셋마다 M을 돌렸을 때 바뀌는 게 다르고, 연결한 줄이 없는 음색에서는 아무 변화가 없어요.</p><table class="tbl wrap"><thead><tr><th>Src</th><th>Dst</th><th>M을 올리면</th></tr></thead><tbody>
<tr><td class="nb">mod knob</td><td class="nb">cuto</td><td>필터가 열려서 밝아져요 (Amt가 + 일 때)</td></tr>
<tr><td class="nb">lfo1*knb</td><td class="nb">ptch</td><td>비브라토가 깊어져요. M이 0이면 비브라토가 없어요</td></tr></tbody></table>
<ul><li>이름 끝에 <b>*knb</b>가 붙은 소스(lfo1*knb, lfo2*knb, lfo3*knb, arp *knb, rnd2*knb)는 "그 소스 × M 노브"예요. M이 그 효과의 깊이 조절이 돼요.</li><li>MATRIX를 여러 번 ${g.tap} 하면 매트릭스 → 오퍼레이터 → Mod knob 쪽 순서로 넘어가요. Mod knob 쪽에서는 엔코더 4로 같은 값을 바꿀 수 있어요.</li><li>음색을 불러온 직후에는 노브를 돌리기 전까지 저장된 값이 그대로예요.</li></ul>
<p><b>3. M을 아예 다른 값에 배정하기</b></p><p>LFO를 ${g.hold} 눌러 PROGRAM의 <b>P11</b>로 가면 F, Q, M 노브가 맡을 값을 음색마다 정할 수 있어요. 엔코더 4가 M이에요. <b>SYS</b>는 SYSTEM S15에서 정한 전체 기본값을 따른다는 뜻이고, <b>mod</b>가 위에서 설명한 mod knob이에요. cut(컷오프), res(레조넌스), drv(드라이브), lf1(LFO1 속도), m01(매트릭스 1번 줄의 Amt) 같은 값을 고르면 M이 매트릭스를 거치지 않고 그 값을 바로 돌려요.</p>
<p><b>해보기: M으로 필터 열기</b></p><ol><li>FILTER를 ${g.tap} 하고 cut을 낮춰서 소리를 어둡게 해요.</li><li>MATRIX를 ${g.tap} 하고 엔코더 1로 비어 있는 줄을 골라요.</li><li>엔코더 3으로 Src를 <b>mod knob</b>, 엔코더 2로 Dst를 <b>cuto</b>, 엔코더 4로 Amt를 <b>+40</b>쯤으로 맞춰요.</li><li>건반을 치면서 M을 천천히 돌려요. 올릴수록 밝아지면 연결된 거예요.</li><li>Amt를 −40으로 바꾸면 반대로, M을 올릴수록 어두워져요.</li></ol>
<p class="note box">M을 돌려도 변화가 없으면 세 가지를 확인하세요. 매트릭스에 mod knob이나 *knb 소스를 쓴 줄이 있는지, 그 줄의 Amt가 0이 아닌지, P11에서 M이 다른 값에 배정돼 있지 않은지예요.</p>
<p class="note">출처: Audiothingies MicroMonsta 2 User Manual v3.1.1, 3.4.2 Knobs, 7.8 MATRIX, 7.8.1 Modulation matrix, 7.12.11 P11 Knob assignments, 7.12.13, 부록 Parameter guide의 Modulation sources와 Knob and encoder assignments. 표의 velocity → cuto, mod knob → cuto 예는 매뉴얼의 소스·목적지 이름으로 만든 예시예요.</p>`,
      c: ['mod knob → cuto 줄을 만들어 M으로 필터를 열어 봤다', 'M을 돌려도 변화가 없을 때 확인할 세 가지를 말할 수 있다'] },
    { t: 'F, Q 노브는 항상 적용되나요? 어디에 둬야 기본값이에요?', k: '노브는 돌리는 순간에만 값을 바꿔요. 돌리기 전에는 노브가 어디를 가리키든 음색에 저장된 값이 그대로라서, "기본 위치"는 따로 없어요.',
      h: panel({ F: '컷오프', Q: '레조넌스' }) + `<p><b>1. 항상 적용되나요?</b></p><p>F와 Q는 소리 위에 따로 덧씌워지는 장치가 아니에요. FILTER 화면에 있는 <b>cut</b>(컷오프)과 <b>res</b>(레조넌스) 값을 어느 화면에서든 바로 돌릴 수 있게 꺼내 놓은 손잡이예요. 그래서 이렇게 동작해요.</p><table class="tbl wrap"><thead><tr><th>상황</th><th>실제로 쓰이는 값</th></tr></thead><tbody>
<tr><td>전원을 켠 직후, 음색을 불러온 직후</td><td>음색에 저장된 값. 노브 위치는 무시돼요</td></tr>
<tr><td>노브를 돌린 뒤</td><td>노브로 바꾼 값. 음색을 편집한 것과 같아요</td></tr>
<tr><td>다른 음색을 불러오면</td><td>다시 그 음색에 저장된 값</td></tr></tbody></table>
<p>노브에 눈금이 있어도 지금 값과 노브가 가리키는 곳은 서로 다를 수 있어요. 노브를 건드리지 않았다면 프리셋을 만든 사람이 정한 소리 그대로 듣고 있는 거예요.</p>
<p><b>2. 어디에 둬야 기본값이에요?</b></p><p>기준이 되는 노브 위치는 없어요. 기준은 노브가 아니라 <b>음색에 저장된 값</b>이에요.</p><ul><li><b>프리셋 원래 소리로 돌아가기:</b> 노브를 맞추려 하지 말고 음색을 다시 불러와요. A를 ${g.dbl} 하고 Yes예요. 저장하지 않은 편집은 사라져요.</li><li><b>필터가 안 걸린 상태로 만들기:</b> FILTER를 ${g.tap} 하고 엔코더로 cut을 최대(255), res를 0으로 맞춰요. 로우패스 필터가 완전히 열려서 소리를 깎지 않는 상태예요. 숫자를 보면서 맞출 수 있으니 노브보다 엔코더가 정확해요.</li></ul>
<p><b>3. 노브를 돌릴 때 값이 튀는 게 싫다면: S14</b></p><p>ARP를 ${g.hold} 눌러 SYSTEM의 <b>S14</b>(POT MODE)에서 F, Q, M 세 노브의 반응 방식을 골라요.</p><table class="tbl wrap"><thead><tr><th>S14</th><th>노브를 돌리면</th></tr></thead><tbody>
<tr><td class="nb">Jump</td><td>돌리는 순간 값이 노브가 가리키는 위치로 바로 뛰어요</td></tr>
<tr><td class="nb">Scale</td><td>저장된 값에서 출발해요. 남은 회전 범위를 써서 끝까지 돌리면 최소나 최대에 닿아요</td></tr></tbody></table>
<p>매뉴얼의 예: F를 가운데에 둔 채 컷오프가 낮은 음색을 불러와 F를 오른쪽으로 돌리면, Jump에서는 컷오프가 곧바로 노브 위치(가운데쯤)로 뛰고, Scale에서는 저장된 낮은 값에서부터 올라가요. 연주 중에 소리가 갑자기 바뀌는 게 싫으면 Scale이 맞아요.</p>
<p><b>해보기</b></p><ol><li>F를 왼쪽 끝까지 돌려 두고, A를 ${g.dbl} 해서 밝은 프리셋을 불러와요.</li><li>건반을 쳐요. F가 왼쪽 끝인데도 소리가 밝으면, 노브 위치가 아니라 저장된 값이 쓰이고 있는 거예요.</li><li>F를 살짝 돌려서 소리가 어떻게 바뀌는지 들어요. 갑자기 어두워지면 S14가 Jump예요.</li><li>S14를 Scale로 바꾸고 1~3을 다시 해서 차이를 들어요.</li></ol>
<p class="note box">F, Q가 컷오프와 레조넌스를 맡는 건 기본 배정일 때예요. PROGRAM P11이나 SYSTEM S15에서 다른 값으로 바꿔 둔 경우에는 그 값에 대해 같은 방식으로 동작해요. S14의 공장 기본값이 Jump인지 Scale인지는 매뉴얼에 없어서 알 수 없어요. 본체 S14 화면에서 확인하세요.</p>
<p class="note">출처: Audiothingies MicroMonsta 2 User Manual v3.1.1, 3.4.2 Knobs, 7.14 SYSTEM의 S14·S15, 부록 Parameter guide의 System knob response (S14)와 Filter cutoff frequency(0~255).</p>`,
      c: ['노브 위치와 실제 값이 다를 수 있다는 걸 직접 확인했다', 'S14에서 Jump와 Scale의 차이를 들어 봤다'] }
  ] }
];

S.SETUP = [['head', 'MICROMONSTA 2'], ['sel', 'MicroMonsta 2 (Audiothingies)', 'MIDI Input Port'], ['sel', 'MicroMonsta 2 (Audiothingies)', 'MIDI Output Port'], ['sel', '1', 'MIDI Base Channel'], ['head', 'EXTERNAL KEYBOARD'], ['sel', '(내 USB 건반)', 'MIDI Input Port'], ['head', 'CLIPBOARDS'], ['btns', ['EXPORT...', 'IMPORT...', 'RESET...']], ['btns', ['CLOSE']]];
const SRC2 = '<p class="note">출처: monstaguru.com의 MonstaGuru 3.0 안내문과 실제 에디터 화면 (2026-11-08 판).</p>';

// ---------------- MonstaGuru 에디터로 작업하기 (이 안내만으로 처음부터 끝까지) ----------------
export const MME = [
  { g: 'MonstaGuru 에디터', n: '준비와 연결', s: [
    { t: 'MonstaGuru가 뭔가요', k: '브라우저에서 여는 무료 MM2 에디터 겸 라이브러리언이에요. 설치도 가입도 없어요.',
      h: edmap([], '에디터 화면') + `<ul><li>MM2의 모든 음색 값을 <b>한 화면</b>에서 보고 바꿔요. 바꾸는 즉시 MM2로 전송돼요.</li><li>음색을 컴퓨터에 파일(SysEx)로 저장하고, 프리셋을 정리하는 <b>라이브러리언</b>이 같이 있어요.</li><li>무료이고 광고와 가입이 없어요. 데이터는 서버로 가지 않고 브라우저 안에서만 처리돼요.</li><li>Audiothingies가 만든 것이 아니라 개인 개발자(Ralph Wiedemeier)가 만든 독립 프로그램이에요.</li></ul>
<p class="note box"><b>필요한 것:</b> MM2 펌웨어 3.0 이상, WebMIDI가 되는 브라우저(권장: PC의 Google Chrome), USB 케이블. 펌웨어 2인 기기는 legacy.monstaguru.com의 1.3 판을 써야 해요.</p>
<p class="note box">에디터 3.0의 목록에는 웨이브테이블이 Wavetable 1~8, 딜레이 종류가 5가지만 보여요. 펌웨어 3.1에서 늘어난 WT09~WT48과 핑퐁 딜레이는 에디터에서 고를 수 없을 수 있어요. 그 값은 본체에서 고르세요.</p>` + SRC2 },
    { t: '1단계: 연결하고 에디터 열기', k: 'USB로 연결 → monstaguru.com → Open Editor 3.0.',
      h: `<div class="flow"><div>MM2<small>뒷면 USB 단자</small></div><i>↔</i><div>컴퓨터<small>USB 포트</small></div><i>↔</i><div>Chrome<small>monstaguru.com</small></div></div>
<ol><li>MM2 뒷면의 <b>USB</b> 단자를 컴퓨터에 연결해요. 이 케이블 하나로 전원과 MIDI가 같이 가요.</li><li>소리는 USB로 가지 않아요. MM2의 <b>AUDIO OUT</b>에 헤드폰이나 스피커를 꽂아요.</li><li>Chrome에서 <b>monstaguru.com</b>을 열고 <b>Open Editor 3.0</b>을 눌러요.</li><li>브라우저가 MIDI 장치 사용을 물으면 <b>허용</b>해요.</li></ol>
<p class="note">"MIDI NOT SUPPORTED BY THIS BROWSER"가 나오면 WebMIDI가 안 되는 브라우저예요. Chrome으로 다시 여세요. 컴퓨터 USB 전원에서 "웅" 하는 잡음이 들리면 그라운드 루프예요(기기 고장이 아니에요).</p>` + SRC2,
      c: ['에디터 화면이 열렸다'] },
    { t: '2단계: 톱니바퀴에서 MM2 고르기', k: '오른쪽 위 톱니바퀴 → MIDI 포트와 채널을 MM2에 맞춰요.',
      h: edmap(['GEAR'], '오른쪽 위 톱니바퀴') + sec('SETUP', S.SETUP, ['MIDI Input Port', 'MIDI Output Port', 'MIDI Base Channel'], '톱니바퀴를 누르면 나오는 SETUP 창', 340) + `<ol><li>오른쪽 위 <b>톱니바퀴</b>를 눌러요.</li><li>MICROMONSTA 2 아래의 <b>MIDI Input Port</b>와 <b>MIDI Output Port</b>에서 MicroMonsta 2를 골라요.</li><li><b>MIDI Base Channel</b>을 MM2의 MIDI 채널과 같게 해요.</li><li>USB 건반이 있으면 EXTERNAL KEYBOARD의 MIDI Input Port에서 고르세요. 건반 연주가 MM2로 전달돼요.</li><li><b>CLOSE</b>를 눌러요.</li></ol>
<p><b>MM2의 MIDI 채널 확인하는 법:</b> MM2에서 ARP 버튼을 길게 눌러 SYSTEM을 열고, 엔코더 1로 S02를 고르면 엔코더 4 자리에 채널이 보여요.</p>` + panel({ ARP: '길게', E1: 'S02', E4: '채널' }, 'MM2에서 채널 확인') + SRC2,
      c: ['SETUP에서 MM2 포트와 채널을 맞췄다'] }
  ] },
  { g: 'MonstaGuru 에디터', n: '기본 조작', s: [
    { t: '화면 한눈에 보기', k: '위에서 아래로: 프로그램과 오실레이터 → 보이스·필터·이펙트 → 매트릭스 → 엔벨로프·LFO → 아르페지에이터.',
      h: edmap([], '전체 화면') + `<table class="tbl"><thead><tr><th>줄</th><th>섹션</th><th>하는 일</th></tr></thead><tbody>
<tr><td>맨 위</td><td>A · B, Librarian, 톱니바퀴</td><td>편집할 프로그램 고르기, 라이브러리언으로 이동, 설정</td></tr>
<tr><td>1</td><td>PROGRAM, OSCILLATOR 1·2·3</td><td>불러오기와 저장, 파형과 음량</td></tr>
<tr><td>2</td><td>VOICE, FILTER &amp; MIX, EFFECTS</td><td>모노·글라이드, 밝기, 공간</td></tr>
<tr><td>3</td><td>MODULATION MATRIX (12칸), KNOBS</td><td>무엇이 무엇을 움직일지, 본체 노브 배정</td></tr>
<tr><td>4·5</td><td>ENVELOPE 1·2·3, LFO 1·2·3, OPERATORS</td><td>시간에 따른 변화, 흔들림</td></tr>
<tr><td>6</td><td>ARPEGGIATOR, SCALE &amp; CHORDS</td><td>아르페지오, 스케일과 코드</td></tr></tbody></table>` + SRC2 },
    { t: '소리 가져오기와 보내기: PROGRAM', k: 'MM2의 소리를 에디터로 가져올 때는 FETCH. 그 뒤로는 바꾸는 즉시 MM2로 가요.',
      h: edmap(['PROGRAM', 'AB'], 'PROGRAM 섹션과 A·B') + sec('PROGRAM', S.PROGRAM, ['FETCH']) + `<table class="tbl"><tbody>
<tr><td>A · B</td><td>MM2의 프로그램 A와 B 중 어느 쪽을 편집할지 골라요.</td></tr>
<tr><td>FETCH</td><td>MM2에서 지금 소리를 에디터로 <b>가져와요</b>. 처음에 꼭 한 번 눌러요.</td></tr>
<tr><td>SEND</td><td>에디터의 소리 전체를 MM2로 다시 보내요.</td></tr>
<tr><td>INIT</td><td>기본 소리로 초기화해요.</td></tr>
<tr><td>SAVE</td><td>지금 소리를 <b>컴퓨터의 SysEx 파일</b>로 저장해요.</td></tr>
<tr><td>LOAD</td><td>컴퓨터의 SysEx 파일을 불러와요. 펌웨어 2 파일은 자동으로 변환돼요.</td></tr></tbody></table>
<ul><li>MM2는 본체에서 바꾼 값을 자동으로 보내주지 않아요. 본체에서 프리셋을 바꿨거나 노브를 만졌다면 <b>FETCH</b>를 다시 눌러 맞추세요.</li><li>이름 칸에 음색 이름을 쓰고, Category에서 분류를 골라요.</li></ul>` + SRC2,
      c: ['FETCH로 MM2의 소리를 에디터로 가져왔다'] },
    { t: '노브 돌리는 법', k: '끌어서 돌리고, Shift를 누르면 10배 정밀하게, 오른쪽 클릭은 기본값.',
      h: sec('OSCILLATOR 1', S.OSC(1), ['Shape'], '노브는 모두 같은 방법으로 돌려요') + `<table class="tbl"><tbody>
<tr><td>끌기</td><td>노브를 위아래 또는 좌우로 끌면 값이 바뀌어요.</td></tr>
<tr><td>Shift 또는 Ctrl + 끌기</td><td>10배 느리게(정밀하게) 움직여요.</td></tr>
<tr><td>오른쪽 클릭</td><td>기본값으로 되돌려요.</td></tr>
<tr><td>+ / − 키</td><td>마우스를 노브 위에 올린 채 누르면 1씩 바뀌어요.</td></tr></tbody></table>
<p><b>섹션 통째로 복사하기</b></p><ul><li>오실레이터, 매트릭스, 엔벨로프, LFO 섹션은 <b>제목 줄을 끌어서</b> 같은 종류의 다른 섹션에 놓으면 복사돼요. 예: OSCILLATOR 1 제목을 OSCILLATOR 2 위로.</li><li>제목 옆에 클립보드 아이콘이 있는 섹션은 제목 줄을 눌러 <b>클립보드 8칸</b>에 저장하고, 다른 프로그램에서 붙여넣을 수 있어요. 브라우저를 다시 열어도 남아 있어요.</li></ul>` + SRC2,
      c: ['Shift를 누른 채 노브를 정밀하게 돌려봤다'] },
    { t: '저장하기: MM2 본체에서', k: '에디터에서 만든 소리는 MM2 본체에서 A를 길게 눌러 저장해야 전원을 꺼도 남아요.',
      h: `<p>에디터의 변경은 MM2의 "지금 편집 중인 소리"에만 반영돼요. MM2의 프리셋 칸에 넣으려면 <b>본체에서 저장</b>해요.</p>` + panel({ A: '길게', E1: '글자 위치', E2: '글자', E3: '무작위', E4: '저장 칸', YES: '확정' }, 'MM2에서 저장') + lcd('[S]tarDust  SAVE', '', [], '저장 화면의 예') + `<ol><li>MM2에서 <b>A</b>를 길게 눌러요. (프로그램 B를 편집했다면 B를 길게)</li><li>엔코더 1로 글자 위치, 2로 글자, 3으로 무작위 이름, <b>4로 저장할 칸</b>을 골라요.</li><li><b>Yes</b>를 누르면 저장돼요. 그 칸의 원래 음색은 덮어써져요. <b>No</b>는 취소예요.</li></ol>
<p>컴퓨터에도 사본을 남기려면 에디터 PROGRAM 섹션의 <b>SAVE</b>로 SysEx 파일을 저장해요.</p>` + SRC2,
      c: ['에디터로 바꾼 소리를 MM2 칸에 저장했다', 'SAVE로 컴퓨터에도 파일을 남겼다'] }
  ] },
  { g: 'MonstaGuru 에디터', n: '음색 만들기', s: [
    { t: '오실레이터 세 개', k: '목록에서 파형을 고르고 Shape·Coarse·Fine·Mix 노브 네 개로 다듬어요.',
      h: edmap(['OSCILLATOR'], '오실레이터 섹션 세 개') + sec('OSCILLATOR 1', S.OSC(1), ['Sawtooth', 'Mix']) + `<table class="tbl"><tbody>
<tr><td>목록</td><td>파형. Sine, Sine Full, Sine Half, Triangle to Pulse / Saw / Square, Sawtooth, Supersaw 1·2, Synced Saw, Square to Pulse, Synced Square</td></tr>
<tr><td>OSC 1에만</td><td>FM Sine, FM Triangle, FM Sawtooth, FM Square</td></tr>
<tr><td>OSC 2·3에만</td><td>Wavetable 1~8</td></tr>
<tr><td>Shape</td><td>파형 모양. FM에서는 FM 양, 웨이브테이블에서는 읽는 위치</td></tr>
<tr><td>Coarse</td><td>반음 단위 음정 (±24)</td></tr><tr><td>Fine</td><td>센트 단위 미세 조율 (±25)</td></tr>
<tr><td>Mix</td><td>이 오실레이터의 음량. 0이면 안 들려요.</td></tr></tbody></table>
<p><b>두꺼운 리드 재료 만들기:</b> OSC 1과 OSC 2를 Sawtooth로, OSC 2의 Fine을 +10, 두 Mix를 올려요. OSC 3의 Mix는 0.</p>` + SRC2,
      c: ['톱니 두 개 + Fine으로 두꺼운 소리를 만들었다'] },
    { t: '필터와 믹스', k: '큰 Cutoff 노브가 밝기, Reso가 뾰족함, Env가 필터 엔벨로프 양이에요.',
      h: edmap(['FILTER'], 'FILTER & MIX 섹션') + sec('FILTER & MIX', S.FILTER, ['Cutoff', 'Reso', 'Env'], '', 380) + `<table class="tbl"><tbody>
<tr><td>목록</td><td>필터 종류: Lowpass 1~4, Highpass 2, Bandpass 2, Notch, Phaser</td></tr>
<tr><td>MM2 / Vintage</td><td>레조넌스를 올렸을 때의 성격</td></tr>
<tr><td>Cutoff</td><td>밝기. 내리면 어두워져요.</td></tr><tr><td>Reso</td><td>컷오프 근처를 강조</td></tr>
<tr><td>Env</td><td>ENVELOPE 2가 컷오프를 여는 양</td></tr><tr><td>Env Vel</td><td>세게 칠수록 더 열리게</td></tr>
<tr><td>Keyb</td><td>높은 음일수록 컷오프도 올라가게</td></tr><tr><td>FM</td><td>OSC 3가 컷오프를 흔드는 양</td></tr>
<tr><td>MIX의 Noise</td><td>노이즈 음량</td></tr><tr><td>Drive</td><td>거칠기</td></tr><tr><td>EQ</td><td>− 쪽은 고음 깎기, + 쪽은 저음 깎기</td></tr><tr><td>Vel</td><td>세게 칠수록 크게</td></tr><tr><td>Mix</td><td>프로그램 전체 음량</td></tr></tbody></table>` + SRC2,
      c: ['Cutoff를 내리고 Env를 올려 "뽀옹" 하는 소리를 만들었다'] },
    { t: '엔벨로프와 보이스', k: 'ENVELOPE 1은 음량, 2는 필터, 3은 자유. VOICE에서 모노와 글라이드를 정해요.',
      h: edmap(['ENVELOPE', 'VOICE'], '엔벨로프 세 개와 VOICE') + sec('ENVELOPE 1', S.ENV, ['Attack', 'Release']) + sec('VOICE', S.VOICE, ['Assign Mode', 'Time']) + `<ul><li><b>ENVELOPE 1</b> = 음량, <b>ENVELOPE 2</b> = 필터(FILTER &amp; MIX의 Env 양만큼), <b>ENVELOPE 3</b> = 매트릭스에서 연결</li><li><b>Reset to Zero:</b> 칠 때마다 엔벨로프를 0부터 다시 시작해요.</li><li><b>Assign Mode:</b> Modern·Vintage는 여러 음, Mono·Legato는 한 음</li><li><b>Unison:</b> 한 음에 보이스를 겹쳐요. 올리면 동시에 낼 수 있는 음 수가 줄어요.</li><li><b>Vc Det / Osc Det:</b> 보이스 디튠 / 오실레이터 디튠</li><li><b>GLIDE Time:</b> 음 사이를 미끄러지는 시간. <b>PITCH BEND Down·Up:</b> 벤드 범위</li><li><b>Phase Reset:</b> 칠 때마다 오실레이터 위상을 처음으로. FM 소리에 좋아요.</li></ul>` + SRC2,
      c: ['Legato + GLIDE Time으로 미끄러지는 리드를 만들었다'] },
    { t: 'LFO와 모듈레이션 매트릭스', k: '매트릭스 한 칸 = 위 목록이 소스, 아래 목록이 목적지, 노브가 양.',
      h: edmap(['LFO', 'MODULATION', 'OPERATORS'], 'LFO, 매트릭스, 오퍼레이터') + sec('MODULATION MATRIX', S.MATRIX, ['LFO1*Wheel', 'Pitch', 'Amount'], '매트릭스 칸 (실제로는 12칸이 6칸씩 두 줄)', 340) + sec('LFO 1', S.LFO, ['Speed']) + `<table class="tbl"><thead><tr><th>효과</th><th>소스 (위)</th><th>목적지 (아래)</th><th>Amount</th></tr></thead><tbody>
<tr><td>모드휠 비브라토</td><td>LFO1*Wheel</td><td>Pitch</td><td>조금 +</td></tr>
<tr><td>항상 걸리는 비브라토</td><td>LFO1</td><td>Pitch</td><td>조금 +</td></tr>
<tr><td>필터 와우</td><td>LFO2</td><td>Cutoff</td><td>중간 +</td></tr>
<tr><td>세게 치면 밝게</td><td>Velocity</td><td>Cutoff</td><td>+</td></tr></tbody></table>
<ul><li>LFO는 매트릭스에 연결해야 들려요.</li><li>LFO 아래 버튼 <b>Voice / Once / Key / Free</b>: 음마다 따로 / 한 번만 / 칠 때마다 처음부터 / 계속 돎</li><li><b>OPERATORS:</b> Lag는 소스를 느리게 다듬고, Mult 1·2는 두 소스를 곱해요. 결과를 매트릭스 소스(Lag, Mult 1, Mult 2)로 써요.</li></ul>` + SRC2,
      c: ['MATRIX 1에 LFO1*Wheel → Pitch를 만들고 모드휠로 확인했다'] },
    { t: '이펙트', k: 'DELAY와 REVERB의 Send가 음량이에요. 0이면 안 걸려요.',
      h: edmap(['EFFECTS'], 'EFFECTS 섹션') + sec('EFFECTS', S.FX, ['Send'], '', 340) + `<ul><li><b>PAN:</b> Diffused / Balanced와 Spread로 보이스를 좌우로 펼쳐요.</li><li><b>CHORUS:</b> Off, Type 1, Type 2, Type 1+2</li><li><b>DELAY:</b> 종류(Clean, Lowpass 1·2, Modulated 1·2), Time(간격), Feedb(반복 횟수), Send(음량)</li><li><b>REVERB:</b> Decay(길이), Mod(흔들림), Send(음량)</li><li>합주에서는 리버브 Send를 생각보다 적게 걸어요.</li></ul>` + SRC2,
      c: ['딜레이와 리버브 Send를 조금씩 올려봤다'] },
    { t: '아르페지에이터, 스케일과 코드, 노브 배정', k: 'Enable을 체크해야 아르페지오가 켜져요.',
      h: edmap(['ARPEGGIATOR', 'SCALE', 'KNOBS'], '맨 아래 줄과 KNOBS') + sec('ARPEGGIATOR', S.ARP, ['Enable'], '', 380) + sec('KNOBS', S.KNOBS, ['F Knob']) + `<ul><li><b>ARPEGGIATOR:</b> Enable(켜기), Latch(손을 떼도 유지), Style, Speed, Gate, Octs, Length. 아래 16칸은 스텝마다의 음 동작과 모듈레이션 값이에요.</li><li><b>SCALE &amp; CHORDS:</b> Key와 Scale, Chord 1~7. MIDI Input을 체크하면 외부 건반에도 적용돼요.</li><li><b>KNOBS:</b> 본체의 F·Q·M 노브와 엔코더 1~4(퀵 에디트 화면)가 무엇을 움직일지 프로그램별로 정해요. SYSTEM은 본체 전체 설정을 따른다는 뜻이에요.</li></ul>` + SRC2 }
  ] },
  { g: 'MonstaGuru 에디터', n: '라이브러리언과 실전', s: [
    { t: '라이브러리언: 프리셋 정리', k: '오른쪽 위 Librarian을 누르면 뱅크 세 개가 나와요.',
      h: edmap(['LIB'], '오른쪽 위 Librarian') + sec('BANK 1', S.BANK, [], '뱅크 하나 (BANK 1·2·3이 나란히 있어요. 프리셋 줄 모양은 예시)') + `<ul><li>뱅크는 세 개이고, 뱅크마다 프리셋을 원하는 만큼 담을 수 있어요.</li><li>프리셋을 <b>끌어서</b> 순서를 바꾸거나 다른 뱅크로 옮겨요. Ctrl을 누른 채 끌면 복사예요.</li><li><b>Sort</b>에서 이름순(Alphabetical)이나 분류순(Category)으로 정렬해요.</li><li>프리셋의 <b>A</b>나 <b>B</b>를 누르면 그 소리가 MM2로 가서 바로 들어볼 수 있고, 에디터의 같은 자리에도 들어가요.</li><li><b>LOAD / SAVE:</b> SysEx 파일에서 불러오기 / 뱅크 전체를 파일로 저장. <b>CLEAR:</b> 뱅크 비우기</li></ul>` + SRC2 },
    { t: 'MM2의 프리셋을 컴퓨터로 받기 (백업)', k: '뱅크의 RECEIVE를 켜고, MM2의 U03에서 범위를 정해 Yes를 길게.',
      h: sec('BANK 1', S.BANK, ['RECEIVE'], '1. 받을 뱅크에서 RECEIVE를 켜요') + panel({ FX: '길게', E1: 'U03', E3: '시작', E4: '끝', YES: '길게' }, '2. MM2에서 보내기') + lcd('U03 Dump P000', 'UTIL  To  P025', ['쪽', '', '시작 번호', '끝 번호'], 'U03 화면 (글자 배치는 예시)') + `<ol><li>라이브러리언에서 받을 뱅크의 <b>RECEIVE</b>를 켜요.</li><li>MM2에서 <b>FX를 길게</b> 눌러 UTILITY를 열고 엔코더 1로 <b>U03</b>을 골라요.</li><li>엔코더 3과 4로 보낼 프리셋 범위를 정해요.</li><li><b>Yes</b>를 잠깐 길게 누르면 전송이 시작돼요.</li><li>다 받으면 뱅크의 <b>SAVE</b>로 컴퓨터에 파일을 남겨요.</li></ol>
<p class="note box">MM2는 덤프할 때 프로그램 B 자리를 써요. B에 저장 안 한 편집이 있으면 먼저 저장하세요.</p>` + SRC2,
      c: ['내 프리셋을 뱅크로 받아 파일로 저장했다'] },
    { t: '컴퓨터의 프리셋을 MM2로 보내기', k: 'MM2의 U04에서 시작 칸을 정해 Yes를 길게 누르고, 5초 안에 뱅크의 SEND.',
      h: panel({ FX: '길게', E1: 'U04', E4: '시작 칸', YES: '길게' }, '1. MM2에서 받을 준비') + sec('BANK 1', S.BANK, ['SEND'], '2. 약 5초 안에 SEND') + `<ol><li>MM2에서 <b>FX를 길게</b> → 엔코더 1로 <b>U04</b>.</li><li>엔코더 4로 <b>덮어쓰기 시작할 칸</b>을 정해요. 그 칸부터 차례로 덮어써져요.</li><li><b>Yes</b>를 잠깐 길게 눌러요.</li><li>약 5초 안에 라이브러리언의 그 뱅크에서 <b>SEND</b>를 눌러요.</li></ol>
<p class="note box">보내기 전에 시작 칸을 꼭 확인하세요. 뱅크에 든 프리셋 수만큼 MM2의 칸이 연달아 덮어써져요. 공장 음색은 P000~P119에 있어요.</p>
<p>프리셋 하나만 MM2에 넣고 싶을 때는 더 간단해요. 프리셋의 A를 눌러 MM2로 보낸 뒤, MM2에서 A를 길게 눌러 원하는 칸에 저장해요.</p>` + SRC2,
      c: ['뱅크를 MM2의 빈 칸 범위로 보내봤다'] },
    { t: '따라 하기: 에디터로 리드 음색 하나 만들기', k: 'INIT → 오실레이터 → 필터 → 엔벨로프 → 비브라토 → 딜레이 → MM2에 저장.',
      h: edmap(['PROGRAM', 'OSCILLATOR', 'FILTER', 'ENVELOPE 1', 'MODULATION', 'EFFECTS'], '만지는 순서대로') + `<ol>
<li><b>PROGRAM:</b> INIT을 눌러 기본 소리로 시작해요. 이름 칸에 MYLEAD라고 써요.</li>
<li><b>OSCILLATOR 1:</b> Sawtooth, Mix를 3시 방향까지.</li>
<li><b>OSCILLATOR 2:</b> Sawtooth, Fine을 조금 올려(+10 근처) 출렁이게, Mix를 2시 방향까지.</li>
<li><b>FILTER &amp; MIX:</b> Lowpass 2, Cutoff를 3시 방향, Reso를 9시 방향.</li>
<li><b>ENVELOPE 1:</b> Attack 0, Sustain 높게, Release 짧게.</li>
<li><b>VOICE:</b> Assign Mode를 Legato로, GLIDE Time을 조금.</li>
<li><b>MATRIX 1:</b> 위 LFO1*Wheel, 아래 Pitch, Amount 조금 +. 모드휠을 올리면 비브라토가 걸려요.</li>
<li><b>EFFECTS:</b> DELAY Send 조금, REVERB Send 아주 조금.</li>
<li>건반으로 쳐보면서 Cutoff만 올렸다 내렸다 하며 밝기를 정해요.</li>
<li><b>MM2에서 A를 길게</b> → 엔코더 4로 빈 칸 → Yes로 저장해요.</li>
<li>에디터 PROGRAM의 <b>SAVE</b>로 컴퓨터에도 파일을 남겨요.</li></ol>
<p class="note">노브 방향은 출발점이에요. 소리를 들으면서 맞추세요.</p>`,
      c: ['순서대로 따라 해서 리드 음색을 만들고 저장했다'] }
  ] }
];

// ---------- 교재(실습·읽기 모드)에서 쓰는 그림 ----------
const WP = { sine: x => Math.sin(x), triangle: x => 2 / Math.PI * Math.asin(Math.sin(x)), square: x => Math.sin(x) >= 0 ? 1 : -1, sawtooth: x => 2 * ((x / (2 * Math.PI) + .5) % 1) - 1 };
const path = (f, w = 120, h = 50, n = 2) => { let d = ''; for (let i = 0; i <= 120; i++) { const x = i / 120 * w, y = h / 2 - f(i / 120 * n * 2 * Math.PI) * h * .38; d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1) } return d };
// 네 가지 파형 모양
export const waves = `<div class="wv">${[['sine', '사인'], ['triangle', '삼각'], ['square', '사각'], ['sawtooth', '톱니']].map(a => `<div><svg viewBox="0 0 120 50" role="img" aria-label="${a[1]} 파형"><line x1="0" y1="25" x2="120" y2="25" stroke="var(--line)"/><path d="${path(WP[a[0]])}" fill="none" stroke="var(--acc)" stroke-width="2.2"/></svg>${a[1]}</div>`).join('')}</div>`;
export const figSup = `<figure class="fig"><svg viewBox="0 0 320 96" role="img" aria-label="슈퍼소: 톱니 여러 개를 살짝 어긋나게 겹침">${[-1, 0, 1].map((k, i) => `<path d="${path(x => WP.sawtooth(x * (1 + k * .06)), 190, 60, 3)}" transform="translate(8 ${8 + i * 8})" fill="none" stroke="var(--acc)" stroke-width="1.8" opacity="${.45 + i * .25}"/>`).join('')}<text x="215" y="40" font-size="20" fill="var(--dim)">→</text><rect x="240" y="20" width="72" height="44" rx="8" fill="var(--card)" stroke="var(--acc)" stroke-width="1.8"/><text x="276" y="40" text-anchor="middle" font-size="10" font-weight="700" fill="var(--ink)">Sup1 · Sup2</text><text x="276" y="54" text-anchor="middle" font-size="8" fill="var(--dim)">오실레이터 하나로</text></svg><figcaption>슈퍼소는 살짝 어긋난 톱니 여러 개를 오실레이터 하나가 내는 거예요.</figcaption></figure>`;
export const figWT = `<figure class="fig"><svg viewBox="0 0 320 110" role="img" aria-label="웨이브테이블: 여러 파형 조각 사이를 shp로 이동">${[0, 1, 2, 3, 4].map(i => `<g transform="translate(${10 + i * 62} 14)"><rect width="54" height="44" rx="6" fill="var(--card)" stroke="${i === 2 ? 'var(--warm)' : 'var(--line)'}" stroke-width="${i === 2 ? 2.4 : 1.2}"/><path d="${path(x => Math.sin(x) * (1 - i * .18) + Math.sin(x * (i + 2)) * i * .2, 46, 36, 1)}" transform="translate(4 4)" fill="none" stroke="var(--acc)" stroke-width="1.8"/></g>`).join('')}<line x1="20" y1="78" x2="300" y2="78" stroke="var(--dim)" stroke-width="1.5"/><circle cx="161" cy="78" r="7" fill="var(--warm)"/><text x="20" y="98" font-size="9" fill="var(--dim)">shp 0</text><text x="300" y="98" text-anchor="end" font-size="9" fill="var(--dim)">shp 127</text><text x="161" y="100" text-anchor="middle" font-size="9" font-weight="700" fill="var(--warm)">shp = 읽는 위치</text></svg><figcaption>웨이브테이블 하나에는 파형 조각이 줄지어 있고, shp가 그 사이를 부드럽게 옮겨 다녀요.</figcaption></figure>`;
export const figFM = `<figure class="fig"><svg viewBox="0 0 320 92" role="img" aria-label="FM: OSC3가 OSC1의 음높이를 아주 빠르게 흔듦"><defs><marker id="ar2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--warm)"/></marker></defs><rect x="8" y="22" width="84" height="46" rx="8" fill="var(--card)" stroke="var(--line)"/><text x="50" y="42" text-anchor="middle" font-size="11" font-weight="700" fill="var(--ink)">OSC3</text><text x="50" y="56" text-anchor="middle" font-size="8" fill="var(--dim)">흔드는 쪽</text><line x1="94" y1="45" x2="130" y2="45" stroke="var(--warm)" stroke-width="2.2" marker-end="url(#ar2)"/><text x="112" y="36" text-anchor="middle" font-size="8.5" font-weight="700" fill="var(--warm)">shp = 양</text><rect x="134" y="22" width="84" height="46" rx="8" fill="var(--card)" stroke="var(--acc)" stroke-width="1.8"/><text x="176" y="42" text-anchor="middle" font-size="11" font-weight="700" fill="var(--ink)">OSC1 (fm~)</text><text x="176" y="56" text-anchor="middle" font-size="8" fill="var(--dim)">들리는 쪽</text><path d="${path(x => Math.sin(x + 2.2 * Math.sin(3 * x)), 88, 56, 2)}" transform="translate(226 17)" fill="none" stroke="var(--acc)" stroke-width="1.8"/></svg><figcaption>FM은 한 오실레이터가 다른 오실레이터의 음높이를 귀에 들릴 만큼 빠르게 흔들어서 새 배음을 만드는 방법이에요.</figcaption></figure>`;
