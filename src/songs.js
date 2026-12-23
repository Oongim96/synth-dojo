// 곡별 음색: 합주할 곡의 신스 파트를 MicroMonsta2 프리셋으로 만드는 쪽 (신스별 사용법 → MicroMonsta2 → 요약과 합주 세팅)
// 파라미터 이름과 범위는 공식 매뉴얼 v3.1 기준이에요. 값은 쪽마다 "잰 값"인지 "출발 값"인지 밝혀요.
import { panel, lcd } from './mm2.js';
import { mged } from './mged.js';

// 에디터 그림: 하늘색 = 이 단계에서 바꿀 곳과 넣을 값
const M = (set, only) => mged(set, only, 'MonstaGuru 에디터: 하늘색이 바꿀 곳과 넣을 값');
// 커스텀 비주얼 에디터를 값이 들어간 채로 여는 버튼과 안내
const CE = (hash, tabs) => `<h3>커스텀 비주얼 에디터로 넣기</h3>
<p class="row"><a class="dl fill" href="mm2-editor/index.html#${hash}">이 값이 들어간 채로 커스텀 에디터 열기</a></p>
<ol><li>위 버튼을 누르면 커스텀 비주얼 에디터가 열리고, 이 쪽의 값이 화면에 이미 들어가 있어요. 이름 칸에 음색 이름이 보이면 된 거예요.</li><li>MicroMonsta2를 USB로 연결하고 <b>MIDI 연결</b>을 눌러요. <b>MM2</b> 칸에 MicroMonsta2가 골라졌는지 봐요.</li><li><b>전체 보내기</b>를 눌러요. 화면의 음색이 본체의 "지금 편집 중인 소리"로 가요. <b>MM2에서 불러오기</b>는 누르지 마세요. 본체의 소리가 화면 값을 덮어써요.</li><li>건반을 쳐서 소리를 확인하고, 본체에서 <b>A를 길게</b> 눌러 빈 칸에 저장해요.</li></ol>
<p>값을 확인하거나 고치고 싶으면 커스텀 에디터 위쪽의 탭에서 찾아요.</p>\n<ul>${tabs.map(t => `<li><b>${t[1]}</b> 탭: ${t[0]}</li>`).join('')}</ul>
<p class="note">커스텀 에디터는 PC Chrome에서 써요. 연결이 처음이면 MicroMonsta2 메뉴의 <b>커스텀 비주얼 에디터 사용법</b>을 먼저 봐요. 실제 MicroMonsta2에 연결해서 시험한 적은 아직 없어요.</p>`;

const G = 'MicroMonsta2 · 요약과 합주 세팅';
const T = (head, rows) => `<table class="tbl"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;

export const SONGS_MM2 = [{ n: '곡별 음색', g: G, s: [
  { t: '곡 음색을 프리셋으로 만드는 순서', k: '에디터에서 값을 넣고, 본체에서 빈 칸에 저장하고, 합주용 콤비에 넣어요.',
    h: `<p>곡마다 쓰는 음색을 미리 만들어 프리셋 칸에 넣어 두면, 합주실에서는 불러오기만 하면 돼요. 다음 쪽부터 곡별 값이 나와요. 순서는 모든 곡이 같아요.</p>
