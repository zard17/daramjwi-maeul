// 위·앞·옆 모양 — 쌓기나무를 화살표(눈) 쪽에서 보면 어떤 네모 모양으로 보이는지 고른다.
// 단계: 1) 위에서, 한 층 3개  2) 앞에서, 2층 포함 3~5개  3) 위·앞 섞임, 4~5개
//       4) 옆에서, 3층까지 4~6개 (앞에서 본 모양이 오답 보기로 나온다)  5) 반대로: 앞에서 본 모양을 보고 맞는 쌓기나무 고르기
// 블록 [i, j, k]: i 오른쪽 앞, j 왼쪽 앞, k 위. "앞"은 왼쪽 아래(+j)에서, "옆"은 오른쪽 아래(+i)에서 본 것.
// 2D 모양은 [열, 행] 칸 목록 (행은 아래로 갈수록 큼). 위: 열 i·행 j, 앞: 열 i, 옆: 열 -j.
// 오답 보기는 정답과 한 칸만 다르고, 정답을 뒤집거나(위는 돌리거나) 해도 같아지지 않는 모양만 쓴다.
import * as art from '../art.js';
import { h, choices } from '../ui.js';
const { C } = art;

const G = 3, FACES = ['top', 'left', 'right'];
const NEUTRAL = ['#FFF3DC', '#F2D3A0', '#CF9A5E'];
const COLS = [['#FFE0A0', C.HONEY, '#D98A32'], ['#D6EEF9', C.SKY, '#4E9CC4'], ['#FFD9C6', C.APRI, '#D9794F']];
const DIR_NAME = { top: '위', front: '앞', side: '옆' };

// --- 쌓기나무 (blocks.js와 같은 규칙) ---
const order = cubes => [...cubes].sort((p, q) => p[2] - q[2] || (p[0] + p[1]) - (q[0] + q[1]) || p[0] - q[0]);
function visibility(cubes) {
  const owner = new Map();
  cubes.forEach(([i, j, k], n) => {
    const X = 3 * (i - j), Y = i + j - 2 * k;
    const tri = { top: [[X - 1, Y], [X + 1, Y]], left: [[X - 2, Y + 1], [X - 1, Y + 2]], right: [[X + 2, Y + 1], [X + 1, Y + 2]] };
    for (const f of FACES) for (const [x, y] of tri[f]) owner.set(`${x},${y}`, [n, f]);
  });
  const vis = cubes.map(() => ({ top: 0, left: 0, right: 0 }));
  for (const [n, f] of owner.values()) vis[n][f]++;
  return vis;
}
const NB = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const has = (list, a, b) => list.some(c => c[0] === a && c[1] === b);
function footprint(rng, m) {
  const cells = [[rng.int(0, G - 1), rng.int(0, G - 1)]];
  while (cells.length < m) {
    const [i, j] = rng.pick(cells), [di, dj] = rng.pick(NB), ni = i + di, nj = j + dj;
    if (ni >= 0 && nj >= 0 && ni < G && nj < G && !has(cells, ni, nj)) cells.push([ni, nj]);
  }
  return cells;
}
function connected(cells) {
  if (!cells.length) return false;
  const left = new Set(cells.map(c => `${c[0]},${c[1]}`)), todo = [cells[0]]; left.delete(`${cells[0][0]},${cells[0][1]}`);
  while (todo.length) { const [i, j] = todo.pop(); for (const [di, dj] of NB) { const key = `${i + di},${j + dj}`; if (left.delete(key)) todo.push([i + di, j + dj]); } }
  return left.size === 0;
}
function stack(cells, heights) { const cubes = []; cells.forEach(([i, j], n) => { for (let k = 0; k < heights[n]; k++) cubes.push([i, j, k]); }); return order(cubes); }
const topsShow = (cubes, vis) => cubes.every(([i, j, k], n) => cubes.some(c => c[0] === i && c[1] === j && c[2] === k + 1) || vis[n].top === 2);
function noGhost(cubes) {   // 블록 옆 빈칸에 안 보이는 블록이 하나 더 숨을 수 있으면 안 된다
  for (let i = -1; i <= G; i++) for (let j = -1; j <= G; j++) {
    if (has(cubes, i, j) || !NB.some(([di, dj]) => has(cubes, i + di, j + dj))) continue;
    const more = order([...cubes, [i, j, 0]]), at = more.findIndex(c => c[0] === i && c[1] === j), v = visibility(more)[at];
    if (v.top + v.left + v.right === 0) return false;
  }
  return true;
}
const readable = cubes => topsShow(cubes, visibility(cubes)) && noGhost(cubes);
const span = (cubes, ax) => Math.max(...cubes.map(c => c[ax])) - Math.min(...cubes.map(c => c[ax])) + 1;

