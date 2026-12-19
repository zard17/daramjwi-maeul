// 4칸 그림 스도쿠 (칙칙 기차역) — 가로줄·세로줄(4×4는 굵은 상자도)에 같은 그림이 한 번씩만 오게 빈칸을 채운다.
// 빈칸을 눌러 고르고, 아래 그림 버튼을 눌러 채운다. 모두 맞게 채우면 정답.
// 단계: 1) 2×2, 빈칸 1  2) 3×3, 빈칸 2  3) 3×3, 빈칸 4  4) 4×4 (2×2 상자 규칙), 빈칸 4  5) 4×4, 빈칸 6~7
// 생성: 완성판을 섞어 만든 뒤 빈칸을 뚫고, (가) "그 칸에 올 수 있는 그림이 하나뿐"인 칸만 차례로 채워 끝까지 풀리는지
// (찍기 없이 풀림), (나) 풀이기로 세어 해가 정확히 1개인지 확인한 것만 낸다.
import * as art from '../art.js';
import { h, josa } from '../ui.js';
const { C } = art;

const SYMS = ['apple', 'acorn', 'flower', 'star'];
const NAMES = { apple: '사과', acorn: '도토리', flower: '꽃', star: '별' };
const pic = (k, w) => k === 'star' ? art.shape('star', C.HONEY, w) : art.THINGS[k](w);
const SPEC = { 1: [2, 1, 1], 2: [3, 2, 2], 3: [3, 4, 4], 4: [4, 4, 4], 5: [4, 6, 7] };   // [크기, 빈칸 최소, 최대]

// --- 논리 (g: 길이 n*n 배열, -1 = 빈칸) ---
export function peers(n, i) {                // 같은 가로줄·세로줄·(4×4면) 상자에 있는 다른 칸
  const r = Math.floor(i / n), c = i % n, out = [];
  for (let j = 0; j < n * n; j++) {
    if (j === i) continue; const r2 = Math.floor(j / n), c2 = j % n;
    if (r2 === r || c2 === c || (n === 4 && (r2 >> 1) === (r >> 1) && (c2 >> 1) === (c >> 1))) out.push(j);
  }
  return out;
}
export const cands = (g, n, i) => { const used = new Set(peers(n, i).map(j => g[j])); return Array.from({ length: n }, (_, v) => v).filter(v => !used.has(v)); };
export const single = (g, n) => g.findIndex((v, i) => v < 0 && cands(g, n, i).length === 1);   // 지금 바로 정해지는 칸 (없으면 -1)
export function logicSolvable(g0, n) { const g = [...g0]; for (let i; (i = single(g, n)) >= 0;) g[i] = cands(g, n, i)[0]; return !g.includes(-1); }
export function countSolutions(g0, n, limit = 2) {
  const g = [...g0]; let count = 0;
  (function go() { const i = g.indexOf(-1); if (i < 0) { count++; return; } for (const v of cands(g, n, i)) { g[i] = v; go(); g[i] = -1; if (count >= limit) return; } })();
  return count;
}
function solved(n, rng) {
  const perm = k => rng.shuffle(Array.from({ length: k }, (_, i) => i));
  let rows, cols, base;
  if (n === 4) {
    base = [[0, 1, 2, 3], [2, 3, 0, 1], [1, 0, 3, 2], [3, 2, 1, 0]];
    const order = () => perm(2).flatMap(b => perm(2).map(i => b * 2 + i));   // 띠 안에서, 띠끼리 섞는다
    rows = order(); cols = order();
  } else { base = Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => (r + c) % n)); rows = perm(n); cols = perm(n); }
  const sym = perm(n), flip = rng() < 0.5, g = [];
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) g.push(sym[flip ? base[cols[c]][rows[r]] : base[rows[r]][cols[c]]]);
  return g;
}

