// 곡별 음색: 합주할 곡의 신스 파트를 MicroMonsta2 프리셋으로 만드는 쪽 (신스별 사용법 → MicroMonsta2 → 요약과 합주 세팅)
// 파라미터 이름과 범위는 공식 매뉴얼 v3.1 기준이에요. 값은 쪽마다 "잰 값"인지 "출발 값"인지 밝혀요.
import { panel, lcd } from './mm2.js';
import { mged } from './mged.js';

// 에디터 그림: 하늘색 = 이 단계에서 바꿀 곳과 넣을 값
const M = (set, only) => mged(set, only, 'MonstaGuru 에디터: 하늘색이 바꿀 곳과 넣을 값');
// 커스텀 비주얼 에디터를 값이 들어간 채로 여는 버튼과 안내
const CE = (hash, tabs) => `<h3>커스텀 비주얼 에디터로 넣기</h3>
<p class="row"><a class="dl fill" href="mm2-editor/index.html#${hash}">이 값이 들어간 채로 커스텀 에디터 열기</a></p>
<ol><li>위 버튼을 누르면 커스텀 비주얼 에디터가 열리고, 이 쪽의 값이 화면에 이미 들어가 있어요. 이름 칸에 음색 이름이 보이면 된 거예요.</li><li>MicroMonsta2를 USB로 연결하고 <b>MIDI 연결</b>을 눌러요. <b>MM2</b> 칸에 MicroMonsta2가 골라졌는지 봐요.</li><li><b>전체 보내기</b>를 눌러요. 화면의 음색이 본체의 "지금 편집 중인 소리"로 가요. <b>MM2에서 불러오기</b>는 누르지 마세요. 본체의 소리가 화면 값을 덮어써요.</li><li>건반을 쳐서 소리를 확인하고, 본체 안내 「불러오기와 저장 화면의 칸」대로 빈 칸에 저장해요. 보낸 소리는 저장하기 전까지 "지금 편집 중인 소리"예요.</li></ol>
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
<li><b>본체에 저장:</b> 에디터로 바꾼 소리는 "지금 편집 중인 소리"일 뿐이에요. 본체 안내 「불러오기와 저장 화면의 칸」대로 빈 칸(P120 이후)에 저장해요.</li>
<li><b>컴퓨터에도 저장:</b> 에디터 PROGRAM의 <b>SAVE</b>로 파일을 남겨요.</li>
<li><b>합주용으로 묶기:</b> 한 곡에서 음색 두 개를 쓰면 "합주 세팅"의 스플릿 쪽대로 콤비에 넣어요.</li></ol>
<h3>프리셋 파일(.syx)이 있는 곡은</h3>
<p>곡 쪽에 프리셋 파일이 있으면 값을 손으로 넣지 않고 파일을 불러와도 돼요. 불러온 소리도 "지금 편집 중인 소리"라서 5번처럼 본체에서 저장해야 칸에 남아요.</p>
<ol><li>곡 쪽의 파일 버튼을 눌러 컴퓨터에 내려받아요.</li><li>MonstaGuru 에디터 PROGRAM의 <b>LOAD</b>로 그 파일을 열어요. MicroMonsta2 메뉴의 커스텀 비주얼 에디터에서는 <b>.syx 열기</b>예요.</li><li>건반을 쳐서 소리가 바뀌었는지 확인하고, 본체 안내 「불러오기와 저장 화면의 칸」대로 빈 칸에 저장해요.</li></ol>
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
  { t: '신보물섬 · 오른손 신스', k: 'Seq12를 두 옥타브로 겹치고, Seq29 자리를 가는 사각으로 더한 뒤, 4탭에 가까운 메아리를 걸어요.',
    h: `<p class="note box"><b>원곡을 재서 정한 값이 아니에요.</b> 커버 연주 영상의 FA-06 설명글을 MicroMonsta2에 넣을 수 있게 다시 짠 <b>출발 값</b>이에요. 영상 소리와 이 값을 나란히 들어 맞춘 적은 없어요. FA-06 음색, .vital 파일, 안드로이드 앱은 MicroMonsta2가 읽지 못해요. Seq12와 Seq29가 FA-06에서 어떤 파형인지도 설명글에 없어요. 구간 표와, 기기가 못 하는 일의 목록은 「신보물섬 · 구간 바꾸기」에 있어요.</p>
