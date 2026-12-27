// 공식 매뉴얼 v3.1.1의 그림 1(합성 경로), 7.2.4(파형), 7.7.1~7.7.2(LFO)를 보고 다시 그린 SVG예요.
// 매뉴얼 이미지 파일은 쓰지 않아요.

const line = (pts, w = 72, h = 36) => {
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${(p[0] * w).toFixed(1)} ${(h / 2 - p[1] * h * 0.38).toFixed(1)}`).join('');
  return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><line x1="0" y1="${h / 2}" x2="${w}" y2="${h / 2}" stroke="var(--line)"/><path d="${d}" fill="none" stroke="var(--acc)" stroke-width="1.8"/></svg>`;
};
const samp = (fn, n = 64) => Array.from({ length: n + 1 }, (_, i) => [i / n, fn(i / n)]);
const cell = (label, svg) => `<div class="wf"><b>${label}</b>${svg}</div>`;

const sine = x => Math.sin(x * Math.PI * 2);
const tri = x => 1 - 4 * Math.abs(x - 0.5);
const saw = x => 1 - 2 * x;
const pulse = (x, duty) => x < duty ? 1 : -1;
const lerp = (a, b, t) => a + (b - a) * t;

const box = (x, y, w, h, title, sub) => `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="var(--card)" stroke="var(--line)"/><text x="${x + w / 2}" y="${y + (sub ? 16 : h / 2 + 4)}" text-anchor="middle" font-size="11" font-weight="700" fill="var(--ink)">${title}</text>${sub ? `<text x="${x + w / 2}" y="${y + 30}" text-anchor="middle" font-size="8" fill="var(--dim)">${sub}</text>` : ''}</g>`;

export const figSynth = `<figure class="fig synth"><svg viewBox="0 0 360 470" role="img" aria-label="MM2 소리가 지나가는 길. 매뉴얼 그림 1을 다시 그림">
<defs><marker id="sy" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="currentColor"/></marker></defs>
${box(16, 8, 328, 28, '건반 · MIDI · 아르페지에이터')}
${box(12, 56, 104, 40, 'OSC3', '아날로그 · 웨이브테이블')}
${box(128, 56, 104, 40, 'OSC1', '아날로그 · FM')}
${box(244, 56, 104, 40, 'OSC2', '아날로그 · 웨이브테이블')}
${box(96, 124, 120, 28, 'MIXER')}
${box(244, 124, 104, 28, '화이트 노이즈')}
${box(96, 180, 120, 28, '멀티모드 필터')}
${box(244, 180, 104, 28, 'ENV2')}
${box(12, 236, 84, 28, 'DRIVE')}
${box(128, 236, 104, 28, 'VCA · 팬')}
${box(260, 236, 84, 28, 'ENV1')}
${box(48, 292, 264, 28, '보이스 믹서')}
${box(12, 348, 100, 28, '코러스 · EQ')}
${box(130, 348, 100, 28, '딜레이')}
${box(248, 348, 100, 28, '리버브')}
${box(48, 404, 264, 28, 'A + B 프로그램 믹서')}
${box(36, 444, 120, 22, '소프트 클리퍼')}
${box(204, 444, 120, 22, 'AUDIO OUT')}
<g stroke="currentColor" fill="none" stroke-width="1.4" marker-end="url(#sy)">
<path d="M64 36 V56"/><path d="M180 36 V56"/><path d="M296 36 V56"/>
<path d="M64 96 V138 H96"/><path d="M180 96 V124"/><path d="M296 96 V110 H200 V124"/>
<path d="M244 138 H216"/>
<path d="M156 152 V180"/><path d="M244 194 H216"/>
<path d="M156 208 V222 H54 V236"/><path d="M96 250 H128"/><path d="M260 250 H232"/>
<path d="M180 264 V292"/><path d="M180 320 V334 H62 V348"/>
<path d="M112 362 H130"/><path d="M230 362 H248"/>
<path d="M298 376 V390 H180 V404"/>
<path d="M180 432 V438 H96 V444"/><path d="M156 455 H204"/>
</g>
<path d="M116 76 H128" stroke="var(--warm)" stroke-width="1.6" marker-end="url(#sy)"/>
<text x="122" y="70" text-anchor="middle" font-size="8" font-weight="700" fill="var(--warm)">FM</text>
<path d="M40 96 V194 H96" stroke="var(--warm)" stroke-width="1.6" fill="none" marker-end="url(#sy)"/>
<text x="48" y="188" font-size="8" font-weight="700" fill="var(--warm)">FM</text>
</svg><figcaption>매뉴얼 그림 1을 다시 그렸어요. LFO, ENV3, 매트릭스는 이 그림에서 빠져 있어요. 주황 선은 OSC3가 OSC1과 필터를 흔드는 FM이에요.</figcaption></figure>`;