export default {
  id: 'sudoku', zone: 'pat', name: '4칸 그림 스도쿠',
  iconArt: `<rect x="5" y="5" width="38" height="38" rx="7" fill="${C.PAPER}"/><path d="M24 5 V43 M5 24 H43"/><circle cx="14.5" cy="14.5" r="5" fill="${C.BERRY}" stroke-width="2.5"/><circle cx="33.5" cy="33.5" r="5" fill="${C.BERRY}" stroke-width="2.5"/><path d="M33.5 8.5 L35.3 12.7 L39.8 13 L36.3 15.9 L37.4 20.3 L33.5 17.9 L29.6 20.3 L30.7 15.9 L27.2 13 L31.7 12.7 Z" fill="${C.HONEY}" stroke-width="2"/><text x="14.5" y="39" text-anchor="middle" font-size="15" fill="${C.INK}" stroke="none">?</text>`,
  key: p => [p.syms.join(''), p.sol.join(''), p.blanks.join('.')].join('|'),
  generate(stage, rng) {
    const [n, lo, hi] = SPEC[stage], syms = rng.shuffle(SYMS).slice(0, n);
    for (let t = 0; ; t++) {
      const sol = solved(n, rng), k = Math.max(1, rng.int(lo, hi) - Math.floor(t / 200));   // 못 찾으면(실제로는 없다) 빈칸을 줄인다
      const blanks = rng.shuffle(sol.map((_, i) => i)).slice(0, k).sort((a, b) => a - b), g = sol.map((v, i) => blanks.includes(i) ? -1 : v);
      if (logicSolvable(g, n) && countSolutions(g, n) === 1) return { n, syms, sol, blanks };
    }
  },
  mount(el, p, api) {
    const { n, syms } = p, timers = [], box = n === 4;
    const g = p.sol.map((v, i) => p.blanks.includes(i) ? -1 : v);
    const S = { 2: 150, 3: 120, 4: 90 }[n], GAP = 8, at = k => 12 + k * (S + GAP) + (box && k >= 2 ? 10 : 0), T = at(n - 1) + S + 12;
    const X0 = Math.round(512 - T / 2) - 4, Y0 = Math.round(325 - T / 2) - 4, P = Math.round(S * .7);
    const nm = v => NAMES[syms[v]], where = i => `${Math.floor(i / n) + 1}째 줄 ${i % n + 1}째 칸`;
    let sel = -1, done = false, told = false, undo = null, putAt = 0, putBtn = null, hinted = -1, hintAt = 0;   // undo = 막힌 칸이 생겼을 때 틀린 그림을 도로 빼는 예약

    const tint = `<div style="position:absolute;border-radius:16px;background:rgba(255,246,229,.5);`;
    el.innerHTML = art.wide(art.band('#CFEAF5') + art.cloud(-240, 150, .9) + art.cloud(90, 132, .7) + art.cloud(1130, 140) + art.hill('M0 430 Q260 370 540 420 T1024 400', '#A9D58A') + art.trees([[-110, 410, 1.3], [-270, 440, 1], [150, 420, 1.1], [880, 400, 1.2], [1120, 380, 1.3], [1280, 430, 1]]) + art.band('#8CC66B', 548) + art.hline(548, C.INK, 4)) +
      `<div class="abs" data-el="board" style="left:${X0}px;top:${Y0}px;width:${T + 8}px;height:${T + 8}px;box-sizing:border-box;background:${C.WOOD};border:4px solid ${C.INK};border-radius:26px;box-shadow:0 6px 0 rgba(59,42,32,.2)">` +
      (box ? [0, 1, 2, 3].map(b => `${tint}left:${at((b % 2) * 2) - 6}px;top:${at(b >> 1 << 1) - 6}px;width:${2 * S + GAP + 12}px;height:${2 * S + GAP + 12}px;${(b % 3) ? 'background:rgba(59,42,32,.22)' : ''}"></div>`).join('') : '') +
      g.map((v, i) => {
        const pos = `position:absolute;left:${at(i % n)}px;top:${at(Math.floor(i / n))}px;width:${S}px;height:${S}px;box-sizing:border-box;border-radius:${Math.round(S * .17)}px;display:flex;align-items:center;justify-content:center;padding:0;`;
        return v >= 0 ? `<div data-cell="${i}" role="img" aria-label="${where(i)}, ${nm(v)}" style="${pos}border:3px solid ${C.INK};background:${C.PAPER}">${pic(syms[v], P)}</div>`
          : `<button data-cell="${i}" aria-label="${where(i)}, 빈칸" style="${pos}border:4px dashed ${C.INK};background:#fff;font-size:${Math.round(S * .5)}px;line-height:1">?</button>`;
      }).join('') + `<div data-el="marks" style="position:absolute;inset:0;pointer-events:none"></div></div>` +
      `<div class="choices" style="gap:${n === 4 ? 16 : 18}px">${syms.map((k, v) => `<button class="choice" data-pick="${v}" aria-label="${NAMES[k]}" style="width:${n === 4 ? 108 : 148}px">${pic(k, n === 4 ? 74 : 84)}</button>`).join('')}</div>`;
    const $cell = i => el.querySelector(`[data-cell="${i}"]`), marks = el.querySelector('[data-el="marks"]');
    const misc = [];   // clearMarks가 지우지 않는 타이머
    const anim = (node, cls) => {          // 반짝이는(pulse) 중이면 잠깐 멈추고 흔든 뒤 다시 반짝인다 (animation이 겹치면 하나만 보인다)
      if (node.classList.contains('pulse')) { node.classList.remove('pulse'); misc.push(setTimeout(cue, 450)); }
      node.classList.remove('pop', 'wiggle'); void node.offsetWidth; node.classList.add(cls);
    };
    const ring = (x, y, w, hh, color) => marks.append(h(`<div class="pop" style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${hh}px;box-sizing:border-box;border:6px solid ${color};border-radius:20px"></div>`));
    function clearMarks() { timers.splice(0).forEach(clearTimeout); marks.innerHTML = ''; el.querySelectorAll('[data-cell]').forEach(d => { d.style.boxShadow = ''; }); el.querySelectorAll('[data-pick]').forEach(b => { b.style.outline = ''; }); }
    function paint(i) {                      // 아이가 채우는 칸을 지금 상태대로 다시 그린다
      const b = $cell(i), v = g[i], on = i === sel;
      b.innerHTML = v >= 0 ? pic(syms[v], P) : '?';
      b.style.border = `4px ${v >= 0 ? 'solid' : 'dashed'} ${C.INK}`; b.style.background = on ? '#FFE08A' : v >= 0 ? '#FFF3C4' : '#fff';
      b.style.outline = on ? `6px solid ${C.HONEY}` : ''; b.style.outlineOffset = '1px'; b.style.zIndex = on ? 2 : '';
      b.setAttribute('aria-label', `${where(i)}, ${v >= 0 ? nm(v) : '빈칸'}`); b.setAttribute('aria-pressed', on);
    }
    const empties = () => p.blanks.filter(i => g[i] < 0);
    // 눌러야 할 곳을 반짝임으로 알려 준다: 고른 칸이 없으면 빈칸들이, 칸을 골랐으면 아래 그림 버튼들이 반짝인다
    function cue() {
      p.blanks.forEach(i => $cell(i).classList.toggle('pulse', !done && sel < 0 && g[i] < 0));
      el.querySelectorAll('[data-pick]').forEach(b => b.classList.toggle('pulse', !done && sel >= 0));
    }
    function select(i) { const old = sel; sel = i; if (old >= 0) paint(old); if (i >= 0) paint(i); cue(); }
    // 예약된 되돌리기가 있으면 기다리지 않고 바로 한다 (0.5초 안에 다른 곳을 눌러도 틀린 그림이 남지 않게)
    function flush() { if (!undo) return; clearTimeout(undo.t); const fn = undo.fn; undo = null; fn(); }

    p.blanks.forEach(i => $cell(i).addEventListener('click', () => { if (done) return; putBtn = null; flush(); clearMarks(); select(i); if (!told) { told = true; api.say('이제 아래에서 알맞은 그림을 골라 봐!'); } }));
    el.querySelectorAll('[data-pick]').forEach(btn => btn.addEventListener('click', () => {
      if (done || (btn === putBtn && performance.now() - putAt < 350)) return;   // 그림을 넣자마자 같은 버튼에 이어진 탭(더블 탭)은 무시: 자동으로 골라진 다음 칸에 같은 그림이 또 들어가 오답이 되지 않게
      const v = +btn.dataset.pick; flush(); clearMarks();
      if (sel < 0) { api.say('먼저 채울 빈칸을 눌러 봐!'); empties().forEach(i => anim($cell(i), 'pop')); return; }
      const i = sel, clash = peers(n, i).filter(j => g[j] === v);
      if (clash.length) {                    // 같은 줄에 벌써 있는 그림: 겹치는 그림과 함께 흔들린다
        anim(btn, 'wiggle'); anim($cell(i), 'wiggle');
        clash.forEach(j => { anim($cell(j), 'wiggle'); $cell(j).style.boxShadow = `0 0 0 6px ${C.BERRY}`; });
        timers.push(setTimeout(() => clash.forEach(j => { $cell(j).style.boxShadow = ''; }), 1600));
        api.wrong(`괜찮아! 같은 줄에 ${josa(nm(v), '이', '가')} 벌써 있어. 다른 그림은?`);
        return;
      }
      g[i] = v; putAt = performance.now(); putBtn = btn; paint(i); anim($cell(i), 'pop');
      const left = empties();
      if (!left.length) {                    // 겹침 없이 다 찼으면 그것이 하나뿐인 해다
        done = true; select(-1); cue(); el.querySelectorAll('[data-pick]').forEach(b => { b.disabled = true; });
        p.blanks.forEach(j => { $cell(j).style.background = C.PAPER; });
        api.correct('맞아! 줄마다 그림이 한 번씩 들어갔어!'); return;
      }
      if (left.some(j => cands(g, n, j).length === 0)) {   // 겹치지는 않지만 틀린 자리에 놓아 막힌 경우: 틀린 그림을 다시 뺀다
        const bad = p.blanks.filter(j => g[j] >= 0 && g[j] !== p.sol[j]);
        const fn = () => { bad.forEach(j => { g[j] = -1; paint(j); anim($cell(j), 'wiggle'); }); select(bad[0]); };
        undo = { fn, t: setTimeout(() => { undo = null; fn(); }, 500) };
        api.wrong('괜찮아! 넣을 그림이 없는 칸이 생겼어. 이 칸을 다시 해 보자!');
        return;
      }
      select(left.length === 1 ? left[0] : -1);
    }));

    // 담이 힌트: (틀리게 놓인 칸이 있으면 그 칸부터 비우고) 지금 바로 정해지는 칸 하나와 그 가로줄·세로줄·상자를 반짝인다
    api.setHint(() => {
      if (done) return; flush(); clearMarks();
      const bad = p.blanks.filter(j => g[j] >= 0 && g[j] !== p.sol[j]);
      if (bad.length) { bad.forEach(j => { g[j] = -1; paint(j); anim($cell(j), 'wiggle'); }); select(bad[0]); api.say('이 칸은 다시 해 보자. 줄에 없는 그림을 찾아봐!'); return; }
      const i = single(g, n); if (i < 0) return;
      const r = Math.floor(i / n), c = i % n, full = at(n - 1) + S - 12;
      select(i);
      ring(6, at(r) - 6, full + 12, S + 12, C.BERRY);
      timers.push(setTimeout(() => ring(at(c) - 6, 6, S + 12, full + 12, C.FOREST), 700));
      if (box) timers.push(setTimeout(() => ring(at(c >> 1 << 1) - 6, at(r >> 1 << 1) - 6, 2 * S + GAP + 12, 2 * S + GAP + 12, C.HONEY), 1400));
      const blink = () => anim($cell(i), 'pop'); blink(); timers.push(setTimeout(blink, 1100), setTimeout(blink, 2200));
      if (i === hinted && performance.now() - hintAt > 1200) {   // 같은 칸에서 힌트를 또 누르면(더블 탭 말고) 들어갈 그림까지 알려 준다
        const b = el.querySelector(`[data-pick="${p.sol[i]}"]`); b.style.outline = `7px solid ${C.BERRY}`; b.style.outlineOffset = '3px'; anim(b, 'pop');
        api.say(`노란 칸에는 ${josa(nm(p.sol[i]), '이', '가')} 들어가! 눌러 봐.`); return;
      }
      hinted = i; hintAt = performance.now();
      api.say(`노란 칸을 봐! 줄${box ? '과 상자' : ''}에 없는 그림은 하나뿐이야.`);
    });

    api.say(`${box ? '줄과 상자마다' : '줄마다'} 같은 그림은 한 번씩만! ${p.blanks.length === 1 ? '그림을 골라 봐.' : '빈칸을 눌러 봐.'}`);
    if (p.blanks.length === 1) select(p.blanks[0]); else cue();
    return () => { timers.forEach(clearTimeout); misc.forEach(clearTimeout); if (undo) clearTimeout(undo.t); };
  },
};
