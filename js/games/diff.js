// 다른 그림 찾기 — 왼쪽·오른쪽 숲 그림에서 서로 다른 곳을 찾아 누른다. 어느 쪽을 눌러도 되고, 헛짚어도 벌이 없다.
// 단계: 1) 2곳 (있다/없다, 색)  2) 3곳  3) 4곳, 크기·방향 차이 포함  4) 5곳, 요소가 더 많은 그림
//       5) 5~6곳, 세어 봐야 아는 개수 차이 포함 (사과 3개와 4개)
// 차이는 폰 화면(그림 한 장 너비 약 290px)에서도 눈에 보여야 한다: 개수 차이는 하나가 폰에서 12px 이상인 것만(사과·열매·말뚝), 색 차이는 뚜렷이 다른 색끼리만.
// 그림은 칸(하늘 4칸, 가운데 3칸, 앞 5칸)에 요소를 하나씩 놓아 만든다. 차이는 요소마다 하나뿐이라 서로 겹치지 않는다.
import * as art from '../art.js';
import { h, COUNT_ADJ } from '../ui.js';
const { C } = art;

const W = 480, H = 410;
const HUES = [C.BERRY, C.SKY, C.HONEY];
const rays = [0, 45, 90, 135, 180, 225, 270, 315].map(a => { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180); return `M${(c * 31).toFixed(1)} ${(-40 + s * 31).toFixed(1)} L${(c * 39).toFixed(1)} ${(-40 + s * 39).toFixed(1)}`; }).join('');
const APPLES = [[-26, -112], [20, -118], [-4, -86], [30, -80], [-32, -72]];
const SPOTS = [[-14, -36], [3, -46], [16, -35], [0, -31]];
const BERRIES = [[-24, -13], [2, -26], [26, -12]];
// 요소: 밑변 가운데가 원점. w·h는 차지하는 크기, kinds는 만들 수 있는 차이, colors는 색 차이에 쓸 색, n은 개수 범위(작은 쪽)
const T = {
  sun: { name: '해', w: 80, h: 80, kinds: ['presence', 'size'], draw: () => `<path d="${rays}" stroke-width="4"/><circle cx="0" cy="-40" r="25" fill="${C.HONEY}"/>` },
  cloud: { name: '구름', w: 104, h: 52, kinds: ['presence', 'size'], draw: () => `<path d="M-38 0 a16 16 0 0 1 4 -31 a22 22 0 0 1 40 -6 a17 17 0 0 1 28 16 a12 12 0 0 1 -4 21 Z" fill="#fff"/>` },
  bird: { name: '새', w: 74, h: 46, kinds: ['presence', 'color', 'flip', 'size'], colors: HUES, turns: 1,
    draw: e => `<path d="M-20 -28 L-36 -42 L-31 -18 Z" fill="${e.color}"/><ellipse cx="0" cy="-22" rx="25" ry="19" fill="${e.color}"/><path d="M23 -29 L37 -24 L23 -18 Z" fill="${C.HONEY}"/><path d="M-10 -22 q8 -14 18 -1 q-9 9 -18 1Z" fill="#fff"/><circle cx="13" cy="-28" r="3.2" fill="${C.INK}" stroke="none"/>` },
  balloon: { name: '풍선', w: 48, h: 84, kinds: ['presence', 'color', 'size'], colors: HUES,
    draw: e => `<path d="M0 -28 q8 12 -3 28" /><ellipse cx="0" cy="-57" rx="22" ry="26" fill="${e.color}"/><path d="M-5 -27 L0 -33 L5 -27 Z" fill="${e.color}"/><path d="M-11 -64 q2 -9 9 -11" stroke="#fff"/>` },
  tree: { name: '나무', w: 96, h: 138, kinds: ['presence', 'color', 'size'], colors: [C.LEAF, C.HONEY, C.APRI],
    draw: e => `<rect x="-9" y="-50" width="18" height="50" fill="${C.WOOD}"/><circle cx="0" cy="-90" r="47" fill="${e.color}"/><path d="M-26 -100 q4 -16 18 -22" stroke="#fff" stroke-opacity=".7"/>` },
  appleTree: { name: '사과나무', w: 114, h: 150, kinds: ['presence', 'count'], n: [2, 4], unit: '사과',
    draw: e => `<rect x="-10" y="-52" width="20" height="52" fill="${C.WOOD}"/><circle cx="0" cy="-94" r="56" fill="${C.LEAF}"/>${APPLES.slice(0, e.n).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" fill="${C.BERRY}"/>`).join('')}` },
  pine: { name: '뾰족 나무', w: 90, h: 140, kinds: ['presence', 'size'],
    draw: () => `<rect x="-8" y="-30" width="16" height="30" fill="${C.WOOD}"/><path d="M0 -86 L45 -28 L-45 -28Z" fill="${C.FOREST}"/><path d="M0 -114 L36 -64 L-36 -64Z" fill="${C.FOREST}"/><path d="M0 -139 L27 -98 L-27 -98Z" fill="${C.FOREST}"/>` },
  house: { name: '집', w: 122, h: 114, kinds: ['presence', 'color', 'flip', 'size'], colors: HUES, turns: 1,
    draw: e => `<rect x="24" y="-106" width="16" height="34" fill="${C.WOOD}"/><rect x="-45" y="-64" width="90" height="64" rx="4" fill="${C.PAPER}"/><path d="M-60 -62 L0 -112 L60 -62 Z" fill="${e.color}"/><path d="M-34 0 V-34 a11 11 0 0 1 22 0 V0" fill="${C.WOOD}"/><rect x="8" y="-46" width="24" height="22" rx="4" fill="${C.SKY}"/>` },
  flower: { name: '꽃', w: 46, h: 76, kinds: ['presence', 'color', 'size'], colors: [C.BERRY, C.SKY, '#fff'],
    draw: e => `<path d="M0 0 V-40" stroke="${C.FOREST}" stroke-width="5"/><path d="M0 -14 q14 -12 19 0 q-12 8 -19 0Z" fill="${C.LEAF}"/>${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-65" rx="8.5" ry="10.5" fill="${e.color}" transform="rotate(${a} 0 -52)"/>`).join('')}<circle cx="0" cy="-52" r="7.5" fill="${C.HONEY}"/>` },
  mushroom: { name: '버섯', w: 62, h: 58, kinds: ['presence', 'color', 'size'], colors: HUES, n: [2, 3],   // 점은 꾸밈일 뿐, 개수 차이로 쓰지 않는다 (폰에서 점 하나가 5px라 안 보인다)
   
    draw: e => `<rect x="-10" y="-30" width="20" height="30" rx="7" fill="${C.PAPER}"/><path d="M-30 -26 a30 30 0 0 1 60 0 Z" fill="${e.color}"/>${SPOTS.slice(0, e.n).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.6" fill="#fff" stroke-width="2"/>`).join('')}` },
  fence: { name: '울타리', w: 80, h: 52, kinds: ['presence', 'count'], n: [2, 3], unit: '말뚝',
    draw: e => { const xs = Array.from({ length: e.n }, (_, i) => (i - (e.n - 1) / 2) * 19); return `<rect x="${xs[0] - 11}" y="-36" width="${(e.n - 1) * 19 + 22}" height="7" fill="${C.WOOD}"/><rect x="${xs[0] - 11}" y="-19" width="${(e.n - 1) * 19 + 22}" height="7" fill="${C.WOOD}"/>` + xs.map(x => `<path d="M${x - 7} 0 V-41 L${x} -50 L${x + 7} -41 V0 Z" fill="#F4D9A8"/>`).join(''); } },
  bush: { name: '덤불', w: 80, h: 42, kinds: ['presence', 'count', 'size'], n: [1, 2], unit: '열매',
    draw: e => `<g transform="scale(.9)"><path d="M-44 0 a18 18 0 0 1 10 -30 a24 24 0 0 1 44 -8 a22 22 0 0 1 28 30 L40 0Z" fill="${C.FOREST}"/>${BERRIES.slice(0, e.n).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11" fill="${C.BERRY}" stroke-width="2.5"/>`).join('')}</g>` },
  snail: { name: '달팽이', w: 64, h: 46, kinds: ['presence', 'color', 'flip'], colors: HUES, turns: 1,
    draw: e => `<path d="M22 -24 L19 -36 M27 -24 L31 -35"/><path d="M-30 0 H20 a9 9 0 0 0 9 -9 V-18 a7 7 0 0 0 -14 0 V-10 H-22 Z" fill="#F4D9A8"/><circle cx="-6" cy="-22" r="18" fill="${e.color}"/><path d="M-6 -22 m-9 0 a9 9 0 1 1 9 9" /><circle cx="24" cy="-19" r="2.2" fill="${C.INK}" stroke="none"/>` },
  butterfly: { name: '나비', w: 52, h: 46, kinds: ['presence', 'color'], colors: HUES, lift: 26,
    draw: e => `<path d="M-2 -36 q-4 -8 -9 -8 M2 -36 q4 -8 9 -8"/><ellipse cx="-14" cy="-29" rx="12" ry="11" fill="${e.color}"/><ellipse cx="14" cy="-29" rx="12" ry="11" fill="${e.color}"/><ellipse cx="-10" cy="-12" rx="8.5" ry="8" fill="${e.color}"/><ellipse cx="10" cy="-12" rx="8.5" ry="8" fill="${e.color}"/><ellipse cx="0" cy="-22" rx="3.4" ry="13" fill="${C.INK}"/>` },
};
const ROWS = {
  sky: { cells: 4, x0: 8, cw: 116, jx: 5, y: e => 72 + T[e].h / 2, jy: 10, pool: ['sun', 'cloud', 'cloud', 'bird', 'balloon', 'bird'] },
  mid: { cells: 3, x0: 0, cw: 160, jx: 12, y: () => 298, jy: 6, pool: ['tree', 'appleTree', 'pine', 'house'] },
  front: { cells: 5, x0: 14, cw: 90.4, jx: 3, y: e => 392 - (T[e].lift || 0), jy: 5, pool: ['flower', 'flower', 'mushroom', 'fence', 'bush', 'snail', 'butterfly', 'mushroom'] },
};
const PLAN = { 1: [2, 2, 3], 2: [3, 2, 3], 3: [3, 3, 4], 4: [4, 3, 5], 5: [4, 3, 5] };
const SMALL = 0.6;   // 크기 차이: 한쪽이 이만큼 작다
const KIND_SAY = { presence: '한쪽에만 있네!', color: '색이 달라!', size: '크기가 달라!', flip: '보는 쪽이 달라!', count: '개수가 달라!' };

