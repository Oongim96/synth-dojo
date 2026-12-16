// MM2 사용법 모드: 공식 매뉴얼 v3.1(펌웨어 3.1.0) 기준 내용과 그림
// 그림은 모두 직접 그린 SVG예요. 제조사 이미지는 쓰지 않아요.

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

// 섹션 버튼: [이름(흰 글씨), 길게 눌렀을 때(주황 글씨)]
const BTN = [['A', ''], ['B', ''], ['OSC', 'MIXER'], ['FILTER', 'DRIVE?'], ['ENV', 'VOICE'], ['LFO', 'PROGRAM'], ['MATRIX', 'COMBI'], ['ARP', 'SYSTEM'], ['FX', 'UTILITY']];

// 조작부 구성도. hi = {컨트롤 이름: 표시할 동작('탭', '길게', '두 번 탭', '돌리기' ...)}
// 컨트롤 이름: LCD, E1~E4, F, Q, M, VOL, A, B, OSC, FILTER, ENV, LFO, MATRIX, ARP, FX, NO, YES
export function panel(hi = {}, cap = '') {
  const on = k => k in hi, col = k => on(k) ? 'var(--acc)' : 'var(--line)', sw = k => on(k) ? 2.5 : 1.2;
  const tag = (k, x, y) => on(k) && hi[k] ? `<g><rect x="${x - 21}" y="${y - 9}" width="42" height="13" rx="6.5" fill="var(--warm)"/><text x="${x}" y="${y + 1}" text-anchor="middle" font-size="8.5" font-weight="700" fill="#fff">${esc(hi[k])}</text></g>` : '';
  let s = `<svg viewBox="0 0 360 214" role="img" aria-label="MicroMonsta 2 조작부 구성도"><rect x="2" y="2" width="356" height="210" rx="12" fill="var(--soft)" stroke="var(--line)"/>`;
  // LCD
  s += `<rect x="18" y="20" width="170" height="44" rx="4" fill="#10141a" stroke="${col('LCD')}" stroke-width="${sw('LCD')}"/><text x="103" y="38" text-anchor="middle" font-size="9" fill="#9fb0c4" font-family="monospace">2줄 × 16글자 화면</text><text x="103" y="54" text-anchor="middle" font-size="8" fill="#6f7f93">위: 이름 4개 · 아래: 값 4개</text>`;
  // 엔코더
  [1, 2, 3, 4].forEach((n, i) => { const x = 39 + i * 43, k = 'E' + n; s += `<circle cx="${x}" cy="92" r="13" fill="var(--card)" stroke="${col(k)}" stroke-width="${sw(k)}"/><text x="${x}" y="96" text-anchor="middle" font-size="11" font-weight="700" fill="${on(k) ? 'var(--acc)' : 'var(--dim)'}">${n}</text>${tag(k, x, 116)}`; });
  s += `<text x="103" y="${Object.keys(hi).some(k => /^E\d/.test(k) && hi[k]) ? 131 : 120}" text-anchor="middle" font-size="8.5" fill="var(--dim)">엔코더 1~4 (화면의 네 칸을 왼쪽부터)</text>`;
  // 노브
  [['F', '컷오프'], ['Q', '레조넌스'], ['M', '모드 노브'], ['VOL', '음량']].forEach((a, i) => { const x = 215 + i * 40, k = a[0]; s += `<circle cx="${x}" cy="42" r="14" fill="var(--card)" stroke="${col(k)}" stroke-width="${sw(k)}"/><line x1="${x}" y1="42" x2="${x}" y2="31" stroke="${on(k) ? 'var(--acc)' : 'var(--dim)'}" stroke-width="2"/><text x="${x}" y="70" text-anchor="middle" font-size="10" font-weight="700" fill="var(--ink)">${k}</text><text x="${x}" y="81" text-anchor="middle" font-size="7.5" fill="var(--dim)">${a[1]}</text>${tag(k, x, 22)}`; });
  // Alt/No, A+B/Yes
  [['NO', 'Alt / No'], ['YES', 'A+B / Yes']].forEach((a, i) => { const x = 232 + i * 62, k = a[0]; s += `<rect x="${x - 24}" y="98" width="48" height="20" rx="5" fill="var(--card)" stroke="${col(k)}" stroke-width="${sw(k)}"/><text x="${x}" y="112" text-anchor="middle" font-size="8.5" font-weight="700" fill="var(--ink)">${a[1]}</text>${tag(k, x, 131)}`; });
  // 버튼 9개
  BTN.forEach((b, i) => { const x = 28 + i * 38, k = b[0]; s += `<rect x="${x - 15}" y="158" width="30" height="20" rx="4" fill="${on(k) ? 'var(--acc)' : 'var(--card)'}" stroke="${col(k)}" stroke-width="${sw(k)}"/><text x="${x}" y="153" text-anchor="middle" font-size="${k.length > 5 ? 7 : 8}" font-weight="700" fill="var(--ink)">${k}</text>${b[1] ? `<text x="${x}" y="190" text-anchor="middle" font-size="6.8" font-weight="700" fill="var(--warm)">${b[1]}</text>` : ''}${tag(k, x, 202)}`; });
  s += `</svg>`;
  return `<figure class="fig">${s}<figcaption>${cap ? cap + ' · ' : ''}설명용 구성도예요. 실제 위치와 모양은 기기와 다를 수 있으니 기기에 인쇄된 글씨를 기준으로 하세요.</figcaption></figure>`;
}