<p>이 쪽은 곡의 대부분에서 쓰는 <b>오른손</b> 음색 SHIN-R이에요. 설명글은 Seq12를 2옥타브로 겹치고, Seq29에는 4Tap Delay를 건다고 적었어요. MicroMonsta2 프로그램 하나는 오실레이터 세 개와 딜레이 한 줄이라, 두 음색을 한 프로그램에 넣고 딜레이도 둘 다에 걸리게 했어요.</p>
<p>화면 글자의 자세한 뜻과 버튼을 누르는 법은 MicroMonsta2 → 본체 안내의 그 화면 쪽에 있어요. 여기서는 이 음색에 넣을 값과, 그 화면에서 보이는 짧은 글자의 뜻을 적어요. 시작은 「처음부터 만들기: 초기화」, 저장은 「불러오기와 저장 화면의 칸」이에요.</p>
<ol class="patch">
<li><b>OSCILLATOR 1</b> <small>본체: OSC 탭 → OSC1</small><div>Saw, shp 0, coa +0, fin 0</div>${M({ 'Oscillator 1 Algorithm': 'Sawtooth', 'Oscillator 1 Shape': 0, 'Oscillator 1 Coarse Tuning': 0, 'Oscillator 1 Fine Tuning': 0 }, ['Oscillator 1'])}<p class="note"><b>shp</b>는 Shape(모양), <b>coa</b>는 Coarse(반음), <b>fin</b>은 Fine(센트)이에요. Saw는 톱니예요. Seq12의 아래 옥타브, 곧 누른 음 그대로예요.</p></li>
<li><b>OSCILLATOR 2</b> <small>본체: OSC 한 번 더 탭 → OSC2</small><div>Saw, shp 0, coa +12, fin +5</div>${M({ 'Oscillator 2 Algorithm': 'Sawtooth', 'Oscillator 2 Shape': 0, 'Oscillator 2 Coarse Tuning': 12, 'Oscillator 2 Fine Tuning': 5 }, ['Oscillator 2'])}<p class="note">coa +12는 한 옥타브 위예요. 설명글의 "2옥타브로 겹침"을 누른 음과 한 옥타브 위로 옮겼어요. fin +5는 위 옥타브를 5센트만 어긋나게 해서 두 톱니가 살짝 울리게 해요.</p></li>
<li><b>OSCILLATOR 3</b> <small>본체: OSC 한 번 더 탭 → OSC3</small><div>Squr, shp 88, coa +0, fin 0</div>${M({ 'Oscillator 3 Algorithm': 'Square to Pulse', 'Oscillator 3 Shape': 88, 'Oscillator 3 Coarse Tuning': 0, 'Oscillator 3 Fine Tuning': 0 }, ['Oscillator 3'])}<p class="note">Squr는 사각파예요. shp를 88로 올리면 사각이 가는 펄스 쪽으로 바뀌어요. Seq29의 실제 파형은 알 수 없어서, Seq12의 톱니와 구별되는 가는 소리로 자리를 만들었어요. coa +0이라 누른 음 높이예요.</p></li>
<li><b>MIXER</b> <small>본체: OSC 길게 → MIXER</small><div>MIX1 100, mx2 78, mx3 64 (0~127)</div>${M({ 'Oscillator 1 Mix': 100, 'Oscillator 2 Mix': 78, 'Oscillator 3 Mix': 64 }, ['Oscillator 1', 'Oscillator 2', 'Oscillator 3'])}<p class="note"><b>MIX1</b>은 OSC1 음량, <b>mx2</b>는 OSC2 음량, <b>mx3</b>는 OSC3 음량이에요. 위 옥타브와 Seq29 자리를 아래 톱니보다 작게 섞어요.</p></li>
<li><b>FILTER</b> <small>본체: FILTER 탭</small><div>LP2, cut 138 (0~255), res 18 (0~127), env +48 (−99~+99)</div>${M({ 'Filter Type': 'Lowpass 2', 'Filter Cutoff Frequency': 138, 'Filter Resonance': 18, 'Filter Envelope Amount': 48 }, ['Filter & Mix'])}<p class="note">LP2는 높은 음을 깎는 로우패스예요. <b>cut</b>은 Cutoff(깎기 시작하는 높이), <b>res</b>는 Resonance(그 높이를 강조하는 양), <b>env</b>는 ENV2가 cut을 움직이는 양이에요. +48이면 칠 때마다 필터가 열렸다가 닫혀 첫머리가 톡 튀어요.</p></li>
<li><b>ENVELOPE 2</b> <small>본체: FILTER 화면에서 Alt를 누른 채</small><div>A 0, D 36, S 16, R 22 (0~127)</div>${M({ 'Envelope 2 Attack': 0, 'Envelope 2 Decay': 36, 'Envelope 2 Sustain': 16, 'Envelope 2 Release': 22 }, ['Envelope 2'])}<p class="note"><b>A</b> Attack(올라가는 시간), <b>D</b> Decay(내려가는 시간), <b>S</b> Sustain(누르고 있을 때 남는 높이), <b>R</b> Release(손을 뗀 뒤 사라지는 시간)예요. ENV2는 필터의 밝기 모양이에요.</p></li>
<li><b>ENVELOPE 1</b> <small>본체: ENV 탭 → ENV1</small><div>A 0, D 52, S 42, R 22</div>${M({ 'Envelope 1 Attack': 0, 'Envelope 1 Decay': 52, 'Envelope 1 Sustain': 42, 'Envelope 1 Release': 22 }, ['Envelope 1'])}<p class="note">ENV1은 음량 모양이에요. 바로 나오고, 누르고 있으면 절반 아래로 줄어요.</p></li>
<li><b>VOICE</b> <small>본체: ENV 길게 → V01</small><div>assign Modern, uni 1</div>${M({ 'Voice Assignment Mode': 'Modern', 'Voice Unison': 0 }, ['Voice'])}<p class="note"><b>assign</b>은 보이스를 나누는 방식이에요. Modern은 여러 음을 같이 누를 수 있어요. <b>uni</b>는 Unison(한 건반에 겹치는 보이스 수)이에요. 본체 화면의 1은 겹치지 않는 값이에요. 아래 그림의 Unison 0은 MonstaGuru에서 같은 자리예요.</p></li>
<li><b>DELAY</b> <small>본체: FX 탭</small><div>dig, tim /8, fbk 54, lvl 48</div>${M({ 'Delay Type': 'Digital', 'Delay Time': '/8', 'Delay Feedback': 54, 'Delay Send Level': 48 }, ['Effects'])}<p class="note"><b>dig</b>는 깨끗한 디지털 메아리예요. <b>tim</b>은 Time(간격), <b>fbk</b>는 Feedback(메아리를 다시 넣는 양), <b>lvl</b>은 Level(딜레이로 보내는 양)이에요. /8은 8분음표 간격이에요. 설명글의 4Tap Delay는 메아리 네 개의 시각을 따로 정하는 방식인데, MicroMonsta2에는 그 종류가 없어요. 가장 가까운 값은 dig, /8, fbk 54예요. 한 번 친 뒤 메아리가 몇 번 남는지 세어 보고, 네 번보다 많으면 fbk를 내리고 적으면 올려요. 이 딜레이는 Seq29 자리에만 걸리지 않고 Seq12 톱니에도 같이 걸려요.</p></li>
<li><b>REVERB</b> <small>본체: FX 한 번 더 탭</small><div>lvl 8</div>${M({ 'Reverb Send Level': 8 }, ['Effects'])}<p class="note">리버브 <b>lvl</b>은 울림으로 보내는 양이에요. 조금만 걸어요.</p></li>
<li><b>PROGRAM 템포</b> <small>본체: LFO 길게 → P01 → 엔코더 4</small><div>bpm 158</div>${M({ 'Program Tempo': 158 }, ['Program'])}<p class="note"><b>bpm</b>은 1분에 몇 박인지예요. 템포에 맞춘 딜레이가 이 값을 따라가요. 158은 일본어 위키백과 「新宝島 (曲)」의 빠르기예요. 콤비로 칠 때는 COMBI C04의 bpm을 써요. 그 순서는 「신보물섬 · 구간 바꾸기」에 있어요.</p></li></ol>
${lcd('DLAY tim fbk lvl', 'dig   /8  54  48', ['종류', 'tim 간격', 'fbk 되풀이', 'lvl 보내는 양'], '딜레이를 넣은 뒤의 화면. 글자 배치는 예시')}
${CE('set=o1a:6,o1s:0,o1t:64,o1f:64,o2a:6,o2s:0,o2t:76,o2f:69,o3a:10,o3s:88,o3t:64,o3f:64,m1:100,m2:78,m3:64,falg:1,cut:138,res:18,fenv:176,e2a:0,e2d:36,e2s:16,e2r:22,e1a:0,e1d:52,e1s:42,e1r:22,vmode:0,uni:0,dtyp:0,dtm:130,dfb:54,dlv:48,rlv:8,tempo:118&name=SHIN-R', [['OSC1·2 Saw, OSC3 Squr shp 88, coa +12, MIX', '오실레이터 · 필터'], ['필터 LP2 cut 138 res 18 env +48, ENV1·2', '엔벨로프 · LFO'], ['Modern, dig /8 fbk 54 lvl 48, 리버브 lvl 8', '보이스 · 이펙트'], ['TEMPO 158', '설정 · 노브 할당']])}
<p>저장 이름은 <b>SHIN-R</b>로 하고, 빈 칸에 저장해요. 왼손과 나눠 치는 법은 「신보물섬 · 구간 바꾸기」에 있어요.</p>
<p class="note">출처: 화면 글자와 범위는 Audiothingies MicroMonsta 2 User Manual v3.1. 음색 구성은 커버 연주 영상의 FA-06 설명글. 빠르기는 일본어 위키백과 「新宝島 (曲)」. 숫자는 출발 값이에요.</p>`,
    c: ['SHIN-R 값을 넣거나 에디터로 열어 소리를 냈다', '딜레이 화면이 dig /8 54 48인지 봤다', 'SHIN-R로 저장했다'] },
  { t: '신보물섬 · 왼손 신스', k: '종소리와 톱니 두 옥타브를 한 프로그램에 넣고, 3탭에 가까운 메아리를 걸어요. 세 옥타브 톱니만 따로 필요하면 SHIN-SAW를 써요.',
    h: `<p class="note box"><b>원곡을 재서 정한 값이 아니에요.</b> 영상 소리와 맞춰 들은 값이 아니고, Bell22와 Saws key8의 FA-06 파형도 설명글에 없어요. 구간 표와 기기가 못 하는 일은 「신보물섬 · 구간 바꾸기」에 있어요.</p>
