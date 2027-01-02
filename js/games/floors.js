// 층 세기 — 쌓기나무 탑이 몇 층인지, 어느 층에 블록이 몇 개 있는지 센다.
// 단계: 1) 탑 하나, 몇 층일까 (1~6층, 바로 앞과 같은 층수는 잇달아 내지 않는다)  2) 탑 세 개 가운데 가장 높은/낮은 탑 누르기 (1~5층, 높이 모두 다름)
//       3) 계단 모양 한 줄, 층마다 색 띠: "N층에 있는 블록은 몇 개?" (모두 보임)
//       4) 색 띠 없음: "가장 높은 곳은 몇 층?"(4층까지) 또는 숨은 블록이 있는 모양에서 "1층 블록은 몇 개?"
//       5) 3층짜리 모양(숨은 블록이 있기도 함) 전체 개수 6~9개 — 층별로 세어 더하기
// ("몇 층에 블록이 가장 많을까?"는 쓰지 않는다: 떠 있는 블록이 없으면 답이 늘 1층이다.)
// 규칙: 떠 있는 블록 없음(위에 블록이 있으면 아래에도 있다), 기둥 맨 위 블록의 윗면은 온전히 보임,
//       블록 옆 빈칸에 안 보이는 블록이 더 숨을 자리가 없음 → 그림만 보고 답이 하나로 정해진다.
//       (1~3단계는 한 줄짜리라 블록이 모두 보인다. 4·5단계 모양에 이 검사를 한다.)
// 소리 없이도 알 수 있게: 2단계는 말풍선에 MAX/min, 나머지는 "1층 [?]개", "[?]층" 표시를 보여 주고, 묻는 층이나 꼭대기에 화살표와 표를 붙인다.
// 블록 [i, j, k]: i 오른쪽 앞, j 왼쪽 앞, k 위.
import * as art from '../art.js';
import { h, choices, COUNT_ADJ } from '../ui.js';
const { C } = art;

const G = 3, FACES = ['top', 'left', 'right'], NB = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const PAL = [['#FFE0A0', C.HONEY, '#D98A32'], ['#D6EEF9', C.SKY, '#4E9CC4']];
const LAYER = [['#FFE0A0', C.HONEY, '#D98A32'], ['#D6EEF9', C.SKY, '#4E9CC4'], ['#FFD9C6', C.APRI, '#D9794F'], ['#CFEBC4', '#8CC66B', C.LEAF], ['#EBD9F5', '#C9A3E0', '#9A6CB8'], ['#FFDCE5', '#F5A3B8', '#D9708C']];   // 6층까지 (1단계 탑)
const PLAIN = ['#fff', '#F6F2EA', '#E6DFD2'];   // 묻지 않는 층
const ORD = ['첫째', '둘째', '셋째'];

