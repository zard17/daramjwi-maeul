# 다람쥐 마을

만 5세 어린이를 위한 수학·한글·영어 놀이 앱. 다람쥐 보리와 세 마을을 돌며 놀고 스티커를 모은다.

- **숫자숲** (수학): 수 세기, 더하기·빼기, 도형·퍼즐, 재기, 규칙·논리, 공간·쌓기 — 놀이 27개
- **글자뜰** (한글): 낱말 익히기, 낱말 쪼개기, 글자 만들기, 글자표 — 놀이 8개
- **영어섬** (영어): 낱말 읽기, 문장 읽기 — 놀이 2개

빌드 없는 정적 웹앱이다(바닐라 JS ES module + inline SVG, 외부 라이브러리 없음). 기록은 기기 안(localStorage)에 저장되고, 보호자가 보호자 화면에서 로그인하면 Firebase로 기기 사이를 잇는다(`js/sync.js`, 보안 규칙은 `firebase/firestore.rules`). 이은 진도는 보호자 대시보드(`dashboard/`)에서 주마다 볼 수 있다.

## 실행

    python3 -m http.server 8765    # 그리고 http://localhost:8765/

## 폴더

| | |
|---|---|
| `index.html`, `css/`, `js/` | 웹앱. 놀이 하나 = `js/games/<id>.js` |
| `manifest.webmanifest`, `sw.js`, `icons/` | 홈 화면 웹앱(아이패드 등)과 오프라인 캐시. `sw.js`는 `python3 tools/make-sw.py`로 만든다 |
| `android/` | 안드로이드 앱(WebView로 감싼 것). `cd android && gradle assembleDebug` |
| `docs/PRD.md` | 무엇을, 누구를 위해, 어떤 원칙으로 만드는가 |
| `AGENTS.md` | 작업 규칙과 리뷰 기준 (사람·AI 에이전트 공통. `CLAUDE.md`가 이 파일을 가져온다) |
| `GAMES.md` | 놀이 만드는 법 |
| `docs/HANGUL_PLAN.md` | 글자뜰 설계와 낱말 목록 |
| `docs/ENGLISH_PLAN.md` | 영어섬 설계 |
| `docs/IPAD.md` | 아이패드에 설치하기 |

## 기여하기

`docs/PRD.md` → `AGENTS.md` → `GAMES.md` 순서로 읽고, 브랜치에서 작업해 PR을 올린다. `main`에 직접 push하지 않는다.

## 출처

- 서체: Jua (SIL Open Font License, `android/fonts/OFL.txt`)
- 낱말 선정: 국립국어원, 「2023년 국어 기초 어휘 선정 및 어휘 등급화 연구」(연구책임자 김한샘)의 "국어 기초 어휘 선정 및 어휘 등급화 목록" 1등급. 공공누리 제1유형(출처 표시). 원본은 `docs/`에 있다.