${M({ Init: 1, Save: 1, Name: 'KAIJU' }, ['Program'])}
<ol>
<li><b>연결:</b> MicroMonsta2를 USB로 컴퓨터에 연결하고 MonstaGuru 에디터를 열어요. 처음이면 "MonstaGuru 에디터" 안내의 준비와 연결을 먼저 해요.</li>
<li><b>초기화:</b> PROGRAM의 <b>INIT</b>을 눌러 기본 소리에서 시작해요. 이름 칸에 곡 이름을 써요.</li>
<li><b>값 넣기:</b> 곡별 표를 위에서 아래로 따라가요. 한 줄 넣을 때마다 건반을 쳐서 소리가 어떻게 바뀌는지 들어요.</li>
<li><b>원곡과 맞추기:</b> 원곡과 내 소리를 같은 음, 같은 음량으로 번갈아 들으면서 한 번에 하나만 고쳐요.</li>
<li><b>본체에 저장:</b> 에디터로 바꾼 소리는 "지금 편집 중인 소리"일 뿐이에요. 본체에서 <b>A를 길게</b> → 엔코더 4로 빈 칸(P120 이후) → <b>Yes</b>.</li>
<li><b>컴퓨터에도 저장:</b> 에디터 PROGRAM의 <b>SAVE</b>로 파일을 남겨요.</li>
<li><b>합주용으로 묶기:</b> 한 곡에서 음색 두 개를 쓰면 "합주 세팅"의 스플릿 쪽대로 콤비에 넣어요.</li></ol>
${panel({ A: '길게', E4: '저장 칸', YES: '확정' }, '5번: 본체에서 저장. 고른 칸은 덮어써져요')}
<h3>프리셋 파일(.syx)이 있는 곡은</h3>
<p>곡 쪽에 프리셋 파일이 있으면 값을 손으로 넣지 않고 파일을 불러와도 돼요. 불러온 소리도 "지금 편집 중인 소리"라서 5번처럼 본체에서 저장해야 칸에 남아요.</p>
<ol><li>곡 쪽의 파일 버튼을 눌러 컴퓨터에 내려받아요.</li><li>MonstaGuru 에디터 PROGRAM의 <b>LOAD</b>로 그 파일을 열어요. MicroMonsta2 메뉴의 커스텀 비주얼 에디터에서는 <b>.syx 열기</b>예요.</li><li>건반을 쳐서 소리가 바뀌었는지 확인하고, 본체에서 <b>A를 길게</b> 눌러 빈 칸에 저장해요.</li></ol>
<p class="note">처음 불러오기 전에 지금 들어 있는 음색을 먼저 백업하세요 (본체 조작 안내의 "백업과 초기화", 또는 에디터 라이브러리언).</p>
<h3>표와 그림 읽는 법</h3>
<ul><li>값은 본체 화면에 나오는 숫자와 범위로 적었어요. 에디터에서는 같은 이름의 노브를 돌려요.</li><li>단계마다 MonstaGuru 에디터의 그 섹션 그림이 붙어 있어요. <b>하늘색 테두리</b>가 바꿀 곳이고, 하늘색 칸 안의 글자와 숫자가 넣을 값이에요.</li><li>실제 MonstaGuru 에디터에서는 노브에 마우스를 올리거나 돌리는 동안 노브 아래 이름 자리에 지금 숫자가 나와요 (에디터 3.0 화면에서 확인). 그 숫자가 그림의 하늘색 숫자와 같아지게 돌리면 돼요.</li></ul>
${M({ 'Filter Cutoff Frequency': 110, 'Filter Type': 'Lowpass 4' }, ['Filter & Mix'])}
<h3>커스텀 비주얼 에디터로 할 때</h3>
<p>곡 쪽마다 <b>이 값이 들어간 채로 커스텀 에디터 열기</b> 버튼이 있어요. 누르면 커스텀 비주얼 에디터가 그 곡의 값이 이미 들어간 상태로 열려요. 손으로 넣을 것은 없고, <b>MIDI 연결</b> → <b>전체 보내기</b> → 본체에서 저장만 하면 돼요. 자세한 순서는 곡 쪽에 있어요.</p>
<p class="note">그림의 컨트롤 위치와 이름은 MonstaGuru 에디터 3.0 화면에서 잰 것이고, 그림 자체는 직접 그린 거예요. 실제 MicroMonsta2에 연결해서 시험한 적은 아직 없어요.</p>`,
    c: ['에디터에서 INIT으로 시작해 본체 빈 칸에 저장하는 순서를 한 번 해봤다'] },
  { t: '괴수(怪獣) · 2절 꿈틀거리는 신스 (미검증 출발 값)', k: '톱니 두 개를 가파른 필터로 반쯤 닫고, 박자에 맞춘 LFO가 컷오프를 천천히 열었다 닫았다 해요.',
    h: `<p class="note box"><b>원곡을 재서 정한 값이 아니에요.</b> 구간은 개인 분석 글 한 편(note, 沼田謙一 「サカナクション 怪獣の分析」)이 "2절 A에서 G♯m–E를 길게 끄는 진행으로 바뀌며 うねうね(꿈틀꿈틀)한 신스가 들어온다"고 적은 것에 기대고 있어요. 몇 분 몇 초인지는 그 글에 없어요. 값은 그 묘사를 보고 고른 <b>출발 값</b>이고, 실제 MicroMonsta2로도 원곡 음원으로도 확인하지 못했어요.</p>
${T(['곡 정보', '값', '근거'], [
      ['조(키)', 'G♯m', '위 분석 글'],
      ['빠르기', '180 BPM', 'KeyTube의 자동 분석값 (감수되지 않은 값이라고 적혀 있어요)']])}