export const order = cubes => [...cubes].sort((p, q) => p[2] - q[2] || (p[0] + p[1]) - (q[0] + q[1]) || p[0] - q[0]);
export function visibility(cubes) {   // 블록마다 윗면·왼쪽 면·오른쪽 면이 세모 몇 개(0~2)만큼 보이는지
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
const has = (list, a, b) => list.some(c => c[0] === a && c[1] === b);
function footprint(rng, m) {
  const cells = [[rng.int(0, G - 1), rng.int(0, G - 1)]];
  while (cells.length < m) {
    const [i, j] = rng.pick(cells), [di, dj] = rng.pick(NB), ni = i + di, nj = j + dj;
    if (ni >= 0 && nj >= 0 && ni < G && nj < G && !has(cells, ni, nj)) cells.push([ni, nj]);
  }
  return cells;
}
function stack(cells, heights) { const cubes = []; cells.forEach(([i, j], n) => { for (let k = 0; k < heights[n]; k++) cubes.push([i, j, k]); }); return order(cubes); }
const isHidden = v => v.top + v.left + v.right === 0;
export const topsShow = (cubes, vis = visibility(cubes)) => cubes.every(([i, j, k], n) => cubes.some(c => c[0] === i && c[1] === j && c[2] === k + 1) || vis[n].top === 2);
export function noGhost(cubes) {   // 블록 옆 빈칸에 블록을 하나 더 놓아도 그림이 똑같으면 안 된다
  for (let i = -1; i <= G; i++) for (let j = -1; j <= G; j++) {
    if (has(cubes, i, j) || !NB.some(([di, dj]) => has(cubes, i + di, j + dj))) continue;
    const more = order([...cubes, [i, j, 0]]), at = more.findIndex(c => c[0] === i && c[1] === j);
    if (isHidden(visibility(more)[at])) return false;
  }
  return true;
}
// 숫자 보기 3개 (작은 수부터). 정답이 늘 가운데에 오지 않게, 정답보다 작은 보기를 몇 개 둘지(0~2)를 먼저 고른다.
// extra: 꼭 넣고 싶은 오답 (보이는 블록만 센 수 등, 정답보다 작다). 자리가 맞을 때만 들어간다.
function numOpts(n, extra, rng, max) {
  const below = rng.int(0, 2), set = new Set([n]), lows = [...extra.filter(v => v < n), n - 1, n - 2, n - 3], highs = [n + 1, n + 2, n + 3];
  for (const v of lows) if (set.size < 1 + below && v >= 1) set.add(v);
  for (const v of highs) if (set.size < 3 && v <= max) set.add(v);
  for (const v of lows) if (set.size < 3 && v >= 1) set.add(v);
  return [...set].sort((a, b) => a - b);
}

function genLayer(rng) {   // 3단계: 한 줄 계단. f층에 있는 블록 수 = 높이가 f 이상인 기둥 수
  for (;;) {
    const m = rng.int(3, 4), hs = Array.from({ length: m }, () => rng.int(1, 3)).sort((a, b) => a - b);
    if (hs[m - 1] < 2 || hs[0] === hs[m - 1]) continue;
    if (rng() < 0.5) hs.reverse();
    const along = rng() < 0.5, cubes = stack(hs.map((_, t) => along ? [t, 0] : [0, t]), hs);
    const floor = rng() < 0.75 ? rng.int(2, Math.max(...hs)) : 1, n = hs.filter(v => v >= floor).length;
    return { kind: 'layer', cubes, floor, hidden: 0, answer: n, options: numOpts(n, [], rng, 6) };
  }
}
function genTop(rng) {   // 4단계 ㄱ: 가장 높은 곳은 몇 층? 블록마다 한 면이 온전히 보이는 모양만
  const want = rng.int(2, 4);
  for (let t = 0; t < 4000; t++) {
    const cells = footprint(rng, rng.int(3, 4)), heights = cells.map(() => rng.int(1, want)), cubes = stack(cells, heights), vis = visibility(cubes);
    if (Math.max(...heights) !== want || cubes.length > 9 || new Set(heights).size < 2) continue;
    if (!vis.every(v => FACES.some(f => v[f] === 2)) || !topsShow(cubes, vis) || !noGhost(cubes)) continue;
    return { kind: 'top', cubes, hidden: 0, answer: want, options: numOpts(want, [], rng, 5) };
  }
  return { kind: 'top', cubes: stack([[0, 0], [1, 0], [0, 1]], [3, 1, 2]), hidden: 0, answer: 3, options: [2, 3, 4] };
}
function genHidden(rng, three) {   // 숨은 블록이 있는 모양. three: 3층짜리(5단계), 아니면 2층짜리(4단계 ㄴ)
  // 3층짜리: 규칙에 맞는 모양은 6개 48가지, 7개 80가지, 8개 24가지, 9개 8가지뿐이고 10개는 없다. 개수를 먼저 정해서 답이 6·7에 몰리지 않게 한다.
  const want = three ? rng.pick([6, 6, 6, 7, 7, 7, 8, 8, 8, 9, 9]) : 0, wantHidden = rng() < 0.6;
  for (let t = 0; t < 6000; t++) {
    let cells = footprint(rng, rng.int(3, 5)), heights = cells.map(() => rng.int(1, three ? 3 : 2)); const n = heights.reduce((s, v) => s + v, 0);
    if (three) { cells = [...cells].sort((p, q) => (p[0] + p[1]) - (q[0] + q[1])); heights.sort((p, q) => q - p); }   // 높은 기둥을 뒤로: 윗면이 가려지지 않는 모양이 훨씬 자주 나온다
    if (Math.max(...heights) !== (three ? 3 : 2) || (three && (n < 6 || n > 9 || (t < 4000 && n !== want)))) continue;   // 값싼 검사 먼저
    const cubes = stack(cells, heights), vis = visibility(cubes), hidden = vis.filter(isHidden).length;
    if (!topsShow(cubes, vis) || !noGhost(cubes)) continue;
    if (three) { if (t < 2000 && (hidden > 0) !== wantHidden) continue; return { kind: 'total', cubes, hidden, answer: n, options: numOpts(n, hidden ? [n - hidden] : [], rng, 20) }; }
    if (hidden < 1 || n > 8) continue;
    return { kind: 'layer', cubes, floor: 1, hidden, answer: cells.length, options: numOpts(cells.length, [cells.length - hidden], rng, 9) };
  }
  return three ? { kind: 'total', cubes: stack([[0, 0], [1, 0], [0, 1]], [3, 2, 1]), hidden: 0, answer: 6, options: [5, 6, 7] }
    : { kind: 'layer', cubes: stack([[0, 0], [1, 0], [0, 1], [1, 1]], [2, 1, 1, 1]), floor: 1, hidden: 1, answer: 4, options: [3, 4, 5] };
}

const tops = [];   // 화면에 실제로 나온 최근 1단계 문제 네 개의 답 (mount에서 적는다). 엔진이 generate를 여러 번 불러도 흔들리지 않는다
const note = p => { tops.push(p.single ? p.answer : 0); if (tops.length > 4) tops.shift(); };
const tower = n => Array.from({ length: n }, (_, k) => [0, 0, k]);
const BG = () => art.wide(art.band('#CFEAF5') + art.cloud(-290, 120) + art.cloud(1170, 150, .9) + art.cloud(150, 136, .7) + art.hill('M0 330 Q512 190 1024 330', '#A9D58A', 400, 400) + art.hill('M0 560 Q300 520 600 550 T1024 535', '#8CC66B') + art.trees([[70, 350, 1.2], [960, 340, 1.3], [-80, 430, 1], [-230, 420, 1.4], [1110, 420, 1.1], [1260, 430, 1.4]]));
const pill = (x, y, text, on) => `<g><rect x="${x - 34}" y="${y - 20}" width="68" height="40" rx="18" fill="${on ? C.HONEY : '#fff'}" stroke-width="3"/><text x="${x}" y="${y + 9}" text-anchor="middle" font-size="24" fill="${C.INK}" stroke="none">${text}</text></g>`;

export default {
  id: 'floors', zone: 'blk', name: '층 세기',
  iconArt: `<path d="M4 43 H44"/><rect x="14" y="31" width="20" height="12" fill="${C.HONEY}"/><rect x="14" y="19" width="20" height="12" fill="${C.SKY}"/><rect x="14" y="7" width="20" height="12" fill="${C.APRI}"/><path d="M40 36 V12 M36 17 L40 11 L44 17" stroke="${C.BERRY}"/>`,
  // 그림은 가운데로 맞춰 그리므로, 자리만 옮긴 쌓기나무는 같은 문제다
  key(p) { if (p.kind === 'pick') return `pick ${p.want} ${p.towers.join('')}`; const mi = Math.min(...p.cubes.map(c => c[0])), mj = Math.min(...p.cubes.map(c => c[1])); return `${p.kind} ${p.floor || 0} ${JSON.stringify(p.cubes.map(c => [c[0] - mi, c[1] - mj, c[2]]))}`; },
  generate(stage, rng) {
    if (stage <= 1) { const n = rng.pick([1, 2, 3, 4, 5, 6].filter(v => !tops.includes(v))); return { stage, kind: 'top', single: true, cubes: tower(n), hidden: 0, answer: n, options: numOpts(n, [], rng, 7) }; }
    if (stage === 2) { const towers = rng.shuffle([1, 2, 3, 4, 5]).slice(0, 3), want = rng.pick(['high', 'low']); return { stage, kind: 'pick', towers, want, answer: towers.indexOf(want === 'high' ? Math.max(...towers) : Math.min(...towers)) }; }
    if (stage === 3) return { stage, banded: true, ...genLayer(rng) };
    if (stage === 4) return { stage, ...(rng() < 0.5 ? genTop(rng) : genHidden(rng, false)) };
    return { stage, ...genHidden(rng, true) };
  },
  _note: note,
  mount(el, p, api) {
    note(p);
    const timers = [], stop = () => { timers.forEach(clearTimeout); timers.length = 0; };
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));

    if (p.kind === 'pick') {
      // 탑 세 개: 탑을 직접 눌러 고른다
      const a = 56, Y0 = 366 - a, hi = p.want === 'high'; let done = false;
      el.innerHTML = BG();
      const btns = p.towers.map((n, t) => {
        const cubes = tower(n).map(c => art.isoCube(100, Y0 - c[2] * a, a, a / 2, a, ...PAL[c[2] % 2])).join('');
        const b = h(`<button aria-label="${ORD[t]} 탑" style="position:absolute;left:${132 + t * 280}px;top:126px;width:200px;height:408px;border-radius:36px;border:4px solid transparent;background:rgba(255,255,255,.28);padding:0">
<svg aria-hidden="true" width="200" height="400" viewBox="0 0 200 400" style="pointer-events:none;display:block" stroke="${C.INK}" stroke-width="4" stroke-linejoin="round"><ellipse cx="100" cy="${Y0 + a}" rx="84" ry="30" fill="rgba(59,42,32,.2)" stroke="none"/>${cubes}<g data-el="num"></g></svg></button>`);
        b.addEventListener('click', () => pick(t)); el.append(b); return b;
      });
      function pick(t) {
        if (done) return;
        const b = btns[t];
        if (t === p.answer) {
          done = true; b.style.borderColor = C.FOREST; b.style.borderWidth = '7px'; b.style.background = 'rgba(255,255,255,.8)'; b.classList.add('pop');
          api.correct(`맞아! ${p.towers[t]}층, 가장 ${hi ? '높은' : '낮은'} 탑이야!`);
        } else {
          b.classList.remove('wiggle'); void b.offsetWidth; b.classList.add('wiggle'); b.style.opacity = '.55'; b.disabled = true;
          api.wrong(`괜찮아! 탑마다 몇 층인지 세어서 가장 ${hi ? '높은' : '낮은'} 탑을 찾아볼까?`);
        }
      }
      api.setHint(() => {   // 탑마다 아래부터 층 번호를 붙인다
        if (done) return;
        stop(); btns.forEach(b => { b.querySelector('[data-el="num"]').innerHTML = ''; });
        let at = 0;
        p.towers.forEach((n, t) => { for (let k = 0; k < n; k++) later(() => btns[t].querySelector('[data-el="num"]').insertAdjacentHTML('beforeend', `<g><circle cx="100" cy="${Y0 - k * a}" r="18" fill="#fff" stroke-width="3"/><text x="100" y="${Y0 + 8 - k * a}" text-anchor="middle" font-size="24" fill="${C.INK}" stroke="none">${k + 1}</text></g>`), 400 + at++ * 380); });
        api.say('탑마다 아래부터 세어 볼게. 일 층, 이 층…');
      });
      api.say(`가장 ${hi ? '높은' : '낮은'} 탑은 어느 것일까? 탑을 눌러 봐!`, { pic: art.maxMin(hi) });
      return stop;
    }

    // 쌓기나무 하나 + 숫자 보기
    const L = Math.max(...p.cubes.map(c => c[2])) + 1, ij = p.cubes.map(c => c[0] + c[1]), spanIJ = Math.max(...ij) - Math.min(...ij);
    const a = Math.min(56, Math.floor(404 / (L + (spanIJ + 2) / 2 + (L - 1) * .8))), b = a / 2, LIFT = Math.round(a * .8);
    const pts = p.cubes.map(([i, j, k]) => ({ i, j, k, x: (i - j) * a, y: (i + j) * b - k * a }));
    const layers = Array.from({ length: L }, (_, k) => k);
    const minX = Math.min(...pts.map(q => q.x)) - a, maxX = Math.max(...pts.map(q => q.x)) + a;
    const minY = Math.min(...pts.map(q => q.y)) - b - (L - 1) * LIFT, maxY = Math.max(...pts.map(q => q.y)) + b + a;
    const ox = Math.round((p.banded ? 470 : 512) - (minX + maxX) / 2), oy = Math.round(330 - (minY + maxY) / 2);
    const base = [...new Map(pts.map(q => [`${q.i},${q.j}`, q])).values()];
    const shadow = base.map(q => { const y = (q.i + q.j) * b + a + 8; return `<polygon points="${q.x},${y - b - 4} ${q.x + a + 8},${y} ${q.x},${y + b + 4} ${q.x - a - 8},${y}" fill="rgba(59,42,32,.2)" stroke="none"/>`; }).join('');
    const cubesOf = (k, band) => pts.filter(q => q.k === k).map(q => art.isoCube(q.x, q.y, a, b, a, ...(band ? LAYER[k] : p.kind === 'layer' ? (k === p.floor - 1 ? PAL[0] : PLAIN) : PAL[(q.i + q.j + q.k) % 2]))).join('');
    el.innerHTML = `${BG()}
<svg role="img" aria-label="쌓기나무로 쌓은 모양" width="1024" height="768" viewBox="0 0 1024 768" style="position:absolute;left:0;top:0;pointer-events:none" stroke="${C.INK}" stroke-width="4" stroke-linejoin="round"><g transform="translate(${ox} ${oy})">
${shadow}
${layers.map(k => `<g data-layer="${k}" style="transition:transform .5s,opacity .5s">${cubesOf(k, p.banded)}</g>`).join('')}
${layers.map(k => `<g data-badges="${k}" style="transition:transform .5s"></g>`).join('')}
</g><g data-el="legend"></g></svg>`;
    const layer = k => el.querySelector(`[data-layer="${k}"]`), badges = k => el.querySelector(`[data-badges="${k}"]`);
    // 층 색 안내: 작은 띠를 아래부터 쌓아 "1층, 2층…" (색만이 아니라 자리와 글자로도 알 수 있게)
    function legend() {
      const x = 850, y0 = 330 + (L * 52) / 2;
      el.querySelector('[data-el="legend"]').innerHTML = layers.map(k => { const y = y0 - (k + 1) * 52, on = p.kind === 'layer' && p.floor === k + 1; return `<g><rect x="${x - 62}" y="${y}" width="124" height="46" rx="12" fill="${LAYER[k][1]}" stroke-width="${on ? 6 : 3}"/><text x="${x}" y="${y + 32}" text-anchor="middle" font-size="26" fill="${C.INK}" stroke="none">${k + 1}층</text>${on ? `<path d="M${x - 104} ${y + 23} h22 m-10 -9 l10 9 l-10 9" fill="none" stroke="${C.BERRY}" stroke-width="5" stroke-linecap="round"/>` : ''}</g>`; }).join('');
    }
    // 무엇을 묻는지 가리키는 화살표와 표: 묻는 층 옆에 "1층", 가장 높은 꼭대기 옆에 "?층". 힌트가 나오면 층 색 안내로 바뀐다
    function tag() {
      const cands = p.kind === 'layer' ? [{ x: maxX, y: Math.max(...pts.filter(q => q.k === p.floor - 1).map(q => q.y)) + b + a - 36, d: 1 }]
        : pts.filter(q => q.k === L - 1).flatMap(q => [1, -1].map(d => ({ x: q.x + d * a, y: q.y + a * .2, d })));
      const clash = t => pts.filter(q => Math.abs(q.x - (t.x + t.d * 109)) < a + 89 && q.y + b + a > t.y - 32 && q.y - b < t.y + 32).length;   // 표가 블록을 가리는 수
      const t = cands.reduce((m, c) => (clash(c) < clash(m) ? c : m)), x = ox + t.x + t.d * 20, y = oy + t.y;
      el.querySelector('[data-el="legend"]').innerHTML = `<path transform="translate(${x + t.d * 26} ${y}) scale(${t.d} 1)" d="M24 -8 H2 V-18 L-22 0 L2 18 V8 H24Z" fill="${C.BERRY}"/><rect x="${x + t.d * 120 - 58}" y="${y - 32}" width="116" height="64" rx="16" fill="${C.HONEY}"/>${art.signText(p.kind === 'layer' ? `${p.floor}층` : '?층', x + t.d * 120, y + 15, 42)}`;
    }
    const band = () => { layers.forEach(k => { layer(k).innerHTML = cubesOf(k, true); }); legend(); };
    function spread(fade) {   // 층을 한 층씩 띄운다. fade(k) → 흐리게 할 층
      layers.forEach(k => { const t = `translate(0px, ${-k * LIFT}px)`; layer(k).style.transform = t; badges(k).style.transform = t; layer(k).style.opacity = fade(k) ? '.25' : '1'; badges(k).innerHTML = ''; });
    }
    const badge = (q, text) => `<g><circle cx="${q.x}" cy="${q.y}" r="${Math.min(19, a * .36)}" fill="#fff" stroke-width="3"/><text x="${q.x}" y="${q.y + 8}" text-anchor="middle" font-size="${Math.min(24, a * .46)}" fill="${C.INK}" stroke="none">${text}</text></g>`;
    if (p.banded) legend(); else if (p.kind !== 'total') tag();

    const ctl = choices(el, p.options.map(v => ({ value: v, html: String(v), label: `${v}` })), (v) => {
      if (v === p.answer) {
        ctl.mark(v, 'ok'); ctl.lock();
        api.correct(p.kind === 'top' ? `맞아! ${p.single ? '이 탑은' : '가장 높은 곳은'} ${v}층이야!` : p.kind === 'layer' ? `맞아! ${p.floor}층에 있는 블록은 ${COUNT_ADJ[v]} 개야!` : `맞아! 쌓기나무는 모두 ${COUNT_ADJ[v]} 개야!`);
      } else {
        ctl.mark(v, 'no');
        api.wrong(p.kind === 'top' ? '괜찮아! 아래부터 일 층, 이 층… 하고 세어 볼까?' : p.kind === 'layer' ? (p.hidden ? '괜찮아! 위에 블록이 있으면 밑에도 있어. 다시 세어 볼까?' : `괜찮아! ${p.floor}층 색 블록만 다시 세어 볼까?`) : '괜찮아! 1층, 2층, 3층을 따로 세어서 더해 볼까?');
      }
    });
    // 담이 힌트: 층마다 색을 칠하고 한 층씩 띄워서 보여 준다
    api.setHint(() => {
      if (api.solved) return;
      stop(); band();
      if (p.kind === 'top') {   // 가장 높은 기둥에 층 번호를 붙인다
        spread(() => false);
        const tall = pts.filter(q => q.k === L - 1)[0], col = pts.filter(q => q.i === tall.i && q.j === tall.j);
        col.forEach((q, n) => later(() => badges(q.k).insertAdjacentHTML('beforeend', badge(q, n + 1)), 700 + n * 500));
        api.say(p.single ? '층마다 색을 칠해서 띄워 볼게. 일 층, 이 층…' : '가장 높은 기둥을 아래부터 세어 볼게. 일 층, 이 층…');
      } else if (p.kind === 'layer') {   // 물어본 층만 또렷하게
        spread(k => k !== p.floor - 1);
        pts.filter(q => q.k === p.floor - 1).forEach((q, n) => later(() => badges(q.k).insertAdjacentHTML('beforeend', badge(q, n + 1)), 800 + n * 500));
        api.say(`${p.floor}층만 또렷하게 보여 줄게. 하나, 둘…`);
      } else {   // 층마다 따로 세기
        spread(() => false);
        let at = 0;
        layers.forEach(k => pts.filter(q => q.k === k).forEach((q, n) => later(() => badges(k).insertAdjacentHTML('beforeend', badge(q, n + 1)), 800 + at++ * 420)));
        api.say('층마다 띄워서 따로 세어 볼게. 다 세면 모두 더해 봐!');
      }
    });
    const pic = art.signPic(p.kind === 'top' ? art.signBlank(88) + art.signText('층', 208, 72, 60)
      : p.kind === 'layer' ? art.signText(`${p.floor}층`, 74, 72, 60) + art.signBlank(156) + art.signText('개', 272, 70, 52)
        : art.signBlank(88) + art.signText('개', 208, 72, 60));
    api.say(p.kind === 'top' ? (p.single ? '이 탑은 몇 층일까?' : '가장 높은 곳은 몇 층일까?') : p.kind === 'layer' ? (p.hidden ? '숨은 블록도 있어. 1층에 있는 블록은 몇 개일까?' : `${p.floor}층에 있는 블록은 몇 개일까?`) : '3층까지 쌓았어. 쌓기나무는 모두 몇 개일까?', { pic });
    return stop;
  },
};