<p>설명글의 왼손은 <b>Bell22에 3Tap Delay</b>를 걸고 <b>Saws key8을 3옥타브로 겹친</b> 소리예요. MicroMonsta2 프로그램 하나의 오실레이터는 세 개예요. 종소리는 OSC1을 FM으로 두고 OSC3가 그 음높이를 흔들어야 해서, 톱니 세 옥타브와 종소리를 한 프로그램에 같이 넣을 수 없어요. 곡의 대부분을 양손으로 칠 때 왼손에 넣는 가장 가까운 소리는 <b>SHIN-L</b>이에요. 종소리와 톱니 두 옥타브(누른 음, 한 옥타브 위)를 넣고, 한 옥타브 아래 톱니는 빠져요.</p>
<p>화면 글자의 자세한 뜻은 본체 안내의 「OSC 화면: 네 칸」, 「FILTER 주 화면」, 「ENV 화면」, 「FX 딜레이 화면」에 있어요. 초기화와 저장도 그 안내의 해당 쪽을 따라요.</p>
<h3>SHIN-L · 양손으로 칠 때의 왼손</h3>
<ol class="patch">
<li><b>OSCILLATOR 1</b> <small>본체: OSC 탭 → OSC1</small><div>fmSi, shp 56, coa +12, fin 0</div>${M({ 'Oscillator 1 Algorithm': 'FM Sine', 'Oscillator 1 Shape': 56, 'Oscillator 1 Coarse Tuning': 12, 'Oscillator 1 Fine Tuning': 0 }, ['Oscillator 1'])}<p class="note"><b>fmSi</b>는 FM 사인이에요. FM은 OSC3가 OSC1의 음높이를 아주 빠르게 흔들어 종소리 같은 소리를 만드는 방식이에요. 이때 <b>shp</b>(Shape, 모양)는 흔드는 양이에요. <b>coa</b>(Coarse, 반음) +12는 한 옥타브 위예요. 설명글은 종소리의 옥타브를 적지 않아서, +12는 출발 값이에요. <b>fin</b>은 Fine(센트)이에요.</p></li>
<li><b>OSCILLATOR 2</b> <small>본체: OSC 한 번 더 탭 → OSC2</small><div>Saw, shp 0, coa +0, fin 0</div>${M({ 'Oscillator 2 Algorithm': 'Sawtooth', 'Oscillator 2 Shape': 0, 'Oscillator 2 Coarse Tuning': 0, 'Oscillator 2 Fine Tuning': 0 }, ['Oscillator 2'])}<p class="note">톱니의 가운데, 누른 음이에요.</p></li>
<li><b>OSCILLATOR 3</b> <small>본체: OSC 한 번 더 탭 → OSC3</small><div>Saw, shp 0, coa +12, fin +6</div>${M({ 'Oscillator 3 Algorithm': 'Sawtooth', 'Oscillator 3 Shape': 0, 'Oscillator 3 Coarse Tuning': 12, 'Oscillator 3 Fine Tuning': 6 }, ['Oscillator 3'])}<p class="note">톱니의 한 옥타브 위예요. OSC1이 fmSi이면 OSC3는 이 톱니를 내면서 동시에 OSC1을 흔들어요. 그래서 종소리의 금속성은 OSC3의 coa를 따라 바뀌어요.</p></li>
<li><b>MIXER</b> <small>본체: OSC 길게</small><div>MIX1 62, mx2 100, mx3 72</div>${M({ 'Oscillator 1 Mix': 62, 'Oscillator 2 Mix': 100, 'Oscillator 3 Mix': 72 }, ['Oscillator 1', 'Oscillator 2', 'Oscillator 3'])}<p class="note"><b>MIX1</b>·<b>mx2</b>·<b>mx3</b>는 OSC1·2·3의 음량이에요. 종소리를 톱니보다 작게 둬요.</p></li>
<li><b>FILTER</b> <small>본체: FILTER 탭</small><div>LP2, cut 118, res 8, env +28</div>${M({ 'Filter Type': 'Lowpass 2', 'Filter Cutoff Frequency': 118, 'Filter Resonance': 8, 'Filter Envelope Amount': 28 }, ['Filter & Mix'])}<p class="note"><b>cut</b> Cutoff, <b>res</b> Resonance, <b>env</b>는 ENV2가 cut을 움직이는 양이에요. 오른손보다 cut을 낮춰 뒤에 깔리게 해요.</p></li>
<li><b>ENVELOPE 2</b> <small>본체: FILTER 화면에서 Alt</small><div>A 0, D 44, S 30, R 28</div>${M({ 'Envelope 2 Attack': 0, 'Envelope 2 Decay': 44, 'Envelope 2 Sustain': 30, 'Envelope 2 Release': 28 }, ['Envelope 2'])}<p class="note"><b>A</b> Attack, <b>D</b> Decay, <b>S</b> Sustain, <b>R</b> Release예요. 칠 때 잠깐 밝아졌다가 가라앉아요.</p></li>
<li><b>ENVELOPE 1</b> <small>본체: ENV 탭</small><div>A 0, D 58, S 78, R 36</div>${M({ 'Envelope 1 Attack': 0, 'Envelope 1 Decay': 58, 'Envelope 1 Sustain': 78, 'Envelope 1 Release': 36 }, ['Envelope 1'])}<p class="note">ENV1은 프로그램 전체의 음량이에요. 종소리만 빨리 사라지고 톱니만 남는 모양은 한 프로그램 안에서 나눌 수 없어요. S 78은 톱니가 누르는 동안 남게 한 출발 값이에요.</p></li>
<li><b>VOICE</b> <small>본체: ENV 길게 → V01</small><div>assign Modern, uni 1</div>${M({ 'Voice Assignment Mode': 'Modern', 'Voice Unison': 0 }, ['Voice'])}<p class="note"><b>assign</b> Modern은 화음을 누를 수 있는 방식이에요. <b>uni</b> 1은 한 건반에 보이스를 하나만 써요. 그림의 Unison 0은 MonstaGuru에서 같은 자리예요.</p></li>
<li><b>DELAY</b> <small>본체: FX 탭</small><div>dig, tim /8, fbk 38, lvl 36</div>${M({ 'Delay Type': 'Digital', 'Delay Time': '/8', 'Delay Feedback': 38, 'Delay Send Level': 36 }, ['Effects'])}<p class="note"><b>dig</b> 깨끗한 메아리, <b>tim</b> 간격, <b>fbk</b> 되풀이 양, <b>lvl</b> 보내는 양이에요. 설명글의 3Tap Delay는 탭 세 개의 시각을 따로 정하는데, MicroMonsta2에는 그 종류가 없어요. 가장 가까운 값은 dig, /8, fbk 38이에요. 오른손의 4탭보다 fbk를 낮춰 되풀이가 더 일찍 잦아들게 했어요. 설명글은 3탭을 Bell22에만 적었지만, 한 프로그램의 딜레이는 종소리와 톱니에 같이 걸려요.</p></li>
<li><b>REVERB</b> <small>본체: FX 한 번 더 탭</small><div>lvl 12</div>${M({ 'Reverb Send Level': 12 }, ['Effects'])}<p class="note">리버브 <b>lvl</b>은 울림으로 보내는 양이에요.</p></li>
<li><b>템포</b> <small>본체: LFO 길게 → P01</small><div>bpm 158</div>${M({ 'Program Tempo': 158 }, ['Program'])}<p class="note"><b>bpm</b>은 빠르기예요. 콤비에서는 C04를 써요.</p></li></ol>
${CE('set=o1a:12,o1s:56,o1t:76,o1f:64,o2a:6,o2s:0,o2t:64,o2f:64,o3a:6,o3s:0,o3t:76,o3f:70,m1:62,m2:100,m3:72,falg:1,cut:118,res:8,fenv:156,e2a:0,e2d:44,e2s:30,e2r:28,e1a:0,e1d:58,e1s:78,e1r:36,vmode:0,uni:0,dtyp:0,dtm:130,dfb:38,dlv:36,rlv:12,tempo:118&name=SHIN-L', [['OSC1 fmSi coa +12, OSC2·3 Saw, MIX', '오실레이터 · 필터'], ['cut 118 env +28, ENV1·2', '엔벨로프 · LFO'], ['dig /8 fbk 38 lvl 36', '보이스 · 이펙트'], ['TEMPO 158', '설정 · 노브 할당']])}
<p>저장 이름은 <b>SHIN-L</b>이에요.</p>
<h3>SHIN-SAW · 톱니 세 옥타브만 필요할 때</h3>
<p>설명글의 "3옥타브"를 지키려면 오실레이터 세 개를 톱니에 다 써야 해요. 그때는 종소리가 이 프로그램에 들어가지 않아요. 양손 스플릿에서는 오른쪽이 프로그램 B를 쓰므로, 종소리를 프로그램 B에 겹칠 수도 없어요. SHIN-SAW는 왼손만 따로 연습하거나, 나중에 종소리를 포기하고 세 옥타브를 고를 때 쓰는 출발 값이에요. 곡의 대부분을 양손으로 칠 때는 SHIN-L을 저장하세요.</p>
${T(['화면', '넣을 값'], [
      ['OSC1', 'Saw, shp 0, coa +0, fin 0'],
      ['OSC2', 'Saw, shp 0, coa +12, fin +6'],
      ['OSC3', 'Saw, shp 0, coa −12, fin 0'],
      ['MIXER', 'MIX1 100, mx2 70, mx3 80'],
      ['FILTER', 'LP2, cut 120, res 10, env 0'],
      ['ENV1', 'A 5, D 64, S 110, R 40'],
      ['V01', 'assign Modern, uni 1'],
      ['DELAY', 'lvl 0 (설명글의 3탭은 종소리 쪽이라, 톱니만 있을 때는 딜레이를 끔)'],
      ['REVERB', 'lvl 0'],
      ['P01', 'bpm 158']])}