<h3>왜 꿈틀거리나</h3>
<p>필터의 컷오프를 손으로 천천히 올렸다 내렸다 하면 소리가 "우와우와" 하고 열렸다 닫혀요. 그 손을 LFO가 대신하는 거예요. LFO 속도를 곡의 박자에 묶어 두면(템포 싱크) 꿈틀거림이 박자와 같이 가요.</p>
<p class="row"><a class="dl" href="mm2-presets/KAIJU-UNE.syx" download>프리셋 파일 받기: KAIJU-UNE.syx</a></p>
<ol class="patch">
<li><b>OSCILLATOR 1</b> <small>본체: OSC 탭 → OSC1</small><div>Sawtooth(Saw), 나머지는 초기값 그대로</div>${M({ 'Oscillator 1 Algorithm': 'Sawtooth' }, ['Oscillator 1'])}<p class="note">톱니는 배음이 많아서 필터로 깎을 거리가 많아요. 깎을 게 많아야 꿈틀거림이 잘 들려요</p></li>
<li><b>OSCILLATOR 2</b> <small>본체: OSC 한 번 더 탭 → OSC2</small><div>Sawtooth(Saw), Fine(fin) +6</div>${M({ 'Oscillator 2 Algorithm': 'Sawtooth', 'Oscillator 2 Fine Tuning': 6 }, ['Oscillator 2'])}<p class="note">몇 센트 어긋나게 겹쳐(디튠) 두껍게 해요</p></li>
<li><b>OSCILLATOR 1·2의 Mix</b> <small>본체: OSC 길게 → MIXER</small><div>MIX1 100, mx2 100 (범위 0~127)</div>${M({ 'Oscillator 1 Mix': 100, 'Oscillator 2 Mix': 100 }, ['Oscillator 1', 'Oscillator 2'])}<p class="note">두 톱니를 같은 크기로 섞어요</p></li>
<li><b>FILTER &amp; MIX</b> <small>본체: FILTER 탭</small><div>Lowpass 4(LP4), Cutoff(cut) 110 (0~255), Reso(res) 50 (0~127)</div>${M({ 'Filter Type': 'Lowpass 4', 'Filter Cutoff Frequency': 110, 'Filter Resonance': 50 }, ['Filter & Mix'])}<p class="note">LP4는 가장 가파르게 깎는 종류예요. 레조넌스를 올리면 컷오프 자리가 도드라져서 움직임이 또렷해져요</p></li>
<li><b>ENVELOPE 1</b> <small>본체: ENV 탭 → ENV1</small><div>Attack 20, Decay 64, Sustain 127, Release 50 (0~127)</div>${M({ 'Envelope 1 Attack': 20, 'Envelope 1 Decay': 64, 'Envelope 1 Sustain': 127, 'Envelope 1 Release': 50 }, ['Envelope 1'])}<p class="note">살짝 부드럽게 나오고, 누르는 동안 그대로 있고, 떼면 조금 남아요</p></li>
<li><b>LFO 1</b> <small>본체: LFO 탭 → LFO1</small><div>사인파(본체 표기 bi sin), 모드 Free(fre), Speed(spd)를 127 위로 올려 /2</div>${M({ 'LFO 1 Waveform': 'Sine', 'LFO 1 Trigger Mode': 'Free', 'LFO 1 Speed': '/2' }, ['LFO 1'])}<p class="note">/2는 2분음표 한 번에 한 바퀴예요. 180 BPM이면 약 0.67초에 한 번 꿈틀거려요. fre는 건반과 상관없이 계속 도는 모드라 화음을 바꿔 쳐도 흐름이 안 끊겨요</p></li>
<li><b>MATRIX 1</b> <small>본체: MATRIX 탭 → M01</small><div>Src lfo1, Dst cuto(Cutoff), Amt +35 (−99~+99)</div>${M({ 'Matrix 1 Source': 'LFO1', 'Matrix 1 Destination': 'Cutoff', 'Matrix 1 Amount': 35 }, ['Matrix 1'])}<p class="note">LFO 1이 컷오프를 움직이게 잇는 줄이에요. 이 줄이 없으면 LFO는 돌기만 하고 들리지 않아요</p></li>
<li><b>MATRIX 2</b> <small>본체: M02</small><div>Src lfo1*knb, Dst cuto(Cutoff), Amt +30</div>${M({ 'Matrix 2 Source': 'LFO1*Knob', 'Matrix 2 Destination': 'Cutoff', 'Matrix 2 Amount': 30 }, ['Matrix 2'])}<p class="note">본체 오른쪽 아래 M 노브를 돌린 만큼 꿈틀거림이 더 깊어져요. 연주하면서 조절하는 용도예요</p></li>
<li><b>EFFECTS의 CHORUS</b> <small>본체: FX 화면에서 Alt 누른 채 → P04 cho</small><div>Type 1 (cho 1)</div>${M({ 'Chorus Mode': 'Type 1' }, ['Effects'])}<p class="note">소리를 좌우로 넓혀요</p></li>
<li><b>EFFECTS</b> <small>본체: FX 탭 → 딜레이, 한 번 더 탭 → 리버브</small><div>DELAY Feedb(fbk) 40, Send(lvl) 30 · REVERB Decay(dcy) 80, Send(lvl) 40</div>${M({ 'Delay Feedback': 40, 'Delay Send Level': 30, 'Reverb Decay Time': 80, 'Reverb Send Level': 40 }, ['Effects'])}<p class="note">뒤에서 공간을 채우는 소리라 리드보다 넉넉하게 걸어요</p></li>
<li><b>PROGRAM의 Tempo</b> <small>본체: LFO 길게 → PROGRAM P01 → 엔코더 4 bpm</small><div>180</div>${M({ 'Program Tempo': 180 }, ['Program'])}<p class="note">템포 싱크는 이 빠르기를 따라가요. 프리셋 파일에는 기본값 120이 들어 있어서 꼭 바꿔야 해요. 콤비 모드에서는 P01 대신 COMBI C04의 템포를 써요</p></li></ol>
${lcd('LFO1 wav spd mod', 'bi sin    /2 fre', ['wav 파형', 'wav 파형', 'spd 속도', 'mod 모드'], '6번을 넣은 뒤의 LFO 화면 (글자 배치는 예시)')}
${lcd('M01 Src:lfo1', 'Dst:cuto Amt:+35', ['줄 M01', '목적지 Dst', '소스 Src', '양 Amt'], '7번을 넣은 뒤의 매트릭스 화면')}
${CE('syx=KAIJU-UNE&set=tempo:140', [['오실레이터 Saw·FINE·LEVEL, 필터 종류(LP 4-pole)·CUTOFF·RESO', '오실레이터 · 필터'], ['ENVELOPE 1의 ATTACK~RELEASE, LFO 1의 파형(bi Sine)·모드(프리런)·싱크 /2', '엔벨로프 · LFO'], ['1번 줄 lfo1 → cutoff +35, 2번 줄 lfo1×knb → cutoff +30', '모듈레이션'], ['코러스 1, DLY FB·DLY LEVEL, REV DECAY·REV LEVEL', '보이스 · 이펙트'], ['TEMPO 180 BPM (버튼으로 열면 180으로 맞춰져 있어요)', '설정 · 노브 할당']])}
<h3>원곡과 번갈아 들으며 고치기</h3>
${T(['원곡과 다르게 들리는 점', '고칠 값'], [
      ['꿈틀거림이 원곡보다 빨라요', 'LFO1 Speed를 /1로 (180 BPM에서 약 1.33초에 한 번)'],
      ['꿈틀거림이 원곡보다 느려요', 'LFO1 Speed를 /4로 (약 0.33초에 한 번)'],
      ['덜 꿈틀거려요 / 너무 심해요', 'M01 Amt를 올려요 / 내려요'],
      ['너무 어두워요 / 밝아요', 'Cutoff(cut)를 올려요 / 내려요'],
      ['삐 하는 날카로운 소리가 거슬려요', 'Reso(res)를 내려요'],
      ['원곡은 음높이도 같이 출렁여요', 'M03에 Src lfo1, Dst ptch, Amt +2~+5를 더해요'],
      ['떼면 뚝 끊겨요', 'ENV1 Release를 올려요'],
      ['박자와 따로 놀아요', 'P01 bpm이 180인지 봐요. 합주에서는 드러머 빠르기가 달라질 수 있어서 Speed를 싱크가 아닌 숫자(0~127)로 두고 귀로 맞추는 방법도 있어요']])}
