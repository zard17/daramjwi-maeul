// 낱말 짝 뒤집기 (낱말 가게) — 덮인 카드를 두 장씩 뒤집어 그림 카드와 낱말 카드의 짝을 찾는다. 한 문제 = 카드판 하나 (한 판은 3문제).
// 단계: 1) 2쌍, 처음에 잠깐 보여 줌  2) 3쌍, 보여 줌  3) 4쌍  4) 4쌍, 첫 글자가 같은 낱말 두 개가 섞임(나무·나비)
//       5) 5~6쌍, 받침 낱말 2~3개 포함(통낱말로만)
// 그림 카드(초록 뒷면)와 낱말 카드(노란 뒷면)는 뒷면이 달라서 한 장씩 고르면 된다. 카드를 뒤집으면 그 낱말을 읽어 준다.
// 기억 놀이라서 짝이 아닌 두 장을 뒤집어도 오답으로 세지 않는다. 시도가 쌍 수의 3배를 넘으면 한 번만 api.wrong 으로 알리고
// 한 쌍을 보여 준다. 담이 힌트도 한 쌍을 잠깐 열어 보여 준다.
// 묶음 1: 낱말이 8개뿐이라 판마다 방금 나온 낱말을 피해서 뽑는다. 4단계에서 첫 글자가 같은 짝(아기·아이)은 하나뿐이라
//         한 판에 한 번만 섞고 나머지 문제는 그냥 4쌍이다. 낱말은 3글자까지만 쓴다(카드 글자를 크게).
import * as art from '../art.js';
import { words, pic, split, sayWord, bundle, ALL } from '../hangul.js';
const { C } = art;

const shown = [], twinsShown = [];          // 화면에 실제로 나온 낱말, 첫 글자가 같은 짝 (mount에서 적는다)
function note(p) {
  shown.push(...p.words); if (shown.length > 24) shown.splice(0, shown.length - 24);
  twinsShown.push(p.twin || ''); if (twinsShown.length > 2) twinsShown.shift();
}
const bOf = Object.fromEntries(ALL.map(x => [x.w, x.b]));
const hasBatchim = w => [...w].some(ch => split(ch)?.f);
// ㅐ와 ㅔ는 소리가 같다: 카드를 뒤집으면 낱말을 읽어 주므로 소리가 같은 낱말(개·게)은 한 판에 함께 넣지 않는다
const snd = w => w.replace(/[가-힣]/g, ch => { const n = ch.charCodeAt(0) - 0xAC00; return Math.floor(n % 588 / 28) === 5 ? String.fromCharCode(ch.charCodeAt(0) - 4 * 28) : ch; });
// pool에서 n개를 겹치지 않게. avoid(방금 나온 낱말)는 모자랄 때만 쓴다. 지금 묶음 낱말이 세 배 더 잘 나온다
function draw(rng, pool, n, have, avoid) {
  const out = [], b = bundle();
  while (out.length < n) {
    const rest = pool.filter(w => !have.includes(w) && !out.includes(w) && ![...have, ...out].some(x => snd(x) === snd(w))); if (!rest.length) break;
    const fresh = rest.filter(w => !avoid.includes(w)), from = fresh.length ? fresh : rest;
    const wt = from.map(w => bOf[w] === b ? 3 : 1), sum = wt.reduce((a, c) => a + c, 0);
    let r = rng() * sum, i = 0; while (i < from.length - 1 && (r -= wt[i]) > 0) i++;
    out.push(from[i]);
  }
  return out;
}

