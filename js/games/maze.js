// 미로 찾기 — 보리를 도토리까지 데려가는 덤불 미로. 보리에서 가고 싶은 쪽을 누르면 꺾이는 곳·갈림길까지 쭉 가며 길이 칠해지고, 온 쪽을 누르면 되돌아간다.
// 폰에서는 칸이 6mm쯤으로 작아서, 칸을 정확히 누르지 않아도 되게 미로 양옆까지 어디를 눌러도 방향으로 읽는다. 갈 수 있는 쪽은 화살표로 보여 준다.
// 단계: 1) 3×3 외길  2) 4×4 갈림길 1~2개  3) 5×5 막다른 길 여러 개  4) 6×6  5) 5×5·6×6에 열쇠와 문 (열쇠를 주워야 문을 지난다)
// 미로는 칸마다 뚫린 쪽을 비트로 적는다 (위 1, 오른쪽 2, 아래 4, 왼쪽 8). 0인 칸은 빽빽한 덤불.
import * as art from '../art.js';
import { h } from '../ui.js';
const { C } = art;

const DIRS = [[0, -1, 1], [1, 0, 2], [0, 1, 4], [-1, 0, 8]];
const OPP = { 1: 4, 2: 8, 4: 1, 8: 2 };
const CELL = { 3: 120, 4: 100, 5: 82, 6: 68 };   // 놀이 영역(y 110–540)에 맞춘 칸 크기
const MID_Y = 325;

function nbrs(n, c) {
  const x = c % n, y = (c - x) / n, out = [];
  for (const [dx, dy, bit] of DIRS) { const nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < n && ny < n) out.push({ c: ny * n + nx, bit }); }
  return out;
}
const link = (n, open, a, b) => { const q = nbrs(n, a).find(q => q.c === b); open[a] |= q.bit; open[b] |= OPP[q.bit]; };
const degree = m => (m & 1) + (m >> 1 & 1) + (m >> 2 & 1) + (m >> 3 & 1);
const corner = (n, rng) => rng.pick([0, n - 1, n * (n - 1), n * n - 1]);

// BFS (칸, 열쇠 가짐) 상태로 가장 짧은 길을 찾는다. from부터 도토리까지의 칸 목록, 없으면 null.
export function solve(p, from = p.start, hasKey = false) {
  const n = p.n, id = (c, k) => c * 2 + (k ? 1 : 0), s0 = id(from, hasKey), prev = new Map([[s0, -1]]), queue = [s0];
  for (let qi = 0; qi < queue.length; qi++) {
    const s = queue[qi], c = s >> 1, k = s & 1;
    if (c === p.goal) { const out = []; for (let t = s; t !== -1; t = prev.get(t)) out.unshift(t >> 1); return out; }
    for (const q of nbrs(n, c)) {
      if (!(p.open[c] & q.bit)) continue;
      if (q.c === p.door && !k) continue;
      const t = id(q.c, k || q.c === p.key);
      if (!prev.has(t)) { prev.set(t, s); queue.push(t); }
    }
  }
  return null;
}

// 길이 len인 외길 (자기 자신과 만나지 않는 길)
function walk(n, start, len, rng) {
  const path = [start], seen = new Set(path);
  const go = () => {
    if (path.length === len) return true;
    for (const q of rng.shuffle(nbrs(n, path[path.length - 1]))) {
      if (seen.has(q.c)) continue;
      path.push(q.c); seen.add(q.c);
      if (go()) return true;
      path.pop(); seen.delete(q.c);
    }
    return false;
  };
  return go() ? path : null;
}
function carvePath(n, path) { const open = new Array(n * n).fill(0); for (let i = 1; i < path.length; i++) link(n, open, path[i - 1], path[i]); return open; }

