# 다람쥐 마을 — 놀이 만드는 법

앱 안에 마을이 셋 있다: **숫자숲**(수학, 놀이 27개), **글자뜰**(한글, 놀이 9개), **영어섬**(영어 읽기, 놀이 3개). 첫 화면(`js/town.js`)에서 고른다.
놀이터(zone)는 `games/index.js`의 `ZONES`에서 `v: 'han'`으로 글자뜰에 속한다.

빌드 없는 정적 웹앱이다 (바닐라 JS ES module + inline SVG, 외부 라이브러리 없음).
로컬 실행: `python3 -m http.server 8765` 후 `http://localhost:8765/`.
놀이 하나 = `js/games/<id>.js` 파일 하나. **이 파일만 고친다.** `index.js`, `engine.js`, `screens.js`, `art.js`, `ui.js`는 건드리지 않는다
(공용 그림이 더 필요하면 자기 놀이 파일 안에 둔다). 기준 구현은 `count.js`, `pattern.js`.

## 인터페이스

```js
export default {
  id: 'maze', zone: 'blk', name: '미로 찾기', icon: 'maze',   // icon = art.icon 키
  comingSoon: true,          // 스텁 표시. 다 만들면 이 줄을 지운다 → 단계 길과 '오늘의 놀이'에 자동으로 나온다
  generate(stage, rng) {},   // stage 1~5. 문제를 순수 데이터로 돌려준다. 난수는 반드시 rng만 쓴다
  mount(el, problem, api) {} // el(1024×768 내용 기둥 레이어)에 문제를 그린다. 정리 함수(타이머 해제 등)를 돌려줘도 된다
};
```

- `iconArt: '<circle …/>'` — 놀이 아이콘. 48×48 좌표의 SVG 안쪽 마크업(svg 태그 없이). 기본 stroke는 밤껍질색 3px, fill은 직접 준다. `icon` 키 대신 쓴다.
- `key(problem)` — (선택) 같은 문제인지 가리는 문자열. 없으면 문제 데이터 전체(JSON, options 제외)로 비교한다. 엔진이 한 판 안에서 같은 문제를 다시 뽑지 않는다.
- 자유 놀이(정답 없음): `free: true, rounds: 1`. 단계·진행 점이 숨고 난이도 기록을 하지 않는다. 아이가 "다 했어" 버튼을 누르면 `api.correct()`를 부른다.
- 놀이터 화면은 놀이마다 동그라미 하나(아이콘 + 단계 점 5개)를 보여 주고, 누르면 지금 단계로 논다.
- `rng()` → 0..1, `rng.int(a,b)`, `rng.pick(arr)`, `rng.shuffle(arr)` (새 배열).
- 한 판은 문제 5개. `generate`는 문제마다 새로 불린다 (그때의 단계로).

## api (엔진이 준다)

| | |
|---|---|
| `api.say(text)` | 보리 말풍선 + 음성(ko-KR, 없으면 자막만). 문제를 낼 때 꼭 한 번 부른다 |
| `api.say(text, { en })` | 한국어 말 뒤에 `en`을 영어 음성으로 이어 말한다. 말풍선에는 적지 않는다. "다시 듣기"와 `api.wrong`도 문제가 바뀔 때까지 함께 되풀이한다. 듣기 놀이에만 쓴다 |
| `api.say(text, { pic })` | 말풍선에 글 대신 그림 질문 `pic`(높이 104px 안쪽의 HTML)을 보여 준다. 소리는 `text` 그대로. 문제를 풀 때까지 다른 말을 해도 그림은 남는다. 그림만으로 할 일을 알 수 없는 놀이에 쓴다(예: `sequence.js`). 글자를 묻는 그림은 `hangul.blankPic`, 가장 큰/작은 것을 묻는 그림은 `art.maxMin(큰 것을 묻는지)`, 빈칸과 낱자 표시는 `art.signPic`·`signBlank`·`signText` |
| `api.helped()` | 영어 읽기 놀이에서 듣기 버튼으로 도움을 받았음을 알린다. 담이 힌트 버튼은 모든 놀이에서 엔진이 알아서 표시하므로 부르지 않아도 된다. 틀리지 않고 맞혀도 단계를 올리는 3연속에 넣지 않는다. 여러 번 불러도 한 번으로 친다 |
| `api.correct(text?)` | 문제 해결. 진행 점이 차고 "다음" 버튼이 나온다. 한 문제에 한 번만 유효 |
| `api.correct(text, { first })` | 맞힌 영어(`first`)를 영어 음성으로 먼저 들려주고 한국어 말을 잇는다. 말풍선에도 "bat! 박쥐를 찾았어!"처럼 함께 적는다. 영어 놀이에만 쓴다 |
| `api.wrong(text?)` | 오답. 다정한 말을 넘긴다. 두 번째 오답 뒤에는 엔진이 힌트를 자동 실행 |
| `api.setHint(fn 또는 text)` | 담이 힌트 버튼이 할 일. 그림으로 보여 주는 힌트가 좋다 |
| `api.stage`, `api.rng`, `api.solved` | 지금 단계, 난수, 해결 여부 |

