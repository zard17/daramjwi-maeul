// 같은 수 짝 찾기 — 위의 노란 테 카드와 같은 수를 나타내는 카드를 아래 세 장에서 고른다.
// 단계: 1) 같은 사물·같은 배치, 5 이하  2) 다른 사물, 5 이하  3) 사물 ↔ 점 카드(주사위 배열)·열 칸 틀, 10 이하
//       4) 숫자 ↔ 흩어진 그림, 10 이하  5) 숫자 ↔ 열 칸 틀 두 개, 11~20
// 담이 힌트: 위 카드의 그림에 하나씩 번호를 붙여 세어 준다 (숫자 카드면 열 칸 틀에 점을 하나씩 놓아 준다).
import * as art from '../art.js';
import { h, COUNT_WORDS } from '../ui.js';
const { C } = art;

const CW = 250, CH = 180;                                 // 카드 안쪽 그림 좌표
const THINGS = { ...art.THINGS, star: w => art.shape('star', C.HONEY, w) };
const NAMES = { ...art.THING_NAMES, star: '별' };
const KINDS = Object.keys(THINGS);
const PIPS = { 1: [4], 2: [2, 6], 3: [2, 4, 6], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };   // 3×3 칸 번호
const nj = (n, a, b) => n + ([0, 1, 3, 6, 7, 8].includes(n % 10) ? a : b);
const wj = (n, a, b) => COUNT_WORDS[n] + ((COUNT_WORDS[n].charCodeAt(COUNT_WORDS[n].length - 1) - 0xAC00) % 28 ? a : b);
const placed = (kind, cx, cy, w) => THINGS[kind](w).replace('<svg ', `<svg x="${cx - w / 2}" y="${cy - w / 2}" height="${w}" `);

// 정답 n과 가까운 오답 2개를 작은 수부터 돌려준다. ui.numberOptions는 정답이 가운데에 오는 일이 2/3라서,
// 여기서는 "정답보다 작은 보기가 몇 개인지"(= 정답 자리)를 먼저 고른다. 범위 끝에 가까운 수는 반대쪽 자리를 더 자주 준다.
function nearOptions(n, rng, min, max) {
  const lo = Math.min(2, n - min), hi = Math.min(2, max - n);
  const ok = [0, 1, 2].filter(k => k <= lo && 2 - k <= hi);
  const w = ok.map(k => n - min < 4 ? k + 1 : max - n < 4 ? 3 - k : 1);
  let r = rng() * w.reduce((a, b) => a + b, 0), k = ok[ok.length - 1];
  for (let i = 0; i < ok.length; i++) { r -= w[i]; if (r < 0) { k = ok[i]; break; } }
  const below = k === 2 ? [n - 2, n - 1] : k === 1 ? [n - (lo >= 2 ? rng.int(1, 2) : 1)] : [];
  const above = k === 0 ? [n + 1, n + 2] : k === 1 ? [n + (hi >= 2 ? rng.int(1, 2) : 1)] : [];
  return [...below, n, ...above];
}

function scatter(n, rng) {                                // 카드 안에 흩어 놓기 (가운데 좌표)
  const cols = n <= 6 ? 3 : 5, cw = CW / cols, m = n <= 6 ? 30 : 24;   // 여섯까지는 큰 그림(56), 그보다 많으면 작은 그림(42)
  return rng.shuffle(Array.from({ length: cols * 2 }, (_, i) => i)).slice(0, n).map(c => ({
    x: Math.round((c % cols) * cw + m + rng() * (cw - 2 * m)), y: Math.round(Math.floor(c / cols) * 90 + m + rng() * (90 - 2 * m)),
  }));
}
function framePts(n, x0, y0, cell) { return Array.from({ length: n }, (_, i) => ({ x: x0 + (i % 5) * cell + cell / 2, y: y0 + Math.floor(i / 5) * cell + cell / 2 })); }
const frameSvg = (x0, y0, cell) => `<rect x="${x0}" y="${y0}" width="${cell * 5}" height="${cell * 2}" rx="6" fill="#fff"/><path d="M${x0} ${y0 + cell} h${cell * 5} ${[1, 2, 3, 4].map(i => `M${x0 + i * cell} ${y0} v${cell * 2}`).join(' ')}" stroke-width="2.5"/>`;
const dot = (q, r) => `<circle cx="${q.x}" cy="${q.y}" r="${r}" fill="${C.BERRY}" stroke-width="2.5"/>`;