${CE('set=o1a:6,o1s:0,o1t:64,o1f:64,o2a:6,o2s:0,o2t:76,o2f:70,o3a:6,o3s:0,o3t:52,o3f:64,m1:100,m2:70,m3:80,falg:1,cut:120,res:10,fenv:128,e1a:5,e1d:64,e1s:110,e1r:40,vmode:0,uni:0,dtyp:0,dtm:130,dfb:0,dlv:0,rlv:0,tempo:118&name=SHIN-SAW', [['톱니 세 개, coa +12와 −12', '오실레이터 · 필터'], ['ENV1', '엔벨로프 · LFO'], ['딜레이 lvl 0', '보이스 · 이펙트'], ['TEMPO 158', '설정 · 노브 할당']])}
<p class="note">출처: 화면 글자와 범위는 Audiothingies MicroMonsta 2 User Manual v3.1. 음색 구성은 커버 연주 영상의 FA-06 설명글. 숫자는 출발 값이에요.</p>`,
    c: ['SHIN-L을 넣고 종소리와 톱니가 같이 나는지 들었다', 'SHIN-L로 저장했다', '세 옥타브가 필요하면 SHIN-SAW와의 차이를 말할 수 있다'] },
  { t: '신보물섬 · 2절 A멜로', k: 'Seq37 자리에 가는 사각 하나를 두고, 멀티탭에 가까운 메아리를 걸어요.',
    h: `<p class="note box"><b>원곡을 재서 정한 값이 아니에요.</b> 설명글은 2절 A멜로에 Seq37과 Multi Tap Delay(원문 Mit Tap Dly)를 적었어요. Seq37의 파형과 탭 시각은 설명글에 없고, 영상 소리와 맞춰 들은 값도 아니에요.</p>