// --- 2D 모양 ---
const norm = cells => { const mc = Math.min(...cells.map(c => c[0])), my = Math.min(...cells.map(c => c[1])); return cells.map(([c, y]) => [c - mc, y - my]).sort((p, q) => p[0] - q[0] || p[1] - q[1]); };
export const keyOf = cells => norm(cells).map(c => c.join('')).join(' ');
export function project(cubes, dir) {
  const m = new Map();
  for (const [i, j, k] of cubes) { const cell = dir === 'top' ? [i, j] : dir === 'front' ? [i, -k] : [-j, -k]; m.set(cell.join(), cell); }
  return norm([...m.values()]);
}
const mirror = cells => cells.map(([c, y]) => [-c, y]), rot = cells => cells.map(([c, y]) => [-y, c]);
export function alike(cells, dir) {   // 같은 모양으로 칠 수 있는 것들: 좌우 뒤집기, 위에서 본 모양은 돌리기도
  const out = new Set([keyOf(cells), keyOf(mirror(cells))]);
  if (dir === 'top') { let r = cells; for (let t = 0; t < 3; t++) { r = rot(r); out.add(keyOf(r)); out.add(keyOf(mirror(r))); } }
  return out;
}
const fits = cells => { const n = norm(cells); return Math.max(...n.map(c => c[0])) < 3 && Math.max(...n.map(c => c[1])) < 3; };
function topVariants(cells) {   // 한 칸을 빼거나, 더하거나, 옮긴 모양
  const out = [], edge = list => { const e = []; for (const [a, b] of list) for (const [da, db] of NB) if (!has(list, a + da, b + db) && !has(e, a + da, b + db)) e.push([a + da, b + db]); return e; };
  for (const r of cells) {
    const rest = cells.filter(c => c !== r); if (rest.length < 2 || !connected(rest)) continue;
    out.push(rest);
    for (const e of edge(rest)) if (e[0] !== r[0] || e[1] !== r[1]) out.push([...rest, e]);
  }
  for (const e of edge(cells)) out.push([...cells, e]);
  return out.filter(fits).map(norm);
}
const heightsOf = cells => { const n = norm(cells), w = Math.max(...n.map(c => c[0])) + 1, hh = Math.max(...n.map(c => c[1])) + 1; return Array.from({ length: w }, (_, c) => hh - Math.min(...n.filter(q => q[0] === c).map(q => q[1]))); };
const cellsOf = p => { const m = Math.max(...p), out = []; p.forEach((v, c) => { for (let t = 0; t < v; t++) out.push([c, m - 1 - t]); }); return norm(out); };
function profVariants(cells) {   // 한 줄의 높이를 한 칸 올리거나 내린 모양
  const p = heightsOf(cells), out = [];
  p.forEach((v, c) => {
    if (v < 3) out.push(p.map((x, n) => n === c ? x + 1 : x));
    if (v > 1) out.push(p.map((x, n) => n === c ? x - 1 : x));
    else if (p.length > 1 && (c === 0 || c === p.length - 1)) out.push(p.filter((_, n) => n !== c));
  });
  if (p.length < 3) out.push([1, ...p], [...p, 1]);
  return out.map(cellsOf);
}
function options2D(cubes, dir, stage, rng, needFront) {
  const answer = project(cubes, dir), ban = alike(answer, dir);
  let pool = rng.shuffle(dir === 'top' ? topVariants(answer) : profVariants(answer));
  if (stage >= 4) {   // 옆에서 볼 때는 앞에서 본 모양이 헷갈리는 보기로 나온다
    const front = project(cubes, 'front');
    if (!ban.has(keyOf(front))) pool = [front, ...pool]; else if (needFront) return null;
  }
  const seen = new Set(ban), wrong = [];
  for (const w of pool) { const key = keyOf(w); if (!seen.has(key) && wrong.length < 2) { seen.add(key); wrong.push(w); } }
  if (wrong.length < 2) return null;
  return { answer: keyOf(answer), options: rng.shuffle([answer, ...wrong]).map(cells => ({ key: keyOf(cells), cells })) };
}
function gen2D(stage, rng) {   // 후보를 여러 개 만들어 정답 모양별로 묶고, 모양을 먼저 고른다 → 흔한 모양(앞에서 본 ㄴ자)만 나오지 않는다
  const groups = new Map(), dir = stage <= 1 ? 'top' : stage === 2 ? 'front' : stage === 3 ? rng.pick(['top', 'front']) : 'side';
  for (let t = 0; t < (stage === 2 ? 24 : 10); t++) { const q = one2D(stage, dir, rng); if (!groups.has(q.answer)) groups.set(q.answer, []); groups.get(q.answer).push(q); }
  return rng.pick(rng.pick([...groups.values()]));
}
function one2D(stage, dir, rng) {
  // 2단계는 바닥 2~4칸: 2~3칸만으로는 서로 다른 그림이 7개뿐이고 그 가운데 5개가 같은 답(ㄴ자)이라 한 판 안에서 답이 되풀이됐다
  const s = stage <= 1 ? { dir, m: [3, 3], hmax: 1, n: [3, 3] }
    : stage === 2 ? { dir, m: [2, 4], hmax: 2, n: [3, 5] }
      : stage === 3 ? { dir, m: [3, 4], hmax: 2, n: [4, 5] }
        : { dir, m: [3, 4], hmax: 3, n: [4, 6] };
  for (let t = 0; t < 3000; t++) {
    const cells = footprint(rng, rng.int(...s.m)), heights = cells.map(() => rng.int(1, s.hmax)), cubes = stack(cells, heights);
    if (cubes.length < s.n[0] || cubes.length > s.n[1] || (s.hmax > 1 && !heights.some(v => v >= 2))) continue;
    if (s.dir === 'front' && span(cubes, 0) < 2) continue;
    if (s.dir === 'side' && span(cubes, 1) < 2) continue;
    if (!readable(cubes)) continue;
    const o = options2D(cubes, s.dir, stage, rng, true);
    if (o) return { mode: 'flat', dir: s.dir, cubes, ...o };
  }
  const cubes = stack([[0, 0], [1, 0], [1, 1]], stage <= 1 ? [1, 1, 1] : [1, 2, 1]);
  return { mode: 'flat', dir: s.dir, cubes, ...options2D(cubes, s.dir, stage, rng, false) };
}
function genPick(rng) {   // 5단계: 앞에서 본 모양 하나 + 쌓기나무 3개 (오답은 블록 하나를 더하거나 뺀 것)
  for (let t = 0; t < 3000; t++) {
    const cells = footprint(rng, rng.int(2, 4)), heights = cells.map(() => rng.int(1, 3)), cubes = stack(cells, heights);
    if (cubes.length < 4 || cubes.length > 6 || !heights.some(v => v >= 2) || span(cubes, 0) < 2 || !readable(cubes)) continue;
    const target = project(cubes, 'front'), ban = alike(target, 'front'), cand = [];
    cells.forEach((c, n) => {
      if (heights[n] < 3) cand.push([cells, heights.map((v, x) => x === n ? v + 1 : v)]);
      if (heights[n] > 1) cand.push([cells, heights.map((v, x) => x === n ? v - 1 : v)]);
      else { const rest = cells.filter(q => q !== c); if (rest.length >= 2 && connected(rest)) cand.push([rest, heights.filter((_, x) => x !== n)]); }
    });
    for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) if (!has(cells, i, j) && NB.some(([di, dj]) => has(cells, i + di, j + dj))) cand.push([[...cells, [i, j]], [...heights, 1]]);
    const seen = new Set(ban), wrong = [];
    for (const [cs, hs] of rng.shuffle(cand)) {
      const w = stack(cs, hs), f = keyOf(project(w, 'front'));
      if (wrong.length >= 2 || seen.has(f) || ban.has(keyOf(project(w, 'side'))) || span(w, 0) < 2 || !readable(w)) continue;
      seen.add(f); wrong.push(w);
    }
    if (wrong.length < 2) continue;
    const options = rng.shuffle([cubes, ...wrong]);
    return { mode: 'pick', dir: 'front', target, options, answer: options.indexOf(cubes) };
  }
  const a = stack([[0, 0], [1, 0]], [1, 2]);
  return { mode: 'pick', dir: 'front', target: project(a, 'front'), options: [stack([[0, 0], [1, 0]], [2, 2]), a, stack([[0, 0], [1, 0], [2, 0]], [1, 2, 1])], answer: 1 };
}

