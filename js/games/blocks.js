// 쌓기나무 세기 — 쌓아 놓은 블록이 모두 몇 개인지 고른다. 5단계는 위에서 본 모양을 고른다.
// 단계: 1) 한 줄 2~4개  2) 한 층 ㄱ자·ㄴ자 4~6개  3) 2층, 블록마다 한 면이 온전히 보임
//       4) 가려진 블록 1~2개 (위에 블록이 있으면 아래에도 있다), 5~8개  5) 위에서 본 모양 3개 가운데 고르기
// 블록 [i, j, k]: i 오른쪽 앞, j 왼쪽 앞, k 위. 높이 h = 2b라서 화면이 세모 격자로 딱 나뉘고, 그 격자로 가림을 계산한다.
import * as art from '../art.js';
import { choices, COUNT_ADJ } from '../ui.js';
const { C } = art;

const A = 60, B = 30, H = 60, LIFT = 70, G = 3;   // G: 바닥 격자 한 변의 칸 수
const PAL = [['#FFE0A0', C.HONEY, '#D98A32'], ['#D6EEF9', C.SKY, '#4E9CC4']];
const FACES = ['top', 'left', 'right'];
// 그리는 순서(= 세는 순서): 아래층부터, 같은 층에서는 뒤에서 앞으로
const order = cubes => [...cubes].sort((p, q) => p[2] - q[2] || (p[0] + p[1]) - (q[0] + q[1]) || p[0] - q[0]);
const cellKey = cells => { const mi = Math.min(...cells.map(c => c[0])), mj = Math.min(...cells.map(c => c[1])); return cells.map(c => `${c[0] - mi}${c[1] - mj}`).sort().join(' '); };

// 블록마다 윗면·왼쪽 면·오른쪽 면이 세모 몇 개(0~2)만큼 보이는지 센다. cubes는 order()로 정렬된 것.
export function visibility(cubes) {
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

function footprint(rng, m) {   // 3×3 바닥 위에서 이어진 m칸
  const cells = [[rng.int(0, G - 1), rng.int(0, G - 1)]], has = (i, j) => cells.some(c => c[0] === i && c[1] === j);
  while (cells.length < m) {
    const [i, j] = rng.pick(cells), [di, dj] = rng.pick([[1, 0], [-1, 0], [0, 1], [0, -1]]), ni = i + di, nj = j + dj;
    if (ni >= 0 && nj >= 0 && ni < G && nj < G && !has(ni, nj)) cells.push([ni, nj]);
  }
  return cells;
}
const connected = cells => {
  if (!cells.length) return false;
  const left = new Set(cells.map(c => `${c[0]},${c[1]}`)), stack = [cells[0]]; left.delete(`${cells[0][0]},${cells[0][1]}`);
  while (stack.length) { const [i, j] = stack.pop(); for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const key = `${i + di},${j + dj}`; if (left.delete(key)) stack.push([i + di, j + dj]); } }
  return left.size === 0;
};
function stack(cells, heights) { const cubes = []; cells.forEach(([i, j], n) => { for (let k = 0; k < heights[n]; k++) cubes.push([i, j, k]); }); return order(cubes); }
// 기둥마다 맨 위 블록의 윗면이 온전히 보여야 한다 (그래야 어디에 기둥이 있는지 알 수 있다)
const topsShow = (cubes, vis) => cubes.every(([i, j, k], n) => cubes.some(c => c[0] === i && c[1] === j && c[2] === k + 1) || vis[n].top === 2);
const isHidden = v => v.top + v.left + v.right === 0;
// 빈 바닥 칸 (i, j)에 블록을 하나 더 놓아도 그림이 똑같은가? (완전히 가려지는 자리)
function ghostAt(cubes, i, j) {
  const more = order([...cubes, [i, j, 0]]), at = more.findIndex(c => c[0] === i && c[1] === j);
  return isHidden(visibility(more)[at]);
}
// 블록 두 개 사이에 낀 빈칸이 그런 자리면 "뒤에 하나 더 있나?" 하고 헷갈린다. 그런 모양은 쓰지 않는다.
function noGhost(cubes) {
  const has = (i, j) => cubes.some(c => c[0] === i && c[1] === j);
  for (let i = -1; i <= G; i++) for (let j = -1; j <= G; j++) {
    if (has(i, j) || has(i + 1, j) + has(i - 1, j) + has(i, j + 1) + has(i, j - 1) < 2) continue;
    if (ghostAt(cubes, i, j)) return false;
  }
  return true;
}

