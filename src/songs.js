// 곡별 음색: 합주할 곡의 신스 파트를 MicroMonsta2 프리셋으로 만드는 쪽 (신스별 사용법 → MicroMonsta2 → 요약과 합주 세팅)
// 파라미터 이름과 범위는 공식 매뉴얼 v3.1 기준이에요. 값은 쪽마다 "잰 값"인지 "출발 값"인지 밝혀요.
import { panel, lcd, edmap } from './mm2.js';

const G = 'MicroMonsta2 · 요약과 합주 세팅';
const T = (head, rows) => `<table class="tbl"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;

export const SONGS_MM2 = [{ n: '곡별 음색', g: G, s: [
  { t: '곡 음색을 프리셋으로 만드는 순서', k: '에디터에서 값을 넣고, 본체에서 빈 칸에 저장하고, 합주용 콤비에 넣어요.',
    h: `<p>곡마다 쓰는 음색을 미리 만들어 프리셋 칸에 넣어 두면, 합주실에서는 불러오기만 하면 돼요. 다음 쪽부터 곡별 값이 나와요. 순서는 모든 곡이 같아요.</p>
${edmap(['PROGRAM'], '시작과 끝은 PROGRAM 섹션')}
<ol>
<li><b>연결:</b> MicroMonsta2를 USB로 컴퓨터에 연결하고 MonstaGuru 에디터를 열어요. 처음이면 "MonstaGuru 에디터" 안내의 준비와 연결을 먼저 해요.</li>
<li><b>초기화:</b> PROGRAM의 <b>INIT</b>을 눌러 기본 소리에서 시작해요. 이름 칸에 곡 이름을 써요.</li>
<li><b>값 넣기:</b> 곡별 표를 위에서 아래로 따라가요. 한 줄 넣을 때마다 건반을 쳐서 소리가 어떻게 바뀌는지 들어요.</li>
<li><b>원곡과 맞추기:</b> 원곡과 내 소리를 같은 음, 같은 음량으로 번갈아 들으면서 한 번에 하나만 고쳐요.</li>
<li><b>본체에 저장:</b> 에디터로 바꾼 소리는 "지금 편집 중인 소리"일 뿐이에요. 본체에서 <b>A를 길게</b> → 엔코더 4로 빈 칸(P120 이후) → <b>Yes</b>.</li>
<li><b>컴퓨터에도 저장:</b> 에디터 PROGRAM의 <b>SAVE</b>로 파일을 남겨요.</li>
<li><b>합주용으로 묶기:</b> 한 곡에서 음색 두 개를 쓰면 "합주 세팅"의 스플릿 쪽대로 콤비에 넣어요.</li></ol>
${panel({ A: '길게', E4: '저장 칸', YES: '확정' }, '5번: 본체에서 저장. 고른 칸은 덮어써져요')}
<p class="note box"><b>표 읽는 법.</b> 값은 본체 화면에 나오는 숫자와 범위로 적었어요. 에디터에서는 같은 이름의 노브를 돌려요. 에디터 노브가 숫자를 어떻게 보여 주는지는 실제 화면으로 확인하지 못했어요. 숫자가 안 보이면 범위 안에서의 위치(예: 0~255에서 150이면 절반보다 조금 위)로 맞추세요.</p>`,
    c: ['에디터에서 INIT으로 시작해 본체 빈 칸에 저장하는 순서를 한 번 해봤다'] },
  { t: '신보물섬 · 인트로 리드 (측정 전 출발 값)', k: '톱니 두 개를 밝게 열고, 필터 엔벨로프로 첫머리를 또렷하게, LFO로 비브라토를 항상 걸어요.',
    h: `<p class="note box"><b>원곡을 재서 정한 값이 아니에요.</b> 이 앱을 만든 쪽은 원곡을 들을 수 없었고, 이 음색의 실제 설정값은 공개된 자료가 없어요. 아래는 "첫머리가 또렷하고 밝은 톱니 계열 리드에 비브라토가 깊게 걸린 소리"라고 가정하고 고른 <b>출발 값</b>이에요. 이 가정도 원곡으로 확인하지 못했어요. 원곡과 번갈아 들으며 고쳐 쓰세요.</p>
