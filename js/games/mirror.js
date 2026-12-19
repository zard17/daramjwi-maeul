// 거울 완성 (모양 공방) — 거울선 한쪽의 칸 무늬를 보고, 건너편 빈 칸을 눌러 거울에 비친 것처럼 칠한다.
// 단계: 1) 2×2 반쪽, 칠할 칸 1~2개  2) 3×3 반쪽, 2~4개  3) 4×4 반쪽, 4~6개
//       4) 3×3 반쪽, 두 가지 색 (물감을 고르고 칠한다)  5) 위아래 대칭(거울선이 가로, 2×5 반쪽) 또는 4×4 두 색
// 칸을 누르면 칠해지고 다시 누르면 지워진다. 다 맞으면 저절로 정답. 틀린 칸을 칠해 보는 것은 탐색이라
// 바로 오답으로 세지 않고, 세 번째마다 한 번만 엔진에 알린다. 틀린 칸을 둔 채 가만히 있으면 그 칸이 살짝 흔들린다.
// 자리는 맞고 색만 다르면 골라야 할 물감이 반짝인다. 같은 칸을 0.3초 안에 두 번 누른 것은 한 번으로 친다.
import * as art from '../art.js';
import { h } from '../ui.js';
const { C } = art;

const PAINTS = [[C.BERRY, '빨강'], [C.SKY, '파랑'], [C.HONEY, '노랑'], [C.LEAF, '초록']];
const SPEC = {
  1: { rows: 2, cols: 2, k: [1, 2], colors: 1, axis: 'v' },
  2: { rows: 3, cols: 3, k: [2, 4], colors: 1, axis: 'v' },
  3: { rows: 4, cols: 4, k: [4, 6], colors: 1, axis: 'v' },
  4: { rows: 3, cols: 3, k: [3, 5], colors: 2, axis: 'v' },
  5: [{ rows: 2, cols: 5, k: [4, 6], colors: 1, axis: 'h' }, { rows: 4, cols: 4, k: [4, 6], colors: 2, axis: 'v' }],
};

// 거울선에 닿은 칸에서 시작해 이웃 칸으로 자라는 한 덩어리 (날개처럼 보이게)
function blob(rows, cols, k, axis, rng, free) {
  const g = Array.from({ length: rows }, () => Array(cols).fill(0));
  const start = free ? [rng.int(0, rows - 1), rng.int(0, cols - 1)] : axis === 'v' ? [rng.int(0, rows - 1), cols - 1] : [rows - 1, rng.int(0, cols - 1)];
  const cells = [start]; g[start[0]][start[1]] = 1;
  for (let guard = 0; cells.length < k && guard < 200; guard++) {
    const [r, c] = rng.pick(cells), [dr, dc] = rng.pick([[0, 1], [0, -1], [1, 0], [-1, 0]]);
    const nr = r + dr, nc = c + dc;
    if (nr < 0 || nc < 0 || nr >= rows || nc >= cols || g[nr][nc]) continue;
    g[nr][nc] = 1; cells.push([nr, nc]);
  }
  return { g, cells };
}
// 칠해야 할 쪽의 정답 (그 격자 자신의 줄·칸 좌표)
export function target(p) {
  return p.half.map((row, r) => row.map((_, c) => p.axis === 'v' ? p.half[r][p.cols - 1 - c] : p.half[p.rows - 1 - r][c]));
}
const mark = (v, s) => v === 2
  ? `<rect x="${s / 2 - s * .15}" y="${s / 2 - s * .15}" width="${s * .3}" height="${s * .3}" rx="3" transform="rotate(45 ${s / 2} ${s / 2})" fill="#fff" fill-opacity=".85" stroke="${C.INK}" stroke-width="3"/>`
  : `<circle cx="${s / 2}" cy="${s / 2}" r="${s * .15}" fill="#fff" fill-opacity=".85" stroke="${C.INK}" stroke-width="3"/>`;
const markSvg = (v, s) => `<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}" style="display:block;pointer-events:none">${mark(v, s)}</svg>`;

