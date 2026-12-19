// 짝 뒤집기 (칙칙 기차역 대합실) — 덮인 카드를 두 장씩 뒤집어 짝을 찾는다. 한 문제 = 카드판 하나를 다 맞추기 (한 판은 3문제).
// 단계: 1) 4장(2쌍) 같은 그림, 처음에 잠깐 보여 줌  2) 6장(3쌍), 처음에 잠깐 보여 줌  3) 8장(4쌍)
//       4) 8장, 그림 ↔ 같은 수의 점 카드 (1~6)  5) 10~12장, 숫자 ↔ 그림 개수 (1~9)
// 기억 놀이라서 짝이 아닌 두 장을 뒤집어도 오답으로 세지 않는다. 두 장 뒤집기(한 번의 시도)가 쌍 수의 3배를 넘으면
// 그때 한 번만 api.wrong 으로 알리고 한 쌍을 살짝 보여 준다. 담이 힌트도 짝 한 쌍을 잠깐 열어 보여 준다.
import * as art from '../art.js';
import { COUNT_WORDS } from '../ui.js';
const { C } = art;

const POOL = [{ kind: 'apple' }, { kind: 'acorn' }, { kind: 'flower' }, { kind: 'star', color: C.HONEY }, { kind: 'circle', color: C.SKY }, { kind: 'square', color: C.LEAF }, { kind: 'triangle', color: C.BERRY }];
const COLOR_NAMES = { [C.BERRY]: '빨간', [C.SKY]: '파란', [C.HONEY]: '노란', [C.LEAF]: '초록' };
const isThing = k => k in art.THINGS;
const tname = t => isThing(t.kind) ? art.THING_NAMES[t.kind] : `${COLOR_NAMES[t.color]} ${art.SHAPE_NAMES[t.kind]}`;
const one = (t, w) => isThing(t.kind) ? art.THINGS[t.kind](w) : art.shape(t.kind, t.color, w);
const DICE = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
// 카드 앞면: f = { t:'pic', kind, color?, n } | { t:'dots', n } | { t:'num', n }
const fkey = f => f.t === 'pic' ? `p:${f.kind}:${f.n}` : `${f.t[0]}:${f.n}`;
const fname = f => f.t === 'num' ? `숫자 ${f.n}` : f.t === 'dots' ? `점 ${COUNT_WORDS[f.n]}` : f.n === 1 && !f.counted ? tname(f) : `${tname(f)} ${COUNT_WORDS[f.n]}`;
function face(f) {
  if (f.t === 'num') return `<span style="font-size:104px;line-height:1">${f.n}</span>`;
  if (f.t === 'dots') return `<span style="display:grid;grid-template-columns:repeat(3,34px);grid-template-rows:repeat(3,34px);gap:8px">${Array.from({ length: 9 }, (_, i) => `<i style="border-radius:50%;background:${DICE[f.n].includes(i) ? C.INK : 'transparent'}"></i>`).join('')}</span>`;
  if (f.n === 1 && !f.counted) return one(f, 96);
  const per = f.n <= 6 ? 2 : 3, s = f.n <= 4 ? 58 : f.n <= 6 ? 50 : 38;
  return `<span style="display:flex;flex-wrap:wrap;justify-content:center;gap:4px;width:${per * (s + 4)}px">${one(f, s).repeat(f.n)}</span>`;
}