// --- 그림 ---
function flat(cells, dir, s, W, Hh, shown, keep) {   // 네모 격자 모양. shown: 색칠할 열 집합 (없으면 모두 꿀색). keep: 색칠 안 한 칸도 그린다
  const w = Math.max(...cells.map(c => c[0])) + 1, hh = Math.max(...cells.map(c => c[1])) + 1, elev = dir !== 'top';
  const ox = (W - w * s) / 2, oy = elev ? Hh - 12 - hh * s : (Hh - hh * s) / 2;
  const list = shown && !keep ? cells.filter(c => shown.has(c[0])) : cells;
  return `<svg aria-hidden="true" width="${W}" height="${Hh}" viewBox="0 0 ${W} ${Hh}" stroke="${C.INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">` +
    (elev ? `<path d="M6 ${Hh - 12} H${W - 6}" stroke-width="4"/>` : '') +
    list.map(([c, y]) => `<rect x="${ox + c * s}" y="${oy + y * s}" width="${s}" height="${s}" fill="${shown && shown.has(c) ? COLS[c][1] : C.HONEY}"/>`).join('') + '</svg>';
}
const colOf = (cubes, dir) => { const mi = Math.min(...cubes.map(c => c[0])), mj = Math.max(...cubes.map(c => c[1])); return c => dir === 'side' ? mj - c[1] : c[0] - mi; };
function cubesSvg(cubes, dir, a, shown) {
  const col = colOf(cubes, dir);
  return cubes.map(c => art.isoCube((c[0] - c[1]) * a, (c[0] + c[1]) * a / 2 - c[2] * a, a, a / 2, a, ...(shown && shown.has(col(c)) ? COLS[col(c)] : NEUTRAL))).join('');
}
// 보는 쪽 표시: 눈 + 화살표 + 글자 한 자. 자리와 차지하는 범위를 돌려준다.
function marker(cubes, dir, a, s) {
  const b = a / 2, I = cubes.map(c => c[0]), J = cubes.map(c => c[1]), xs = cubes.map(c => (c[0] - c[1]) * a), ys = cubes.map(c => (c[0] + c[1]) * b - c[2] * a);
  const mi = (Math.min(...I) + Math.max(...I)) / 2, mj = (Math.min(...J) + Math.max(...J)) / 2, d = 112 * s, n = Math.hypot(a, b);
  let x, y, ang;
  if (dir === 'top') { x = (Math.min(...xs) + Math.max(...xs)) / 2; y = Math.min(...ys) - b - d; ang = 90; }
  else if (dir === 'front') { const mJ = Math.max(...J) + .5; x = (mi - mJ) * a - a / n * d; y = (mi + mJ) * b + a + b / n * d; ang = -Math.atan2(b, a) * 180 / Math.PI; }
  else { const mI = Math.max(...I) + .5; x = (mI - mj) * a + a / n * d; y = (mI + mj) * b + a + b / n * d; ang = 180 + Math.atan2(b, a) * 180 / Math.PI; }
  const pill = dir === 'top' ? [-92, -19] : [-25, 38];
  const svg = `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})" stroke-width="3.5">
<path transform="rotate(${ang.toFixed(1)})" d="M38 -8 H72 V-19 L100 0 L72 19 V8 H38 Z" fill="${C.BERRY}"/>
<circle r="32" fill="#fff"/><path d="M-22 0 Q0 -20 22 0 Q0 20 -22 0 Z" fill="#fff"/><circle r="8" fill="${C.INK}" stroke="none"/>
<rect x="${pill[0]}" y="${pill[1]}" width="50" height="38" rx="16" fill="${C.PAPER}"/><text x="${pill[0] + 25}" y="${pill[1] + 28}" text-anchor="middle" font-size="26" fill="${C.INK}" stroke="none">${DIR_NAME[dir]}</text></g>`;
  const box = dir === 'top' ? [x - 96 * s, x + 36 * s, y - 36 * s, y + 36 * s] : [x - 36 * s, x + 36 * s, y - 36 * s, y + 80 * s];
  return { svg, box };
}
function scene(cubes, dir, a, s) {   // 그림자 + 블록 + 눈 표시, 그리고 전체 범위
  const b = a / 2, m = marker(cubes, dir, a, s), xs = cubes.map(c => (c[0] - c[1]) * a), ys = cubes.map(c => (c[0] + c[1]) * b - c[2] * a);
  const base = [...new Map(cubes.map(c => [`${c[0]},${c[1]}`, c])).values()];
  const shadow = base.map(([i, j]) => { const x = (i - j) * a, y = (i + j) * b + a + 8; return `<polygon points="${x},${y - b - 4} ${x + a + 8},${y} ${x},${y + b + 4} ${x - a - 8},${y}" fill="rgba(59,42,32,.2)" stroke="none"/>`; }).join('');
  return {
    svg: `${shadow}<g data-el="cubes">${cubesSvg(cubes, dir, a, null)}</g>${m.svg}`,
    box: [Math.min(Math.min(...xs) - a, m.box[0]), Math.max(Math.max(...xs) + a, m.box[1]), Math.min(Math.min(...ys) - b, m.box[2]), Math.max(Math.max(...ys) + b + a + 12, m.box[3])],
  };
}
const BG = () => art.wide(art.band('#CFEAF5') + art.cloud(-290, 130) + art.cloud(1150, 150, .9) + art.cloud(820, 128, .7) + art.hill('M0 340 Q512 200 1024 340', '#A9D58A', 410, 410) + art.hill('M0 560 Q300 520 600 550 T1024 535', '#8CC66B') + art.trees([[60, 360, 1.2], [975, 330, 1.2], [-80, 430, 1], [-230, 420, 1.4], [1110, 420, 1.1], [1260, 430, 1.4]]));