export default {
  id: 'mirror', zone: 'shape', name: '거울 완성',
  iconArt: `<rect x="6" y="9" width="12" height="12" rx="2" fill="${C.BERRY}"/><rect x="6" y="27" width="12" height="12" rx="2" fill="#fff"/><rect x="30" y="9" width="12" height="12" rx="2" fill="${C.BERRY}"/><rect x="30" y="27" width="12" height="12" rx="2" fill="#fff" stroke-dasharray="2 4"/><path d="M24 4v40" stroke="${C.SKY}" stroke-width="4" stroke-dasharray="1 7"/>`,
  generate(stage, rng) {
    const s = Array.isArray(SPEC[stage]) ? rng.pick(SPEC[stage]) : SPEC[stage];
    const k = rng.int(s.k[0], s.k[1]);
    const { g, cells } = blob(s.rows, s.cols, k, s.axis, rng, stage === 1);
    const paints = rng.shuffle([0, 1, 2, 3]).slice(0, s.colors);
    if (s.colors === 2) {   // 두 색이 모두 한 번은 나오게
      const two = rng.shuffle(cells); two.forEach(([r, c], i) => { g[r][c] = i === 0 ? 1 : i === 1 ? 2 : rng.int(1, 2); });
    }
    return { stage, axis: s.axis, rows: s.rows, cols: s.cols, half: g, paints };
  },
  key: p => p.axis + JSON.stringify(p.half),
  mount(el, p, api) {
    const timers = []; let dead = false, idle = 0, sel = 1, wrongPaints = 0, nags = 0;
    const later = (fn, ms) => { const t = setTimeout(() => { if (!dead) fn(); }, ms); timers.push(t); return t; };
    const V = p.axis === 'v', two = p.paints.length === 2, T = target(p);
    const S = V ? { 2: 124, 3: 108, 4: 92 }[p.cols] : 92, G = 30;
    const gw = p.cols * S, gh = p.rows * S;
    const tw = V ? gw * 2 + G : gw, th = V ? gh : gh * 2 + G;
    const x0 = 512 - tw / 2, y0 = 326 - th / 2;
    const fx = V ? x0 + gw + G : x0, fy = V ? y0 : y0 + gh + G;   // 칠할 격자의 왼쪽 위
    const color = v => PAINTS[p.paints[v - 1]][0], cname = v => PAINTS[p.paints[v - 1]][1];
    const state = T.map(row => row.map(() => 0));
    const cellCss = (x, y) => `position:absolute;left:${x + 3}px;top:${y + 3}px;width:${S - 6}px;height:${S - 6}px;border:4px solid ${C.INK};border-radius:14px;padding:0;display:flex;align-items:center;justify-content:center;`;

    el.innerHTML = `${art.wide(art.room('#F6E7D2', '#DDB888'))}
<div style="position:absolute;left:${x0 - 20}px;top:${y0 - 20}px;width:${tw + 40}px;height:${th + 40}px;background:${C.PAPER};border:4px solid ${C.INK};border-radius:30px;box-shadow:0 7px 0 rgba(59,42,32,.2)"></div>
${V ? '' : `<div style="position:absolute;left:${x0 - 16}px;top:${fy - G / 2}px;width:${tw + 32}px;height:${gh + G / 2 + 16}px;background:#CFEAF5;border-radius:0 0 26px 26px"></div>`}
<svg aria-hidden="true" style="position:absolute;left:0;top:0;pointer-events:none" width="1024" height="768"><path d="${V ? `M${x0 + gw + G / 2} ${y0 - 12} V${y0 + th + 12}` : `M${x0 - 12} ${y0 + gh + G / 2} H${x0 + tw + 12}`}" stroke="#4E9CC4" stroke-width="7" stroke-linecap="round" stroke-dasharray="2 16" fill="none"/></svg>`;
    // 보여 주는 쪽
    const src = p.half.map((row, r) => row.map((v, c) => {
      const d = h(`<div style="${cellCss(x0 + c * S, y0 + r * S)}background:${v ? color(v) : '#fff'}">${v ? markSvg(v, S - 14) : ''}</div>`);
      el.append(d); return d;
    }));
    const wrap = h(`<div role="group" aria-label="칠할 칸"></div>`); el.append(wrap);
    const cells = T.map((row, r) => row.map((_, c) => {
      const b = h(`<button style="${cellCss(fx + c * S, fy + r * S)}background:#FFFDF6;border-style:dashed"></button>`);
      b.addEventListener('click', () => tap(r, c)); wrap.append(b); return b;
    }));
    function draw(r, c) {
      const v = state[r][c], b = cells[r][c];
      b.style.background = v ? color(v) : '#FFFDF6'; b.style.borderStyle = v ? 'solid' : 'dashed';
      b.innerHTML = v ? markSvg(v, S - 14) : '';
      b.setAttribute('aria-label', `${r + 1}번째 줄 ${c + 1}번째 칸, ${v ? cname(v) : '비어 있음'}`);
      b.setAttribute('aria-pressed', v ? 'true' : 'false');
    }
    T.forEach((row, r) => row.forEach((_, c) => draw(r, c)));
    const wrongCells = () => { const w = []; state.forEach((row, r) => row.forEach((v, c) => { if (v && v !== T[r][c]) w.push([r, c]); })); return w; };
    const done = () => state.every((row, r) => row.every((v, c) => v === T[r][c]));
    function shake(b) { b.classList.remove('wiggle', 'pop'); void b.offsetWidth; b.classList.add('wiggle'); }
    function glow(node, ms = 3600) { node.classList.add('pulse'); node.style.outline = `7px solid ${C.HONEY}`; node.style.zIndex = 2; later(() => { node.classList.remove('pulse'); node.style.outline = ''; node.style.zIndex = ''; }, ms); }
    function arm() {   // 틀린 칸을 둔 채 가만히 있으면 그 칸을 흔들어 알려 준다
      clearTimeout(idle);
      idle = later(() => {
        const w = wrongCells(); if (api.solved || !w.length) return;
        w.forEach(([r, c]) => shake(cells[r][c]));
        const hue = w.find(([r, c]) => T[r][c]);   // 자리는 맞고 색만 다른 칸
        if (hue && w.every(([r, c]) => T[r][c])) { potHint(T[hue[0]][hue[1]]); api.say(`흔들리는 칸은 색이 달라. ${cname(T[hue[0]][hue[1]])} 물감으로 다시 칠해 봐!`); }
        else api.say(wrongPaints >= 3 ? '흔들리는 칸을 다시 눌러 지워 봐. 담이를 눌러도 돼!' : '흔들리는 칸은 거울이랑 달라. 다시 누르면 지워져!');
        if (++nags < 3) arm();   // 같은 말을 끝없이 되풀이하지 않는다 (칸을 누르면 다시 센다)
      }, 6500);
    }
    let lastTap = -1, lastAt = 0;
    function tap(r, c) {
      if (api.solved) return;
      const now = Date.now(), id = r * p.cols + c;
      if (id === lastTap && now - lastAt < 300) return;   // 서툰 손가락의 빠른 두 번 탭이 칠하자마자 지우지 않게
      lastTap = id; lastAt = now; nags = 0;
      const v = state[r][c] === sel ? 0 : sel; state[r][c] = v; draw(r, c);
      const b = cells[r][c]; b.classList.remove('wiggle', 'pop'); void b.offsetWidth; if (v) b.classList.add('pop');
      if (done()) return finish();
      if (v && v !== T[r][c]) {
        wrongPaints++;
        if (wrongPaints % 3 === 0) api.wrong(T[r][c] ? '괜찮아! 자리는 맞았어. 건너편 칸이 무슨 색인지 볼까?' : '괜찮아! 거울에서 몇 칸 떨어졌는지 세어 볼까?');
        else if (T[r][c]) api.say(`자리는 맞았어! 색이 달라. ${cname(T[r][c])} 물감을 눌러 봐.`);
        if (T[r][c]) potHint(T[r][c]);   // 색만 틀렸으면 골라야 할 물감을 반짝인다
      }
      arm();
    }
    function finish() {
      clearTimeout(idle); cells.flat().forEach(b => { b.disabled = true; b.style.opacity = 1; });
      if (V) {   // 거울선 위에 몸통과 더듬이가 나타나 나비가 된다
        const cx = x0 + gw + G / 2;
        el.append(h(`<svg aria-hidden="true" class="pop" style="position:absolute;left:${cx - 40}px;top:${y0 - 34}px;pointer-events:none;transform-origin:50% 50%" width="80" height="${gh + 50}" viewBox="0 0 80 ${gh + 50}" fill="none" stroke="${C.INK}" stroke-width="4" stroke-linecap="round"><path d="M36 40 Q28 14 12 10 M44 40 Q52 14 68 10"/><circle cx="12" cy="10" r="4" fill="${C.INK}"/><circle cx="68" cy="10" r="4" fill="${C.INK}"/><rect x="28" y="36" width="24" height="${gh}" rx="12" fill="${C.WOOD}"/><circle cx="35" cy="54" r="2.5" fill="${C.INK}"/><circle cx="45" cy="54" r="2.5" fill="${C.INK}"/><path d="M35 63 Q40 68 45 63"/></svg>`));
      }
      api.correct(V ? '우와, 거울에 비친 것처럼 똑같아! 나비가 됐네!' : '우와, 물에 비친 그림자가 똑같아졌어!');
    }
    // 물감 고르기 (두 색일 때만)
    let pots = [];
    if (two) {
      const box = h(`<div role="group" aria-label="물감 고르기" style="position:absolute;left:600px;top:586px;display:flex;gap:28px"></div>`);
      pots = [1, 2].map(v => {
        const b = h(`<button aria-label="${cname(v)} 물감" style="width:150px;height:132px;border-radius:36px;border:4px solid ${C.INK};background:#fff;box-shadow:0 7px 0 rgba(59,42,32,.25);padding:0;display:flex;align-items:center;justify-content:center"><span style="width:84px;height:84px;border-radius:20px;border:4px solid ${C.INK};background:${color(v)};display:flex;align-items:center;justify-content:center">${markSvg(v, 76)}</span></button>`);
        b.addEventListener('click', () => { pick(v); api.say(`${cname(v)} 물감이야. 칠할 칸을 눌러 봐!`); }); box.append(b); return b;
      });
      el.append(box);
    }
    function potHint(v) { const b = pots[v - 1]; if (!b || sel === v) return; b.classList.add('pulse'); b.style.outline = `7px solid ${C.HONEY}`; later(() => { b.classList.remove('pulse'); b.style.outline = ''; }, 3000); }
    function pick(v) { sel = v; pots.forEach(b => { b.classList.remove('pulse'); b.style.outline = ''; }); pots.forEach((b, i) => { const on = i + 1 === v; b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.style.background = on ? C.HONEY : '#fff'; b.style.transform = on ? 'translateY(-8px)' : ''; }); }
    pick(1);
    // 담이 힌트: 짝이 되는 두 칸(보여 주는 쪽 한 칸과 그 건너편 칸)을 반짝인다
    api.setHint(() => {
      if (api.solved) return;
      const extra = wrongCells().find(([r, c]) => !T[r][c]);
      let need = null; T.forEach((row, r) => row.forEach((v, c) => { if (!need && v && state[r][c] !== v) need = [r, c]; }));
      if (!need && extra) { shake(cells[extra[0]][extra[1]]); glow(cells[extra[0]][extra[1]], 2400); api.say('반짝이는 칸은 거울 건너편이 비어 있어. 다시 눌러서 지워 볼까?'); return; }
      if (!need) return;
      const [r, c] = need, sr = V ? r : p.rows - 1 - r, sc = V ? p.cols - 1 - c : c;
      glow(src[sr][sc]); glow(cells[r][c]);
      if (two) pick(T[r][c]);
      api.say(`반짝이는 두 칸은 거울 건너 짝꿍이야. ${two ? cname(T[r][c]) + '으로 ' : '똑같이 '}칠해 봐!`);
    });
    api.say(!V ? '연못에 비친 그림이야! 아래 칸을 위랑 똑같이 칠해 봐.' : two ? '물감을 고르고, 오른쪽 칸을 왼쪽이랑 똑같이 칠해 봐!' : '거울 놀이야! 오른쪽 칸을 왼쪽이랑 똑같이 칠해 봐.');
    arm();
    return () => { dead = true; timers.forEach(clearTimeout); };
  },
};