function genLine(rng) {   // 1단계: 3×3 외길
  const n = 3, start = corner(n, rng), path = walk(n, start, rng.int(6, 9), rng);
  if (!path) return null;
  return { n, open: carvePath(n, path), start, goal: path[path.length - 1], key: -1, door: -1 };
}
function genFork(rng) {   // 2단계: 4×4 외길에 짧은 샛길 1~2개
  const n = 4, start = corner(n, rng), path = walk(n, start, rng.int(7, 9), rng);
  if (!path) return null;
  const open = carvePath(n, path);
  const used = new Set(path), want = rng.int(1, 2), forks = new Set(); let made = 0;
  for (const at of rng.shuffle(path.slice(0, -1))) {
    if (made >= want) break;
    const free = nbrs(n, at).filter(q => !used.has(q.c)); if (!free.length || forks.has(at)) continue;
    const b = rng.pick(free).c; link(n, open, at, b); used.add(b); forks.add(at); made++;
    const more = nbrs(n, b).filter(q => !used.has(q.c));
    if (more.length && rng() < 0.5) { const b2 = rng.pick(more).c; link(n, open, b, b2); used.add(b2); }
  }
  return made ? { n, open, start, goal: path[path.length - 1], key: -1, door: -1 } : null;
}
function genTree(n, rng) {   // 3단계부터: 모든 칸이 이어진 나무 미로 (길은 하나뿐, 나머지는 막다른 길)
  const open = new Array(n * n).fill(0), start = corner(n, rng), seen = new Set([start]), active = [start];
  while (active.length) {
    const i = rng() < 0.6 ? active.length - 1 : rng.int(0, active.length - 1), c = active[i];
    const free = nbrs(n, c).filter(q => !seen.has(q.c));
    if (!free.length) { active.splice(i, 1); continue; }
    const b = rng.pick(free).c; link(n, open, c, b); seen.add(b); active.push(b);
  }
  const dist = new Map([[start, 0]]), queue = [start];   // 가장 먼 칸 가운데 하나가 도토리 자리
  for (let qi = 0; qi < queue.length; qi++) { const c = queue[qi]; for (const q of nbrs(n, c)) if ((open[c] & q.bit) && !dist.has(q.c)) { dist.set(q.c, dist.get(c) + 1); queue.push(q.c); } }
  const far = Math.max(...dist.values());
  const goal = rng.pick([...dist.keys()].filter(c => dist.get(c) >= far - 1 && degree(open[c]) === 1 && c !== start));
  return { n, open, start, goal, key: -1, door: -1, dist };
}
const deadEnds = p => p.open.filter((m, c) => degree(m) === 1 && c !== p.start && c !== p.goal).length;
function genKey(rng) {   // 5단계: 문은 도토리로 가는 길 위에, 열쇠는 문 앞쪽 샛길 끝에
  const p = genTree(rng.pick([5, 6]), rng), route = solve(p);
  if (!route || route.length < 8) return null;
  p.door = route[rng.int(Math.ceil(route.length / 2), route.length - 2)];
  const side = new Set([p.start]), queue = [p.start];   // 문을 지나지 않고 갈 수 있는 칸
  for (let qi = 0; qi < queue.length; qi++) { const c = queue[qi]; for (const q of nbrs(p.n, c)) if ((p.open[c] & q.bit) && q.c !== p.door && !side.has(q.c)) { side.add(q.c); queue.push(q.c); } }
  const onRoute = new Set(route), cand = [...side].filter(c => !onRoute.has(c) && degree(p.open[c]) === 1 && p.dist.get(c) >= 2);
  if (!cand.length) return null;
  p.key = rng.pick(cand);
  return p;
}
function fallback(n) {   // 만에 하나 생성에 실패하면 쓰는 지그재그 외길
  const path = Array.from({ length: n * n }, (_, i) => { const y = Math.floor(i / n), x = i % n; return y * n + (y % 2 ? n - 1 - x : x); });
  return { n, open: carvePath(n, path), start: 0, goal: path[path.length - 1], key: -1, door: -1 };
}