function without(pool, must) { const r = [...pool]; for (const m of must) { const i = r.indexOf(m); if (i >= 0) r.splice(i, 1); } return r; }
function scene(stage, rng) {
  const must = {
    sky: stage >= 3 ? ['bird'] : [], mid: stage === 5 ? ['appleTree'] : stage >= 3 ? ['house'] : [],
    front: stage === 5 ? [rng.pick(['fence', 'bush'])] : [],
  };
  const els = [];
  ['sky', 'mid', 'front'].forEach((row, ri) => {
    const R = ROWS[row], k = PLAN[stage][ri]; let types = [...must[row]];
    for (const t of rng.shuffle(without(R.pool, must[row]))) { if (types.length < k && !(t === 'sun' && types.includes('sun'))) types.push(t); }
    types = rng.shuffle(types);
    const cells = rng.shuffle(Array.from({ length: R.cells }, (_, i) => i)).slice(0, k).sort((a, b) => a - b);
    types.forEach((type, i) => {
      const d = T[type];
      els.push({ type, x: Math.round(R.x0 + cells[i] * R.cw + R.cw / 2 + (rng() * 2 - 1) * R.jx), y: Math.round(R.y(type) + (rng() * 2 - 1) * R.jy), s: 1,
        flip: d.turns ? rng() < 0.5 : false, color: d.colors ? rng.pick(d.colors) : null, n: d.n ? rng.int(d.n[0], d.n[1]) : 0 });
    });
  });
  return els;
}
function kindsFor(stage, rng) {
  const P = 'presence', Co = 'color';
  if (stage === 1) return [rng.pick([P, Co]), rng.pick([P, Co])];
  if (stage === 2) return [P, Co, rng.pick([P, Co])];
  if (stage === 3) return ['size', 'flip', P, Co];
  if (stage === 4) return ['size', 'flip', P, Co, rng.pick(['size', 'flip', P, Co])];
  const k = ['count', rng.pick(['count', 'size']), 'flip', P, Co];
  return rng() < 0.5 ? k : [...k, rng.pick(['size', P, Co])];
}
const ringR = type => Math.round(Math.min(64, Math.max(48, Math.max(T[type].w, T[type].h) / 2 + 8)));   // 찾았을 때 그리는 동그라미 반지름 (누르는 범위는 이보다 8 넓다)
const ORDER = ['count', 'flip', 'color', 'size', 'presence'];
const rgb = c => { const x = c.length === 4 ? c.replace(/[0-9a-f]/gi, '$&$&') : c; return [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)); };
const farColor = (a, b) => { const p = rgb(a), q = rgb(b); return Math.max(...p.map((v, i) => Math.abs(v - q[i]))) >= 100; };   // 노랑과 살구색처럼 비슷한 색끼리는 색 차이로 쓰지 않는다
// 요소가 차지하는 네모에서 점 (x, y)까지의 거리. 안이면 0
const boxDist = (e, x, y) => { const d = T[e.type]; return Math.hypot(Math.max(e.x - d.w / 2 - x, 0, x - e.x - d.w / 2), Math.max(e.y - d.h - y, 0, y - e.y)); };
function makeDiffs(els, kinds, stage, rng) {
  const taken = new Set(), diffs = [];
  const need = stage === 5 ? ['count'] : stage >= 3 ? ['size', 'flip'] : [];   // 이 단계에 꼭 있어야 하는 차이
  for (const want of [...kinds].sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b))) {
    let kind = null, i = -1;
    for (const k of [want, 'presence', 'color', 'size']) {
      const c = els.map((e, j) => j).filter(j => !taken.has(j) && T[els[j].type].kinds.includes(k) && (stage > 1 || Math.max(T[els[j].type].w, T[els[j].type].h) >= 60)
        && diffs.every(d => Math.hypot(d.cx - els[j].x, d.cy - (els[j].y - T[els[j].type].h / 2)) >= d.r + ringR(els[j].type) + 4));   // 동그라미끼리 겹치지 않게 떨어뜨린다
      if (c.length) { kind = k; i = rng.pick(c); break; }
    }
    if (i < 0) return null;
    taken.add(i);
    const e = els[i], d = T[e.type], alt = kind === 'color' ? rng.pick(d.colors.filter(c => c !== e.color && farColor(c, e.color))) : kind === 'count' ? e.n + 1 : null;
    diffs.push({ i, kind, side: rng.int(0, 1), alt, cx: e.x, cy: Math.round(e.y - d.h / 2), r: ringR(e.type) });
  }
  if (!need.every(k => diffs.some(d => d.kind === k))) return null;
  return rng.shuffle(diffs);
}
// 한쪽(side 0 왼쪽, 1 오른쪽) 그림에 실제로 그려질 요소들. 없는 것은 null
export function sideEls(p, side) {
  return p.els.map((e, i) => {
    const d = p.diffs.find(x => x.i === i);
    if (!d || d.side !== side) return e;
    if (d.kind === 'presence') return null;
    return { ...e, ...(d.kind === 'color' ? { color: d.alt } : d.kind === 'size' ? { s: SMALL } : d.kind === 'flip' ? { flip: !e.flip } : { n: d.alt }) };
  });
}
function sceneSvg(p, side) {
  const body = sideEls(p, side).map(e => e ? `<g transform="translate(${e.x} ${e.y}) scale(${e.flip ? -e.s : e.s} ${e.s})">${T[e.type].draw(e)}</g>` : '').join('');
  return `<svg aria-hidden="true" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="display:block;pointer-events:none" fill="none" stroke="${C.INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
<rect width="${W}" height="${H}" fill="#CFEAF5" stroke="none"/><path d="M0 262 Q110 215 240 250 T480 235 V410 H0Z" fill="#A9D58A" stroke="none"/><path d="M0 292 Q160 272 300 288 T480 280 V410 H0Z" fill="#8CC66B" stroke="none"/>
${body}<g data-el="marks"></g></svg>`;
}