${panel({ OSC: '1~3', FILTER: '4', ENV: '5', LFO: '6 · 길게 11', MATRIX: '7~8', FX: '9~10', A: '저장' }, '본체만으로 할 때 누르는 순서')}
<p class="note box"><b>프리셋 파일에 대해.</b> 파일은 펌웨어 3.0 형식(형식 번호 30)이에요. 공식 SysEx 안내서(V3.1)는 이 형식을 받을 때 펌웨어가 3.1 형식으로 바꿔 준다고 적고 있어요. 파일 안의 값이 위 표와 같다는 것은 파일을 풀어서 확인했어요. 실제 기기에 불러와 본 적은 없어요.</p>
<p class="note">출처: 파라미터 이름·범위·싱크 값은 Audiothingies MicroMonsta 2 User Manual v3.1과 공식 SysEx 문서(SYSEX_USER_GUIDE, SYSEX_PARAMETER_VALUES). 구간 묘사는 note 「サカナクション 怪獣の分析」(沼田謙一), 빠르기는 KeyTube.</p>`,
    c: ['표대로 넣거나 파일을 불러와서 소리를 냈다', 'P01 bpm을 180으로 맞췄다', '원곡과 번갈아 들으며 속도와 깊이를 고쳤다', '빈 칸에 저장했다'] },
  { t: '괴수(怪獣) · 인트로와 후렴의 패드 (미검증 출발 값)', k: '천천히 나타나고 천천히 사라지는 톱니 패드예요. 후렴 앞에서 F 노브로 직접 열어요.',
    h: `<p class="note box"><b>원곡을 재서 정한 값이 아니에요.</b> 같은 분석 글이 인트로에 "뒤에 옅게 패드가 있다"고 적었고, 오디오 매체 PHILE WEB의 리뷰(2025-03-01)는 "인트로 중간부터 신시사이저가 조금씩 쌓여 큰 파도가 되고, 후렴에서 공간 전체를 채운다"고 적었어요. 값은 그 묘사를 보고 고른 <b>출발 값</b>이고, 실제 기기와 원곡으로 확인하지 못했어요.</p>