export default {
  id: 'memory', zone: 'pat', name: '짝 뒤집기', rounds: 3,
  iconArt: `<rect x="5" y="9" width="22" height="30" rx="5" fill="${C.LEAF}" transform="rotate(-10 16 24)"/><rect x="22" y="9" width="22" height="30" rx="5" fill="${C.PAPER}" transform="rotate(8 33 24)"/><path d="M33.2 15.5 L35.3 20.6 L40.8 21 L36.6 24.6 L37.9 30 L33.2 27.1 L28.5 30 L29.8 24.6 L25.6 21 L31.1 20.6 Z" fill="${C.HONEY}" stroke-width="2" transform="rotate(8 33 24)"/><path d="M12 20 q4 -5 8 0 q0 5 -4 6 M16 31 v.5" stroke="#fff" transform="rotate(-10 16 24)"/>`,
  key: p => p.cards.map(c => fkey(c.face)).join(','),
  generate(stage, rng) {
    const pairs = [0, 2, 3, 4, 4, rng.int(5, 6)][stage], mode = stage <= 3 ? 'same' : stage === 4 ? 'dots' : 'num';
    let cards;
    if (mode === 'same') cards = rng.shuffle(POOL).slice(0, pairs).flatMap((t, i) => [0, 1].map(() => ({ pair: i, face: { t: 'pic', ...t, n: 1 } })));
    else {
      // 그림은 한 판에 한 가지라서, 종류가 아니라 개수를 세어야 짝을 찾을 수 있다
      const kind = rng.pick(['apple', 'acorn', 'flower']), ns = rng.shuffle(Array.from({ length: mode === 'dots' ? 6 : 9 }, (_, i) => i + 1)).slice(0, pairs).sort((a, b) => a - b);
      cards = ns.flatMap((n, i) => [{ pair: i, face: { t: 'pic', kind, n, counted: true } }, { pair: i, face: { t: mode, n } }]);
    }
    return { mode, pairs, preview: stage <= 2, cards: rng.shuffle(cards) };
  },
  mount(el, p, api) {
    const n = p.cards.length, cols = n / 2, timers = [];
    const CW = cols === 6 ? 140 : 150, CH = 190, GX = cols === 6 ? 14 : 18, X0 = Math.round(512 - (cols * CW + (cols - 1) * GX) / 2), Y = [128, 334];
    const matched = new Set(); let up = [], back = null, attempts = 0, warned = false, locked = false, done = false;
    const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };

    const side = `position:absolute;inset:0;box-sizing:border-box;border:4px solid ${C.INK};border-radius:22px;display:flex;align-items:center;justify-content:center;backface-visibility:hidden;-webkit-backface-visibility:hidden;`;
    const backArt = `<svg aria-hidden="true" width="92" height="92" viewBox="0 0 92 92" fill="none" stroke="${C.INK}" stroke-width="3.5" stroke-linecap="round"><circle cx="46" cy="46" r="40" fill="${C.PAPER}"/><path d="M33 36 q13 -17 26 0 q0 13 -13 17 v4" stroke-width="7"/><circle cx="46" cy="70" r="2.5" fill="${C.INK}" stroke-width="5"/></svg>`;
    el.innerHTML = art.wide(art.room('#FBE9C8', '#E7BE8C', 560) + `<rect x="${X0 - 26}" y="110" width="${1024 - 2 * (X0 - 26)}" height="430" rx="30" fill="#BFE0C2" stroke="${C.INK}" stroke-width="4"/><rect x="${X0 - 14}" y="120" width="${1024 - 2 * (X0 - 14)}" height="410" rx="20" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="2 12" stroke-linecap="round"/>`) +
      p.cards.map((c, i) => `<button data-card="${i}" class="abs" style="left:${X0 + (i % cols) * (CW + GX)}px;top:${Y[Math.floor(i / cols)]}px;width:${CW}px;height:${CH}px;padding:0;border:0;background:transparent;border-radius:22px;perspective:700px">
<span data-flip style="position:absolute;inset:0;transform-style:preserve-3d;transition:transform .32s">
<span data-back style="${side}background:${C.LEAF};box-shadow:0 6px 0 rgba(59,42,32,.22)">${backArt}</span>
<span data-front style="${side}background:${C.PAPER};transform:rotateY(180deg)">${face(c.face)}</span></span></button>`).join('');
    const $card = i => el.querySelector(`[data-card="${i}"]`);
    function show(i, on) {                   // 카드를 앞면(on) 또는 뒷면으로
      const b = $card(i); b.querySelector('[data-flip]').style.transform = on ? 'rotateY(180deg)' : '';
      b.setAttribute('aria-label', `${i + 1}번 카드, ${on ? fname(p.cards[i].face) : '덮여 있어'}`);
    }
    const tint = (i, bg, ring) => { const f = $card(i).querySelector('[data-front]'); f.style.background = bg; f.style.boxShadow = ring ? `0 0 0 6px ${ring}` : ''; };
    function cover() { clearTimeout(back); back = null; up.forEach(i => show(i, false)); up = []; }

    function tap(i) {
      if (done || locked || matched.has(i)) return;
      if (up.length === 2) cover();          // 덮이기를 기다리지 않고 바로 다음 카드를 뒤집어도 된다
      if (up.includes(i)) return;
      show(i, true); up.push(i);
      if (up.length < 2) return;
      attempts++;
      const [a, b] = up;
      if (p.cards[a].pair === p.cards[b].pair) {
        up = []; matched.add(a); matched.add(b);
        later(() => [a, b].forEach(k => { tint(k, '#DDF1D5'); const c = $card(k); c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); }), 300);
        if (matched.size === n) { done = true; api.correct('우와! 짝을 모두 찾았어!'); }
        else api.say(p.mode === 'same' ? '짝이야!' : `${COUNT_WORDS[p.cards[a].face.n]}! 짝이야!`);
        return;
      }
      back = later(cover, 1200);
      if (!warned && attempts > p.pairs * 3) {   // 많이 헤맬 때 한 번만 알리고 한 쌍을 보여 준다
        warned = true; api.wrong('괜찮아! 천천히 해도 돼. 한 쌍을 살짝 보여 줄게!');
        locked = true; later(() => { locked = false; peek(true); }, 1300);
      }
    }
    // 힌트: 짝 한 쌍을 잠깐 열어 보여 준다 (한 장을 열어 둔 채라면 그 카드의 짝)
    function peek(quiet) {
      if (done || locked) return;
      if (up.length === 2) cover();
      const keep = up[0], rest = p.cards.map((_, i) => i).filter(i => !matched.has(i));
      const a = keep ?? rest[0], b = rest.find(i => i !== a && p.cards[i].pair === p.cards[a].pair);
      locked = true; [a, b].forEach(i => { show(i, true); tint(i, '#FFF0B8', C.HONEY); });
      if (!quiet) api.say('잘 봐! 이 두 장이 짝이야. 어디 있는지 기억해 둬!');
      later(() => { [a, b].forEach(i => { tint(i, C.PAPER); if (i !== keep) show(i, false); }); locked = false; }, 1700);
    }
    p.cards.forEach((_, i) => { show(i, false); $card(i).addEventListener('click', () => tap(i)); });
    api.setHint(() => peek(false));

    const ask = p.mode === 'same' ? '같은 그림 두 장을 찾아봐! 카드를 눌러 뒤집어.' : p.mode === 'dots' ? '그림과 개수가 같은 점 카드를 짝지어 봐!' : '숫자와 개수가 같은 그림 카드를 짝지어 봐!';
    if (p.preview) {                         // 1~2단계: 먼저 모두 보여 주고 덮는다
      locked = true; p.cards.forEach((_, i) => show(i, true));
      api.say('카드를 잘 봐 둬! 곧 덮을게.');
      later(() => { p.cards.forEach((_, i) => show(i, false)); locked = false; api.say(ask); }, 1700);
    } else api.say(ask);
    return () => timers.forEach(clearTimeout);
  },
};
