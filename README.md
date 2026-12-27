# Synth Dojo · 신스 도조

신디사이저 기초를 한 장씩 넘기며 배우는 웹앱입니다. 화면 건반(또는 PC 키보드 A~K, Z/X 옥타브)으로 연습용 신스를 치면서 파형, 필터, 엔벨로프, LFO, 이펙트를 직접 움직이고 파형과 스펙트럼을 봅니다.

- 사이트: https://oongim96.github.io/synth-dojo/
- 시작할 때 **기본기 수련**(소리 내며 직접 만져보기), **복습**(소리 없이 글과 그림으로 이론만), **신스별 사용법**, **커스텀 비주얼 MM2 에디터** 가운데 고릅니다.
- 시작 메뉴의 **신스별 사용법**에서 모듈(지금은 MM2)을 고르면 **본체**와 **MonstaGuru 에디터** 안내를 따로 볼 수 있습니다. 본체 조작은 공식 매뉴얼 v3.1.1, 에디터는 MonstaGuru Editor 3.0 기준입니다. 본체 화면의 `shp`, `coa`, `cut` 같은 줄임말과 그 값을 돌려 보는 순서는 해당 화면 장에서 같이 봅니다. MM2 안내 아래의 **MIDI 연결**로 본체를 USB에 연결하면, 글을 보면서 화면 건반이나 USB 건반으로 실제 MM2를 칠 수 있습니다. 소리는 본체 AUDIO OUT에서 납니다. 그림은 공식 제품 사진과 실제 에디터 화면의 배치를 따라 직접 그린 SVG입니다.
- 건반 위의 − +로 옥타브를 옮기고, "음 유지"를 켜면 손을 떼도 소리가 이어집니다.
- 휴대폰에서는 브라우저 메뉴의 "홈 화면에 추가"로 앱처럼 설치할 수 있습니다(PWA, 오프라인 동작).

## 로컬에서 실행

```bash
npm install
npm run dev      # http://localhost:5173/synth-dojo/
npm run build    # dist/ 에 배포용 파일 생성
```

## 구조

- `index.html` 화면 뼈대
- `src/main.js` 연습용 신스(Web Audio), 강의 내용(CH), 화면·건반·그림
- `src/mm2.js` MM2 본체 조작·MonstaGuru 에디터 안내 내용과 SVG 그림(앞면 배치, LCD, 에디터 화면)
- `src/mm2try.js` MM2 본체 화면마다 줄임말 뜻과, 그 값을 돌려 보는 순서
- `src/mm2hw.js` 위 내용을 화면 장으로 묶어, 한 화면을 한 쪽에서 끝내게 함
- `src/mm2figs.js` 매뉴얼의 합성 경로, 파형, LFO 그림을 다시 그린 SVG
- `src/vital.js` 강의의 "Vital에서는" 안내와 Vital 화면 그림(Vital 공개 소스의 화면 배치 코드를 따라 직접 그린 SVG)
- `src/glossary.js` 용어 사전(본문에서 점선 밑줄로 표시되고 누르면 풀이가 뜸)과 센트·맥놀이 그림
- `src/review.js` 복습: 실습을 마친 뒤 보는 장별 복습 정리(요약 표, 헷갈리는 것, 만지는 자리, 확인 문제)
- `src/tones.js` 음색 도감: Pad, Brass, Lead처럼 프리셋에 흔히 붙는 음색 이름의 뜻, 느낌, 역사, 만드는 법
- `src/style.css` 스타일
- `public/mm2-editor/index.html` 커스텀 비주얼 MM2 에디터(Web MIDI·SysEx, PC Chrome + MM2 USB). 사이트의 `/mm2-editor/`에서 따로 열립니다.
- `vite.config.js` Vite + PWA 설정 (`base: '/synth-dojo/'`)
- `.github/workflows/deploy.yml` main에 push하면 GitHub Pages로 자동 배포