<p class="row"><a class="dl" href="mm2-presets/KAIJU-PAD.syx" download>프리셋 파일 받기: KAIJU-PAD.syx</a></p>
<ol class="patch">
<li><b>OSCILLATOR 1 · 2</b> <small>본체: OSC 탭</small><div>둘 다 Sawtooth(Saw), OSC2 Fine(fin) +4</div>${M({ 'Oscillator 1 Algorithm': 'Sawtooth', 'Oscillator 2 Algorithm': 'Sawtooth', 'Oscillator 2 Fine Tuning': 4 }, ['Oscillator 1', 'Oscillator 2'])}<p class="note">살짝 디튠한 톱니 두 개가 패드의 기본 재료예요</p></li>
<li><b>OSCILLATOR 1·2의 Mix</b> <small>본체: OSC 길게 → MIXER</small><div>MIX1 100, mx2 100</div>${M({ 'Oscillator 1 Mix': 100, 'Oscillator 2 Mix': 100 }, ['Oscillator 1', 'Oscillator 2'])}<p class="note">같은 크기로 섞어요</p></li>
<li><b>FILTER &amp; MIX</b> <small>본체: FILTER 탭</small><div>Lowpass 2(LP2), Cutoff(cut) 70 (0~255), Reso(res) 10</div>${M({ 'Filter Type': 'Lowpass 2', 'Filter Cutoff Frequency': 70, 'Filter Resonance': 10 }, ['Filter & Mix'])}<p class="note">많이 닫아 둔 어두운 상태에서 시작해요. 여는 건 연주하면서 손으로 해요</p></li>
<li><b>ENVELOPE 1</b> <small>본체: ENV 탭 → ENV1</small><div>Attack 90, Decay 64, Sustain 127, Release 90</div>${M({ 'Envelope 1 Attack': 90, 'Envelope 1 Decay': 64, 'Envelope 1 Sustain': 127, 'Envelope 1 Release': 90 }, ['Envelope 1'])}<p class="note">어택과 릴리즈가 길어서 스르륵 나타나고 스르륵 사라져요</p></li>
<li><b>EFFECTS의 CHORUS</b> <small>본체: FX 화면에서 Alt 누른 채 → P04 cho</small><div>Type 1 (cho 1)</div>${M({ 'Chorus Mode': 'Type 1' }, ['Effects'])}<p class="note">좌우로 넓혀요</p></li>
<li><b>EFFECTS의 REVERB</b> <small>본체: FX 두 번 탭 → 리버브</small><div>Decay(dcy) 90, Send(lvl) 60</div>${M({ 'Reverb Decay Time': 90, 'Reverb Send Level': 60 }, ['Effects'])}<p class="note">울림을 길고 넉넉하게</p></li></ol>
${lcd('FLTR cut res env', 'LP2   70  10  +0', ['종류', 'cut', 'res', 'env'], '3번을 넣은 뒤의 필터 화면')}
${CE('syx=KAIJU-PAD', [['오실레이터 Saw·FINE·LEVEL, 필터 종류(LP 2-pole)·CUTOFF·RESO', '오실레이터 · 필터'], ['ENVELOPE 1의 ATTACK~RELEASE', '엔벨로프 · LFO'], ['코러스 1, REV DECAY·REV LEVEL', '보이스 · 이펙트']])}
<h3>치는 법</h3>
${panel({ F: '천천히 열기', VOL: '크기' }, '연주하면서 만지는 노브 두 개')}
<ul><li>화음을 길게 눌러요. 어택이 길어서 누르고 조금 뒤에 소리가 올라와요. 박자보다 조금 먼저 눌러요.</li><li>후렴 바로 앞부터 <b>F 노브</b>(컷오프)를 천천히 오른쪽으로 돌려 소리를 열어요.</li><li>절에서는 <b>VOLUME</b>을 줄이고 후렴에서 올려요.</li></ul>
<h3>원곡과 번갈아 들으며 고치기</h3>
${T(['다르게 들리는 점', '고칠 값'], [
      ['너무 늦게 나와요', 'ENV1 Attack을 내려요'],
      ['다음 화음과 겹쳐서 지저분해요', 'ENV1 Release와 REVERB Send를 내려요'],
      ['합주에서 다른 악기를 덮어요', 'Cutoff를 내리거나 VOLUME을 줄여요'],
      ['너무 얇아요', 'OSC2 Fine을 조금 더 올리거나 코러스를 Type 1+2로']])}