export default {
  id: 'maze', zone: 'blk', name: '미로 찾기', icon: 'maze',
  generate(stage, rng) {
    for (let t = 0; t < 300; t++) {
      let p = null;
      if (stage <= 1) p = genLine(rng);
      else if (stage === 2) p = genFork(rng);
      else if (stage === 3) { p = genTree(5, rng); if (deadEnds(p) < 3) p = null; }
      else if (stage === 4) { p = genTree(6, rng); if (deadEnds(p) < 4) p = null; }
      else p = genKey(rng);
      if (!p) continue;
      delete p.dist;
      const sol = solve(p);   // 반드시 풀리는지 확인
      const [lo, hi] = [[4, 9], [4, 9], [6, 10], [7, 16], [10, 22], [10, 26]][stage] || [4, 40];   // 길 길이(칸 수): 너무 짧거나 길지 않게
      if (!sol || sol.length < lo || sol.length > hi) continue;
      if (p.key >= 0 && !sol.includes(p.key)) continue;
      return { ...p, sol };
    }
    const p = fallback([3, 3, 4, 5, 6, 5][stage] || 3);
    return { ...p, sol: solve(p) };
  },
  mount(el, p, api) {
    const n = p.n, s = CELL[n], W = n * s, x0 = Math.round(512 - W / 2), y0 = Math.round(MID_Y - W / 2);
    const cx = c => x0 + (c % n) * s + s / 2, cy = c => y0 + Math.floor(c / n) * s + s / 2;
    const k = s / 100, FLOOR = '#F6E7C3';
    let path = [p.start], hasKey = false, doorOpen = false, hinted = [], last = null;   // last: 바로 앞에 누른 자리와 간 쪽

    // 덤불 벽: 뚫리지 않은 칸 사이마다 선을 긋는다 (덤불 칸끼리는 이어 붙인다)
    let wall = `M${x0} ${y0}H${x0 + W}V${y0 + W}H${x0}Z`, bush = '';
    for (let c = 0; c < n * n; c++) {
      const x = c % n, y = (c - x) / n, X = x0 + x * s, Y = y0 + y * s, solid = !p.open[c];
      if (x < n - 1 && !(p.open[c] & 2) && !(solid && !p.open[c + 1])) wall += `M${X + s} ${Y}V${Y + s}`;
      if (y < n - 1 && !(p.open[c] & 4) && !(solid && !p.open[c + n])) wall += `M${X} ${Y + s}H${X + s}`;
      if (solid) bush += `<rect x="${X}" y="${Y}" width="${s}" height="${s}" fill="${C.LEAF}"/><circle cx="${X + s * .3}" cy="${Y + s * .34}" r="${s * .1}" fill="#7DBF7A"/><circle cx="${X + s * .68}" cy="${Y + s * .58}" r="${s * .13}" fill="#7DBF7A"/><circle cx="${X + s * .36}" cy="${Y + s * .76}" r="${s * .07}" fill="#7DBF7A"/>`;
    }
    const keyArt = `<path d="M-2 -5 H31 V11 H23 V4 H16 V11 H8 V4 H-2 Z" fill="${C.HONEY}"/><circle cx="-15" cy="0" r="14" fill="${C.HONEY}"/><circle cx="-15" cy="0" r="5" fill="${FLOOR}"/>`;
    const at = (c, inner, extra = '') => `<g transform="translate(${cx(c)} ${cy(c)}) scale(${k})" stroke-width="${3 / k}" ${extra}>${inner}</g>`;
    const trees = [[96, 230, 1.5], [214, 420, 1.2], [70, 440, .9], [926, 250, 1.5], [806, 430, 1.2], [960, 450, .9], [-70, 300, 1.2], [-190, 190, 1.5], [-270, 430, 1.1], [1095, 310, 1.2], [1210, 200, 1.5], [1290, 440, 1.1]].map(t => art.tree(...t)).join('');
    el.innerHTML = `${art.wide(art.band('#CFEAF5') + art.hill('M0 200 Q260 140 520 180 T1024 160', '#A9D58A') + art.hill('M0 560 Q300 520 600 550 T1024 535', '#8CC66B') + trees)}
<svg aria-hidden="true" width="1024" height="768" viewBox="0 0 1024 768" style="position:absolute;left:0;top:0;pointer-events:none" fill="none" stroke="${C.INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
<rect x="${x0}" y="${y0}" width="${W}" height="${W}" fill="${FLOOR}" stroke="none"/>
<g stroke="none">${bush}</g>
<circle cx="${cx(p.goal)}" cy="${cy(p.goal)}" r="${s * .36}" fill="#fff" stroke="none"/>
<g data-el="trail"></g>
<path d="${wall}" stroke-width="14"/><path d="${wall}" stroke="${C.LEAF}" stroke-width="8"/><path d="${wall}" stroke="#7DBF7A" stroke-width="3" stroke-dasharray="1 15"/>
${p.door >= 0 ? at(p.door, `<path d="M-30 36 V-8 a30 30 0 0 1 60 0 V36 Z" fill="${C.WOOD}"/><g data-el="doorshut"><path d="M-10 -31 V36 M10 -31 V36" stroke="#7A4A2A"/><rect x="-13" y="-4" width="26" height="22" rx="5" fill="${C.HONEY}"/><path d="M-7 -4 v-6 a7 7 0 0 1 14 0 v6"/><circle cx="0" cy="7" r="3.5" fill="${C.INK}" stroke="none"/></g><path data-el="dooropen" d="M-20 36 V-6 a20 20 0 0 1 40 0 V36 Z" fill="${FLOOR}" style="display:none"/>`) : ''}
${p.key >= 0 ? at(p.key, keyArt, 'data-el="key"') : ''}
</svg>`;
    const $ = name => el.querySelector(`[data-el="${name}"]`);

    // 미로 둘레까지 넓게 받는 터치 판. 칸 버튼 아래에 깐다
    const pad = h(`<div aria-hidden="true" style="position:absolute;left:-338px;top:112px;width:1700px;height:436px"></div>`);
    pad.addEventListener('click', steer); el.append(pad);
    const cells = Array.from({ length: n * n }, (_, c) => {
      const x = c % n, y = (c - x) / n;
      const what = c === p.goal ? ', 도토리' : c === p.key ? ', 열쇠' : c === p.door ? ', 문' : !p.open[c] ? ', 덤불' : c === p.start ? ', 출발' : '';
      const b = h(`<button aria-label="${y + 1}째 줄 ${x + 1}째 칸${what}" data-c="${c}" data-w="${p.open[c]}" style="position:absolute;left:${x0 + x * s}px;top:${y0 + y * s}px;width:${s}px;height:${s}px;background:transparent;border:0;border-radius:${Math.round(s * .24)}px;padding:0;display:flex;align-items:center;justify-content:center"></button>`);
      b.addEventListener('click', e => { if (e.detail && !hinted.includes(b)) steer(e); else { last = { x: e.clientX, y: e.clientY, t: e.timeStamp, d: null }; tap(c); } });   // 키보드로 누르거나 힌트 별을 누르면 그 칸으로
      el.append(b); return b;
    });
    const aw = Math.round(s * .6);
    el.append(h(`<div class="abs" style="left:${cx(p.goal) - aw / 2}px;top:${cy(p.goal) - aw / 2}px;width:${aw}px;height:${aw}px;pointer-events:none">${art.acorn(aw)}</div>`));
    const bw = Math.round(s * .68), bh = Math.round(bw * 140 / 124);
    const bori = h(`<div class="abs" data-el="bori" style="width:${bw}px;height:${bh}px;pointer-events:none;transition:left .18s,top .18s">${art.bori(bw)}<svg data-el="held" aria-hidden="true" width="${Math.round(bw * .6)}" viewBox="-32 -17 66 34" style="position:absolute;right:${-Math.round(bw * .3)}px;bottom:0;display:none" fill="none" stroke="${C.INK}" stroke-width="3.5" stroke-linejoin="round">${keyArt.replace(FLOOR, '#fff')}</svg></div>`);
    el.append(bori);
    const arrows = h(`<svg aria-hidden="true" width="1024" height="768" viewBox="0 0 1024 768" style="position:absolute;left:0;top:0;pointer-events:none" stroke="${C.INK}" stroke-width="3" stroke-linejoin="round"></svg>`);
    el.append(arrows);
    const again = h(`<button class="btn honey abs" data-el="again" aria-label="처음부터 다시 하기" style="left:676px;top:616px">${art.svgIcon('M4 12a8 8 0 1 0 3-6.2M4 4v5h5', 32)} 처음부터</button>`);
    el.append(again);

    function draw() {
      const lw = Math.round(s * .2), pts = path.map(c => `${cx(c)},${cy(c)}`).join(' ');
      $('trail').innerHTML = path.map(c => `<rect x="${cx(c) - s / 2 + 7}" y="${cy(c) - s / 2 + 7}" width="${s - 14}" height="${s - 14}" rx="${s * .16}" fill="#FFE2A0" stroke="none"/>`).join('') +
        (path.length > 1 ? `<polyline points="${pts}" stroke-width="${lw + 7}"/><polyline points="${pts}" stroke="${C.HONEY}" stroke-width="${lw}"/>` : '');
      const cur = path[path.length - 1];
      bori.style.left = `${cx(cur) - bw / 2}px`; bori.style.top = `${cy(cur) - bh / 2 - 2}px`;
      arrows.innerHTML = cur === p.goal ? '' : DIRS.filter(d => p.open[cur] & d[2]).map(([dx, dy]) => `<g transform="translate(${cx(cur) + dx * s * .56} ${cy(cur) + dy * s * .56}) rotate(${Math.atan2(dy, dx) * 180 / Math.PI}) scale(${s / 82})"><circle r="16" fill="#fff"/><path d="M-5 -8 L9 0 L-5 8 Z" fill="${C.BERRY}"/></g>`).join('');
      if (p.key >= 0) { $('key').style.display = hasKey ? 'none' : ''; $('held').style.display = hasKey ? '' : 'none'; }
      if (p.door >= 0) { $('doorshut').style.display = doorOpen ? 'none' : ''; $('dooropen').style.display = doorOpen ? '' : 'none'; }
    }
    function clearHint() { hinted.forEach(b => { b.classList.remove('pulse'); b.style.background = 'transparent'; b.innerHTML = ''; }); hinted = []; }
    function shake() { bori.classList.remove('wiggle'); void bori.offsetWidth; bori.classList.add('wiggle'); }
    // 같은 줄로 곧게 뚫린 길 끝의 칸을 눌렀으면 그 사이 칸들을 돌려준다 (작은 칸을 하나하나 누르지 않아도 되게). 아니면 null
    function straight(cur, c) {
      const dx = Math.sign(c % n - cur % n), dy = Math.sign(Math.floor(c / n) - Math.floor(cur / n));
      if ((dx !== 0) === (dy !== 0)) return null;
      const bit = DIRS.find(d => d[0] === dx && d[1] === dy)[2], out = [];
      for (let t = cur; t !== c;) { if (!(p.open[t] & bit)) return null; t += dx + dy * n; out.push(t); }
      return out;
    }
    // 누른 곳이 보리의 어느 쪽인지 보고, 뚫린 쪽 가운데 가장 가까운 쪽으로 간다
    function steer(e) {
      if (api.solved) return;
      const b = pad.getBoundingClientRect(), z = b.width / 1700, cur = path[path.length - 1], from = path[path.length - 2];
      const dx = (e.clientX - b.left) / z - 338 - cx(cur), dy = (e.clientY - b.top) / z + 112 - cy(cur), len = Math.hypot(dx, dy);
      if (len < s * .3) return;   // 보리를 눌렀다
      const score = q => q.near - (cur + q.d[0] + q.d[1] * n === from ? .15 : 0);   // 대각선으로 애매하게 눌렀으면 온 쪽보다 앞으로
      const [go] = DIRS.filter(d => p.open[cur] & d[2]).map(d => ({ d, near: (d[0] * dx + d[1] * dy) / len })).sort((a, b) => score(b) - score(a));
      // 같은 자리를 빠르게 두 번 눌렀는데 보리가 이미 지나쳐 다른 쪽이 됐으면 넘긴다 (방금 간 길을 되돌아가지 않게)
      const twice = last && e.timeStamp - last.t < 500 && Math.hypot(e.clientX - last.x, e.clientY - last.y) < s * z * .5;
      if (twice && (go.d !== last.d || go.near < .5)) return;
      clearHint();
      if (go.near < .5) { shake(); api.say('거긴 막혔어. 화살표가 있는 쪽을 눌러 봐!'); return; }
      last = { x: e.clientX, y: e.clientY, t: e.timeStamp, d: go.d };
      run(go.d);
    }
    function run([dx, dy, bit]) {   // 꺾이는 곳, 갈림길, 막다른 길, 열쇠, 문, 도토리에서 멈춘다
      for (;;) {
        const c = path[path.length - 1] + dx + dy * n;
        if (step(c) === false || api.solved) return;
        if (c === p.key || c === p.door || degree(p.open[c]) !== 2 || !(p.open[c] & bit)) return;
      }
    }
    function tap(c) {
      if (api.solved) return;
      const far = hinted.indexOf(cells[c]) > 0 ? hinted.map(b => +b.dataset.c) : null;   // 힌트의 두 번째 별을 바로 눌렀으면 별을 따라 두 칸 간다
      clearHint();
      const cur = path[path.length - 1]; if (c === cur) return;
      if (far) { for (const t of far) { if (api.solved || step(t) === false) break; } return; }
      const back = path.indexOf(c);
      if (back >= 0) { path.length = back + 1; draw(); return; }   // 지나온 칸: 거기까지 되돌아간다
      const q = nbrs(n, cur).find(q => q.c === c);
      if (!q) {
        const run = straight(cur, c);
        if (run) { for (const t of run) { if (api.solved || step(t) === false) break; } return; }
        shake(); api.say('한 칸씩 가야 해. 보리 바로 옆 칸을 눌러 봐!'); return;
      }
      step(c);
    }
    function step(c) {   // 옆 칸으로 한 칸. 막혀서 못 갔으면 false
      const cur = path[path.length - 1], back = path.indexOf(c);
      if (back >= 0) { path.length = back + 1; draw(); return true; }
      const q = nbrs(n, cur).find(q => q.c === c);
      if (!(p.open[cur] & q.bit)) { shake(); api.say(p.open[c] ? '덤불 벽이 막고 있어. 뚫린 쪽으로 가 볼까?' : '거긴 덤불이 빽빽해. 길이 난 칸을 찾아봐!'); return false; }
      if (c === p.door && !hasKey) { shake(); api.say('문이 잠겨 있어! 열쇠를 먼저 주워 오자.'); return false; }
      path.push(c);
      if (c === p.key && !hasKey) { hasKey = true; draw(); api.say('열쇠를 주웠어! 이제 문을 열러 가자.'); return; }
      if (c === p.door && !doorOpen) { doorOpen = true; draw(); api.say('철컥! 문이 열렸어.'); return; }
      draw();
      if (c === p.goal) { again.disabled = true; api.correct('도착! 보리가 도토리를 찾았어!'); return; }
      if (degree(p.open[c]) === 1 && c !== p.key) api.say('막다른 길이네! 화살표 쪽으로 돌아가자.');
    }
    again.addEventListener('click', () => {
      if (api.solved) return;
      clearHint(); path = [p.start]; hasKey = false; doorOpen = false; draw(); api.say('처음부터 다시 가 보자!');
    });
    // 담이 힌트: 지금 자리에서 가야 할 다음 칸 한두 개에 별을 띄우고 반짝인다
    api.setHint(() => {
      clearHint();
      const route = solve(p, path[path.length - 1], hasKey); if (!route) return;
      hinted = route.slice(1, 3).map((c, i) => {
        const b = cells[c]; b.style.background = i ? 'rgba(255,200,87,.45)' : 'rgba(255,200,87,.85)'; b.classList.add('pulse');
        b.innerHTML = art.shape('star', i ? '#fff' : C.BERRY, Math.round(s * (i ? .34 : .46))); return b;
      });
      api.say(path.includes(route[1]) ? (path[path.length - 1] === p.key ? '열쇠를 주웠으니 별이 뜬 칸으로 돌아가자!' : '이쪽은 길이 없어. 별이 뜬 칸으로 돌아가자!') : p.key >= 0 && !hasKey ? '열쇠부터 줍자. 별이 뜬 칸을 눌러 봐!' : '별이 뜬 칸을 눌러 봐!');
    });
    draw();
    api.say(p.key >= 0 ? '열쇠를 줍고 문을 지나 도토리까지 가자!' : '보리를 도토리까지 데려다 줘! 화살표 쪽을 눌러 봐.');
  },
};
