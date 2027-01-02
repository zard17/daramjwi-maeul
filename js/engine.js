// 놀이 한 판(문제 5개)을 진행한다. 상단 바·보리 말풍선·다음 버튼·자동 난이도는 여기서 맡는다.
import * as art from './art.js';
import { h } from './ui.js';
import { makeRng } from './rng.js';
import { speak, hush } from './speech.js';
import * as store from './store.js';

export const ROUND = 5;
// 글자뜰 놀이: 말풍선에는 따옴표 속 글자·낱말을 적지 않고 소리 표시만 둔다(글씨를 보고 맞히지 않고 듣고 풀도록). 소리는 그대로 읽는다.
const EAR = `<span aria-hidden="true" style="display:inline-flex;vertical-align:-5px;margin:0 2px;padding:1px 7px;border-radius:14px;background:${art.C.HONEY}">${art.svgIcon(art.I.sound, 24)}</span>`;

// opts: { fixedStage, onDone({game, stage}), onHome(), onLimit() }
const lastKeys = {};   // 놀이별 직전 문제
export function playRound(root, game, opts) {
  const rng = makeRng(opts.seed);
  const seen = lastKeys[game.id] ? [lastKeys[game.id]] : [];
  const ROUNDS = game.rounds || ROUND;   // 자유 놀이는 rounds: 1
  // 풀던 판이 있으면 그 자리부터 잇는다(홈으로 나갔거나, 놀이 시간이 끝났거나, 앱을 닫았을 때). fixedStage(점검용)는 기록하지 않는다
  let idx = opts.fixedStage ? 0 : Math.min(store.game(game.id).at || 0, ROUNDS - 1), cleanup = null, lastSay = '', lastEn = '', lastFirst = '', ask = '', hint = null, wrongs = 0, helped = false, solved = false, over = false;
  root.innerHTML = `<div class="scr">
<div class="col"><div class="layer" data-el="layer"></div>
<div class="abs" style="left:22px;top:606px;pointer-events:none">${art.bori(124)}</div>
<button class="bubble" data-el="say" aria-label="보리 말 다시 듣기" style="left:152px;bottom:98px;width:358px;font-size:31px;text-align:left;font-family:inherit;color:inherit"></button>
<button class="btn abs" data-el="next" style="left:152px;top:648px;min-width:210px;justify-content:center" hidden>다음 ${art.svgIcon(art.I.arrow, 30)}</button>
</div>
<div class="topbar">
<button class="round" data-el="home" aria-label="마을로 돌아가기" style="width:86px;height:86px">${art.svgIcon(art.I.home, 44)}</button>
<div style="display:flex;align-items:center;gap:12px"><div class="chip" data-el="chip"></div><div class="dots" data-el="dots" role="img"></div></div>
<div style="display:flex;gap:12px"><button class="round" data-el="hint" aria-label="담이에게 힌트 받기" style="width:86px;height:86px">${art.bear(62)}</button><button class="round" data-el="again" aria-label="보리 목소리 다시 듣기" style="width:86px;height:86px;background:${art.C.HONEY}">${art.svgIcon(art.I.sound, 50)}</button></div>
</div>
</div>`;
  // 놀이가 같은 data-el 이름을 써도 섞이지 않게, 놀이를 그리기 전에 한 번만 찾아 둔다
  const els = {}; root.querySelectorAll('[data-el]').forEach(e => { els[e.dataset.el] = e; });
  const $ = k => els[k];
  const stageNow = () => opts.fixedStage || store.game(game.id).stage;

  // en: 한국어 말 뒤에 영어 음성으로 들려줄 낱말. 말풍선에는 적지 않는다. 문제가 바뀔 때까지 기억해 "다시 듣기"가 함께 되풀이한다.
  // first: 문제를 맞힌 뒤 한국어 말보다 먼저 들려줄 영어. 말풍선에도 함께 적는다.
  // pic: 말풍선에 글 대신 보여 줄 그림 질문(높이 104 안쪽의 HTML). 문제를 풀 때까지 다른 말을 해도 그림은 남는다(말은 소리로만).
  function say(text, { en, first = '', pic } = {}) {
    lastSay = text; lastFirst = first; if (en) lastEn = en; const b = $('say'); b.innerHTML = game.maskSay ? text.replace(/‘[^’]*’/g, EAR) : text; speak(text, { en, first });
    if (pic) ask = pic;
    b.setAttribute('aria-label', ask && !solved ? `${text.replace(/<[^>]+>/g, ' ')} (다시 듣기)` : '보리 말 다시 듣기');
    if (ask && !solved) { b.innerHTML = `<span aria-hidden="true" style="display:flex;align-items:center;justify-content:center;gap:10px;height:104px">${ask}</span>`; b.style.fontSize = ''; b.style.padding = '8px 12px'; b.style.bottom = '98px'; return; }
    if (first) b.prepend(h(`<span lang="en">${first}</span>`), /[.!?]$/.test(first) ? ' ' : '! ');
    b.style.fontSize = '31px'; b.style.padding = ''; b.style.bottom = solved ? '130px' : '98px';   // 문제를 풀면 "다음" 버튼이 화면 바닥에서 떨어져 나오도록 말풍선이 자리를 비켜 준다
    if (solved || b.offsetHeight > 124) { b.style.fontSize = '26px'; b.style.padding = '10px 18px'; }
    if (b.offsetHeight > 132) b.style.fontSize = '22px';   // 두 줄을 넘는 말(과 풀고 난 뒤의 말)은 작게 써서 놀이 영역을 가리지 않는다
  }
  function drawBar() {
    $('chip').hidden = !!game.free; $('dots').hidden = !!game.free; $('chip').textContent = `${stageNow()}단계`; $('chip').setAttribute('aria-label', `지금 ${stageNow()}단계`);
    $('dots').innerHTML = Array.from({ length: ROUNDS }, (_, i) => `<span class="${i < idx + (solved ? 1 : 0) ? 'on' : ''}"></span>`).join('');
    $('dots').setAttribute('aria-label', `${ROUNDS}문제 가운데 ${idx + (solved ? 1 : 0)}개 끝`);
  }
  function runHint() { if (typeof hint === 'function') hint(); else say(hint || '천천히 다시 살펴볼까?'); }

  function start() {
    if (cleanup) { try { cleanup(); } catch (e) {} cleanup = null; }
    wrongs = 0; solved = false; hint = null; helped = false; lastEn = ''; ask = '';
    const layer = $('layer'); layer.innerHTML = ''; $('next').hidden = true;
    const stage = stageNow(); drawBar();
    const api = {
      stage, rng, say,
      get solved() { return solved; },
      setHint(x) { hint = x; },
      helped() { if (!solved) helped = true; },   // 영어 읽기 놀이: 듣기 버튼으로 도움을 받음 (담이 힌트는 아래 hint 버튼이 모든 놀이에서 표시한다)
      wrong(text) {
        if (solved) return; wrongs++;
        say(text || '괜찮아! 다시 해 보자.', { en: lastEn });   // 듣기 놀이면 낱말을 다시 들려준다
        if (wrongs === 2) { const at = idx; setTimeout(() => { if (!solved && !over && at === idx) runHint(); }, 1400); }   // 두 번 막히면 담이가 먼저 도와준다
      },
      correct(text, { first } = {}) {
        if (solved) return; solved = true;
        say(text || '맞아! 참 잘했어!', { first });
        if (!opts.fixedStage && !game.free) {
          store.recordProblem(game.id, wrongs, helped);
          if (problem.skill) store.recordSkill(problem.skill, { item: problem.item, mode: problem.mode, wrongs, helped, round: `${game.id}:${store.game(game.id).rounds}` });
        }
        if (!opts.fixedStage) store.keepPlace(game.id, Math.min(idx + 1, ROUNDS - 1));
        drawBar(); const n = $('next'); n.hidden = false; n.classList.add('go'); n.focus({ preventScroll: true });
      },
    };
    // 한 판 안에서(그리고 바로 앞 판의 마지막 문제와) 같은 문제가 다시 나오지 않게 다시 뽑는다
    const keyOf = q => game.key ? game.key(q) : JSON.stringify(q, (k, v) => k === 'options' ? undefined : v);
    let problem = game.generate(stage, rng);
    for (let t = 0; t < 30 && seen.includes(keyOf(problem)); t++) problem = game.generate(stage, rng);
    seen.push(keyOf(problem)); lastKeys[game.id] = keyOf(problem);
    const ret = game.mount(layer, problem, api);
    if (typeof ret === 'function') cleanup = ret;
  }
  function end() { over = true; hush(); if (cleanup) { try { cleanup(); } catch (e) {} } }

  function finish() { end(); store.finishRound(game.id, game.zone); opts.onDone({ game, stage: stageNow() }); }
  // 마지막 문제까지 풀고 "다음" 대신 홈을 눌러도 스티커를 받는다
  $('home').addEventListener('click', () => { if (solved && idx + 1 >= ROUNDS) { finish(); return; } end(); opts.onHome(); });
  const again = () => lastSay && say(lastSay, { en: lastEn, first: lastFirst });
  $('again').addEventListener('click', again);
  $('say').addEventListener('click', again);   // 말풍선을 눌러도 다시 들려준다
  $('hint').addEventListener('click', () => { if (!solved) { helped = true; runHint(); } });   // 힌트를 받고 맞히면 칭찬은 같고 단계는 올리지 않는다
  $('next').addEventListener('click', () => {
    idx++;
    if (idx >= ROUNDS) { finish(); return; }
    if (store.overLimit()) { end(); opts.onLimit(); return; }
    start();
  });
  start();
  return end;
}