export default {
  id: 'views', zone: 'blk', name: '위·앞·옆 모양',
  iconArt: `<path d="M5 13 L16 7 L27 13 V25 L16 31 L5 25 Z" fill="${C.HONEY}"/><path d="M5 13 L16 19 L27 13 M16 19 V31"/><path d="M30 28 h13 v13 h-13 Z M30 15 h13 v13" fill="${C.SKY}"/><path d="M6 40 Q14 33 22 40 Q14 47 6 40 Z" fill="#fff"/><circle cx="14" cy="40" r="2.5" fill="${C.INK}" stroke="none"/>`,
  // 그림은 가운데로 맞춰 그리므로, 자리만 옮긴 쌓기나무는 같은 문제다
  key(p) { const at0 = cubes => { const mi = Math.min(...cubes.map(c => c[0])), mj = Math.min(...cubes.map(c => c[1])); return JSON.stringify(cubes.map(c => [c[0] - mi, c[1] - mj, c[2]])); }; return p.mode === 'pick' ? `pick ${at0(p.options[p.answer])}` : `${p.dir} ${at0(p.cubes)}`; },
  generate(stage, rng) { return { stage, ...(stage >= 5 ? genPick(rng) : gen2D(stage, rng)) }; },
  mount(el, p, api) {
    const timers = [], stop = () => { timers.forEach(clearTimeout); timers.length = 0; };
    const name = DIR_NAME[p.dir];
    const SVG = (inner, w, hh, vb, label) => `<svg ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'} width="${w}" height="${hh}" viewBox="${vb}" style="pointer-events:none;display:block" stroke="${C.INK}" stroke-width="4" stroke-linejoin="round">${inner}</svg>`;

    if (p.mode === 'pick') {
      // 쌓기나무 카드 3장 + 오른쪽 아래에 앞에서 본 모양
      el.innerHTML = BG();
      const fitsCard = t => p.options.every(cubes => { const [x0, x1, y0, y1] = scene(cubes, 'front', t, .62).box; return x1 - x0 <= 280 && y1 - y0 <= 384; });
      const a = [52, 46, 40].find(fitsCard) || 36;   // 세 장 모두 들어가는 가장 큰 크기
      const cards = p.options.map((cubes, n) => {
        const sc = scene(cubes, 'front', a, .62), [x0, x1, y0, y1] = sc.box;
        const b = h(`<button aria-label="${n + 1}번 쌓기나무" style="position:absolute;left:${40 + n * 322}px;top:128px;width:300px;height:404px;border-radius:36px;border:4px solid ${C.INK};background:rgba(255,255,255,.82);box-shadow:0 7px 0 rgba(59,42,32,.25);padding:0;display:flex;align-items:center;justify-content:center">${SVG(sc.svg, 292, 396, `${(x0 + x1) / 2 - 146} ${(y0 + y1) / 2 - 198} 292 396`)}</button>`);
        b.addEventListener('click', () => pick(n)); el.append(b); return b;
      });
      const panel = h(`<div class="abs" role="img" aria-label="앞에서 본 모양" style="left:560px;top:562px;width:420px;height:180px;border-radius:32px;border:4px solid ${C.INK};background:${C.PAPER};display:flex;align-items:center;justify-content:center;gap:26px">
<svg aria-hidden="true" width="150" height="110" viewBox="-40 -52 150 110" stroke="${C.INK}" stroke-width="3.5" stroke-linejoin="round"><path d="M38 -8 H72 V-19 L100 0 L72 19 V8 H38 Z" fill="${C.BERRY}"/><circle r="32" fill="#fff"/><path d="M-22 0 Q0 -20 22 0 Q0 20 -22 0 Z" fill="#fff"/><circle r="8" fill="${C.INK}" stroke="none"/></svg>
<div data-el="target">${flat(p.target, 'front', 46, 170, 160)}</div></div>`);
      el.append(panel);
      let done = false;
      const paint = shown => {   // 같은 줄(열)을 같은 색으로
        panel.querySelector('[data-el="target"]').innerHTML = flat(p.target, 'front', 46, 170, 160, shown, true);
        cards.forEach((b, n) => { b.querySelector('[data-el="cubes"]').innerHTML = cubesSvg(p.options[n], 'front', a, shown); });
      };
      function pick(n) {
        if (done) return;
        const b = cards[n];
        if (n === p.answer) {
          done = true; stop(); paint(new Set([0, 1, 2]));
          b.style.background = '#DDF1D4'; b.style.borderColor = C.FOREST; b.style.borderWidth = '7px'; b.classList.add('pop');
          api.correct('맞아! 앞에서 보면 딱 이 모양이야!');
        } else {
          b.classList.remove('wiggle'); void b.offsetWidth; b.classList.add('wiggle'); b.style.opacity = '.55'; b.disabled = true;
          api.wrong('괜찮아! 화살표 쪽에서 줄마다 몇 층인지 세어 볼까?');
        }
      }
      api.setHint(() => {
        if (done) return;
        stop(); const shown = new Set(); paint(shown);
        for (let c = 0; c < 3; c++) timers.push(setTimeout(() => { shown.add(c); paint(shown); }, 400 + c * 900));
        api.say('줄마다 색을 칠해 볼게. 같은 색 줄끼리 높이를 견줘 봐!');
      });
      api.say('앞에서 보면 이런 모양이야. 어떤 쌓기나무일까?');
      return stop;
    }

    // 쌓기나무 하나 + 보는 쪽 화살표, 오른쪽에 도장 판, 아래에 보기 3개
    let a = 52, sc = scene(p.cubes, p.dir, a, 1);
    for (const t of [48, 44, 40]) if (sc.box[3] - sc.box[2] > 408) { a = t; sc = scene(p.cubes, p.dir, a, 1); }
    const [x0, x1, y0, y1] = sc.box, ox = Math.round(372 - (x0 + x1) / 2), oy = Math.round(328 - (y0 + y1) / 2);
    const ans = p.options.find(o => o.key === p.answer).cells, cols = Math.max(...ans.map(c => c[0])) + 1;
    el.innerHTML = `${BG()}
<svg role="img" aria-label="쌓기나무와 ${name}에서 보는 눈" width="1024" height="768" viewBox="0 0 1024 768" style="position:absolute;left:0;top:0;pointer-events:none" stroke="${C.INK}" stroke-width="4" stroke-linejoin="round"><g transform="translate(${ox} ${oy})">${sc.svg}</g></svg>
<div class="abs" data-el="stamp" aria-hidden="true" style="left:716px;top:212px;width:232px;height:232px;border-radius:32px;border:4px solid ${C.INK};background:${C.PAPER};display:flex;align-items:center;justify-content:center;font-size:110px;color:#C9B79A;pointer-events:none">?</div>`;
    const stamp = el.querySelector('[data-el="stamp"]'), cubesEl = el.querySelector('[data-el="cubes"]');
    const paint = shown => { cubesEl.innerHTML = cubesSvg(p.cubes, p.dir, a, shown); stamp.innerHTML = shown.size ? flat(ans, p.dir, 58, 210, 210, shown) : '?'; };
    const all = () => new Set(Array.from({ length: cols }, (_, c) => c));
    const ctl = choices(el, p.options.map((o, n) => ({ value: o.key, html: flat(o.cells, p.dir, 30, 132, 112), label: `${n + 1}번 모양` })), (v) => {
      if (v === p.answer) { ctl.mark(v, 'ok'); ctl.lock(); stop(); paint(all()); api.correct(`맞아! ${name}에서 보면 이런 모양이야!`); }
      else { ctl.mark(v, 'no'); api.wrong(p.dir === 'top' ? '괜찮아! 위에서 보면 바닥에 닿은 칸만 보여. 다시 볼까?' : `괜찮아! 화살표 쪽에서 줄마다 몇 층인지 세어 볼까?`); }
    });
    // 담이 힌트: 화살표 쪽에서 본 줄(열)마다 색을 칠하고, 같은 색으로 판에 찍는다
    api.setHint(() => {
      if (api.solved) return;
      stop(); const shown = new Set(); paint(shown);
      for (let c = 0; c < cols; c++) timers.push(setTimeout(() => { shown.add(c); paint(shown); }, 400 + c * 900));
      api.say(p.dir === 'top' ? '줄마다 색을 칠해서 판에 찍어 볼게. 잘 봐!' : '줄마다 색을 칠해서 납작하게 찍어 볼게. 잘 봐!');
    });
    api.say(p.dir === 'top' ? '눈이 위에서 내려다봐. 어떤 모양으로 보일까?' : `눈이 ${name}에서 봐. 화살표 쪽에서 보면 어떤 모양일까?`);
    return stop;
  },
};
