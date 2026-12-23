// 커스텀 비주얼 에디터 사용법의 그림을 다시 찍는 스크립트.
// 1) public 폴더를 8123 포트로 띄워요: (cd public && python3 -m http.server 8123)
// 2) OUT=찍을폴더 node scripts/guide-shots/shoot.cjs
// 3) 나온 png를 public/mm2-editor-guide/ 로, sizes.json을 src/customshots.json 으로 옮겨요.
const { open, mark, clip, stat, OUT } = require('./lib.cjs');
const fs = require('fs');
const UNE = '#syx=KAIJU-UNE&set=tempo:140';
const L = s => `label:has(+ ${s})`;
(async () => {
  // 1. 전체 화면 (PC 창 1000px)
  let { b, p } = await open({ hash: UNE });
  await p.click('#conn'); await p.waitForTimeout(300);
  await mark(p, [['#conn|#layB', 1, 5], ['#fetch|#init', 2, 5], [L('#name') + '|#imp', 3, 5], ['#stat', 4, 0, 'tr'], ['nav.tb', 5, 0, 'tr'], ['.panel.on .card', 6, 4], ['.kbar', 7, 0, 'tr']], true);
  await p.screenshot({ path: OUT + 'ov.png' }); console.log('ov', 1000, 700);
  await b.close();

  // 2. 연결 전 / 후
  ({ b, p } = await open());
  await mark(p, [['#conn', null]]); await clip(p, ['#conn', '#outSel', '#kbdSel'], 'conn-before');
  await p.click('#conn'); await p.waitForTimeout(300);
  await p.selectOption('#kbdSel', 'i2');
  await mark(p, [['#outSel', 1], ['#kbdSel', 2]]); await clip(p, ['#conn', '#outSel', '#kbdSel'], 'conn-after');
  await mark(p, []); await stat(p, 'st-fw');
  await mark(p, [['#chSel', 1], ['#fwSel', 2], ['#layA|#layB', 3]]); await clip(p, [L('#chSel'), '#chSel', '#fwSel', '#layA', '#layB'], 'ch-fw-layer', 14);
  // 3. 불러오기 / 보내기 / 초기화
  await mark(p, [['#fetch', 1], ['#push', 2], ['#init', 3]]); await clip(p, ['#fetch', '#push', '#init'], 'dir', 14);
  await mark(p, []);
  await p.click('#fetch'); await p.waitForTimeout(300); await stat(p, 'st-fetch');
  await p.click('#push'); await p.waitForTimeout(200); await stat(p, 'st-push');
  // 4. 카드: 필터, 오실레이터 (괴수 신스 값이 들어온 상태)
  await mark(p, [['#s_falg', 1], ['#kF .knob:nth-child(1)', 2], ['#kF .knob:nth-child(2)', 3]]); await clip(p, ['.card.flt'], 'filter', 6);
  await mark(p, [['#s_o2a', 1], ['#kO2 .knob:nth-child(3)', 2], ['#kO2 .knob:nth-child(4)', 3]]);
  await p.setViewportSize({ width: 1000, height: 1100 }); await p.waitForTimeout(300);
  await mark(p, [['#s_o2a', 1], ['#kO2 .knob:nth-child(3)', 2], ['#kO2 .knob:nth-child(4)', 3]]); await clip(p, ['#oscs'], 'osc', 6);
  // 5. 엔벨로프 · LFO 탭
  await p.keyboard.press('2'); await p.waitForTimeout(300);
  await mark(p, [['#envTabs', 1], ['#cvE', 2, 0], ['#kE', 3]]); await clip(p, ['#p_env .card:nth-child(1)'], 'env', 6);
  await mark(p, [['#lfoWave|#lfoMode', 1], ['#lfoSync|#lfoSyncSel', 2]]); await clip(p, ['#p_env .card:nth-child(2)'], 'lfo', 6);
  // 6. 테스트 건반 (A 키를 누른 순간)
  await p.setViewportSize({ width: 1000, height: 700 }); await p.keyboard.press('1'); await p.waitForTimeout(200);
  await p.keyboard.down('a'); await p.waitForTimeout(200);
  await mark(p, [['.kbar .kl', null, 2]]); await clip(p, ['.kbar'], 'kbar', 0, 520);
  await p.keyboard.up('a');
  // 7. 이름과 슬롯
  await p.click('#slotSave'); await p.waitForTimeout(200);
  await mark(p, [['#name', 1], ['#slotSel', 2], ['#slotSave', 3], ['#slotLoad', 4]]); await clip(p, [L('#name'), '#name', '#slotSel', '#slotSave', '#slotLoad'], 'slot', 14);
  await mark(p, []); await stat(p, 'st-slot');
  // 8. .syx 저장 / 열기
  await mark(p, [['#exp', 1], ['#imp', 2]]); await clip(p, ['#slotLoad', '#exp', '#imp'], 'syx', 14);
  await mark(p, []); await p.setInputFiles('#impF', require('path').join(__dirname, '../../public/mm2-presets/KAIJU-PAD.syx')); await p.waitForTimeout(300); await stat(p, 'st-imp');
  await b.close();

  // 9. 한 줄짜리 탭들은 좁은 창(540px)에서
  ({ b, p } = await open({ w: 540, h: 1500, hash: UNE }));
  await p.keyboard.press('3'); await p.waitForTimeout(300);
  await mark(p, [['#msS1', 1], ['#mdS1', 2], ['#maR1|#maV1', 3]]); await clip(p, ['#p_mod h2', '#mr1', '#mr2', '#mr3'], 'matrix', 12);
  await p.keyboard.press('4'); await p.waitForTimeout(300); await mark(p, []); await clip(p, ['#p_fx .card'], 'fx', 6);
  await p.keyboard.press('6'); await p.waitForTimeout(300); await mark(p, [['#kP .knob', null]]); await clip(p, ['#p_set .card'], 'set', 6);
  await p.keyboard.press('5'); await p.waitForTimeout(300); await mark(p, [['#arpOn|#arpL', 1], ['#steps', 2]]); await clip(p, ['#p_arp .card:nth-child(1)'], 'arp', 6);
  await b.close();

  // 10. 곡 쪽 버튼으로 연 직후 (연결 전)
  ({ b, p } = await open({ hash: UNE }));
  await mark(p, [['#name', 1], ['#conn', 2], ['#push', 3]]); await clip(p, ['.top'], 'preload', 0, 660);
  console.log('PRELOAD:', await p.evaluate(() => document.getElementById('stat').textContent));
  await b.close();

  // 11. MM2가 안 잡혔을 때
  ({ b, p } = await open({ mm2: false }));
  await p.click('#conn'); await p.waitForTimeout(300);
  await mark(p, [['#outSel', null]]); await clip(p, ['#conn', '#outSel', '#kbdSel'], 'no-mm2');
  await mark(p, []); await stat(p, 'st-conn'); await p.click('#push'); await p.waitForTimeout(200); await stat(p, 'st-noout');
  await b.close();

  // 크기 표
  const m = {};
  for (const f of fs.readdirSync(OUT).filter(f => f.endsWith('.png') && f[0] !== '_')) { const d = fs.readFileSync(OUT + f); m[f.slice(0, -4)] = [d.readUInt32BE(16) / 2, d.readUInt32BE(20) / 2]; }
  fs.writeFileSync(OUT + 'sizes.json', JSON.stringify(m)); console.log(JSON.stringify(m));
})();