상단 바(홈, N단계, 진행 점 5개, 담이 힌트, 다시 듣기), 보리와 말풍선, "다음" 버튼, 자동 난이도
(힌트 없이, 틀림 없이 3문제 연속 → 한 단계 위, 2번 이상 틀린 문제 2개 → 한 단계 아래), 스티커는 엔진이 맡는다. 놀이는 신경 쓰지 않는다.

## 화면 크기: 스테이지 W × 768, 내용 기둥 1024

- 스테이지 높이는 768 고정, 너비 `W`는 화면 비율에 맞춰 1024~1700 (`main.js`의 `resize`). 4:3 태블릿은 W=1024,
  가로로 긴 폰(2.17:1)은 W≈1666 으로 화면을 옆까지 꽉 채운다. 세로 화면은 W=1024 로 위아래 여백.
  W는 CSS 변수 `--W`, JS에서는 `root.clientWidth` 또는 `window.__nf.W`.
- 놀이가 받는 `el`은 화면 가운데의 1024×768 **내용 기둥**(`.col`) 안 레이어다. 좌표는 예전처럼 0–1024 로 쓰면 된다.
  상단 바는 엔진이 화면 양 끝에 붙인다(홈은 왼쪽 끝, 힌트·소리는 오른쪽 끝).
- **배경은 기둥 밖까지 그린다.** `art.wide(내용)`은 1700 너비 SVG(기둥 좌표 x −338 ~ 1362, 가운데 정렬)를 돌려주고,
  화면 밖 부분은 스테이지가 잘라 낸다. 그래서 W가 바뀌어도(화면 회전·창 크기) 놀이는 다시 그릴 필요가 없다.
  - `art.band(색, y, h)` 전체 너비 띠(하늘·벽·바닥), `art.hline(y, 색, 굵기)` 전체 너비 줄,
    `art.hill('M0 y Q… 1024 y', 색, yL?, yR?)` 1024 기준 언덕 윗선을 양옆으로 매끄럽게 이어 그림,
    `art.room(벽, 바닥, y, 선굵기, extra)` 방 안(양옆 벽에 창문), `art.cloud(x, y, s)`, `art.trees([[x, y, s], …])`.
  - 나무·구름 같은 사물은 늘리지 말고 x < 0, x > 1024 자리에 더 그려 넣는다. 예: `maze.js`, `blocks.js`.
  - `<svg width="1024" …>` 배경을 직접 쓰면 넓은 화면에서 기둥 경계가 보인다. 쓰지 않는다.
- 홈·단계 길(`screens.js`)만 W로 좌표를 계산한다: 1024 기준 "지도 좌표"의 x에 `k = W/1024`를 곱하고
  경로는 `art.stretch(d, k)`로 늘린다. W가 바뀌면 `main.js`가 이 두 화면만 다시 그린다.
  마을에 붙인 스티커 자리(`stickers[].x, y`)도 지도 좌표(1024 기준)로 저장하고 그릴 때 x·k 한다.
- 칭찬·끝인사 화면은 `.col` + `art.wide`/`.wide`, 스티커북·보호자 화면은 흐름 배치라 CSS만으로 따라온다.

## 화면 자리 (내용 기둥 1024×768)

- 위 0–110px: 상단 바. 비워 둔다.
- 왼쪽 아래 (x 0–510, y 550–768): 보리, 말풍선, 다음 버튼. 비워 둔다.
- 놀이 영역: y 110–540 전체 폭. 답 버튼: 오른쪽 아래 (`ui.choices`가 x 530–1010, y 590–718에 놓는다).
- 배경은 놀이가 그린다. 따로 없으면 `art.meadow()`.