const waves = [
  ['Sine', sine],
  ['SinF', x => Math.abs(sine(x)) * 2 - 1],
  ['SinH', x => Math.max(0, sine(x)) * 2 - 1],
  ['TrPs shp 0', tri],
  ['TrPs shp 64', x => lerp(tri(x), pulse(x, 0.22), 0.55)],
  ['TrPs shp 120', x => x < 0.08 ? 0.15 : 0],
  ['TrSw shp 0', tri],
  ['TrSw shp 64', x => lerp(tri(x), saw(x), 0.55)],
  ['TrSw shp 127', saw],
  ['TrSq shp 0', tri],
  ['TrSq shp 64', x => lerp(tri(x), pulse(x, 0.5), 0.7)],
  ['TrSq shp 127', x => pulse(x, 0.5)],
  ['Saw shp 0', saw],
  ['Saw shp 64', x => x < 0.5 ? saw(x) : saw(x) * 0.35],
  ['Saw shp 127', x => saw((x * 2) % 1)],
  ['Sup1 / Sup2', null],
  ['SwHs', x => saw((x * 1.7) % 1)],
  ['SqHs', x => pulse((x * 1.7) % 1, 0.45)],
  ['Squr shp 0', x => pulse(x, 0.5)],
  ['Squr shp 64', x => pulse(x, 0.28)],
  ['Squr shp 120', x => pulse(x, 0.08)]
];
const sup = `<svg viewBox="0 0 72 36" aria-hidden="true"><line x1="0" y1="18" x2="72" y2="18" stroke="var(--line)"/>${[0, 0.05, 0.1].map((off, i) => `<path d="${samp(x => saw((x + off) % 1)).map((p, n) => `${n ? 'L' : 'M'}${(p[0] * 72).toFixed(1)} ${(18 - p[1] * 36 * 0.38).toFixed(1)}`).join('')}" fill="none" stroke="var(--acc)" stroke-width="1.4" opacity="${0.45 + i * 0.25}"/>`).join('')}</svg>`;
export const figWaves = `<figure class="fig"><div class="wgrid">${waves.map(a => cell(a[0], a[1] ? line(samp(a[1])) : sup)).join('')}</div><figcaption>매뉴얼 7.2.4의 파형 그림을 보고 다시 그렸어요. 그림은 shp 0, 64, 120 또는 127일 때의 모양이에요. Sup1·Sup2는 살짝 어긋난 톱니 세 개가 위상이 맞았다 어긋났다 하는 한순간이에요. SwHs와 SqHs는 하드 싱크 모양을 따라 그렸어요.</figcaption></figure>`;

const lfo = (label, fn) => cell(label, line(samp(fn)));
const biTri = x => x < 0.25 ? x * 4 : x < 0.75 ? 2 - x * 4 : x * 4 - 4;
const biSaw = x => x < 0.5 ? x * 2 : x * 2 - 2;
export const figLfo = `<figure class="fig"><p><b>bi</b> 파형. 사인·삼각·톱니는 0에서 시작하고, 사각은 +에서 시작해요. 원래 값의 위아래로 움직여요.</p><div class="wgrid">${[
  ['bi sin', x => Math.sin(x * Math.PI * 2)],
  ['bi tri', biTri],
  ['bi saw', biSaw],
  ['bi sqr', x => x < 0.5 ? 1 : -1]
].map(a => lfo(a[0], a[1])).join('')}</div>
<p><b>uni</b> 파형. 0에서 1 사이만 움직여요.</p><div class="wgrid">${[
  ['uni atkA', x => x],
  ['uni atkB', x => Math.sqrt(x)],
  ['uni atkC', x => x * x],
  ['uni dcyA', x => 1 - x],
  ['uni dcyB', x => 1 - Math.sqrt(x)],
  ['uni dcyC', x => 1 - x * x],
  ['uni ad_A', x => x < 0.5 ? x * 2 : 2 - x * 2],
  ['uni ad_B', x => x < 0.5 ? Math.sqrt(x * 2) : Math.sqrt((1 - x) * 2)],
  ['uni ad_C', x => { const t = x < 0.5 ? x * 2 : (1 - x) * 2; return t * t; }],
  ['uni sqr_', x => x < 0.5 ? 1 : 0],
  ['uni _sqr', x => x < 0.5 ? 0 : 1]
].map(a => lfo(a[0], a[1])).join('')}</div>
<figcaption>매뉴얼 7.7.1과 7.7.2의 LFO 그림을 보고 다시 그렸어요. s&amp;h와 rnd는 그림이 없어요. s&amp;h는 한 바퀴마다 새 값을 뽑고, rnd는 그 사이를 부드럽게 이어요. atkB·atkC·dcyB·dcyC·ad_B·ad_C의 정확한 곡선 식은 매뉴얼에 없어서, 그림의 휜 정도만 따라 그렸어요.</figcaption></figure>`;