export default {
  id: 'diff', zone: 'shape', name: '다른 그림 찾기', icon: 'diff',
  generate(stage, rng) {
    for (let t = 0; t < 40; t++) {
      const els = scene(stage, rng), diffs = makeDiffs(els, kindsFor(stage, rng), stage, rng);
      if (diffs) return { stage, els, diffs };
    }
    const els = scene(stage, rng);   // 여기까지 올 일은 없지만, 그래도 문제는 꼭 낸다
    return { stage, els, diffs: els.slice(0, 2).map((e, i) => ({ i, kind: 'presence', side: i % 2, alt: null, cx: e.x, cy: Math.round(e.y - T[e.type].h / 2), r: 60 })) };
  },
  mount(el, p, api) {
    const timers = []; let dead = false, misses = 0, lastMiss = 0, left = p.diffs.length;
    const later = (fn, ms) => timers.push(setTimeout(() => { if (!dead) fn(); }, ms));
    const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const anim = (node, frames, opt) => (calm || !node.animate ? null : node.animate(frames, opt));
    const found = p.diffs.map(() => false), total = p.diffs.length;
    el.innerHTML = `${art.wide(art.room())}
<div data-el="left" role="img" aria-label="남은 곳 ${total}개" style="position:absolute;left:530px;top:604px;width:480px;height:100px;display:flex;align-items:center;justify-content:center"><div class="pill" style="display:flex;gap:${total > 5 ? 4 : 10}px;padding:10px 20px;box-shadow:0 5px 0 rgba(59,42,32,.2)">${p.diffs.map(() => `<span style="display:flex">${art.shape('star', '#fff', 60)}</span>`).join('')}</div></div>`;
    const stars = [...el.querySelectorAll('[data-el="left"] span')];
    const panels = [0, 1].map(k => {
      const b = h(`<button aria-label="${k ? '오른쪽' : '왼쪽'} 그림. 다른 곳을 찾아 눌러 봐" style="position:absolute;left:${k ? 520 : 16}px;top:118px;width:${W + 8}px;height:${H + 8}px;padding:0;border:4px solid ${C.INK};border-radius:24px;overflow:hidden;background:#CFEAF5;box-shadow:0 6px 0 rgba(59,42,32,.22)">${sceneSvg(p, k)}</button>`);
      b.addEventListener('click', ev => tap(k, ev)); el.append(b); return b;
    });
    const marks = panels.map(b => b.querySelector('[data-el="marks"]'));
    const NS = 'http://www.w3.org/2000/svg';
    const circle = (k, cx, cy, r, attrs) => { const c = document.createElementNS(NS, 'circle'); Object.entries({ cx, cy, r, ...attrs }).forEach(([a, v]) => c.setAttribute(a, v)); c.style.transformOrigin = `${cx}px ${cy}px`; marks[k].append(c); return c; };

    function mark(j) {
      const d = p.diffs[j]; found[j] = true; left--; misses = 0;   // 하나 찾으면 헛짚은 횟수는 처음부터 다시 센다
      const rx = Math.max(d.r + 7, Math.min(W - d.r - 7, d.cx)), ry = Math.max(d.r + 7, Math.min(H - d.r - 7, d.cy));   // 동그라미가 그림 밖으로 잘리지 않게
      el.querySelectorAll('[data-hint]').forEach(c => c.remove());
      marks.forEach((m, k) => {
        circle(k, rx, ry, d.r, { stroke: '#fff', 'stroke-width': 10 });
        const c = circle(k, rx, ry, d.r, { stroke: C.BERRY, 'stroke-width': 6 });
        anim(c, [{ transform: 'scale(.5)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 350 });
      });
      const s = stars[total - left - 1]; s.innerHTML = art.shape('star', C.HONEY, 60); s.classList.add('pop');
      el.querySelector('[data-el="left"]').setAttribute('aria-label', `남은 곳 ${left}개`);
      if (left === 0) api.correct(`찾았다! ${KIND_SAY[d.kind]} 다른 곳을 모두 찾았어!`);
      else api.say(`찾았다! ${KIND_SAY[d.kind]} 이제 ${COUNT_ADJ[left]} 군데 남았어.`);
    }
    function tap(k, ev) {
      if (api.solved) return;
      if (!ev.detail && !ev.clientX && !ev.clientY) { api.say('그림에서 다른 곳을 손가락으로 콕 눌러 봐!'); return; }   // 글쇠로 누른 경우
      const box = panels[k].querySelector('svg').getBoundingClientRect();
      const x = (ev.clientX - box.left) / box.width * W, y = (ev.clientY - box.top) / box.height * H;
      // 닿은 곳(요소 네모 + 8, 또는 동그라미 + 8 안) 가운데 눌린 자리가 요소 그림에 가장 가까운 것을 고른다 (그림 위면 거리 0, 같으면 가운데가 가까운 쪽).
      // 그래서 큰 나무의 끝을 눌러도 그 나무가 잡히고, 옆 요소의 동그라미가 가로채지 않는다. 벌써 찾은 곳의 그림 위를 눌렀으면 old
      let best = -1, bb = 1e9, bd = 1e9, old = false, onOld = false;
      p.diffs.forEach((d, j) => {
        const dist = Math.hypot(x - d.cx, y - d.cy), bx = boxDist(p.els[d.i], x, y);
        if (dist > d.r + 8 && bx > 8) return;
        if (found[j]) { old = true; if (bx <= 2) onOld = true; }
        else if (bx < bb || (bx === bb && dist < bd)) { bb = bx; bd = dist; best = j; }
      });
      if (onOld && bb > 2) best = -1;
      if (best >= 0) { mark(best); return; }
      if (old) { api.say('거긴 벌써 찾았어! 다른 곳도 찾아볼까?'); return; }
      // 헛짚음: 눌린 자리에 물결만 보여 주고 다정하게 안내. 찾지 못하고 내리 세 번 헛짚을 때마다 한 번만 엔진에 알린다 (연타는 한 번으로 친다)
      const c = circle(k, x, y, 26, { stroke: '#fff', 'stroke-width': 5, opacity: 0.9 });
      anim(c, [{ transform: 'scale(.3)', opacity: 1 }, { transform: 'scale(1.2)', opacity: 0 }], { duration: 500, fill: 'forwards' });
      later(() => c.remove(), calm ? 350 : 520);
      const now = Date.now(); if (now - lastMiss < 450) return; lastMiss = now;
      misses++;
      if (misses % 3 === 0) api.wrong('괜찮아! 위에서부터 하나씩 번갈아 볼까?');
      else api.say(misses % 3 === 1 ? '거긴 똑같아. 다른 데를 찾아볼까?' : '음, 거기도 같은 그림이야. 천천히 봐!');
    }
    // 담이 힌트: 아직 못 찾은 곳 하나의 둘레를 넓게 반짝이게
    api.setHint(() => {
      if (api.solved) return;
      el.querySelectorAll('[data-hint]').forEach(c => c.remove());
      const j = found.indexOf(false), d = p.diffs[j];
      marks.forEach((m, k) => {
        const c = circle(k, d.cx, d.cy, d.r + 34, { fill: C.HONEY, 'fill-opacity': 0.55, stroke: '#fff', 'stroke-width': 8, 'stroke-dasharray': '4 16', 'data-hint': 1 });
        m.prepend(c);
        anim(c, [{ opacity: 1 }, { opacity: 0.15 }, { opacity: 1 }], { duration: 900, iterations: 5 });
        later(() => c.remove(), 4600);
      });
      api.say('담이가 알려 줄게. 노랗게 반짝이는 곳을 잘 봐!');
    });
    api.say(`두 그림에서 다른 곳 ${COUNT_ADJ[total]} 군데를 찾아 눌러 봐!`);
    return () => { dead = true; timers.forEach(clearTimeout); };
  },
};