${edmap(['OSCILLATOR 1', 'OSCILLATOR 2', 'FILTER', 'ENVELOPE 1', 'ENVELOPE 2', 'VOICE', 'LFO 1', 'MODULATION', 'EFFECTS'], '이 음색에서 만지는 섹션')}
<ol class="patch">
<li><b>OSCILLATOR 1</b> <small>본체: OSC 탭 → OSC1</small><div>Sawtooth(Saw), Shape(shp) 0, Coarse(coa) 0, Fine(fin) 0</div><p class="note">톱니는 배음이 많아서 밝은 리드의 재료가 돼요</p></li>
<li><b>OSCILLATOR 2</b> <small>본체: OSC 한 번 더 탭 → OSC2</small><div>Sawtooth(Saw), Fine(fin) +7</div><p class="note">몇 센트 어긋나게 겹쳐(디튠) 소리를 두껍게 해요</p></li>
<li><b>OSCILLATOR 1·2의 Mix</b> <small>본체: OSC 길게 → MIXER</small><div>MIX1 100, mx2 70, mx3 0, nze 0 (범위 0~127)</div><p class="note">OSC2는 두께만 보태도록 조금 작게</p></li>
<li><b>FILTER &amp; MIX</b> <small>본체: FILTER 탭</small><div>Lowpass 2(LP2), Cutoff(cut) 150 (0~255), Reso(res) 20 (0~127), Env(env) +40 (−99~+99)</div><p class="note">평소에는 조금 닫아 두고, 칠 때만 엔벨로프가 열어서 첫머리가 톡 튀어요</p></li>
<li><b>ENVELOPE 2</b> <small>본체: FILTER 화면에서 Alt 누른 채 → ENV2</small><div>Attack 0, Decay 45, Sustain 40, Release 20 (범위 0~127)</div><p class="note">필터가 열렸다가 빨리 닫히는 시간이에요. Decay가 짧을수록 더 톡 쏴요</p></li>
<li><b>ENVELOPE 1</b> <small>본체: ENV 탭 → ENV1</small><div>Attack 0, Decay 90, Sustain 90, Release 20</div><p class="note">바로 나오고, 누르고 있으면 조금 줄어들고, 떼면 금방 끝나요</p></li>
<li><b>VOICE의 Assign Mode</b> <small>본체: ENV 길게 → V01 assign</small><div>Mono</div><p class="note">멜로디 한 줄이라 한 번에 한 음만 나게 해요</p></li>
<li><b>LFO 1</b> <small>본체: LFO 탭 → LFO1</small><div>사인파(본체 표기 bi sin), Speed(spd) 80 (0~127)</div><p class="note">비브라토는 음높이를 위아래로 고르게 흔드는 거라 사인파를 써요</p></li>
<li><b>MATRIX 1</b> <small>본체: MATRIX 탭 → M01</small><div>Src lfo1, Dst ptch(Pitch), Amt +6 (−99~+99)</div><p class="note">lfo1*whl이 아니라 lfo1을 고르면 모드휠을 안 올려도 항상 걸려요</p></li>
<li><b>EFFECTS</b> <small>본체: FX 탭 → 딜레이, 한 번 더 탭 → 리버브</small><div>DELAY Send(lvl) 15, REVERB Send(lvl) 10</div><p class="note">합주에서 묻히지 않게 공간은 아주 조금만</p></li></ol>
${lcd('FLTR cut res env', 'LP2  150  20 +40', ['종류', 'cut', 'res', 'env'], '4번을 넣은 뒤의 필터 화면')}
${lcd('M01 Src:lfo1', 'Dst:ptch Amt: +6', ['줄 M01', '목적지 Dst', '소스 Src', '양 Amt'], '9번을 넣은 뒤의 매트릭스 화면')}
<h3>원곡과 번갈아 들으며 고치기</h3>
${T(['원곡과 다르게 들리는 점', '고칠 값'], [
      ['원곡이 더 밝아요 / 더 어두워요', 'Cutoff(cut)를 올려요 / 내려요'],
      ['첫머리가 덜 튀어요 / 너무 튀어요', 'Env(env)를 올려요 / 내려요. 그다음 ENV2 Decay'],
      ['음이 너무 흔들려요 / 덜 흔들려요', 'M01 Amt를 내려요 / 올려요'],
      ['흔들리는 속도가 달라요', 'LFO1 Speed(spd)'],
      ['원곡이 더 얇아요', 'mx2를 내리거나 OSC2 Fine을 0 쪽으로'],
      ['음과 음 사이가 미끄러지듯 이어져요', 'V01을 Legato로, V02 gld(글라이드)를 조금 올려요'],
      ['합주에서 묻혀요', '리버브와 딜레이를 0으로, Cutoff를 조금 올려요']])}
${panel({ OSC: '1~3', FILTER: '4~5', ENV: '6~7', LFO: '8', MATRIX: '9', FX: '10', A: '저장' }, '본체만으로 할 때 누르는 순서')}
<p class="note">출처: 파라미터 이름과 범위는 Audiothingies MicroMonsta 2 User Manual v3.1. 값 자체는 출처가 없는 출발 값이에요.</p>`,
    c: ['표대로 넣고 소리를 냈다', '원곡과 번갈아 들으며 세 군데 이상 고쳤다', 'SHINLEAD 같은 이름으로 빈 칸에 저장했다'] }
] }];