// rep → { inner(SVG 안쪽), pts(셀 것들의 가운데) }
function draw(rep) {
  const n = rep.n;
  if (rep.type === 'num') return { inner: `<text x="125" y="${n > 9 ? 136 : 138}" text-anchor="middle" font-size="${n > 9 ? 124 : 136}" fill="${C.INK}" stroke="none">${n}</text>`, pts: [] };
  if (rep.type === 'dice') {
    const pts = PIPS[n].map(c => ({ x: 79 + (c % 3) * 46, y: 44 + Math.floor(c / 3) * 46 }));
    return { inner: `<rect x="40" y="5" width="170" height="170" rx="26" fill="#fff"/>` + pts.map(q => dot(q, 17)).join(''), pts };
  }
  if (rep.type === 'frame') {
    if (n <= 10) { const pts = framePts(n, 15, 46, 44); return { inner: frameSvg(15, 46, 44) + pts.map(q => dot(q, 15)).join(''), pts }; }
    const pts = [...framePts(10, 25, 5, 40), ...framePts(n - 10, 25, 95, 40)];
    return { inner: frameSvg(25, 5, 40) + frameSvg(25, 95, 40) + pts.map(q => dot(q, 13)).join(''), pts };
  }
  // 줄 맞춤: 5 이하는 크게(셋까지 한 줄, 넷은 2+2, 다섯은 3+2), 6~10은 다섯 개씩 두 줄
  const per = n <= 3 ? n : n === 4 ? 2 : n === 5 ? 3 : 5, rows = Math.ceil(n / per);
  const size = rep.pos ? (n <= 6 ? 56 : 42) : n > 5 ? 44 : n === 1 ? 96 : n === 2 ? 84 : 68, pitch = size + (n > 5 ? 4 : 10);
  const pts = rep.pos || Array.from({ length: n }, (_, i) => {
    const row = Math.floor(i / per), inRow = Math.min(per, n - row * per);
    return { x: 125 - (inRow * pitch) / 2 + (i % per) * pitch + pitch / 2, y: 90 + (row - (rows - 1) / 2) * (n > 5 ? 64 : pitch) };
  });
  return { inner: pts.map(q => placed(rep.kind, q.x, q.y, size)).join(''), pts };
}
const SVG = (inner) => `<svg aria-hidden="true" width="${CW}" height="${CH}" viewBox="0 0 ${CW} ${CH}" fill="none" stroke="${C.INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${inner}<g data-badges></g></svg>`;
function describe(rep) {
  if (rep.type === 'num') return `숫자 ${rep.n}`;
  if (rep.type === 'dice') return `점 ${COUNT_WORDS[rep.n]}`;
  if (rep.type === 'frame') return `열 칸 틀에 점 ${COUNT_WORDS[rep.n]}`;
  return `${NAMES[rep.kind]} ${COUNT_WORDS[rep.n]}`;
}