<p>저장 이름은 <b>SHIN-S37</b>이에요. 화면 글자의 자세한 뜻은 본체 안내의 해당 화면 쪽에 있어요. 이 음색으로 바꾸는 순서는 「신보물섬 · 구간 바꾸기」에 있어요.</p>
${T(['화면', '넣을 값', '짧은 글자의 뜻'], [
      ['OSC1', 'Squr, shp 74, coa +0, fin 0', 'Squr 사각. shp Shape(모양). 74는 사각을 조금 가늘게. coa Coarse(반음). fin Fine(센트). 설명글에 옥타브 겹침이 없어서 오실레이터 하나만 씀'],
      ['OSC2·OSC3', '그대로 두고 MIXER에서 mx2 0, mx3 0', 'mx2·mx3는 OSC2·OSC3 음량. 0이면 안 들림'],
      ['MIXER', 'MIX1 110, mx2 0, mx3 0', 'MIX1은 OSC1 음량'],
      ['FILTER', 'LP2, cut 150, res 22, env +42', 'cut Cutoff, res Resonance, env는 ENV2가 cut을 움직이는 양'],
      ['ENV2', 'A 0, D 34, S 12, R 20', 'A Attack, D Decay, S Sustain, R Release. 필터가 빨리 닫힘'],
      ['ENV1', 'A 0, D 48, S 36, R 20', '음량이 짧게 남음'],
      ['V01', 'assign Modern, uni 1', 'assign은 보이스 나누기. uni는 겹치는 수'],
      ['DELAY', 'dig, tim /8, fbk 46, lvl 44', 'dig 깨끗한 메아리. tim 간격. fbk 되풀이. lvl 보내는 양. 멀티탭은 탭마다 시각이 다른데 MicroMonsta2 딜레이는 간격이 하나라, /8 한 줄로 되풀이하는 것이 가장 가까움'],
      ['REVERB', 'lvl 8', '울림으로 보내는 양'],
      ['P01', 'bpm 158', '빠르기']])}