## 공용 모듈

`js/art.js` (모두 SVG 문자열): `C`(팔레트), `bori/bear/bird(w)`, `apple/acorn/flower(w)`, `THINGS`, `THING_NAMES`,
`shape(kind, fill, w)`·`shapeInner(kind, fill)`(circle/square/triangle/star), `SHAPE_NAMES`, `icon(key, w)`·`ICON_KEYS`,
`isoCube(...)`, `isoBlocks([[i,j,k],...], {a,b,h,label})`(쌓기나무), `tree`, `house`, `meadow(sky)`, `svgIcon(I.arrow 등)`,
넓은 배경 헬퍼 `wide`·`band`·`hline`·`hill`·`room`·`cloud`·`trees`·`stretch`.

`js/ui.js`: `h(html)`(요소 만들기), `choices(el, [{value, html, label}], onPick)` → `{mark(value,'ok'|'no'), lock()}`,
`numberOptions(n, rng, min, max)`(정답+가까운 오답 2개), `josa(word,'은','는')`, `COUNT_WORDS`(하나, 둘…), `COUNT_ADJ`(한, 두…).

`css/app.css`: `.pop`(톡 튀어나옴), `.wiggle`(도리도리), `.pulse`, `.round`, `.btn`, `.pill`, `.abs`, `.col`(내용 기둥), `.wide`(넓은 배경). 놀이 전용 스타일은 inline style로.

## 단계 설계 규칙

- 1단계는 만 5세가 설명 없이 바로 푸는 수준, 5단계는 7세 초반 수준. 수는 20 이하.
- 단계마다 한 가지씩만 어려워진다 (크기 → 방해 요소 → 숨은 것 → 조건 추가). 확정된 단계표:
  - 미로: 3×3 외길 → 4×4 갈림길 → 5×5 막다른 길 → 6×6 → 열쇠 줍고 문 열기
  - 쌓기나무: 한 줄 3개 → 한 층 ㄱ자 5개 → 2층 모두 보임 → 숨은 블록 1개 → 위에서 본 모양 고르기
  - 가르기·모으기 / 저울 / 조각 맞추기 / 다른 그림 찾기: 같은 원칙으로 5단계를 정하고 파일 머리 주석에 적는다.
- 문제는 매번 `rng`로 만든다. 답이 하나뿐인지, 오답 보기가 정답과 겹치지 않는지 `generate`에서 보장한다.

## 아이용 UX 규칙

- 누르는 것은 모두 `<button>`, 64px 이상, `aria-label` 필수. 드래그 대신 탭 (탭해서 고르고, 탭해서 놓기).
- 글은 최소. 안내는 `api.say`로 한두 문장, 반말로 다정하게 ("몇 개일까?").
- 틀려도 벌점·X 표시·실패 화면 없음. `api.wrong('괜찮아! …해 볼까?')`처럼 다음 행동을 알려 준다.
- 색만으로 구분하지 않는다 (모양·위치도 함께). 이모지 금지, 그림은 inline SVG, 윤곽선은 `C.INK` 3–4px.
- 외부 네트워크·이미지 파일·alert/confirm 금지 (호스팅 환경에서 막힌다). 저장은 엔진이 한다.

## 점검

`window.__nf.nav('game', { id: '<id>' })`로 바로 열고, `window.__nf.store.game('<id>').stage = 3`으로 단계를 바꿔 본다.
1024×768(태블릿)과 1000×461(폰 비율)에서 5단계 모두 문제 생성·정답·오답·힌트를 눌러 보고, 양옆에 빈 띠나 기둥 경계가 없는지, 콘솔 에러가 없는지 확인한다.

## 글자뜰(한글) 놀이

- 방향과 단계표: `docs/HANGUL_PLAN.md`. 낱자 묶음·낱말·쪼개기/모으기·그림·소리는 모두 `js/hangul.js`에서 가져온다(놀이 파일에 낱말을 적지 않는다).
  `bundle()`(지금 묶음 1~5), `words(opts)`, `pickWords(rng, n, opts)`, `syllables()`, `cons()`, `vows()`, `near(ch)`, `split/join`, `below(v)`, `pic(w, size)`, `sayWord/saySyl/saySlow`, `common(ch)`, `rude(s)`, `blankWord(rng, ch, not)`·`blankPic(w, ch)`(소리 없이 글자를 묻는 그림 낱말), `alike(a, b)`(그림이나 소리가 헷갈려 보기에 함께 넣지 않는 낱말), `isWho(w)`·`isThing(w)`("오리 모자"의 앞말과 뒷말).