// LCD 화면 그림. l1, l2 = 화면 두 줄, enc = 엔코더 1~4가 하는 일('' = 안 씀)
export function lcd(l1, l2, enc = [], cap = '') {
  let s = `<svg viewBox="0 0 320 ${enc.length ? 122 : 66}" role="img" aria-label="MM2 화면: ${esc(l1)} / ${esc(l2)}"><rect x="6" y="4" width="308" height="56" rx="6" fill="#10141a" stroke="var(--line)"/>`;
  [l1, l2].forEach((l, r) => { s += `<text x="20" y="${27 + r * 23}" font-size="17" font-family="ui-monospace,Menlo,Consolas,monospace" fill="${r ? '#eaf2ff' : '#9fd0ff'}" xml:space="preserve" textLength="${Math.min(16, l.length) * 17.5}" lengthAdjust="spacingAndGlyphs">${esc(l)}</text>`; });
  enc.forEach((e, i) => { const x = 46 + i * 76; s += `<line x1="${x}" y1="60" x2="${x}" y2="72" stroke="${e ? 'var(--acc)' : 'var(--line)'}" stroke-width="1.5"/><circle cx="${x}" cy="84" r="11" fill="var(--card)" stroke="${e ? 'var(--acc)' : 'var(--line)'}" stroke-width="${e ? 2.2 : 1.2}"/><text x="${x}" y="88" text-anchor="middle" font-size="10" font-weight="700" fill="${e ? 'var(--acc)' : 'var(--dim)'}">${i + 1}</text><text x="${x}" y="110" text-anchor="middle" font-size="9.5" fill="${e ? 'var(--ink)' : 'var(--dim)'}">${esc(e || '안 씀')}</text>`; });
  return `<figure class="fig lcdf">${s}</svg>${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>`;
}

// 누르는 방법 배지
export const g = { tap: '<span class="ges">탭</span>', hold: '<span class="ges h">길게</span>', dbl: '<span class="ges d">두 번 탭</span>', alt: '<span class="ges a">Alt 누른 채</span>' };

// 뒷면 연결 그림
const rear = `<figure class="fig"><svg viewBox="0 0 360 150" role="img" aria-label="뒷면 단자와 연결"><rect x="60" y="14" width="240" height="46" rx="8" fill="var(--soft)" stroke="var(--line)"/><text x="180" y="11" text-anchor="middle" font-size="9" fill="var(--dim)">MM2 뒷면</text>
${[[100, 'USB B', '전원 + USB MIDI'], [180, 'MIDI IN', '3.5mm TRS (Type A)'], [260, 'OUT', '3.5mm 스테레오']].map(a => `<rect x="${a[0] - 16}" y="27" width="32" height="20" rx="4" fill="var(--card)" stroke="var(--acc)" stroke-width="1.8"/><text x="${a[0]}" y="41" text-anchor="middle" font-size="7.5" font-weight="700" fill="var(--ink)">${a[1]}</text><line x1="${a[0]}" y1="47" x2="${a[0]}" y2="92" stroke="var(--acc)" stroke-width="1.5" stroke-dasharray="3 3"/><text x="${a[0]}" y="74" text-anchor="middle" font-size="7.5" fill="var(--dim)" paint-order="stroke" stroke="var(--card)" stroke-width="3">${a[2]}</text>`).join('')}
${[[100, '보조배터리·충전기', '5V, 500mA 이상', '또는 컴퓨터(에디터)'], [180, '건반의 MIDI OUT', '동봉 어댑터 사용', ''], [260, '헤드폰·믹서', '건반의 외부 입력', '']].map(a => `<rect x="${a[0] - 38}" y="92" width="76" height="50" rx="7" fill="var(--card)" stroke="var(--line)"/><text x="${a[0]}" y="108" text-anchor="middle" font-size="8.5" font-weight="700" fill="var(--ink)">${a[1]}</text><text x="${a[0]}" y="121" text-anchor="middle" font-size="7.5" fill="var(--dim)">${a[2]}</text><text x="${a[0]}" y="133" text-anchor="middle" font-size="7.5" fill="var(--dim)">${a[3]}</text>`).join('')}</svg><figcaption>뒷면 단자 세 개와 연결하는 곳</figcaption></figure>`;

