// 본체 안내를 화면 단위로 다시 묶어요. 한 화면의 글자 뜻과 돌려 보는 순서는 한 쪽에만 둬요.
import { figSynth, figWaves, figLfo } from './mm2figs.js';

const G = 'MM2 본체 조작';
const page = (t, k, h, c) => ({ t, k, h, c });
const ch = (n, s) => ({ g: G, n, s: s.filter(Boolean) });

function add(p, extra) {
  return { ...p, h: (p.h || '') + extra };
}

export function assembleHardware(base, sound, menus) {
  const S = sound.s, M = menus.s;
  const make = base[3].s, faq = base[5].s;

  const readScreen = add(base[1].s[0], `<p>MM2 화면은 2줄 × 16글자라서 영어 단어를 줄여 써요. 위 줄의 짧은 이름이 아래 값의 이름이에요. 예를 들어 OSC 화면의 <b>shp</b>, <b>coa</b>, <b>fin</b>은 그 화면 장에서 뜻을 풀어요.</p><p class="note box">매뉴얼에 설명이 없는 차이는 "매뉴얼에 없음"이라고 적었어요. 그런 칸은 귀로 확인하는 칸이에요.</p>`);

  const knobs = { ...faq[2], t: '노브 F·Q·M', k: 'F와 Q는 어느 화면에서든 컷오프와 레조넌스를 바로 움직여요. 돌리기 전에는 음색에 저장된 값이 쓰여요.' };

  const buttons = [
    readScreen,
    base[1].s[1],
    base[1].s[2],
    base[1].s[3],
    base[1].s[4],
    knobs
  ];

  const load = add(M[5], `<p><b>불러오기:</b> A를 두 번 탭하고, 엔코더 4로 한 칸씩 고른 뒤 Yes로 확정해요.</p><p><b>저장:</b> A를 길게 누르고, 엔코더 4로 저장할 칸을 확인한 뒤 Yes예요. 연습용은 P120 이후의 빈 칸에 저장하면 안전해요.</p>`);

  const practice = page(
    '해보기 전에: 값 하나만 바꾸기',
    '초기화한 소리에서 값 하나만 바꾸고, 듣고, 되돌려요. 저장하지 않으면 프리셋은 그대로예요.',
    `<p>아래 장에서는 화면마다 값을 하나씩 돌려 봐요. 초기화, 내장 건반, 저장은 <b>소리 내기와 음색 관리</b> 장에 있어요.</p>
<ol><li><b>한 번에 값 하나만</b> 바꿔요.</li><li>같은 음을 치면서 낮은 음, 가운데 음, 높은 음을 들어요.</li><li>듣고 나면 원래 값으로 돌려놓고 다음 값으로 가요.</li><li>뭘 건드렸는지 모르겠으면 U01로 다시 초기화해요.</li></ol>
<p class="note box"><b>조심할 곳은 세 군데뿐이에요.</b> 저장 화면에서 Yes를 누르면 그 칸의 프리셋을 덮어써요. SYSTEM은 기기 전체 설정이에요. UTILITY의 U04, U05와 전원을 켤 때의 A + B + Yes는 저장된 것을 바꿔요. 이 세 곳은 합주 준비와 백업 장에 있어요.</p>`,
    ['값 하나를 바꿨다가 원래대로 돌려놨다']
  );

  const osc = add(S[1], `<p><b>shp</b>는 Shape(모양), <b>coa</b>는 Coarse(반음 단위 음높이), <b>fin</b>은 Fine(센트 단위 음높이)의 줄임이에요. 종류마다의 소리와 shp 변화는 이 장의 파형 그림과 종류 쪽에 있어요.</p><p class="note">OSC3의 <b>mx3</b>는 OSC3 소리의 음량이에요. OSC1을 fmSi 같은 FM 종류로 두면, mx3가 0이어도 OSC3는 OSC1을 흔들어요. 필터를 흔드는 양은 FILTER 보조 화면의 fm3예요.</p>`);

  const voice = add(M[0], `<table class="tbl"><thead><tr><th>uni</th><th>음색 하나만 쓸 때</th><th>A와 B를 같이 쓸 때 (콤비)</th></tr></thead><tbody>
<tr><td>1</td><td>12음</td><td>6음</td></tr><tr><td>2</td><td>6음</td><td>3음</td></tr><tr><td>3</td><td>4음</td><td>2음</td></tr><tr><td>6</td><td>2음</td><td>1음</td></tr></tbody></table>
<p>uni를 바꾸면 울리던 음이 끊겨요. Mono, Legato에서 uni가 어떻게 동작하는지는 매뉴얼에 없어요.</p>`);
  const mixer = add(S[3], `<p>화면에는 OSC1 음량만 <b>MIX1</b>처럼 대문자로 나와요. mx2, mx3, nze는 소문자예요.</p>`);
  const matrixEnd = add(S[11], `<p class="note box">M을 돌려도 변화가 없으면 세 가지를 확인하세요. 매트릭스에 mod knob이나 *knb 소스를 쓴 줄이 있는지, 그 줄의 Amt가 0이 아닌지, PROGRAM P11에서 M이 다른 값에 배정돼 있지 않은지예요.</p>`);

  const program = {
    ...M[2],
    t: 'PROGRAM P01: 분류, 음량, 템포',
    h: M[2].h.replace(
      `<ul><li><b>P02</b> (arp, lat, bpm): "ARP 주 화면과 켜기" 쪽에서 해봤어요.</li><li><b>P03</b> (polarity, dst): "ARP 패턴 화면과 P03" 쪽에서 해봤어요.</li><li><b>P04</b> (cho, eq): "FX 리버브 화면과 P04" 쪽에서 해봤어요.</li></ul>`,
      `<p><b>P02</b>의 arp, lat, bpm은 ARP 화면에서 Alt를 누르면 보여요. 각 칸의 뜻과 켜는 법은 ARP 장에 있어요.</p><p><b>P03</b>의 polarity, dst는 ARP 패턴 화면에서 Alt를 누르면 보여요. 뜻은 ARP 장의 패턴 쪽에 있어요.</p><p><b>P04</b>의 cho, eq는 FX 화면에서 Alt를 누르면 보여요. 뜻은 FX 장의 리버브 쪽에 있어요.</p>`
    )
  };

  const recipe = {
    ...make[7],
    h: make[7].h.replace('각 화면의 글자 뜻과 돌려 보는 순서는 앞의 화면 장에 다 있어요.', '각 화면의 글자 뜻과 돌려 보는 순서는 그 화면 장에 있어요.')
  };

  const backup = add(M[9], `<p><b>공장 초기화가 바꾸는 것</b></p><ul><li>SYSTEM 설정이 기본값으로 돌아가요.</li><li>P000~P119는 공장 음색 120개로 바뀌어요.</li><li>나머지 프로그램 칸 380개는 기본 초기화 소리로 채워져요. P120~P299와, 콤비 100개의 프로그램 A·B가 여기에 들어가요.</li><li>콤비 C00~C99는 기본 설정으로 돌아가요.</li><li>웨이브테이블 뱅크는 직접 넣은 것까지 그대로 남아요. 공장 뱅크를 다시 넣지는 않아요.</li></ul><p><b>하는 법:</b> 전원을 끄고, A·B·Yes만 누른 채 전원을 켜요. 초기화가 시작되면 버튼을 떼요. 화면에 Init. System, Init. Presets, Init. Combis가 차례로 잠깐 나와요. 시작이 끝날 때까지 전원을 유지하세요. 확인 창은 없어요.</p><p class="note">SYSTEM만 되돌리고 저장한 프로그램과 콤비는 남기려면 U05를 쓰세요. U03은 프로그램만 보내고 콤비의 공통 설정은 보내지 않아요. 콤비까지 백업하려면 콤비를 통째로 다루는 라이브러리언이 필요해요. 출처: 매뉴얼 v3.1.1, 8 Factory reset.</p>`);

  const combi = add(M[6], `<p><b>스플릿으로 나누는 순서</b></p><ol><li>저장할 편집이 있으면 먼저 저장해요.</li><li>ARP를 길게 눌러 S01을 <b>combi</b>로 바꿔요.</li><li>A를 두 번 탭해 왼손 음색, B를 두 번 탭해 리드 음색을 불러와요.</li><li>MATRIX를 길게 눌러 C01에서 <b>splitAB</b>와 스플릿 음을 정해요.</li><li>C02에서 두 음색 음량을 맞춰요.</li><li>A를 길게 눌러 이름을 짓고, 엔코더 4로 콤비 칸을 고른 뒤 Yes로 저장해요.</li><li>불러올 때는 A+B/Yes를 두 번 탭해요.</li></ol>`);

  const connect = base[0].s.map((p, i) => i === 2 ? {
    ...p,
    k: '오실레이터에서 출력까지. OSC3는 OSC1과 필터도 흔들 수 있어요. 버튼 순서도 거의 이 순서예요.',
    h: figSynth + '<p>여기에 엔벨로프 3개(ENV1 음량, ENV2 필터, ENV3 자유), LFO 3개, 매트릭스 12줄이 값을 움직여요. 그림에는 LFO, ENV3, 매트릭스를 넣지 않았어요.</p><ul><li>보이스는 12개예요. 음색 하나면 12음, 두 음색(A와 B)을 같이 쓰면 6음씩이에요.</li><li>프로그램은 P000~P299의 300칸, 콤비는 C00~C99의 100칸이에요.</li></ul><p class="note">출처: Audiothingies MicroMonsta 2 User Manual v3.1.1, 6 Synthesis overview, 그림 1.</p>'
  } : p);

  return [
    ch('구성과 연결', connect),
    ch('화면과 버튼', buttons),
    ch('소리 내기와 음색 관리', [base[2].s[0], load, base[2].s[3], base[2].s[4]]),
    ch('OSC', [
      practice,
      osc,
      page('파형 그림: shp를 바꾸면 모양이 이렇게 달라져요', '매뉴얼에 그려진 파형이에요. 같은 종류라도 shp에 따라 모양이 달라져요.', figWaves + '<p class="note">출처: Audiothingies MicroMonsta 2 User Manual v3.1.1, 7.2.4 Main waveform diagrams.</p>', ['그림에서 Squr의 shp를 올리면 펄스가 가늘어지는 걸 봤다']),
      S[2]
    ]),
    ch('MIXER와 DRIVE', [mixer, S[6]]),
    ch('FILTER', [S[4], S[5]]),
    ch('ENV와 VOICE', [S[7], voice, M[1]]),
    ch('LFO와 MATRIX', [
      page('LFO 파형 그림', 'bi는 원래 값의 위아래, uni는 한쪽으로만 움직여요.', figLfo + '<p class="note">출처: Audiothingies MicroMonsta 2 User Manual v3.1.1, 7.7.1 Bipolar LFO waveforms, 7.7.2 Unipolar LFO waveforms.</p>', ['bi와 uni 파형이 움직이는 방향이 다르다는 걸 그림에서 봤다']),
      S[8],
      page('매뉴얼의 움직임 레시피', '비브라토, 트레몰로, 필터 움직임은 LFO와 매트릭스를 같이 맞춰야 들려요.', `<table class="tbl wrap"><thead><tr><th>하고 싶은 것</th><th>LFO1</th><th>매트릭스</th><th>먼저 둘 값</th></tr></thead><tbody>
<tr><td>비브라토</td><td>bi sin</td><td>lfo1 → ptch, 작은 + 값</td><td>음높이가 친 음 위아래로 움직여요.</td></tr>
<tr><td>트레몰로</td><td>uni ad_A, 모드 vce</td><td>lfo1 → vca, − 값</td><td>음량은 처음부터 최대라서 + 값만으로는 이 파형이 안 들려요.</td></tr>
<tr><td>필터 움직임</td><td>uni ad_A</td><td>lfo1 → cuto, + 값</td><td>cut을 낮게 둬요. LFO가 필터를 열었다가 원래 cut으로 돌려요.</td></tr>
<tr><td>필터를 닫았다 열기</td><td>uni ad_A</td><td>lfo1 → cuto, − 값</td><td>cut을 높게 둬요.</td></tr></tbody></table>
<p>bi 소스는 맞춰 둔 값의 위아래로 움직이고, uni 소스는 맞춰 둔 값에서 한쪽으로 갔다가 돌아와요. 소스가 0이면 움직이지 않아요. − 값은 방향을 뒤집고, 목적지가 끝에 닿으면 그쪽으로는 더 안 움직여요.</p>
<p class="note">출처: Audiothingies MicroMonsta 2 User Manual v3.1.1, 7.8.2 Unipolar and bipolar modulation.</p>`, ['비브라토 레시피대로 lfo1 → ptch를 만들어 봤다']),
      S[9],
      S[10],
      matrixEnd
    ]),
    ch('ARP', [S[12], S[13]]),
    ch('FX', [S[14], S[15]]),
    ch('PROGRAM', [program, M[3], M[4]]),
    ch('합주 준비와 백업', [combi, M[7], M[8], backup]),
    ch('따라 하기: 리드 하나', [recipe])
  ];
}