// 방금 낸 문제들의 답 (mount에서 적는다). 같은 답이 잇달아, 또는 한 판에 세 번씩 나오지 않게 개수를 고를 때 쓴다.
const shown = [];
export function remember(n) { shown.push(n); if (shown.length > 4) shown.shift(); }
function pickCount(rng, lo, hi) {
  const all = Array.from({ length: hi - lo + 1 }, (_, t) => lo + t), last = shown[shown.length - 1];
  const ok = all.filter(v => v !== last && shown.filter(x => x === v).length < 2);
  return rng.pick(ok.length ? ok : all);
}

function genCount(stage, rng) {
  if (stage <= 1) { const n = pickCount(rng, 2, 4), along = rng() < 0.5; return { cubes: order(Array.from({ length: n }, (_, t) => along ? [t, 0, 0] : [0, t, 0])), hidden: [] }; }
  const want = stage === 3 ? pickCount(rng, 4, 6) : pickCount(rng, 5, 8), two = stage === 4 && rng() < 0.35;   // 개수와 숨은 개수를 먼저 정해 골고루 나오게
  const want2 = stage === 2 ? pickCount(rng, 4, 6) : 0;
  for (let t = 0; t < 3000; t++) {
    if (stage === 2) {
      const cells = footprint(rng, want2);
      if (new Set(cells.map(c => c[0])).size < 2 || new Set(cells.map(c => c[1])).size < 2) continue;   // 한 줄은 빼고 꺾인 모양만
      return { cubes: stack(cells, cells.map(() => 1)), hidden: [] };
    }
    const cells = footprint(rng, stage === 3 ? rng.int(2, 4) : rng.int(3, 5)), heights = cells.map(() => rng.int(1, 2));
    const cubes = stack(cells, heights), vis = visibility(cubes), n = cubes.length;
    if (t < 2600 && n !== want) continue;
    if (!heights.includes(2) || !topsShow(cubes, vis) || !noGhost(cubes)) continue;
    const hidden = vis.map((v, x) => isHidden(v) ? x : -1).filter(x => x >= 0);
    if (stage === 3 && n >= 4 && n <= 7 && vis.every(v => FACES.some(f => v[f] === 2))) return { cubes, hidden: [] };
    if (stage === 4 && n >= 5 && n <= 8 && hidden.length >= 1 && hidden.length <= 2 && (t >= 1200 || (hidden.length === 2) === two)) return { cubes, hidden };
  }
  return stage === 3 ? { cubes: order([[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 1, 0]]), hidden: [] }
    : { cubes: order([[0, 0, 0], [0, 0, 1], [1, 0, 0], [0, 1, 0], [1, 1, 0]]), hidden: [0] };
}
function genTop(rng) {   // 5단계: 정답 바닥 모양 + 헷갈리는 모양 2개 (옮겨 놓아도 같은 모양이면 안 된다)
  for (let t = 0; t < 2000; t++) {
    const cells = footprint(rng, rng.int(3, 5)), heights = cells.map(() => rng.int(1, 3));
    const cubes = stack(cells, heights);
    if (!heights.some(x => x >= 2) || cubes.length > 9 || !topsShow(cubes, visibility(cubes)) || !noGhost(cubes)) continue;
    const has = (list, i, j) => list.some(c => c[0] === i && c[1] === j), pool = [];
    const edge = list => { const out = []; for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) if (!has(list, i, j) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([di, dj]) => has(list, i + di, j + dj))) out.push([i, j]); return out; };
    pool.push(cells.map(([i, j]) => [j, i]));   // 좌우가 뒤집힌 모양
    for (const r of rng.shuffle(cells)) {       // 한 칸을 다른 데로 옮긴 모양
      const rest = cells.filter(c => c !== r); if (!connected(rest)) continue;
      for (const e of rng.shuffle(edge(rest))) if (e[0] !== r[0] || e[1] !== r[1]) pool.push([...rest, e]);
    }
    for (const e of rng.shuffle(edge(cells))) if (!ghostAt(cubes, e[0], e[1])) pool.push([...cells, e]);   // 한 칸 많은 모양
    const answer = cellKey(cells), seen = new Set([answer]), wrong = [];
    for (const w of [pool[0], ...rng.shuffle(pool.slice(1))]) { const key = cellKey(w); if (!seen.has(key) && wrong.length < 2) { seen.add(key); wrong.push(w); } }
    if (wrong.length < 2) continue;
    return { cubes, hidden: [], answer, options: rng.shuffle([cells, ...wrong]).map(c => ({ key: cellKey(c), cells: c })) };
  }
  const cells = [[0, 0], [1, 0], [1, 1]];
  return { cubes: stack(cells, [2, 1, 1]), hidden: [], answer: cellKey(cells), options: [cells, [[0, 0], [1, 0], [2, 0]], [[0, 0], [0, 1], [1, 0], [1, 1]]].map(c => ({ key: cellKey(c), cells: c })) };
}

