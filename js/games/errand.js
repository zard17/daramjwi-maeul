// 보리의 심부름 쪽지 (낱말 가게) — 쪽지에 적힌 한글을 읽고 맞는 그림을 바구니에 담는다.
// 단계: 1) 낱말 하나, 보기 3개(겹치는 글자 없음)  2) 낱말 하나, 첫 글자나 끝 글자가 같은 낱말이 섞임(모자 · 모기 · 바지)
//       3) 두 낱말을 이어 읽기, 보기 3개(오리 모자 · 오리 바지 · 하마 모자)  4) 두 낱말, 첫 글자나 끝 글자가 같은 낱말이 섞임(오리 바지 · 오리 가지)
//       5) 두 낱말, 보기 4개(앞말 둘 × 뒷말 둘)
// 묶음 1·2: 두 낱말로 이을 낱말이 모자라 3~5단계도 낱말 하나다. 3) 보기 4개  4)·5) 보기 4개, 글자가 같은 낱말이 되도록 많이.
// 묶음 1은 첫 글자와 끝 글자가 모두 겹치는 낱말이 둘뿐이라, 한쪽만 겹쳐도 2단계 문제로 낸다(7개).
// 두 낱말의 보기는 정답에서 앞말이나 뒷말만 바꾼 셋(앞말만, 뒷말만, 둘 다) 가운데서 고른다. 그래서 그림끼리 견주어서는 알 수 없고, 5단계는 두 낱말을 모두 읽어야 한다(3·4단계는 보기가 셋이라 한 낱말로 풀리는 문제도 있다).
// 쪽지의 글은 저절로 읽어 주지 않는다. 쪽지 듣기 버튼을 눌렀을 때만 들려주고 도움 받은 문제로 기록한다. 그림을 눌러 이름을 듣는 것은 오답도 도움도 아니다(js/read.js).
// 힌트: 누를 때마다 오답을 하나씩 치우고, 남은 보기와 다른 글자에 색과 밑줄을 넣는다. 하나만 남으면 정답이 반짝인다.
import * as art from '../art.js';
import { h, josa } from '../ui.js';
import { hasKorean } from '../speech.js';
import { earButton, listenAndPut, paint, svg, LETTER, BASKET } from '../read.js';
import { bundle, words, pickWords, alike, isWho, isThing, pic } from '../hangul.js';
const { C } = art;

const TWO = 3;                                // 두 낱말 문제를 내기 시작하는 묶음
const mate = (a, b) => a[0] === b[0] || a.at(-1) === b.at(-1);
const share = (a, b) => [...a].some(c => b.includes(c));
const say = o => o.join(' ');
const shown = [];                             // 화면에 실제로 나온 정답 (mount에서 적는다)

// 정답 낱말 하나와 오답 n개. near면 첫 글자나 끝 글자가 같은 낱말을 want개까지 먼저 넣고, 아니면 겹치는 글자가 없는 낱말만 쓴다
function one(rng, n, near, want = n) {
  for (const w of pickWords(rng, 99)) {
    if (shown.includes(w)) continue;
    const pool = rng.shuffle(words().filter(x => x !== w && !alike(x, w))), out = [], add = x => { if (out.length < n && !out.includes(x) && !out.some(y => alike(x, y))) out.push(x); };
    if (near) {
      // 첫 글자 짝 하나, 끝 글자 짝 하나를 먼저, 그다음 아무 짝이나
      const m = pool.filter(x => mate(x, w)), first = m.find(x => x[0] === w[0]), last = m.find(x => x.at(-1) === w.at(-1));
      if (!m.length) continue;
      for (const x of [first, last, ...m]) if (x && out.length < want) add(x);
      pool.forEach(add);
    } else pool.filter(x => !share(x, w)).forEach(add);
    if (out.length === n) return [[w], out.map(x => [x])];
  }
}
// 두 낱말: 앞말(누구) 둘과 뒷말(무엇) 둘
function two(rng, n, near) {
  const all = pickWords(rng, 99), W = all.filter(isWho), T = all.filter(isThing);
  const other = (w, list) => list.find(x => x !== w && !alike(x, w) && mate(x, w) === near && (near || !share(x, w)));
  for (let t = 0; t < 60; t++) {
    const a = rng.pick(W), b = rng.pick(T); if (shown.includes(say([a, b]))) continue;
    // 글자가 겹치는 짝은 앞말이나 뒷말 한쪽에만 있어도 된다
    const a2 = other(a, rng.shuffle(W)) || (near && W.find(x => x !== a && !alike(x, a))), b2 = other(b, rng.shuffle(T)) || (near && T.find(x => x !== b && !alike(x, b)));
    if (!a2 || !b2 || (near && !mate(a, a2) && !mate(b, b2))) continue;
    return [[a, b], rng.shuffle([[a2, b], [a, b2], [a2, b2]]).slice(0, n)];
  }
}
const make = (stage, rng) => bundle() < TWO
  ? one(rng, stage < 3 ? 2 : 3, stage === 2 || stage > 3, stage === 2 ? 2 : 3)
  : stage < 3 ? one(rng, 2, stage === 2) : two(rng, stage === 5 ? 3 : 2, stage === 4);

const SCENE = art.wide(art.room('#FBE9C8', '#E7BE8C', 548, 4, art.band(C.WOOD, 518, 26) + art.hline(518, C.INK, 4) + art.hline(544, C.INK, 4)));