<p class="note box"><b>프리셋 파일에 대해.</b> 꿈틀거리는 신스 쪽과 같아요. 펌웨어 3.0 형식이고, 파일 안의 값이 위 표와 같다는 것만 확인했어요. 실제 기기에 불러와 본 적은 없어요.</p>
<p class="note">출처: 파라미터 이름과 범위는 Audiothingies MicroMonsta 2 User Manual v3.1. 소리 묘사는 note 「サカナクション 怪獣の分析」(沼田謙一), PHILE WEB 리뷰(杉山康介, 2025-03-01).</p>`,
    c: ['표대로 넣거나 파일을 불러와서 소리를 냈다', 'F 노브로 천천히 여는 연습을 했다', '빈 칸에 저장했다'] },
  { t: '신보물섬 · 인트로 리드 (측정 전 출발 값)', k: '톱니 두 개를 밝게 열고, 필터 엔벨로프로 첫머리를 또렷하게, LFO로 비브라토를 항상 걸어요.',
    h: `<p class="note box"><b>원곡을 재서 정한 값이 아니에요.</b> 이 앱을 만든 쪽은 원곡을 들을 수 없었고, 이 음색의 실제 설정값은 공개된 자료가 없어요. 아래는 "첫머리가 또렷하고 밝은 톱니 계열 리드에 비브라토가 깊게 걸린 소리"라고 가정하고 고른 <b>출발 값</b>이에요. 이 가정도 원곡으로 확인하지 못했어요. 원곡과 번갈아 들으며 고쳐 쓰세요.</p>
${T(['곡 정보', '값', '근거'], [
      ['조(키)', 'B♭장조 / G단조', '일본어 위키백과 「新宝島 (曲)」'],
      ['빠르기', '158 BPM (맨 앞은 박자가 자유로운 75)', '일본어 위키백과 「新宝島 (曲)」']])}