// 에디터 연결 그림
const edconn = `<figure class="fig"><svg viewBox="0 0 360 96" role="img" aria-label="에디터 연결"><defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--acc)"/></marker></defs>
${[[60, 'MM2', 'USB B 단자'], [180, '컴퓨터', 'USB 포트'], [300, '브라우저', 'Web MIDI 지원 (예: Chrome)']].map(a => `<rect x="${a[0] - 50}" y="22" width="100" height="50" rx="9" fill="var(--card)" stroke="var(--line)"/><text x="${a[0]}" y="44" text-anchor="middle" font-size="11" font-weight="700" fill="var(--ink)">${a[1]}</text><text x="${a[0]}" y="59" text-anchor="middle" font-size="7.5" fill="var(--dim)">${a[2]}</text>`).join('')}
<line x1="112" y1="47" x2="128" y2="47" stroke="var(--acc)" stroke-width="2" marker-end="url(#ar)" marker-start="url(#ar)"/><line x1="232" y1="47" x2="248" y2="47" stroke="var(--acc)" stroke-width="2" marker-end="url(#ar)" marker-start="url(#ar)"/>
<text x="120" y="88" text-anchor="middle" font-size="8" fill="var(--dim)">USB 케이블 하나로</text><text x="120" y="14" text-anchor="middle" font-size="8" fill="var(--dim)">전원 + MIDI</text><text x="240" y="88" text-anchor="middle" font-size="8" fill="var(--dim)">MIDI 사용 허용</text></svg><figcaption>소리는 USB로 가지 않아요. 3.5mm 출력에 헤드폰을 따로 꽂아요.</figcaption></figure>`;

// 버튼 지도 표
const map = `<table class="tbl"><thead><tr><th>버튼</th><th>${g.tap} 흰 글씨</th><th>${g.hold} 주황 글씨</th></tr></thead><tbody>
<tr><td>OSC</td><td>OSC1 → OSC2 → OSC3</td><td>MIXER</td></tr>
<tr><td>FILTER</td><td>필터 주 화면 → 보조 화면</td><td>매뉴얼 본문에 명시 없음 (확인 필요)</td></tr>
<tr><td>ENV</td><td>엔벨로프</td><td>VOICE (V01~V07)</td></tr>
<tr><td>LFO</td><td>LFO</td><td>PROGRAM (P01~P13)</td></tr>
<tr><td>MATRIX</td><td>매트릭스 → 연산자 → 모드 노브</td><td>COMBI (콤비 모드에서만)</td></tr>
<tr><td>ARP</td><td>아르페지에이터 → 패턴</td><td>SYSTEM (S01~S26)</td></tr>
<tr><td>FX</td><td>딜레이 → 리버브</td><td>UTILITY (U01~U05)</td></tr></tbody></table>`;

const SRC = '<p class="note">출처: Audiothingies MicroMonsta 2 User Manual v3.1 (펌웨어 3.1.0).</p>';