${CE('set=o1a:10,o1s:74,o1t:64,o1f:64,m1:110,m2:0,m3:0,falg:1,cut:150,res:22,fenv:170,e2a:0,e2d:34,e2s:12,e2r:20,e1a:0,e1d:48,e1s:36,e1r:20,vmode:0,uni:0,dtyp:0,dtm:130,dfb:46,dlv:44,rlv:8,tempo:118&name=SHIN-S37', [['OSC1 Squr shp 74, mx2·mx3 0', '오실레이터 · 필터'], ['cut 150 env +42, ENV1·2', '엔벨로프 · LFO'], ['dig /8 fbk 46 lvl 44', '보이스 · 이펙트'], ['TEMPO 158', '설정 · 노브 할당']])}
<p class="note">출처: 화면 글자와 범위는 Audiothingies MicroMonsta 2 User Manual v3.1. 구간 구성은 커버 연주 영상의 FA-06 설명글. 숫자는 출발 값이에요.</p>`,
    c: ['SHIN-S37을 넣고 소리를 냈다', 'SHIN-S37로 저장했다'] },
  { t: '신보물섬 · 간주 Seq29', k: '2절 후렴 뒤 간주에는 Seq29 자리의 가는 사각을 딜레이 없이 둬요.',
    h: `<p class="note box"><b>원곡을 재서 정한 값이 아니에요.</b> 설명글은 2절 후렴 뒤 간주에 Seq29를 딜레이 없이 그대로 쓴다고 적었어요. Seq29의 파형은 설명글에 없고, 영상 소리와 맞춰 들은 값도 아니에요.</p>