export default {
  id: 'match', zone: 'num', name: '같은 수 짝 찾기',
  iconArt: `<rect x="4" y="9" width="18" height="30" rx="5" fill="${C.HONEY}"/><rect x="26" y="9" width="18" height="30" rx="5" fill="#fff"/><circle cx="13" cy="16" r="3" fill="${C.BERRY}" stroke-width="2"/><circle cx="13" cy="24" r="3" fill="${C.BERRY}" stroke-width="2"/><circle cx="13" cy="32" r="3" fill="${C.BERRY}" stroke-width="2"/><text x="35" y="31" text-anchor="middle" font-size="20" fill="${C.INK}" stroke="none">3</text>`,
  key: p => [p.n, p.target.type, p.options[0].rep.type].join('|'),   // 사물 종류만 다른 같은 수는 같은 문제로 본다
  generate(stage, rng) {
    const [lo, hi] = { 1: [1, 5], 2: [1, 5], 3: [3, 10], 4: [3, 10], 5: [11, 20] }[stage];
    const n = rng.int(lo, hi), nums = rng.shuffle(nearOptions(n, rng, stage === 5 ? 10 : 1, hi));
    const kind = rng.pick(KINDS), others = KINDS.filter(k => k !== kind);
    const thing = (m, k, sc) => ({ type: 'things', n: m, kind: k, ...(sc ? { pos: scatter(m, rng) } : {}) });
    let target, reps;
    if (stage === 1) { target = thing(n, kind); reps = nums.map(m => thing(m, kind)); }
    else if (stage === 2) { target = thing(n, kind); const k2 = rng.pick(others); reps = nums.map(m => thing(m, k2)); }
    else if (stage === 3) { target = thing(n, kind); const t = Math.max(...nums) <= 6 && rng() < 0.6 ? 'dice' : 'frame'; reps = nums.map(m => ({ type: t, n: m })); }
    else if (stage === 4) {
      if (rng() < 0.5) { target = { type: 'num', n }; reps = nums.map(m => thing(m, kind, true)); }
      else { target = thing(n, kind, true); reps = nums.sort((a, b) => a - b).map(m => ({ type: 'num', n: m })); }
    } else if (rng() < 0.5) { target = { type: 'num', n }; reps = nums.map(m => ({ type: 'frame', n: m })); }
    else { target = { type: 'frame', n }; reps = nums.sort((a, b) => a - b).map(m => ({ type: 'num', n: m })); }
    return { n, target, answer: n, options: reps.map(rep => ({ n: rep.n, rep })) };
  },
  mount(el, p, api) {
    const timers = []; let locked = false;
    const tg = draw(p.target), numT = p.target.type === 'num', numO = p.options[0].rep.type === 'num';
    el.innerHTML = `${art.wide(art.room('#FBE9C8', '#E7BE8C', 548, 4, `<path d="${Array.from({ length: 14 }, (_, i) => `M${-320 + i * 128} 60 q20 -22 40 0 q-20 22 -40 0`).join(' ')}" fill="#F6DCAE" stroke="none"/>`))}
<div data-target role="img" aria-label="위 카드: ${describe(p.target)}" style="position:absolute;left:359px;top:114px;width:306px;height:200px;box-sizing:border-box;border:5px solid ${C.INK};border-radius:30px;background:${C.PAPER};display:flex;align-items:center;justify-content:center;box-shadow:inset 0 0 0 9px ${C.HONEY},0 7px 0 rgba(59,42,32,.22)">${SVG(tg.inner)}</div>`;
    const targetEl = el.querySelector('[data-target]');
    const btns = p.options.map((o, i) => {
      const b = h(`<button aria-label="${describe(o.rep)}" style="position:absolute;left:${47 + i * 320}px;top:${330}px;width:290px;height:204px;border:4px solid ${C.INK};border-radius:30px;background:#fff;padding:0;display:flex;align-items:center;justify-content:center;box-shadow:0 7px 0 rgba(59,42,32,.22)">${SVG(draw(o.rep).inner)}</button>`);
      b.addEventListener('click', () => pick(o, b)); el.append(b); return b;
    });
    function pick(o, b) {
      if (locked) return;
      if (o.n !== p.n) {
        b.disabled = true; b.style.opacity = '.55'; b.style.background = '#EFE6D8'; b.classList.add('wiggle');
        api.wrong(numT ? `괜찮아! 그림을 하나씩 세어서 ${nj(p.n, '을', '를')} 찾아볼까?` : '괜찮아! 위 카드를 하나씩 세어 볼까?');
        return;
      }
      locked = true; b.style.background = '#DDF0DF'; b.style.boxShadow = `0 0 0 8px ${C.FOREST}`; b.classList.add('pop');
      api.correct(`맞아! 둘 다 ${wj(p.n, '이야', '야')}!`);
    }
    // 담이 힌트
    const badge = (q, i) => `<g class="pop" style="transform-box:fill-box;transform-origin:center"><circle cx="${q.x + 13}" cy="${q.y - 13}" r="11" fill="#fff" stroke-width="2.5"/><text x="${q.x + 13}" y="${q.y - 8}" text-anchor="middle" font-size="${i > 9 ? 13 : 15}" fill="${C.INK}" stroke="none">${i}</text></g>`;
    api.setHint(() => {
      timers.splice(0).forEach(clearTimeout);
      let pts, g, r = 0;
      if (numT) {                                         // 숫자 옆에 열 칸 틀을 그리고 점을 하나씩 놓는다
        const two = p.n > 10; pts = two ? [...framePts(10, 122, 30, 24), ...framePts(p.n - 10, 122, 100, 24)] : framePts(p.n, 122, 66, 24); r = 8;
        targetEl.innerHTML = SVG(`<text x="60" y="122" text-anchor="middle" font-size="${two ? 84 : 100}" fill="${C.INK}" stroke="none">${p.n}</text>` + (two ? frameSvg(122, 30, 24) + frameSvg(122, 100, 24) : frameSvg(122, 66, 24)));
      } else { pts = p.target.pos ? [...tg.pts].sort((u, v) => (u.y > 90) - (v.y > 90) || u.x - v.x) : tg.pts; targetEl.innerHTML = SVG(tg.inner); }   // 흩어진 그림만 윗줄→아랫줄, 왼쪽→오른쪽으로 다시 줄 세운다
      g = targetEl.querySelector('[data-badges]');
      api.say(numT ? `${nj(p.n, '은', '는')} 이만큼이야. 같이 세어 보자. 하나, 둘…` : '담이랑 같이 세어 보자. 하나, 둘…');
      const step = p.n > 10 ? 260 : 420;
      pts.forEach((q, i) => timers.push(setTimeout(() => g.insertAdjacentHTML('beforeend', numT ? dot(q, r) : badge(q, i + 1)), 500 + i * step)));
      timers.push(setTimeout(() => { if (!api.solved) api.say(numO ? `모두 ${wj(p.n, '이야', '야')}! 어떤 숫자일까?` : `모두 ${wj(p.n, '이야', '야')}! ${COUNT_WORDS[p.n]}인 카드를 찾아봐.`); }, 700 + pts.length * step));
    });
    api.say(numT ? `숫자 ${nj(p.n, '과', '와')} 수가 같은 카드는 어느 것일까?` : numO ? '위 카드는 모두 몇일까? 알맞은 숫자 카드를 골라 봐!' : '위 카드와 수가 같은 카드는 어느 것일까?');
    return () => timers.forEach(clearTimeout);
  },
};