const rhombus = (x, y, grow = 0) => `${x},${y - B - grow / 2} ${x + A + grow},${y} ${x},${y + B + grow / 2} ${x - A - grow},${y}`;
function topView(cells) {   // 위에서 본 모양 (보기 버튼용). 쌓기나무 그림과 같은 방향으로 놓인 3×3 격자
  const d = 18, on = (i, j) => cells.some(c => c[0] === i && c[1] === j); let empty = '', full = '';
  for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) {
    const x = 66 + (i - j) * d, y = 22 + (i + j) * d, pts = `${x},${y - d} ${x + d},${y} ${x},${y + d} ${x - d},${y}`;
    if (on(i, j)) full += `<polygon points="${pts}" fill="${C.HONEY}" stroke="${C.INK}" stroke-width="3"/>`;
    else empty += `<polygon points="${pts}" fill="${C.PAPER}" stroke="#B9A88C" stroke-width="1.5"/>`;
  }
  return `<svg aria-hidden="true" width="132" height="116" viewBox="0 0 132 116" stroke-linejoin="round">${empty}${full}</svg>`;
}

export default {
  id: 'blocks', zone: 'blk', name: '쌓기나무 세기', icon: 'blk',
  generate(stage, rng) {
    if (stage >= 5) return { stage, ...genTop(rng) };
    const g = genCount(stage, rng), n = g.cubes.length, hid = g.hidden.length;
    // 보기는 작은 수부터 놓이므로, 정답이 늘 가운데에 오지 않게 정답 자리(0 왼쪽, 1 가운데, 2 오른쪽)를 먼저 고른다.
    // 숨은 블록이 있으면 보이는 것만 센 수(n - hid)를 꼭 넣는다 → 정답은 가운데나 오른쪽.
    const pos = rng.pick(hid ? [1, 2] : n >= 3 ? [0, 1, 2] : [0, 1]);
    const options = hid ? (pos === 1 ? [n - hid, n, n + rng.int(1, 2)] : [n - 2, n - 1, n])
      : pos === 0 ? [n, n + 1, n + 2] : pos === 1 ? [n >= 3 && rng() < 0.4 ? n - 2 : n - 1, n, n + rng.int(1, 2)] : [n - 2, n - 1, n];
    return { stage, ...g, n, answer: n, options };
  },
  mount(el, p, api) {
    const top = p.stage >= 5, timers = [];
    if (!top) remember(p.n);
    const pts = p.cubes.map(([i, j, k]) => ({ i, j, k, x: (i - j) * A, y: (i + j) * B - k * H, pal: PAL[(i + j + k) % 2] }));
    const layers = [...new Set(pts.map(q => q.k))].sort((a, b) => a - b), lift = !top && layers.length > 1;
    const base = [...new Map(pts.map(q => [`${q.i},${q.j}`, q])).values()];   // 바닥에 닿은 칸
    let minX = Math.min(...pts.map(q => q.x)) - A, maxX = Math.max(...pts.map(q => q.x)) + A;
    let minY = Math.min(...pts.map(q => q.y)) - B - (lift ? LIFT : 0), maxY = Math.max(...pts.map(q => q.y)) + B + H;
    if (top) { minX = Math.min(minX, -G * A); maxX = Math.max(maxX, G * A); maxY = Math.max(maxY, (2 * G - 1) * B + H); minY = Math.min(minY, H - B); }
    const midY = top ? 348 : 328, ox = Math.round(512 - (minX + maxX) / 2), oy = Math.round(midY - (minY + maxY) / 2);
    let floor = '';
    if (top) for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) floor += `<polygon data-tile="${i},${j}" points="${rhombus((i - j) * A, (i + j) * B + H)}" fill="${C.PAPER}" stroke-width="2.5"/>`;
    else floor = base.map(q => `<polygon points="${rhombus(q.x, (q.i + q.j) * B + H + 10, 8)}" fill="rgba(59,42,32,.2)" stroke="none"/>`).join('');
    const label = top ? '쌓기나무로 쌓은 모양' : '쌓기나무 여러 개';
    el.innerHTML = `${art.wide(art.band('#CFEAF5') + art.cloud(-290, 120) + art.cloud(1170, 150, .9) + art.hill('M0 330 Q512 170 1024 330', '#A9D58A', 400, 400) + art.hill('M0 560 Q300 520 600 550 T1024 535', '#8CC66B') + art.trees([[92, 330, 1.3], [940, 320, 1.4], [850, 430, .9], [-80, 430, 1], [-230, 420, 1.4], [1110, 420, 1.1], [1260, 430, 1.4]]))}
${top ? `<div class="abs" style="left:482px;top:${Math.max(112, oy + minY - 66)}px;pointer-events:none">${art.bird(60)}</div>` : ''}
<svg role="img" aria-label="${label}" width="1024" height="768" viewBox="0 0 1024 768" style="position:absolute;left:0;top:0;pointer-events:none" stroke="${C.INK}" stroke-width="4" stroke-linejoin="round"><g transform="translate(${ox} ${oy})">
<g>${floor}</g>
${layers.map(k => `<g data-layer="${k}" style="transition:transform .5s,opacity .5s">${pts.filter(q => q.k === k).map(q => art.isoCube(q.x, q.y, A, B, H, ...q.pal)).join('')}</g>`).join('')}
${layers.map(k => `<g data-badges="${k}" style="transition:transform .5s"></g>`).join('')}
<g data-el="plan"></g>
</g></svg>`;
    const layer = k => el.querySelector(`[data-layer="${k}"]`), badges = k => el.querySelector(`[data-badges="${k}"]`);
    const stop = () => { timers.forEach(clearTimeout); timers.length = 0; };

    function showFloor() {   // 블록을 비치게 하고 바닥에 닿은 칸을 칠한다
      layers.forEach(k => { layer(k).style.opacity = '.16'; });
      el.querySelector('[data-el="plan"]').innerHTML = base.map(q => `<polygon points="${rhombus((q.i - q.j) * A, (q.i + q.j) * B + H)}" fill="${C.HONEY}"/>`).join('');
    }
    function countAll() {    // 위층을 들어 올리고 아래층부터 하나씩 번호를 붙인다
      stop(); layers.forEach(k => { badges(k).innerHTML = ''; });
      if (lift) layers.forEach(k => { const t = `translate(0px, ${-k * LIFT}px)`; layer(k).style.transform = t; badges(k).style.transform = t; if (k) layer(k).style.opacity = '.5'; });   // 위층은 들어서 비치게
      pts.forEach((q, n) => timers.push(setTimeout(() => {
        badges(q.k).insertAdjacentHTML('beforeend', `<g><circle cx="${q.x}" cy="${q.y}" r="19" fill="#fff" stroke-width="3"/><text x="${q.x}" y="${q.y + 9}" text-anchor="middle" font-size="26" fill="${C.INK}" stroke="none">${n + 1}</text></g>`);
      }, (lift ? 800 : 400) + n * 450)));
    }

    const opts = top ? p.options.map((o, n) => ({ value: o.key, html: topView(o.cells), label: `${n + 1}번 모양` })) : p.options.map(v => ({ value: v, html: String(v), label: `${v}` }));
    const ctl = choices(el, opts, (v) => {
      if (v === p.answer) {
        ctl.mark(v, 'ok'); ctl.lock();
        if (top) { showFloor(); api.correct('맞아! 위에서 보면 이런 모양이야!'); }
        else api.correct(`맞아! 쌓기나무는 모두 ${COUNT_ADJ[p.n]} 개야!`);
      } else {
        ctl.mark(v, 'no');
        api.wrong(top ? '괜찮아! 바닥에 닿은 칸을 하나씩 짚어 볼까?' : p.hidden.length ? '괜찮아! 위에 있는 블록 밑에도 블록이 있어. 다시 세어 볼까?' : lift ? '괜찮아! 아래층부터 하나씩 다시 세어 볼까?' : '괜찮아! 하나씩 짚으며 다시 세어 볼까?');
      }
    });
    api.setHint(() => {
      if (top) { showFloor(); api.say('블록이 비치게 했어. 바닥에 칠해진 칸을 봐!'); return; }
      countAll(); api.say(lift ? '위층을 살짝 들어 볼게. 아래층부터 하나, 둘…' : '담이랑 같이 세어 보자. 하나, 둘…');
    });
    api.say(top ? '삐요가 위에서 내려다봐. 어떤 모양으로 보일까?' : p.hidden.length ? '숨은 쌓기나무도 있어. 모두 몇 개일까?' : '쌓기나무는 모두 몇 개일까?');
    return stop;
  },
};