<p>저장 이름은 <b>SHIN-DRY</b>예요. 오른손 SHIN-R 안의 Seq29 자리와 같은 가는 사각(Squr, shp 88)을 프로그램 하나로 꺼낸 값이에요. 바꾸는 순서는 「신보물섬 · 구간 바꾸기」에 있어요.</p>
${T(['화면', '넣을 값', '짧은 글자의 뜻'], [
      ['OSC1', 'Squr, shp 88, coa +0, fin 0', 'Squr 사각. shp Shape(모양) 88은 가는 펄스 쪽. coa Coarse(반음). fin Fine(센트)'],
      ['MIXER', 'MIX1 110, mx2 0, mx3 0', 'MIX1 OSC1 음량. mx2·mx3는 OSC2·OSC3 음량'],
      ['FILTER', 'LP2, cut 145, res 16, env +40', 'cut Cutoff, res Resonance, env는 ENV2의 양'],
      ['ENV2', 'A 0, D 38, S 18, R 22', 'A Attack, D Decay, S Sustain, R Release'],
      ['ENV1', 'A 0, D 50, S 40, R 22', '음량 모양'],
      ['V01', 'assign Modern, uni 1', 'assign 보이스 나누기. uni 겹치는 수'],
      ['DELAY', 'fbk 0, lvl 0', 'fbk Feedback, lvl Level. lvl 0이면 메아리가 들리지 않음. 설명글의 마른 Seq29'],
      ['REVERB', 'lvl 0', '울림도 끔. 설명글은 딜레이만 없다고 했지만, 간주를 마르게 두려고 리버브도 0으로 둠'],
      ['P01', 'bpm 158', '빠르기. 딜레이가 꺼져 있어도 다른 구간과 같은 값으로 저장']])}
${CE('set=o1a:10,o1s:88,o1t:64,o1f:64,m1:110,m2:0,m3:0,falg:1,cut:145,res:16,fenv:168,e2a:0,e2d:38,e2s:18,e2r:22,e1a:0,e1d:50,e1s:40,e1r:22,vmode:0,uni:0,dtyp:0,dtm:130,dfb:0,dlv:0,rlv:0,tempo:118&name=SHIN-DRY', [['OSC1 Squr shp 88', '오실레이터 · 필터'], ['cut 145 env +40, ENV1·2', '엔벨로프 · LFO'], ['딜레이 lvl 0, 리버브 lvl 0', '보이스 · 이펙트'], ['TEMPO 158', '설정 · 노브 할당']])}
<p class="note">출처: 화면 글자와 범위는 Audiothingies MicroMonsta 2 User Manual v3.1. 구간 구성은 커버 연주 영상의 FA-06 설명글. 숫자는 출발 값이에요.</p>`,
    c: ['SHIN-DRY를 넣고 메아리가 없는지 들었다', 'SHIN-DRY로 저장했다'] },
  { t: '신보물섬 · 구간 바꾸기', k: '저장해 둔 콤비 세 개를 곡의 쉬는 자리에서 불러와요.',
    h: `<p class="note box"><b>원곡을 재서 정한 값이 아니에요.</b> 아래 표의 설명글은 커버 연주 영상의 FA-06 설정이에요. MicroMonsta2 값은 그 설명을 기기에 맞게 옮긴 출발 값이고, 영상 소리와 나란히 들어 맞춘 적은 없어요.</p>