export default {
  id: 'wpair', zone: 'word', name: '낱말 짝 뒤집기', rounds: 3,
  iconArt: `<rect x="4" y="9" width="22" height="30" rx="5" fill="#fff" transform="rotate(-9 15 24)"/><circle cx="14" cy="25" r="6" fill="${C.BERRY}" stroke-width="2.5" transform="rotate(-9 15 24)"/><path d="M14 19 q1 -4 4 -4" stroke-width="2.5" transform="rotate(-9 15 24)"/><rect x="22" y="9" width="22" height="30" rx="5" fill="${C.HONEY}" transform="rotate(8 33 24)"/><path d="M27 19 h6 v9 M38 16 v16 M38 24 h3" transform="rotate(8 33 24)"/>`,
  key: p => [...p.words].sort().join(','),
  _note: note,
  generate(stage, rng) {
    const pairs = [0, 2, 3, 4, 4, rng.int(5, 6)][stage];
    const base = words({ len: [1, 3] });
    const avoid = shown.slice(shown.length - Math.min(shown.length, 12, Math.floor((base.length - pairs) / 2)));   // 낱말이 적으면 조금만 피한다
    let ws = [], twin = '';
    if (stage === 4) {                       // 첫 글자가 같은 낱말 두 개
      const by = {}; for (const w of base) (by[w[0]] ||= []).push(w);
      const groups = Object.values(by).filter(g => g.length > 1);
      const tw = [];
      for (const g of groups) for (let i = 0; i < g.length; i++) for (let j = i + 1; j < g.length; j++) tw.push([g[i], g[j]]);
      const fresh = tw.filter(t => !twinsShown.includes(t.join('+')));
      const pool = fresh.length ? fresh : tw.length >= 3 ? tw : [];
      if (pool.length) { const cur = pool.filter(t => t.some(w => bOf[w] === bundle())); ws = rng.pick(cur.length && rng() < 0.7 ? cur : pool).slice(); twin = ws.join('+'); }
    }
    if (stage === 5) {                       // 받침 낱말 2~3개 (통낱말)
      const bat = words({ batchim: true, len: [1, 3] }).filter(hasBatchim);
      ws = draw(rng, bat, rng.int(2, 3), [], shown.slice(-12));
    }
    ws = ws.concat(draw(rng, base, pairs - ws.length, ws, avoid));
    const cards = rng.shuffle(ws.flatMap((w, i) => [{ pair: i, w, t: 'pic' }, { pair: i, w, t: 'word' }]));
    return { pairs: ws.length, preview: stage <= 2, words: ws, twin, cards };
  },
  mount(el, p, api) {
    note(p);
    const n = p.cards.length, timers = [], three = n > 8;
    const cols = three ? 4 : n / 2, CW = 200, CH = three ? 130 : 190, GX = 18;
    const Y = three ? [116, 258, 400] : [128, 334];
    const pos = i => { const r = Math.floor(i / cols), inRow = Math.min(cols, n - r * cols); return { x: Math.round(512 - (inRow * CW + (inRow - 1) * GX) / 2 + (i % cols) * (CW + GX)), y: Y[r] }; };
    const X0 = Math.round(512 - (cols * CW + (cols - 1) * GX) / 2);
    const matched = new Set(); let up = [], back = null, attempts = 0, warned = false, locked = false, done = false;
    const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };

    const side = `position:absolute;inset:0;box-sizing:border-box;border:4px solid ${C.INK};border-radius:22px;display:flex;align-items:center;justify-content:center;backface-visibility:hidden;-webkit-backface-visibility:hidden;`;
    const BS = three ? 84 : 96;
    // 뒷면: 그림 카드는 초록 바탕에 그림 액자, 낱말 카드는 노란 바탕에 글자 쪽지 (색과 무늬가 함께 다르다)
    const backArt = t => `<svg aria-hidden="true" width="${BS}" height="${BS}" viewBox="0 0 92 92" fill="none" stroke="${C.INK}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="46" cy="46" r="40" fill="${C.PAPER}"/>${t === 'pic'
      ? `<rect x="25" y="28" width="42" height="36" rx="6" fill="#fff"/><path d="M29 58 l11 -13 l8 8 l5 -5 l10 10" /><circle cx="56" cy="38" r="4" fill="${C.HONEY}" stroke-width="2.5"/>`
      : `<path d="M30 34 h14 v24 M58 28 v36 M58 46 h8" stroke-width="6"/>`}</svg>`;
    const face = c => c.t === 'pic' ? pic(c.w, three ? 112 : 150)
      : `<span style="font-size:${(three ? [0, 92, 76, 58] : [0, 110, 82, 60])[c.w.length]}px;line-height:1;white-space:nowrap">${c.w}</span>`;
    el.innerHTML = art.wide(art.room('#FCEBD3', '#E9C79A', 560) + `<rect x="${X0 - 26}" y="${three ? 104 : 110}" width="${1024 - 2 * (X0 - 26)}" height="${three ? 438 : 430}" rx="30" fill="#F6D7A8" stroke="${C.INK}" stroke-width="4"/>`) +
      p.cards.map((c, i) => `<button data-card="${i}" class="abs" style="left:${pos(i).x}px;top:${pos(i).y}px;width:${CW}px;height:${CH}px;padding:0;border:0;background:transparent;border-radius:22px;perspective:900px">
<span data-flip style="position:absolute;inset:0;transform-style:preserve-3d;transition:transform .32s">
<span data-back style="${side}background:${c.t === 'pic' ? C.LEAF : C.HONEY};box-shadow:0 6px 0 rgba(59,42,32,.22)">${backArt(c.t)}</span>
<span data-front style="${side}background:${c.t === 'pic' ? '#fff' : C.PAPER};transform:rotateY(180deg)">${face(c)}</span></span></button>`).join('');
    const $card = i => el.querySelector(`[data-card="${i}"]`);
    const kind = c => c.t === 'pic' ? '그림' : '낱말';
    function show(i, on) {                   // 카드를 앞면(on) 또는 뒷면으로
      const b = $card(i), c = p.cards[i]; b.querySelector('[data-flip]').style.transform = on ? 'rotateY(180deg)' : '';
      b.setAttribute('aria-label', `${i + 1}번 ${kind(c)} 카드, ${on ? c.w : '덮여 있어'}`);
    }
    const tint = (i, bg, ring) => { const f = $card(i).querySelector('[data-front]'); f.style.background = bg; f.style.boxShadow = ring ? `0 0 0 6px ${ring}` : ''; };
    const plain = i => p.cards[i].t === 'pic' ? '#fff' : C.PAPER;
    function cover() { clearTimeout(back); back = null; up.forEach(i => show(i, false)); up = []; }
    const unpulse = () => el.querySelectorAll('.pulse').forEach(b => b.classList.remove('pulse'));

    function tap(i) {
      if (done || locked || matched.has(i)) return;
      unpulse();
      if (up.length === 2) cover();          // 덮이기를 기다리지 않고 바로 다음 카드를 뒤집어도 된다
      if (up.includes(i)) return;
      show(i, true); up.push(i);
      if (up.length < 2) { sayWord(p.cards[i].w); return; }
      attempts++;
      const [a, b] = up;
      if (p.cards[a].pair === p.cards[b].pair) {
        up = []; matched.add(a); matched.add(b);
        later(() => [a, b].forEach(k => { tint(k, '#DDF1D5'); const c = $card(k); c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); }), 300);
        if (matched.size === n) { done = true; api.correct(`‘${p.cards[a].w}’! 짝을 모두 찾았어!`); }
        else api.say(`‘${p.cards[a].w}’! 짝이야!`);
        return;
      }
      back = later(cover, 1500);
      if (!warned && attempts > p.pairs * 3) {   // 많이 헤맬 때 한 번만 알리고 한 쌍을 보여 준다
        warned = true; api.wrong('괜찮아! 천천히 해도 돼. 한 쌍을 살짝 보여 줄게!');
        locked = true; later(() => { locked = false; peek(true); }, 1300);
      } else sayWord(p.cards[b].w);
    }
    // 힌트: 짝 한 쌍을 잠깐 열어 보여 준다 (한 장을 열어 둔 채라면 그 카드의 짝)
    function peek(quiet) {
      if (done || locked) return;
      unpulse();
      if (up.length === 2) cover();
      const keep = up[0], rest = p.cards.map((_, i) => i).filter(i => !matched.has(i));
      const a = keep ?? rest[0], b = rest.find(i => i !== a && p.cards[i].pair === p.cards[a].pair);
      locked = true; [a, b].forEach(i => { show(i, true); tint(i, '#FFF0B8', C.HONEY); });
      if (!quiet) api.say(`잘 봐! 이 그림이 ‘${p.cards[a].w}’야. 어디 있는지 기억해 둬!`);
      later(() => { [a, b].forEach(i => { tint(i, plain(i)); if (i !== keep) show(i, false); }); locked = false; }, 2000);
    }
    p.cards.forEach((_, i) => { show(i, false); $card(i).addEventListener('click', () => tap(i)); });
    api.setHint(() => peek(false));

    const ask = '그림 카드와 낱말 카드를 한 장씩 뒤집어 짝을 찾아봐!';
    const invite = () => { $card(p.cards.findIndex(c => c.t === 'pic')).classList.add('pulse'); $card(p.cards.findIndex(c => c.t === 'word')).classList.add('pulse'); };
    if (p.preview) {                         // 1~2단계: 먼저 모두 보여 주고 덮는다
      locked = true; p.cards.forEach((_, i) => show(i, true));
      api.say('카드를 잘 봐 둬! 곧 덮을게.');
      later(() => { p.cards.forEach((_, i) => show(i, false)); locked = false; api.say(ask); invite(); }, 2200);
    } else { api.say(ask); invite(); }
    return () => timers.forEach(clearTimeout);
  },
};
