// 본체 안내를 화면 단위로 다시 묶어요. 한 장 안에서 그 화면의 글자 뜻, 해보기, 관련 질문을 끝내요.
import { figSynth, figWaves, figLfo } from './mm2figs.js';

const G = 'MM2 본체 조작';
const page = (t, k, h, c) => ({ t, k, h, c });
const ch = (n, s) => ({ g: G, n, s: s.filter(Boolean) });

function rewrite(p, pairs) {
  if (!p) return p;
  let h = p.h || '';
  for (const [a, b] of pairs) h = h.split(a).join(b);
  return { ...p, h };
}

export function assembleHardware(base, words, sound, menus) {
  const W = words.s, S = sound.s, M = menus.s;
  const make = base[3].s, gig = base[4].s, faq = base[5].s;
  const read = rewrite(W[0], [
    ['이 장은 그 줄임말이 무슨 뜻인지 화면마다 풀어 둔 곳이에요.', '줄임말의 뜻은 그 화면을 다루는 장에서 바로 풀어요.'],
    ['다음 쪽부터 본체에 나오는 화면을 버튼 순서대로 넘겨요. 각 쪽은 "이 글자가 무슨 뜻이냐"만 적었어요. 값을 실제로 돌려 보는 순서는 뒤의 <b>설정값 해보기</b> 장에 있어요.', '아래 장들은 화면마다 글자 뜻과, 그 값을 돌려 보는 순서를 같이 적었어요.']
  ]);
  const ready = rewrite(S[0], [
    ['이 장과 다음 장은 MM2 화면에 나오는 <b>모든 값</b>을 화면 순서대로 하나씩 돌려 보는 곳이에요.', '여기서부터는 화면마다 값을 하나씩 돌려 봐요.'],
    ['이 세 곳은 다음 장에서 따로 표시했어요.', '이 세 곳은 합주 준비와 백업 장에서 따로 표시했어요.']
  ]);
  const loadWords = rewrite(W[11], [
    ['SYSTEM과 COMBI의 나머지 쪽 이름은 뒤의 "설정값 해보기: 메뉴" 장에 쪽마다 적혀 있어요. 이 장은 본체 화면에 자주 나오는 줄임말을 먼저 읽게 하려는 곳이에요.', 'SYSTEM과 COMBI의 나머지 쪽은 합주 준비와 백업 장에서 쪽마다 다뤄요.']
  ]);
  const recipe = rewrite(make[7], [
    ['화면 글자 전체 표는 다음 장 <b>화면 글자 뜻</b>에 있어요.', '각 화면의 글자 뜻과 돌려 보는 순서는 앞의 화면 장에 다 있어요.']
  ]);
  const backup = {
    ...gig[2],
    h: gig[2].h + `<p><b>공장 초기화가 바꾸는 것</b></p><ul><li>SYSTEM 설정이 기본값으로 돌아가요.</li><li>P000~P119는 공장 음색 120개로 바뀌어요.</li><li>나머지 프로그램 칸 380개는 기본 초기화 소리로 채워져요. P120~P299와, 콤비 100개의 프로그램 A·B가 여기에 들어가요.</li><li>콤비 C00~C99는 기본 설정으로 돌아가요.</li><li>웨이브테이블 뱅크는 직접 넣은 것까지 그대로 남아요. 공장 뱅크를 다시 넣지는 않아요.</li></ul><p><b>하는 법:</b> 전원을 끄고, A·B·Yes만 누른 채 전원을 켜요. 초기화가 시작되면 버튼을 떼요. 화면에 Init. System, Init. Presets, Init. Combis가 차례로 잠깐 나와요. 시작이 끝날 때까지 전원을 유지하세요. 확인 창은 없어요.</p><p class="note">SYSTEM만 되돌리고 저장한 프로그램과 콤비는 남기려면 U05를 쓰세요. U03은 프로그램만 보내고 콤비의 공통 설정은 보내지 않아요. 콤비까지 백업하려면 콤비를 통째로 다루는 라이브러리언이 필요해요. 출처: 매뉴얼 v3.1.1, 8 Factory reset.</p>`
  };
  const buttons = base[1].s.concat([read]);
  const connect = base[0].s.map((p, i) => i === 2 ? { ...p, k: '오실레이터에서 출력까지. OSC3는 OSC1과 필터도 흔들 수 있어요. 버튼 순서도 거의 이 순서예요.', h: figSynth + '<p>여기에 엔벨로프 3개(ENV1 음량, ENV2 필터, ENV3 자유), LFO 3개, 매트릭스 12줄이 값을 움직여요. 그림에는 LFO, ENV3, 매트릭스를 넣지 않았어요.</p><ul><li>보이스는 12개예요. 음색 하나면 12음, 두 음색(A와 B)을 같이 쓰면 6음씩이에요.</li><li>프로그램은 P000~P299의 300칸, 콤비는 C00~C99의 100칸이에요.</li></ul><p class="note">출처: Audiothingies MicroMonsta 2 User Manual v3.1.1, 6 Synthesis overview, 그림 1.</p>' } : p);

  return [
    ch('구성과 연결', connect),
    ch('화면과 버튼', buttons),
    ch('소리 내기와 음색 관리', base[2].s.concat([loadWords, M[5]])),
    ch('OSC', [
      ready,
      W[1],
      page('파형 그림: shp를 바꾸면 모양이 이렇게 달라져요', '매뉴얼에 그려진 파형이에요. 같은 종류라도 shp에 따라 모양이 달라져요.', figWaves + '<p class="note">출처: Audiothingies MicroMonsta 2 User Manual v3.1.1, 7.2.4 Main waveform diagrams.</p>', ['그림에서 Squr의 shp를 올리면 펄스가 가늘어지는 걸 봤다']),
      S[1],
      S[2]
    ]),
    ch('MIXER와 DRIVE', [W[2], S[3], S[6]]),
    ch('FILTER', [W[3], S[4], S[5], faq[2]]),
    ch('ENV와 VOICE', [W[4], S[7], W[9], M[0], faq[0], M[1]]),
    ch('LFO와 MATRIX', [
      W[5],
      page('LFO 파형 그림', 'bi는 원래 값의 위아래, uni는 한쪽으로만 움직여요.', figLfo + '<p class="note">출처: Audiothingies MicroMonsta 2 User Manual v3.1.1, 7.7.1 Bipolar LFO waveforms, 7.7.2 Unipolar LFO waveforms.</p>', ['bi와 uni 파형이 움직이는 방향이 다르다는 걸 그림에서 봤다']),
      S[8],
      page('매뉴얼의 움직임 레시피', '비브라토, 트레몰로, 필터 움직임은 LFO와 매트릭스를 같이 맞춰야 들려요.', `<table class="tbl wrap"><thead><tr><th>하고 싶은 것</th><th>LFO1</th><th>매트릭스</th><th>먼저 둘 값</th></tr></thead><tbody>
<tr><td>비브라토</td><td>bi sin</td><td>lfo1 → ptch, 작은 + 값</td><td>음높이가 친 음 위아래로 움직여요.</td></tr>
<tr><td>트레몰로</td><td>uni ad_A, 모드 vce</td><td>lfo1 → vca, − 값</td><td>음량은 처음부터 최대라서 + 값만으로는 이 파형이 안 들려요.</td></tr>
<tr><td>필터 움직임</td><td>uni ad_A</td><td>lfo1 → cuto, + 값</td><td>cut을 낮게 둬요. LFO가 필터를 열었다가 원래 cut으로 돌려요.</td></tr>
<tr><td>필터를 닫았다 열기</td><td>uni ad_A</td><td>lfo1 → cuto, − 값</td><td>cut을 높게 둬요.</td></tr></tbody></table>
<p>bi 소스는 맞춰 둔 값의 위아래로 움직이고, uni 소스는 맞춰 둔 값에서 한쪽으로 갔다가 돌아와요. 소스가 0이면 움직이지 않아요. − 값은 방향을 뒤집고, 목적지가 끝에 닿으면 그쪽으로는 더 안 움직여요.</p>
<p class="note">출처: Audiothingies MicroMonsta 2 User Manual v3.1.1, 7.8.2 Unipolar and bipolar modulation.</p>`, ['비브라토 레시피대로 lfo1 → ptch를 만들어 봤다']),
      W[6],
      S[9],
      S[10],
      S[11],
      faq[1]
    ]),
    ch('ARP', [W[7], S[12], S[13]]),
    ch('FX', [W[8], S[14], S[15]]),
    ch('PROGRAM', [W[10], M[2], M[3], M[4]]),
    ch('합주 준비와 백업', [gig[0], gig[1], backup, M[6], M[7], M[8], M[9]]),
    ch('따라 하기: 리드 하나', [recipe])
  ];
}