export const MM = [
  // ---------------- 본체만으로 ----------------
  { g: '본체만으로', n: '구성과 연결', s: [
    { t: '앞면에 있는 것', k: '화면 하나, 엔코더 4개, 노브 4개, 버튼 9개, No/Yes 버튼 2개가 전부예요.',
      h: panel({}, '앞면 전체') + `<ul><li><b>화면:</b> 2줄 × 16글자. 위 줄에 이름, 아래 줄에 값이 나와요.</li><li><b>엔코더 1~4:</b> 화면의 네 칸을 왼쪽부터 하나씩 맡아요. 끝없이 돌아가요.</li><li><b>노브 F·Q·M:</b> 기본은 컷오프, 레조넌스, 모드 노브예요. 어느 화면에서든 바로 돌려요.</li><li><b>VOL:</b> 음량</li><li><b>버튼 9개:</b> A, B, 그리고 OSC부터 FX까지 섹션 버튼 7개. 버튼마다 LED가 있어요.</li><li><b>Alt/No, A+B/Yes:</b> 취소와 확인, 그리고 내장 키보드와 Alt 화면에 써요.</li></ul>` + SRC },
    { t: '뒷면과 전원', k: 'USB 하나로 전원과 MIDI가 같이 가고, 소리는 3.5mm 출력으로만 나와요.',
      h: rear + `<ul><li>전원은 USB로 받아요. 5V, 500mA 이상인 충전기나 보조배터리, 또는 컴퓨터 USB 포트를 써요.</li><li>컴퓨터 USB로 전원을 받으면 "웅" 하는 그라운드 루프 잡음이 생길 수 있어요. 매뉴얼은 USB 아이솔레이터나 그라운드 리프트가 있는 DI를 권해요.</li><li>외부 건반은 MIDI OUT을 MM2의 MIDI IN에 연결해요. 3.5mm TRS(Type A)라서 동봉된 어댑터를 써요.</li><li>연결할 때는 먼저 VOL을 내려두세요.</li></ul>`,
      c: ['전원을 연결하고 화면에 프로그램 이름이 뜨는 걸 봤다'] },
    { t: '소리가 지나가는 길', k: '오실레이터 3개 → 믹서 → 필터 → 드라이브·앰프 → 이펙트. 버튼 순서도 거의 이 순서예요.',
      h: `<div class="flow"><div>OSC 1·2·3<small>+ 노이즈</small></div><i>→</i><div>MIXER<small>섞기</small></div><i>→</i><div>FILTER<small>깎기</small></div><i>→</i><div>DRIVE·VCA<small>거칠기·음량</small></div><i>→</i><div>FX<small>코러스·EQ·딜레이·리버브</small></div></div><p>여기에 엔벨로프 3개(ENV1 음량, ENV2 필터, ENV3 자유), LFO 3개, 매트릭스 12줄이 값을 움직여요.</p><ul><li>보이스는 12개예요. 음색 하나면 12음, 두 음색(A와 B)을 같이 쓰면 6음씩이에요.</li><li>프로그램은 P000~P299의 300칸, 콤비는 C00~C99의 100칸이에요.</li></ul>` + SRC }
  ] },
  { g: '본체만으로', n: '화면과 버튼', s: [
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
      h: panel({ OSC: '', FILTER: '', ENV: '', LFO: '', MATRIX: '', ARP: '', FX: '' }, '섹션 버튼 7개와 그 아래 주황 글씨') + map + `<p class="note">FILTER를 길게 눌렀을 때의 동작은 매뉴얼 본문에 적혀 있지 않아요. DRIVE 화면으로 확실히 가는 길은 MIXER 화면에서 Alt를 누르는 거예요.</p>`,
      c: ['OSC를 길게 눌러 MIXER를 열어봤다', 'ARP를 길게 눌러 SYSTEM을 열어봤다'] },
    { t: 'Alt 화면: 짝이 되는 화면으로 잠깐 다녀오기', k: 'Alt를 누르고 있는 동안만 짝 화면이 보이고, 떼면 돌아와요.',
      h: panel({ NO: '누른 채' }, 'Alt/No를 누르고 있는 동안') + `<table class="tbl"><thead><tr><th>지금 화면</th><th>${g.alt} 보이는 화면</th></tr></thead><tbody>
<tr><td>OSC1~3</td><td>MIXER</td></tr><tr><td>MIXER</td><td>DRIVE</td></tr><tr><td>DRIVE</td><td>MIXER</td></tr>
<tr><td>FILTER 주 화면</td><td>ENV2 (필터 엔벨로프)</td></tr><tr><td>FILTER 보조 화면</td><td>OSC3</td></tr>
<tr><td>MATRIX 줄</td><td>그 줄의 소스 화면 (ENV, LFO, Lag, Mult)</td></tr>
<tr><td>ARP 주 화면</td><td>P02 (아르페지오 켜기·래치·템포)</td></tr><tr><td>ARP 패턴</td><td>P03</td></tr>
<tr><td>FX</td><td>P04 (코러스, EQ)</td></tr><tr><td>내장 키보드 설정</td><td>코드와 Expand</td></tr></tbody></table>` + SRC,
      c: ['필터 화면에서 Alt를 누른 채 ENV2 값을 바꿔봤다'] },
    { t: '노브 F·Q·M', k: 'F와 Q는 어느 화면에서든 컷오프와 레조넌스를 바로 움직여요.',
      h: panel({ F: '돌리기', Q: '돌리기', M: '' }, '실시간 노브') + `<ul><li><b>F:</b> 컷오프, <b>Q:</b> 레조넌스, <b>M:</b> 매트릭스의 "mod knob" 소스. M은 매트릭스에 연결돼 있어야 효과가 나요.</li><li>프로그램을 불러온 직후에는 노브를 돌리기 전까지 저장된 값이 유지돼요.</li><li>SYSTEM <b>S14</b>(POT MODE): <b>Jump</b>는 돌리는 순간 노브 위치로 값이 뛰고, <b>Scale</b>은 저장된 값에서부터 부드럽게 이어져요.</li><li>노브가 맡는 파라미터는 프로그램별(P11) 또는 전체(S15)로 바꿀 수 있어요.</li></ul>` + SRC }
  ] },
  { g: '본체만으로', n: '소리 내기와 음색 관리', s: [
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
  { g: '본체만으로', n: '음색 만들기', s: [
    { t: '오실레이터 화면', k: 'OSC를 탭할 때마다 OSC1 → 2 → 3. 네 칸은 알고리즘, shp, coa, fin이에요.',
      h: panel({ OSC: '탭' }) + lcd('OSC1 shp coa fin', 'Saw   52  +0  -5', ['알고리즘(파형)', 'shp 모양', 'coa 반음', 'fin 센트']) + `<ul><li><b>알고리즘:</b> Sine, SinF, SinH, TrPs, TrSw, TrSq, Saw, Sup1, Sup2, SwHs, Squr, SqHs</li><li>OSC1에만: <b>fmSi, fmTr, fmSw, fmSq</b> (FM). OSC2·3에만: <b>WT01~WT48</b> (웨이브테이블)</li><li><b>shp</b> 0~127: 파형 모양을 바꿔요. FM에서는 FM 양, 웨이브테이블에서는 읽는 위치예요.</li><li><b>coa</b> −24~+24 반음, <b>fin</b> −25~+25 센트</li></ul>` + SRC,
      c: ['OSC1을 Saw로, OSC2를 Saw + fin +10으로 맞췄다'] },
    { t: '믹서와 드라이브', k: 'OSC를 길게 눌러 MIXER. 레벨이 0인 오실레이터는 들리지 않아요.',
      h: panel({ OSC: '길게' }) + lcd('MIX1 mx2 mx3 nze', ' 84   65   0  25', ['OSC1 음량', 'OSC2 음량', 'OSC3 음량', '노이즈']) + `<p>MIXER에서 ${g.alt} DRIVE가 보여요.</p>` + lcd('         drv mix', '          32  +3', ['', '', 'drv 드라이브', 'mix 출력']) + `<ul><li><b>drv:</b> 소리를 거칠고 두껍게. <b>mix:</b> 프로그램 출력 음량(−24~+24)</li><li>mix를 너무 올리면 출력에서 찌그러질 수 있어요.</li></ul>` + SRC,
      c: ['mx2를 올려 OSC2가 섞이는 걸 들었다'] },
    { t: '필터', k: 'FILTER 주 화면은 종류·cut·res·env, 보조 화면은 응답·kbd·fm3이에요.',
      h: panel({ FILTER: '탭', F: '', Q: '' }) + lcd('FLTR cut res env', 'LP2  100  32 +12', ['종류', 'cut 0~255', 'res 0~127', 'env −99~+99']) + lcd('FLTR     kbd fm3', 'MM2       34  15', ['응답 MM2/VNT', '', 'kbd 키 트래킹', 'fm3 OSC3 FM'], 'FILTER를 한 번 더 탭하면 보조 화면') + `<ul><li><b>종류:</b> LP1~LP4(숫자가 클수록 가파름), HP2, BP2, Not(노치), Pha(페이저)</li><li><b>env:</b> ENV2가 컷오프를 여는 양. 주 화면에서 ${g.alt} ENV2가 바로 보여요.</li><li><b>MM2/VNT:</b> 레조넌스를 올렸을 때의 성격이 달라요. MM2는 저음이 유지돼요.</li><li><b>kbd:</b> 높은 음일수록 컷오프도 따라 올라가게 해요.</li></ul>` + SRC,
      c: ['LP2에서 cut을 내리며 어두워지는 걸 들었다', 'env를 +60으로 올리고 Alt로 ENV2를 짧게 만들어 "뽀옹" 소리를 냈다'] },
    { t: '엔벨로프와 보이스', k: 'ENV1은 음량, ENV2는 필터, ENV3은 자유. ENV를 길게 누르면 VOICE예요.',
      h: panel({ ENV: '탭 / 길게' }) + lcd('ADSR3       ENV3', ' 42   64  32  32', ['A 어택', 'D 디케이', 'S 서스테인', 'R 릴리즈'], '엔벨로프 화면의 예 (값은 0~127)') + `<p>ENV를 ${g.hold} 누르면 VOICE 메뉴예요. 엔코더 1로 쪽을 넘겨요.</p><table class="tbl"><tbody>
<tr><td>V01</td><td>보이스 모드(Modern, Vintage, Mono, Legato)와 유니즌(1, 2, 3, 6)</td></tr>
<tr><td>V02</td><td>팬 스프레드, <b>gld</b> 글라이드</td></tr><tr><td>V03</td><td>보이스 디튠, 오실레이터 디튠</td></tr>
<tr><td>V04</td><td>피치 벤드 범위</td></tr><tr><td>V05</td><td>벨로시티 감도: vca(음량), flt(필터 엔벨로프 양)</td></tr>
<tr><td>V06</td><td>엔벨로프 리셋</td></tr><tr><td>V07</td><td>오실레이터 위상 리셋 (FM 소리에 유용)</td></tr></tbody></table>
<p class="note">유니즌을 올리면 동시에 낼 수 있는 음 수가 줄어요. 유니즌 6이면 한 음색일 때 2음이에요.</p>` + SRC,
      c: ['V01에서 Legato로 바꾸고 gld를 올려 미끄러지는 리드를 쳐봤다'] },
    { t: 'LFO와 매트릭스', k: 'LFO는 매트릭스에 연결해야 들려요. 한 줄 = 소스 하나 → 목적지 하나 × 양.',
      h: panel({ MATRIX: '탭', LFO: '' }) + lcd('M01 Src:lfo1*whl', 'Dst:ptch Amt: +8', ['줄 M01~M12', '목적지 Dst', '소스 Src', '양 −99~+99']) + lcd('LFO1 wav spd mod', 'bi sin    48 vce', ['wav 파형', 'wav 파형', 'spd 속도', 'mod 모드']) + `<p>매뉴얼에 나오는 기본 레시피예요.</p><table class="tbl"><thead><tr><th>효과</th><th>LFO 파형</th><th>매트릭스</th></tr></thead><tbody>
<tr><td>비브라토</td><td>bi sin</td><td>lfo1 → ptch, 작은 + 값</td></tr>
<tr><td>필터 움직임</td><td>uni ad_A</td><td>lfo1 → cuto, + 값 (컷오프는 낮게)</td></tr>
<tr><td>트레몰로</td><td>uni ad_A, 모드 vce</td><td>lfo1 → vca, <b>− 값</b></td></tr></tbody></table>
<ul><li><b>모드:</b> vce 음마다 따로, one 한 번만, key 칠 때마다 처음부터, fre 계속 돎</li><li><b>spd</b>를 127 위로 올리면 /4, /8 같은 템포 싱크 값이 돼요.</li><li>매트릭스 줄에서 ${g.alt} 그 줄의 소스(LFO, ENV 등) 화면이 보여요.</li><li>MATRIX를 다시 탭하면 연산자(Lag, Mult1, Mult2), 한 번 더 탭하면 모드 노브 화면이에요.</li><li><b>lfo1*whl</b>처럼 *가 붙은 소스는 "LFO1 × 모드휠"이에요. 휠을 올릴 때만 비브라토가 걸려요.</li></ul>` + SRC,
      c: ['M01에 lfo1 → ptch로 비브라토를 만들었다', 'M02에 lfo2 → cuto로 필터 움직임을 만들었다'] },
    { t: '이펙트', k: 'FX를 탭하면 딜레이, 한 번 더 탭하면 리버브. Alt를 누르면 코러스와 EQ.',
      h: panel({ FX: '탭' }) + lcd('DLAY tim fbk lvl', 'dig   64  40  30', ['종류', 'tim 시간', 'fbk 피드백', 'lvl 음량'], '값은 예시') + lcd('REVB dcy mod lvl', '      70  20  25', ['', 'dcy 길이', 'mod 흔들림', 'lvl 음량'], '값은 예시') + `<ul><li><b>딜레이 종류:</b> dig, lpf1, lpf2(반복할수록 어두워짐), mod1, mod2(흔들림), pp1, pp2(좌우 핑퐁)</li><li><b>tim</b>을 127 위로 올리면 /16, /8t, /8, /4t, /8., /4 템포 싱크. 싱크 최대 길이는 1초예요.</li><li>FX 화면에서 ${g.alt} P04: <b>cho</b> 코러스(off, 1, 2, 1+2), <b>eq</b>(−는 고음 깎기, +는 저음 깎기)</li></ul>` + SRC,
      c: ['딜레이를 템포 싱크(/8.)로 맞춰봤다'] },
    { t: '아르페지에이터', k: 'ARP 화면에서 Alt를 누른 채 P02에서 켜요.',
      h: panel({ ARP: '탭' }) + lcd('ARPG gte oct spd', 'up    64   1 /16', ['방식', 'gte 길이', 'oct 옥타브', 'spd 속도'], '값은 예시') + `<ul><li><b>방식:</b> up, 3up, dwn, 3dn, u&amp;d, rnd, asp(친 순서), mod(모듈레이션만)</li><li>켜고 끄기, 래치, 템포는 ARP 주 화면에서 ${g.alt} P02에 있어요.</li><li>ARP를 한 번 더 탭하면 16스텝 패턴 화면이에요. 스텝마다 모듈레이션 값과 음 동작을 정해요.</li></ul>` + SRC }
  ] },
  { g: '본체만으로', n: '합주 준비와 백업', s: [
    { t: 'SYSTEM에서 꼭 볼 것', k: 'ARP를 길게 눌러 SYSTEM. 바꾼 뒤 ARP를 다시 길게 눌러 저장해요.',
      h: panel({ ARP: '길게', E1: '쪽', E4: '값' }) + `<table class="tbl"><tbody>
<tr><td>S01</td><td>모드: monotimbral / bitimbral / combi</td></tr>
<tr><td>S02</td><td>MIDI 채널 1~15 또는 MPE</td></tr>
<tr><td>S03</td><td>MIDI Feedbck: Off / CC / NRPN / NRPN + SysEx (에디터용, 기본 Off)</td></tr>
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
<ul><li>U02~U04는 컴퓨터의 SysEx 프로그램이나 에디터와 함께 써요. 화면의 "Done"은 컴퓨터가 받았다는 확인이 아니에요.</li><li><b>공장 초기화</b>(전원을 켤 때 A + B + Yes)는 확인 없이 모든 프로그램과 콤비를 지워요. 설정만 되돌리려면 U05를 쓰세요.</li><li>펌웨어를 올리기 전에는 프로그램과 콤비를 먼저 백업하라고 매뉴얼이 안내해요.</li></ul>` + SRC,
      c: ['내 음색을 백업하는 방법을 정했다'] }
  ] },
  // ---------------- 에디터와 함께 ----------------
  { g: '에디터와 함께', n: '에디터 준비', s: [
    { t: '에디터가 있으면 좋은 점', k: '본체는 한 번에 네 값만 보이지만, 에디터는 한 화면에서 전부 보여요.',
      h: `<div class="cmp"><div><b>본체만</b><small>한 번에 네 값</small>` + lcd('FLTR cut res env', 'LP2  100  32 +12') + `</div><div><b>에디터</b><small>모든 섹션이 한눈에</small><svg viewBox="0 0 200 110" role="img" aria-label="에디터 화면 개념도"><rect x="2" y="2" width="196" height="106" rx="8" fill="var(--card)" stroke="var(--line)"/>${['OSC', 'MIX', 'FILTER', 'ENV', 'LFO', 'MATRIX', 'ARP', 'FX'].map((n, i) => `<rect x="${10 + (i % 4) * 47}" y="${12 + Math.floor(i / 4) * 48}" width="41" height="40" rx="5" fill="var(--soft)" stroke="var(--line)"/><text x="${30 + (i % 4) * 47}" y="${24 + Math.floor(i / 4) * 48}" text-anchor="middle" font-size="7" font-weight="700" fill="var(--acc)">${n}</text><circle cx="${22 + (i % 4) * 47}" cy="${38 + Math.floor(i / 4) * 48}" r="5" fill="none" stroke="var(--dim)"/><circle cx="${38 + (i % 4) * 47}" cy="${38 + Math.floor(i / 4) * 48}" r="5" fill="none" stroke="var(--dim)"/>`).join('')}</svg></div></div>
<p>MM2용으로 알려진 에디터는 <b>MonstaGuru</b>(monstaguru.com)의 무료 웹 에디터 겸 라이브러리언이에요. 브라우저에서 열고, 음색 편집과 프리셋 정리(불러오기, 저장, 정렬)를 해요.</p>
<p class="note box"><b>확인된 것:</b> 무료, 브라우저 기반, Web MIDI가 되는 브라우저 필요(예: Chrome), 보이스·오실레이터·필터·엔벨로프·LFO·노브 배정·연산자·아르페지에이터 편집, 세 뱅크의 프리셋 관리. (Synth Anatomy 2025-08 기사, monstaguru.com 소개문)<br><b>확인 못 한 것:</b> 에디터의 실제 화면 구성과 버튼 이름, 펌웨어 3.1 지원 여부, Audiothingies 공식 제품인지 여부. 위 그림은 개념도이고 실제 화면이 아니에요.</p>` },
    { t: '연결하기', k: 'USB 케이블 하나로 컴퓨터에 연결하고, 브라우저에서 MIDI 사용을 허용해요.',
      h: edconn + `<ol><li>MM2의 USB B 단자를 컴퓨터에 연결해요. 전원과 MIDI가 같이 가요.</li><li>헤드폰이나 스피커는 MM2의 3.5mm 출력에 꽂아요.</li><li>Web MIDI를 지원하는 브라우저로 에디터를 열고, MIDI 장치 사용 허용을 물으면 허용해요.</li><li>에디터의 MIDI 입력과 출력에서 MicroMonsta 2를 골라요.</li></ol>
<p>본체에서 값을 바꿨을 때 에디터 화면도 따라 움직이게 하려면 SYSTEM <b>S03</b>(MIDI Feedbck)을 봐요.</p>` + lcd('S03 MIDI Feedbck', '     NRPN + SysEx', ['쪽', '', '', '값'], 'ARP 길게 → 엔코더 1로 S03 (화면 배치는 예시)') + `<ul><li>값: Off(기본), CC, NRPN, NRPN + SysEx</li><li>매뉴얼에 따르면 본체 조작을 USB로 내보내는 설정이에요. NRPN + SysEx는 상태 알림까지 보내요.</li></ul><p class="note box">MonstaGuru 에디터가 S03의 어느 값을 요구하는지는 확인하지 못했어요. 에디터의 안내를 따르세요. 컴퓨터 USB 전원에서 "웅" 하는 잡음이 나면 본체 문제가 아니라 그라운드 루프예요.</p>`,
      c: ['컴퓨터에 연결하고 에디터에서 MM2가 보이는 걸 확인했다'] }
  ] },
  { g: '에디터와 함께', n: '에디터로 작업하기', s: [
    { t: '본체 화면과 에디터 화면 짝짓기', k: '에디터의 이름표가 달라도 본체 화면의 약자와 같은 값이에요.',
      h: `<p>에디터에서 만진 값이 본체의 어느 화면에 있는지 알아두면, 합주실에서 에디터 없이도 고칠 수 있어요.</p><table class="tbl"><thead><tr><th>하려는 일</th><th>본체 화면과 약자</th></tr></thead><tbody>
<tr><td>파형, 모양, 음정</td><td>OSC1~3: 알고리즘, shp, coa, fin</td></tr>
<tr><td>오실레이터 음량, 노이즈</td><td>MIXER: MIX1, mx2, mx3, nze</td></tr>
<tr><td>밝기, 뾰족함, 필터 엔벨로프 양</td><td>FILTER: cut, res, env</td></tr>
<tr><td>거칠기, 출력</td><td>DRIVE: drv, mix</td></tr>
<tr><td>시작과 끝</td><td>ENV1(음량), ENV2(필터): A D S R</td></tr>
<tr><td>흔들림</td><td>LFO: wav, spd, mod + MATRIX: Src, Dst, Amt</td></tr>
<tr><td>메아리, 울림</td><td>DLAY: tim, fbk, lvl · REVB: dcy, mod, lvl</td></tr>
<tr><td>모노, 글라이드, 유니즌</td><td>VOICE: V01, V02</td></tr></tbody></table>` + SRC },
    { t: '추천 작업 순서', k: '에디터로 넓게 만들고, 본체 노브로 귀에 맞춰 다듬고, 본체에 저장해요.',
      h: `<div class="flow"><div>1 초기화<small>U01 또는 에디터</small></div><i>→</i><div>2 에디터로 뼈대<small>파형·필터·엔벨로프</small></div><i>→</i><div>3 본체로 다듬기<small>F·Q 노브, 건반</small></div><i>→</i><div>4 저장<small>A 길게</small></div><i>→</i><div>5 백업<small>라이브러리언</small></div></div>
<ul><li><b>매트릭스</b>처럼 본체에서 줄을 하나씩 넘겨야 하는 부분은 에디터가 훨씬 빨라요.</li><li><b>컷오프와 레조넌스</b>처럼 귀로 맞추는 값은 본체 F·Q 노브가 더 빨라요.</li><li>에디터에서 바꾼 것은 본체의 "편집 중인 소리"에 반영돼요. 전원을 꺼도 남게 하려면 프로그램 칸에 저장해야 해요.</li></ul><p class="note box">에디터 안의 저장 버튼이 본체 칸에 바로 쓰는지, 컴퓨터에만 저장하는지는 확인하지 못했어요. 처음에는 본체에서 A를 길게 눌러 저장하는 방법이 확실해요.</p>`,
      c: ['에디터로 만든 소리를 본체 칸에 저장했다'] },
    { t: '프리셋 정리와 백업', k: '라이브러리언이나 U03으로 컴퓨터에 사본을 남겨두세요.',
      h: `<ul><li>라이브러리언은 본체의 세 뱅크(P000~P299)에 있는 프리셋을 불러오고, 저장하고, 정렬해요.</li><li>에디터 없이도 본체의 <b>U02</b>(한 개), <b>U03</b>(여러 개)으로 SysEx를 보내고 <b>U04</b>로 받을 수 있어요.</li><li>U04로 받을 때는 엔코더 4로 정한 칸부터 차례로 덮어써요. 시작 칸을 꼭 확인하세요.</li><li>프리셋 덤프에는 <b>웨이브테이블 소리 자체는 들어 있지 않아요.</b> 웨이브테이블을 바꿔 넣었다면 원본 파일을 따로 보관하세요.</li><li>개별 덤프에는 콤비의 공통 설정과 SYSTEM 설정도 들어 있지 않아요.</li></ul>` + SRC,
      c: ['내 음색의 사본을 컴퓨터에 남겼다'] },
    { t: '본체와 에디터, 언제 무엇을', k: '집에서는 에디터, 합주실에서는 본체.',
      h: `<table class="tbl"><thead><tr><th>상황</th><th>더 편한 쪽</th></tr></thead><tbody>
<tr><td>처음 구조를 배울 때</td><td>본체 (어디에 무엇이 있는지 손에 익혀요)</td></tr>
<tr><td>새 음색을 처음부터 만들 때</td><td>에디터</td></tr>
<tr><td>매트릭스 여러 줄, 아르페지오 패턴</td><td>에디터</td></tr>
<tr><td>컷오프·레조넌스 미세 조정</td><td>본체 F·Q 노브</td></tr>
<tr><td>합주 중 음량, 리버브 줄이기</td><td>본체 (퀵 에디트의 dlv, rlv / 콤비 C02)</td></tr>
<tr><td>프리셋 순서 정리, 백업</td><td>에디터(라이브러리언)</td></tr></tbody></table>
<p>퀵 에디트 화면(A 탭)의 엔코더 네 개는 기본으로 <b>a1</b>(어택), <b>r1</b>(릴리즈), <b>dlv</b>(딜레이 음량), <b>rlv</b>(리버브 음량)이에요. 합주 중 가장 자주 만지는 값이라 이 화면만 알아도 급한 수정은 돼요.</p>` + lcd('P101        INIT', ' a1   r1 dlv rlv', ['어택', '릴리즈', '딜레이 음량', '리버브 음량'], '퀵 에디트 화면 (배치는 예시)') + SRC }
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