- 읽고 푸는 놀이가 쓰는 것(`js/read.js`): `earButton(text, api, x, y)`(쪽지 듣기 버튼, 도움으로 센다), `listenAndPut(box, api, answer)`(그림을 눌러 듣고 담을 곳을 눌러 답하기), `paint(el, on)`. 영어섬은 같은 것을 영어 음성으로 감싼 `js/english/read.js`를 쓴다.
- 낱말 그림: `js/words/a1~a4.js` (낱말 → 100×100 SVG 안쪽 마크업). 그림이 없는 낱말은 문제에 나오지 않는다.
- 낱자의 소리("그", "기역")는 말하지 않는다. 글자와 낱말 단위로만 들려준다.
- ㅐ와 ㅔ는 소리가 같다. 듣고 고르는 문제의 보기에 함께 넣지 않는다.
- 말풍선: 글자뜰 놀이는 `api.say` 문장의 ‘따옴표’ 속 글자·낱말이 말풍선에서는 소리 표시로 바뀐다(소리는 그대로). 듣고 풀게 하려는 것.
- 묶음: 한 묶음에서 8판을 끝내면 다음 묶음(`hangul.roundDone`). 같은 놀이는 묶음마다 2판까지만 센다. 보호자 화면에서 바꿀 수 있다. 첫 실행 때 "아는 글자 찾기"(`town.probe`)가 시작 묶음을 정한다. 목소리를 껐거나 한국어 음성이 없으면(`speech.hasKorean`) 묻지 않고 묶음 1에서 시작한다.
- 놀이: wpair(낱말 짝 뒤집기), errand(보리의 심부름 쪽지), clap(소리 박수), wsplit(낱말 쪼개기), samech(같은 글자 찾기), swap(글자 바꾸기), make(글자 공장), table(글자표 채우기), alike(닮은 글자 구별). 단계표는 각 파일 머리 주석.

## 영어섬(영어) 놀이

- 설계: `docs/ENGLISH_PLAN.md`. 규칙: `AGENTS.md`의 "영어섬 추가 규칙".
- 소리(`js/speech.js`): `speakEn(text)`는 영어 원어민 음성으로만 말한다. `hasEnglish()`가 false면(음성 없음, 목록을 아직 모름, 목소리 끔) 듣기 버튼과 듣기 놀이를 보이지 않는다. 음성 목록이 늦게 오면 `onVoices(fn)`이 알려 준다(그만 듣는 함수를 돌려준다).
- 기록: `generate`가 돌려주는 문제에 `skill`(스킬 id), `item`(문항 id), `mode`(`'read'` 또는 `'listen'`)를 넣으면 엔진이 맞혔을 때 `store.recordSkill`로 남긴다. 스킬 상태는 `store.skillState(skill)`.
- 낱말(`js/english/words.js`): `pickWord(stage, rng)`(정답 낱말), `pickOptions(w, stage, rng)`(규칙에 맞는 오답을 섞은 보기), `parts(w)`(첫소리·모음·끝소리), `ko(w)`(뜻), `skillOf(w)`, `pic(w, size)`. 새 그림은 `js/english/pics.js`. 고친 뒤 `node --experimental-default-type=module tools/check-english.mjs`.
- 문장(`js/english/sentences.js`): `makeSentence(stage, rng)`(문장과 장면 셋), `tokens(s)`, `text(s)`, `koOf(s)`, `makeGap(stage, rng, ears)`(문장의 빈칸과 낱말 보기 셋. `ears`가 false면 모두 그림을 보고 채운다). 장면 그림은 `js/english/scenes.js`의 `scene(s, size)`.
- 읽기 놀이가 함께 쓰는 것(`js/english/read.js`): `earButton(text, api, x, y, { help })`(조개 듣기 버튼. 소리가 곧 문제면 `help: false`), `listenAndPut(box, api, answer)`(보기 그림을 눌러 듣고, 담을 곳을 눌러 답하기), `paint(el, on)`(힌트로 칠하기), `BEACH`(배경).
- 놀이: shellword(조개 단어 찾기), bridge(낱말 다리), treasure(보리의 보물 지도). 단계표는 각 파일 머리 주석. 보호자 화면의 읽기 기록은 `js/english/report.js`.