export default {
  id: 'errand', zone: 'word', name: '보리의 심부름 쪽지',
  iconArt: `<path d="M9 5 H31 L39 13 V43 H9Z" fill="#fff"/><path d="M31 5 V13 H39" fill="${C.HONEY}"/><path d="M15 20 H33 M15 27 H27" stroke="${C.APRI}"/><path d="M19 36 L24 41 L34 31" stroke="${C.LEAF}" stroke-width="4"/>`,
  key: p => say(p.t),
  generate(stage, rng) {
    let p = make(stage, rng);
    if (!p) { shown.length = 0; p = make(stage, rng); }   // 낱말이 적은 묶음에서 방금 나온 것을 다 피할 수 없을 때
    const [t, wrong] = p, at = rng.int(0, wrong.length), options = rng.shuffle(wrong); options.splice(at, 0, t);
    return { stage, t, options, at };
  },
  mount(el, p, api) {
    shown.push(say(p.t)); if (shown.length > 3) shown.shift();
    const pair = p.t.length > 1, n = p.options.length, size = pair ? (n === 4 ? 236 : 288) : n === 4 ? 204 : 226, H = pair ? 200 : size, gap = n === 4 ? (pair ? 14 : 32) : 46, x0 = 512 - (n * size + (n - 1) * gap) / 2;
    el.innerHTML = SCENE;
    // 쪽지: 읽을 글 + 쪽지 듣기 버튼
    const W = pair ? 560 : 400, x = 512 - (W + 132) / 2;
    const note = h(`<div data-note style="position:absolute;left:${x}px;top:118px;width:${W}px;height:146px;border-radius:14px;background:#fff;border:5px solid ${C.INK};box-shadow:0 7px 0 rgba(59,42,32,.25);display:flex;align-items:center;justify-content:center;padding-top:12px;box-sizing:border-box;gap:${pair ? 30 : 0}px;font-size:${pair ? 80 : 100}px;line-height:1;white-space:nowrap;color:${C.INK}"><span style="position:absolute;right:-5px;top:-5px;width:38px;height:38px;background:${C.HONEY};border:5px solid ${C.INK};border-radius:0 14px 0 10px"></span></div>`);
    const letters = p.t.map(w => { const s = h('<span style="display:flex;gap:4px"></span>'), ls = [...w].map(c => h(`<span style="${LETTER}">${c}</span>`)); s.append(...ls); note.append(s); return ls; });
    const ear = earButton(say(p.t), api, x + W + 18, 133);
    const basket = h(`<button data-basket aria-label="바구니에 담기" style="position:absolute;left:652px;top:576px;width:240px;height:176px;padding:0;border:0;border-radius:40px;background:none"><span data-in style="position:absolute;left:10px;top:-22px;width:220px;display:flex;justify-content:center"></span><span style="position:absolute;left:10px;top:16px">${svg(BASKET, 220, 154, '0 0 200 140')}</span></button>`);
    el.append(note, ear.btn, basket);
    let marked = false;
    const ps = pair ? (n === 4 ? 106 : 128) : size - 44;
    const cards = p.options.map((o, i) => {
      const b = h(`<button data-i="${i}" aria-label="${say(o)}" style="position:absolute;left:${x0 + i * (size + gap)}px;top:${510 - H}px;width:${size}px;height:${H}px;border-radius:34px;border:4px solid ${C.INK};background:#fff;box-shadow:0 7px 0 rgba(59,42,32,.25);display:flex;align-items:center;justify-content:center;gap:4px;padding:0">${o.map(w => pic(w, ps)).join('')}</button>`);
      b.addEventListener('click', () => put.pick(b, say(o))); el.append(b); return b;
    });
    const right = cards[p.at], live = () => cards.filter(b => !b.disabled && b !== right);
    const dim = b => { put.drop(b); b.disabled = true; b.style.background = '#EFE6D8'; b.style.opacity = '.45'; };
    // 남은 오답과 다른 글자에 색과 밑줄
    function mark() { const o = live()[0] && p.options[live()[0].dataset.i]; letters.forEach((ls, k) => ls.forEach((e, i) => paint(e, !!o && o[k][i] !== p.t[k][i]))); marked = !!o; }
    const put = listenAndPut(basket, api, b => {
      if (b === right) {
        right.classList.remove('pulse'); cards.forEach(c => { if (c !== b) dim(c); });
        b.style.background = '#DDF0C8'; b.style.borderColor = C.FOREST; b.classList.add('pop');
        const got = basket.querySelector('[data-in]'); got.innerHTML = p.t.map(w => pic(w, pair ? 92 : 110)).join(''); got.classList.add('pop');
        api.correct(`${josa(say(p.t), '을', '를')} 찾았어!`);
      } else {
        dim(b); b.classList.add('wiggle'); if (marked) mark();
        api.wrong('괜찮아! 쪽지를 한 글자씩 읽어 볼까?');
      }
    });
    api.setHint(() => {
      if (api.solved) return;
      const x = live();
      if (x.length > 1 || (x.length && marked)) dim(api.rng.pick(x));
      mark();
      if (marked) api.say('색칠한 글자를 잘 봐! 어떤 그림일까?');
      else { right.classList.add('pulse'); api.say('반짝이는 그림을 바구니에 담아 봐!'); }
    });
    api.say(hasKorean() ? '쪽지를 읽고, 맞는 그림을 바구니에 담아 줘!' : '쪽지와 맞는 그림을 바구니에 담아 줘!');
    return ear.off;
  },
};