<ol class="patch">
<li><b>OSCILLATOR 1</b> <small>본체: OSC 탭 → OSC1</small><div>Sawtooth(Saw), Shape(shp) 0, Coarse(coa) 0, Fine(fin) 0</div>${M({ 'Oscillator 1 Algorithm': 'Sawtooth', 'Oscillator 1 Shape': 0, 'Oscillator 1 Coarse Tuning': 0, 'Oscillator 1 Fine Tuning': 0 }, ['Oscillator 1'])}<p class="note">톱니는 배음이 많아서 밝은 리드의 재료가 돼요</p></li>
<li><b>OSCILLATOR 2</b> <small>본체: OSC 한 번 더 탭 → OSC2</small><div>Sawtooth(Saw), Fine(fin) +7</div>${M({ 'Oscillator 2 Algorithm': 'Sawtooth', 'Oscillator 2 Fine Tuning': 7 }, ['Oscillator 2'])}<p class="note">몇 센트 어긋나게 겹쳐(디튠) 소리를 두껍게 해요</p></li>
<li><b>OSCILLATOR 1·2의 Mix</b> <small>본체: OSC 길게 → MIXER</small><div>MIX1 100, mx2 70, mx3 0, nze 0 (범위 0~127)</div>${M({ 'Oscillator 1 Mix': 100, 'Oscillator 2 Mix': 70, 'Oscillator 3 Mix': 0 }, ['Oscillator 1', 'Oscillator 2', 'Oscillator 3'])}${M({ 'White Noise Mix': 0 }, ['Filter & Mix'])}<p class="note">OSC2는 두께만 보태도록 조금 작게</p></li>
<li><b>FILTER &amp; MIX</b> <small>본체: FILTER 탭</small><div>Lowpass 2(LP2), Cutoff(cut) 150 (0~255), Reso(res) 20 (0~127), Env(env) +40 (−99~+99)</div>${M({ 'Filter Type': 'Lowpass 2', 'Filter Cutoff Frequency': 150, 'Filter Resonance': 20, 'Filter Envelope Amount': 40 }, ['Filter & Mix'])}<p class="note">평소에는 조금 닫아 두고, 칠 때만 엔벨로프가 열어서 첫머리가 톡 튀어요</p></li>
<li><b>ENVELOPE 2</b> <small>본체: FILTER 화면에서 Alt 누른 채 → ENV2</small><div>Attack 0, Decay 45, Sustain 40, Release 20 (범위 0~127)</div>${M({ 'Envelope 2 Attack': 0, 'Envelope 2 Decay': 45, 'Envelope 2 Sustain': 40, 'Envelope 2 Release': 20 }, ['Envelope 2'])}<p class="note">필터가 열렸다가 빨리 닫히는 시간이에요. Decay가 짧을수록 더 톡 쏴요</p></li>
<li><b>ENVELOPE 1</b> <small>본체: ENV 탭 → ENV1</small><div>Attack 0, Decay 90, Sustain 90, Release 20</div>${M({ 'Envelope 1 Attack': 0, 'Envelope 1 Decay': 90, 'Envelope 1 Sustain': 90, 'Envelope 1 Release': 20 }, ['Envelope 1'])}<p class="note">바로 나오고, 누르고 있으면 조금 줄어들고, 떼면 금방 끝나요</p></li>
<li><b>VOICE의 Assign Mode</b> <small>본체: ENV 길게 → V01 assign</small><div>Mono</div>${M({ 'Voice Assignment Mode': 'Mono' }, ['Voice'])}<p class="note">멜로디 한 줄이라 한 번에 한 음만 나게 해요</p></li>
<li><b>LFO 1</b> <small>본체: LFO 탭 → LFO1</small><div>사인파(본체 표기 bi sin), Speed(spd) 80 (0~127)</div>${M({ 'LFO 1 Waveform': 'Sine', 'LFO 1 Speed': 80 }, ['LFO 1'])}<p class="note">비브라토는 음높이를 위아래로 고르게 흔드는 거라 사인파를 써요</p></li>
<li><b>MATRIX 1</b> <small>본체: MATRIX 탭 → M01</small><div>Src lfo1, Dst ptch(Pitch), Amt +6 (−99~+99)</div>${M({ 'Matrix 1 Source': 'LFO1', 'Matrix 1 Destination': 'Pitch', 'Matrix 1 Amount': 6 }, ['Matrix 1'])}<p class="note">lfo1*whl이 아니라 lfo1을 고르면 모드휠을 안 올려도 항상 걸려요</p></li>
<li><b>EFFECTS</b> <small>본체: FX 탭 → 딜레이, 한 번 더 탭 → 리버브</small><div>DELAY Send(lvl) 15, REVERB Send(lvl) 10</div>${M({ 'Delay Send Level': 15, 'Reverb Send Level': 10 }, ['Effects'])}<p class="note">합주에서 묻히지 않게 공간은 아주 조금만</p></li></ol>
${lcd('FLTR cut res env', 'LP2  150  20 +40', ['종류', 'cut', 'res', 'env'], '4번을 넣은 뒤의 필터 화면')}
${lcd('M01 Src:lfo1', 'Dst:ptch Amt: +6', ['줄 M01', '목적지 Dst', '소스 Src', '양 Amt'], '9번을 넣은 뒤의 매트릭스 화면')}
${CE('set=o1a:6,o2a:6,o2f:71,m1:100,m2:70,m3:0,mn:0,falg:1,cut:150,res:20,fenv:168,e2a:0,e2d:45,e2s:40,e2r:20,e1a:0,e1d:90,e1s:90,e1r:20,vmode:2,l1w:0,l1s:80,ms1:18,md1:1,ma1:134,dlv:15,rlv:10&name=SHINLEAD', [['오실레이터 Saw·FINE·LEVEL, 필터 종류(LP 2-pole)·CUTOFF·RESO·ENV2 양', '오실레이터 · 필터'], ['ENVELOPE 1·2의 ATTACK~RELEASE, LFO 1의 파형(bi Sine)·SPEED', '엔벨로프 · LFO'], ['1번 줄 lfo1 → pitch +6', '모듈레이션'], ['모드 Mono, DLY LEVEL, REV LEVEL', '보이스 · 이펙트']])}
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
    c: ['표대로 넣고 소리를 냈다', '원곡과 번갈아 들으며 세 군데 이상 고쳤다', 'SHINLEAD 같은 이름으로 빈 칸에 저장했다'] },
  { t: '신보물섬 · 반복해서 깔리는 짧은 신스 (측정 전 출발 값)', k: '리드 음색에서 비브라토를 빼고 소리를 짧게 끊으면, 뒤에서 "톡톡" 하고 반복되는 받침 신스가 돼요.',
    h: `<p class="note box"><b>원곡을 재서 정한 값이 아니에요.</b> 리드 말고 이 곡의 건반 파트를 글로 적은 자료를 찾아보니 "패드"라고 적은 곳은 없었어요. 찾은 것은 두 가지예요. 일본어 위키백과는 이 곡을 "1980~90년대 초를 떠올리게 하는 레트로한 신시사이저 소리와 찍어 넣은 듯한 리듬 패턴"이라고 적었고, 개인 감상 글 한 편(note, sophian_tetsuo)은 "인트로 후반부터 A멜로, 후렴까지 신스인지 찍은 소리인지 모를 반복 음이 계속 흐른다"고 적었어요. 그래서 이 쪽은 그 <b>반복해서 깔리는 짧은 신스</b>를 다뤄요. 값은 그 묘사를 보고 고른 출발 값이고, 원곡과 실제 기기로 확인하지 못했어요.</p>
<p>앞 쪽의 리드 음색을 먼저 만들어 저장한 뒤, 그 음색에서 아래 다섯 군데만 바꿔 <b>다른 칸</b>에 저장하세요.</p>
<ol class="patch">
<li><b>MATRIX 1</b> <small>본체: MATRIX 탭 → M01</small><div>Amt 0</div>${M({ 'Matrix 1 Source': 'LFO1', 'Matrix 1 Destination': 'Pitch', 'Matrix 1 Amount': 0 }, ['Matrix 1'])}<p class="note">짧은 음에는 비브라토가 걸릴 틈이 없어요. 꺼요</p></li>
<li><b>ENVELOPE 1</b> <small>본체: ENV 탭 → ENV1</small><div>Attack 0, Decay 40, Sustain 0, Release 25 (0~127)</div>${M({ 'Envelope 1 Attack': 0, 'Envelope 1 Decay': 40, 'Envelope 1 Sustain': 0, 'Envelope 1 Release': 25 }, ['Envelope 1'])}<p class="note">서스테인이 0이면 건반을 누르고 있어도 소리가 금방 사라져요. 이게 "톡" 하고 끊기는 소리를 만들어요. 길이는 Decay로 정해요</p></li>
<li><b>FILTER &amp; MIX</b> <small>본체: FILTER 탭</small><div>Cutoff(cut) 110 (0~255), Reso(res) 25, Env(env) +60 (−99~+99)</div>${M({ 'Filter Type': 'Lowpass 2', 'Filter Cutoff Frequency': 110, 'Filter Resonance': 25, 'Filter Envelope Amount': 60 }, ['Filter & Mix'])}<p class="note">평소에는 더 닫아 두고 칠 때만 크게 열어서, 리드보다 첫머리가 더 튀게 해요</p></li>
<li><b>ENVELOPE 2</b> <small>본체: FILTER 화면에서 Alt 누른 채 → ENV2</small><div>Attack 0, Decay 30, Sustain 0, Release 25</div>${M({ 'Envelope 2 Attack': 0, 'Envelope 2 Decay': 30, 'Envelope 2 Sustain': 0, 'Envelope 2 Release': 25 }, ['Envelope 2'])}<p class="note">필터도 음량과 같이 빨리 닫혀요</p></li>
<li><b>VOICE의 Assign Mode</b> <small>본체: ENV 길게 → V01 assign</small><div>Modern</div>${M({ 'Voice Assignment Mode': 'Modern' }, ['Voice'])}<p class="note">여러 음을 같이 누를 수 있게 해요. 앞 음의 꼬리가 다음 음에 잘리지 않아요</p></li></ol>
${lcd('FLTR cut res env', 'LP2  110  25 +60', ['종류', 'cut', 'res', 'env'], '3번을 넣은 뒤의 필터 화면')}
${CE('set=o1a:6,o2a:6,o2f:71,m1:100,m2:70,m3:0,mn:0,falg:1,cut:110,res:25,fenv:188,e2a:0,e2d:30,e2s:0,e2r:25,e1a:0,e1d:40,e1s:0,e1r:25,vmode:0,l1w:0,l1s:80,ms1:18,md1:1,ma1:128,dlv:15,rlv:10&name=SHINSHRT', [['필터 CUTOFF·RESO·ENV2 양', '오실레이터 · 필터'], ['ENVELOPE 1·2의 ATTACK~RELEASE', '엔벨로프 · LFO'], ['1번 줄의 양 0', '모듈레이션'], ['모드 Modern', '보이스 · 이펙트']])}
<h3>원곡과 번갈아 들으며 고치기</h3>
${T(['다르게 들리는 점', '고칠 값'], [
      ['원곡 음이 더 길어요 / 더 짧아요', 'ENV1 Decay를 올려요 / 내려요'],
      ['첫머리가 덜 튀어요', 'Env(env)를 올리거나 ENV2 Decay를 더 짧게'],
      ['너무 어두워요 / 밝아요', 'Cutoff(cut)'],
      ['너무 두꺼워서 리드와 섞여요', 'MIXER에서 mx2를 0으로 내려 톱니 하나만 써요'],
      ['메아리가 박자를 흐려요', 'DELAY Send(lvl)를 0으로']])}
<h3>길게 깔리는 패드가 필요하면</h3>
<p>후렴에서 화음을 길게 눌러 채우는 소리를 원하면 "괴수 · 인트로와 후렴의 패드" 쪽의 음색을 그대로 쓸 수 있어요. 다만 원곡에 그런 패드가 있다고 적은 자료는 찾지 못했어요. 원곡에서 그 소리가 나오는 곳을 알려 주면 그 구간에 맞춰 다시 만들 수 있어요.</p>
<p class="note">출처: 파라미터 이름과 범위는 Audiothingies MicroMonsta 2 User Manual v3.1. 소리 묘사는 일본어 위키백과 「新宝島 (曲)」, note 「サカナクション「新宝島」」(sophian_tetsuo). 값 자체는 출처가 없는 출발 값이에요.</p>`,
    c: ['리드 음색에서 다섯 군데를 바꿔 소리를 냈다', '원곡과 번갈아 들으며 길이를 고쳤다', '리드와 다른 칸에 저장했다'] }
] }];
