# Synth Dojo · 신스 배우기 실습장

신디사이저 기초를 한 장씩 넘기며 배우는 웹앱입니다. 화면 건반(또는 PC 키보드 A~K, Z/X 옥타브)으로 연습용 신스를 치면서 파형, 필터, 엔벨로프, LFO, 이펙트를 직접 움직이고 파형과 스펙트럼을 봅니다.

- 사이트: https://oongim96.github.io/synth-dojo/
- 시작할 때 **실습 모드**(소리 내며 직접 만져보기)와 **읽기 모드**(소리 없이 글과 그림으로 이론만)를 고릅니다.
- **MM2 사용법** 모드는 MicroMonsta 2 조작법을 그림으로 설명합니다(본체만으로 / 에디터와 함께). 공식 매뉴얼 v3.1(펌웨어 3.1.0) 기준이며, 그림은 직접 그린 설명용 구성도입니다.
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
- `src/mm2.js` MM2 사용법 모드 내용과 SVG 그림(조작부 구성도, 화면 그림)
- `src/style.css` 스타일
- `vite.config.js` Vite + PWA 설정 (`base: '/synth-dojo/'`)
- `.github/workflows/deploy.yml` main에 push하면 GitHub Pages로 자동 배포