${T(['구간', '설명글의 FA-06', 'MicroMonsta2에 저장할 것'], [
      ['대부분, 왼손', 'Bell22 + 3Tap Delay, Saws key8을 3옥타브', 'SHIN-L. 종소리와 톱니 두 옥타브. 세 번째 옥타브는 빠짐'],
      ['대부분, 오른손', 'Seq12를 2옥타브, Seq29 + 4Tap Delay', 'SHIN-R. 두 소리를 한 프로그램에 넣고 딜레이는 둘 다에 걸림'],
      ['2절 A멜로', 'Seq37 + Multi Tap Delay', 'SHIN-S37'],
      ['2절 후렴 뒤 간주', 'Seq29, 딜레이 없음', 'SHIN-DRY']])}
${T(['곡 정보', '값', '근거'], [
      ['조', 'B♭장조 / G단조', '일본어 위키백과 「新宝島 (曲)」'],
      ['빠르기', '158 BPM', '같은 글. 맨 앞의 자유 박자 75는 이 음색 값에 넣지 않음']])}
<h3>MicroMonsta2가 설명글과 같게는 못 하는 것</h3>
<ul>
<li>FA-06 음색, Split, Dual, Studio Set, Pad Utility, 패드 1~15, 초록 패드, 노란 KBD 겹치기는 MicroMonsta2에 없어요.</li>
<li>콤비는 프로그램 A와 B, 둘만 묶어요. 양손 스플릿을 켜면 왼손 한 프로그램, 오른손 한 프로그램이에요. 설명글처럼 한 손에 음색 두 개를 따로 쌓을 칸이 없어요.</li>
<li>프로그램 하나의 오실레이터는 세 개예요. 종소리와 톱니 세 옥타브를 한 프로그램에 같이 넣을 수 없어요.</li>
<li>프로그램 하나의 딜레이는 한 줄이에요. 3탭, 4탭, 멀티탭처럼 탭마다 시각을 따로 둘 수 없고, 겹친 두 소리 중 하나에만 딜레이를 걸 수도 없어요.</li>
<li>한 프로그램의 ENV1은 음량 하나예요. 종소리만 짧게 사라지고 톱니는 길게 남는 식으로 나눌 수 없어요.</li>
<li>설명글은 건반을 나누는 음을 적지 않았어요. 스플릿 음은 악보를 보며 직접 옮겨요.</li>
</ul>
<h3>미리 저장할 것</h3>
<ol>
<li>앞의 네 쪽에서 SHIN-L, SHIN-R, SHIN-S37, SHIN-DRY를 만들어 서로 다른 빈 칸에 저장해요. 칸을 고르는 법은 본체 안내 「불러오기와 저장 화면의 칸」이에요.</li>
<li>콤비 모드로 들어가는 법, C01의 <b>mode</b>와 <b>spl</b>, C02 음량, C04 템포는 본체 안내 「COMBI C01~C08: 두 음색을 같이 쓰는 설정」에 있어요. <b>mode</b>는 두 프로그램을 어떻게 같이 쓸지, <b>spl</b>은 스플릿 음이에요. splitAB에서는 spl보다 아래가 A, spl부터 위가 B예요.</li>
<li>콤비 <b>SHIN1</b>: A에 SHIN-L, B에 SHIN-R, mode는 splitAB. spl은 왼손이 치는 가장 높은 음보다 한 칸 위에 둬요. C04의 <b>bpm</b>은 158. 빈 콤비 칸에 저장해요.</li>
<li>콤비 <b>SHIN2</b>: A에 SHIN-S37, mode는 only A. only A는 A만 건반 전체에서 나요. C04 bpm 158. 다른 콤비 칸에 저장해요.</li>
<li>콤비 <b>SHIN3</b>: A에 SHIN-DRY, mode는 only A, C04 bpm 158. 또 다른 콤비 칸에 저장해요.</li>
</ol>
<h3>연주 중에 바꾸기</h3>
<ol>
<li>곡의 대부분에서는 콤비 SHIN1을 불러 두고 쳐요. 콤비 불러오기는 A+B/Yes를 두 번 탭하는 방법이고, 자세한 화면은 위 COMBI 쪽에 있어요.</li>
<li>2절 A멜로가 시작되기 전 쉬는 자리에서 SHIN2를 불러요.</li>
<li>2절 후렴이 끝나고 간주가 오기 전 쉬는 자리에서 SHIN3을 불러요.</li>
<li>간주가 끝나고 다시 양손으로 돌아갈 때는 SHIN1을 불러요.</li>
</ol>
<p>콤비를 불러오면 울리던 음이 끊겨요. 음이 끝난 쉬는 자리에서 바꿔요. MicroMonsta2에서 구간 음색을 바꾸는 가장 가까운 방법은 이렇게 콤비를 불러오는 것이에요.</p>
<p class="note">출처: 콤비 화면은 Audiothingies MicroMonsta 2 User Manual v3.1. 구간 구성은 커버 연주 영상의 FA-06 설명글. 빠르기는 일본어 위키백과 「新宝島 (曲)」.</p>`,
    c: ['콤비 SHIN1·SHIN2·SHIN3을 저장했다', '쉬는 자리에서 세 콤비를 불러 바꿔 봤다'] }
] }];
