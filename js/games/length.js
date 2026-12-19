// 길이·키 비교 (키재기 다리) — 더 긴/짧은 것, 키가 더 큰/작은 것을 고른다. 5단계는 블록으로 길이를 잰다.
// 단계: 1) 두 개, 한쪽 끝이 맞춰져 있고 차이가 큼  2) 세 개 가운데 가장 긴(짧은) 것, 끝은 맞춤
//       3) 세 개인데 끝이 어긋나 있음 (누운 것은 시작 자리가 다르고, 선 것은 발판에 올라가 있음)
//       4) 구불구불한 애벌레와 곧은 애벌레 — 눈금판 위에서 몸의 마디(한 칸에 하나)를 세어 견준다
//       5) 블록으로 재기: "연필은 블록 몇 개만큼 길까?" 숫자 고르기
// 1~4단계는 "더 긴/가장 긴"과 "더 짧은/가장 짧은" 질문이 섞여 나온다.
// 질문 표지(1~4단계): 긴 막대와 짧은 막대 그림. 묻는 쪽만 노랗게 켜지고 빨간 화살표가 가리킨다. 글·소리 없이도 무엇을 고를지 알 수 있다.
//   누운 것·애벌레는 위쪽 가운데에 가로 막대, 선 것(키)은 왼쪽 위에 세로 막대. 질문이 직전 문제와 달라지면 표지가 한 번 튄다.
// 길이 차이: 1단계 240px↑, 2단계 120px↑, 3단계 80px↑ (선 것은 120/60/40px↑), 4단계 마디 2개↑.
import * as art from '../art.js';
import { h, choices, josa, COUNT_ADJ } from '../ui.js';
const { C } = art;

const HUES = [C.BERRY, C.SKY, C.HONEY, C.LEAF, C.APRI];
const NAMES = { pencil: '연필', snake: '뱀', ribbon: '리본', flower: '꽃', giraffe: '기린', tree: '나무' };
const LYING = ['pencil', 'snake', 'ribbon'], STANDING = ['flower', 'giraffe', 'tree'];
const svg = (w, hh, inner, style = '') => `<svg aria-hidden="true" width="${w}" height="${hh}" viewBox="0 0 ${w} ${hh}" fill="none" stroke="${C.INK}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" style="display:block;pointer-events:none;${style}">${inner}</svg>`;

// 누운 것: 너비 L, 높이 56. 그림의 양 끝이 정확히 0과 L에 닿는다.
function lying(kind, L, c) {
  if (kind === 'pencil') return svg(L, 56, `<path d="M2 12 H${L - 46} V44 H2Z" fill="${c}"/><path d="M2 12 H20 V44 H2Z" fill="#F2A7A0"/><path d="M20 12 H30 V44 H20Z" fill="#D8D3CC"/><path d="M${L - 46} 12 L${L - 3} 28 L${L - 46} 44Z" fill="#F3D9A4"/><path d="M${L - 16} 23 L${L - 3} 28 L${L - 16} 33Z" fill="${C.INK}"/><path d="M40 21 H${L - 58}" stroke="#fff" stroke-opacity=".7"/>`);
  if (kind === 'snake') {
    let stripes = ''; for (let x = 36; x < L - 56; x += 36) stripes += `M${x} 16 V40 `;
    return svg(L, 56, `<rect x="2" y="15" width="${L - 20}" height="26" rx="13" fill="${c}"/><path d="${stripes}" stroke-width="2.4"/><ellipse cx="${L - 24}" cy="28" rx="22" ry="19" fill="${c}"/><circle cx="${L - 20}" cy="21" r="3" fill="${C.INK}"/><path d="M${L - 16} 34 q6 2 9 -3"/>`);
  }
  return svg(L, 56, `<path d="M2 12 H${L - 2} L${L - 18} 28 L${L - 2} 44 H2 L18 28Z" fill="${c}"/><path d="M30 28 H${L - 30}" stroke="#fff" stroke-width="3" stroke-dasharray="2 12"/>`);
}
// 선 것: 너비 120, 높이 H. 맨 위가 0, 발이 H.
function standing(kind, H, c) {
  if (kind === 'flower') return svg(120, H, `<path d="M60 ${H - 2} V52" stroke="${C.FOREST}" stroke-width="7"/><path d="M60 ${H - 34} q28 -24 42 -6 q-20 16 -42 6Z" fill="${C.LEAF}"/>${[0, 72, 144, 216, 288].map(a => `<circle cx="60" cy="18" r="15" fill="${c}" transform="rotate(${a} 60 38)"/>`).join('')}<circle cx="60" cy="38" r="12" fill="${C.HONEY}"/>`);
  if (kind === 'tree') return svg(120, H, `<rect x="49" y="70" width="22" height="${H - 72}" fill="${C.WOOD}"/><circle cx="60" cy="45" r="42" fill="${c}"/><path d="M38 34 q8 -14 22 -14" stroke="#fff" stroke-opacity=".7"/>`);
  const by = H - 62;   // 기린: 다리와 몸은 그대로, 목 길이만 달라진다
  return svg(120, H, `<path d="M32 ${by + 14} V${H - 3} M48 ${by + 18} V${H - 3} M64 ${by + 18} V${H - 3} M78 ${by + 14} V${H - 3}" stroke-width="8"/><path d="M22 ${by - 6} q-12 10 -8 28"/><path d="M58 ${by - 6} L74 32 L96 32 L88 ${by}Z" fill="${c}"/><ellipse cx="54" cy="${by}" rx="34" ry="23" fill="${c}"/><path d="M82 12 V3 M96 12 V3" stroke-width="4"/><ellipse cx="92" cy="25" rx="22" ry="15" fill="${c}"/><circle cx="98" cy="21" r="3" fill="${C.INK}"/><g fill="${C.WOOD}" stroke="none"><circle cx="40" cy="${by - 4}" r="6"/><circle cx="60" cy="${by + 8}" r="6"/><circle cx="74" cy="${by - 8}" r="5"/>${H > 190 ? `<circle cx="80" cy="${Math.round((by + 40) / 2)}" r="5"/>` : ''}${H > 250 ? `<circle cx="84" cy="${Math.round(by * .3 + 28)}" r="4"/><circle cx="76" cy="${Math.round(by * .72 + 10)}" r="4"/>` : ''}</g>`);
}

// 서로 minGap 이상 차이 나는 길이 n개
function lens(n, lo, hi, step, minGap, rng) {
  for (;;) {
    const v = Array.from({ length: n }, () => lo + step * rng.int(0, (hi - lo) / step));
    if (v.every((a, i) => v.every((b, j) => i === j || Math.abs(a - b) >= minGap))) return v;
  }
}
const best = (vals, big) => vals.indexOf((big ? Math.max : Math.min)(...vals));
// 4단계: 눈금 위를 오른쪽·위·아래로 한 칸씩 가는 구불구불한 길 (세 줄 안에서, 세로로는 한 칸씩만)
function wavy(n, rng) {
  for (;;) {
    let r = rng.int(0, 2); const row = r; let mv = 'R';
    while (mv.length < n - 1) {
      if (mv[mv.length - 1] !== 'R') { mv += 'R'; continue; }
      const m = rng.pick(['R', ...(r > 0 ? ['U', 'U'] : []), ...(r < 2 ? ['D', 'D'] : [])]);
      r += m === 'U' ? -1 : m === 'D' ? 1 : 0; mv += m;
    }
    mv += 'R';
    if (mv.replace(/R/g, '').length >= 2) return { mv, row };
  }
}
const G = 48, GX = 200, GY = 226;
const TOP = 202;                                      // 누운 것·애벌레 판의 위 끝 (y 114~194는 질문 표지 자리)
const state = { ask: null };                          // 직전 문제의 질문 (표지를 튀게 할지 정한다)
// 질문 표지. 가로(h): 위가 긴 막대, 아래가 짧은 막대. 세로(v): 왼쪽이 큰 막대, 오른쪽이 작은 막대. 묻는 쪽만 켠다
function sign(vert, big) {
  const bar = (x, y, w, hh, on) => `<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="9" fill="${on ? C.HONEY : '#EFE9DD'}" stroke-width="${on ? 5 : 3}"${on ? '' : ' stroke-dasharray="7 8" opacity=".5"'}/>`;
  const arrow = (x, y, rot) => `<path transform="translate(${x} ${y}) rotate(${rot})" d="M-22 -9 H-2 V-19 L20 0 L-2 19 V9 H-22Z" fill="${C.BERRY}" stroke-width="3.5"/>`;
  const label = vert ? (big ? '키가 큰 것을 고르기' : '키가 작은 것을 고르기') : (big ? '긴 것을 고르기' : '짧은 것을 고르기');
  const [x, y, w, hh] = vert ? [10, 118, 124, 196] : [342, 114, 340, 80];
  const inner = vert
    ? `<rect x="3" y="3" width="118" height="190" rx="24" fill="#fff" stroke-width="4"/><path d="M16 178 H108" stroke-width="4"/>${bar(24, 52, 32, 126, big)}${bar(70, 116, 32, 62, !big)}${arrow(big ? 40 : 86, big ? 26 : 90, 90)}`
    : `<rect x="3" y="3" width="334" height="74" rx="24" fill="#fff" stroke-width="4"/><path d="M62 10 V70" stroke-width="3" stroke-dasharray="2 7"/>${bar(64, 13, 256, 24, big)}${bar(64, 45, 112, 24, !big)}${arrow(32, big ? 25 : 57, 0)}`;
  return `<div data-sign="${vert ? 'v' : 'h'}${big ? '+' : '-'}" role="img" aria-label="${label}" style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${hh}px;pointer-events:none;z-index:2"><svg aria-hidden="true" width="${w}" height="${hh}" viewBox="0 0 ${w} ${hh}" fill="none" stroke="${C.INK}" stroke-linecap="round" stroke-linejoin="round" style="display:block">${inner}</svg></div>`;
}
export function pathPts(it) {
  let x = it.col, y = it.row; const pts = [[x, y]];
  for (const m of it.mv) { if (m === 'R') x++; else y += m === 'U' ? -1 : 1; pts.push([x, y]); }
  return pts;
}

export default {
  id: 'length', zone: 'meas', name: '길이·키 비교',
  iconArt: `<path d="M5 10 H34 L43 15.5 L34 21 H5Z" fill="${C.HONEY}"/><path d="M5 27 H20 L29 32.5 L20 38 H5Z" fill="${C.SKY}"/><path d="M5 5 V43" stroke-dasharray="1 6"/>`,
  generate(stage, rng) {
    const big = rng() < (stage === 1 ? 0.55 : 0.5);   // true: 더 긴/큰 것을 묻는다
    if (stage === 5) {   // 정답 자리(작은 수부터 늘어놓은 보기 셋 가운데 몇 번째)를 먼저 고르게 뽑는다. numberOptions는 정답이 가운데로 쏠린다
      const pos = rng.int(0, 2), n = rng.int(3, pos === 0 ? 8 : 9), options = [n];
      for (let i = 0, lo = n; i < pos; i++) { lo -= lo - (pos - i) >= 2 ? rng.int(1, 2) : 1; options.unshift(lo); }
      for (let i = pos, hi = n; i < 2; i++) { hi += hi + (2 - i) <= 9 ? rng.int(1, 2) : 1; options.push(hi); }
      return { stage, mode: 'blocks', kind: rng.pick(LYING), color: rng.pick(HUES), n, options };
    }
    if (stage === 4) {
      const trap = rng() < 0.55;   // 먼저 정한다 (안에서 다시 뽑으면 구불구불한 쪽이 더 긴 문제로 쏠린다)
      for (;;) {
        const n = rng.int(6, 10), w = wavy(n, rng), span = w.mv.replace(/[UD]/g, '').length;
        const lo = trap ? span + 1 : n + 2, hi = trap ? n - 2 : 11;   // trap: 구불구불한 쪽이 더 길지만 덜 뻗어 보인다
        if (lo > hi) continue;
        const m = rng.int(lo, hi), top = rng() < 0.5, hues = rng.shuffle(HUES);
        const a = { wavy: true, mv: w.mv, col: rng.int(0, Math.min(2, 13 - span)), row: w.row + (top ? 0 : 4), len: n, color: hues[0] };
        const b = { wavy: false, mv: 'R'.repeat(m), col: rng.int(0, Math.min(2, 13 - m)), row: top ? 5 : 1, len: m, color: hues[1] };
        const items = top ? [a, b] : [b, a];
        return { stage, mode: 'grid', big, items, answer: best(items.map(i => i.len), big) };
      }
    }
    const n = stage === 1 ? 2 : 3, hues = rng.shuffle(HUES);
    if (rng() < 0.5) {   // 누운 것
      const gap = stage === 1 ? 240 : stage === 2 ? 120 : 80, kind = rng.pick(LYING);
      for (let t = 0; ; t++) {
        const v = lens(n, 160, 680, 40, gap, rng), ans = best(v, big);
        const offs = stage === 3 ? v.map(L => 40 * rng.int(0, (800 - L) / 40)) : v.map(() => 0);
        if (stage === 3) {
          if (new Set(offs).size < n) continue;
          if (t < 40 && best(v.map((L, i) => L + offs[i]), big) === ans) continue;   // 끝만 봐서는 맞힐 수 없게
        }
        return { stage, mode: 'h', big, items: v.map((len, i) => ({ kind: stage === 3 ? rng.pick(LYING) : kind, len, off: offs[i], color: hues[i] })), answer: ans };
      }
    }
    const gap = stage === 1 ? 120 : stage === 2 ? 60 : 40, kind = rng.pick(STANDING);
    for (let t = 0; ; t++) {
      const v = lens(n, 140, stage === 3 ? 280 : 340, 20, gap, rng), ans = best(v, big);
      const offs = stage === 3 ? rng.shuffle([0, 30, 60, 90]).slice(0, n) : v.map(() => 0);
      if (stage === 3 && t < 40 && best(v.map((L, i) => L + offs[i]), big) === ans) continue;   // 발판 덕에 더 커 보이는 것이 있게
      return { stage, mode: 'v', big, items: v.map((len, i) => ({ kind, len, off: offs[i], color: hues[i] })), answer: ans };
    }
  },
  key: p => p.mode + (p.mode === 'blocks' ? p.n : (p.big ? '+' : '-') + p.items.map(i => `${i.kind || i.mv}${i.len}/${i.off ?? i.col}`).join(',')),
  mount(el, p, api) {
    const timers = []; let dead = false, hinted = false;
    const later = (fn, ms) => timers.push(setTimeout(() => { if (!dead) fn(); }, ms));
    const done = () => { dead = true; timers.forEach(clearTimeout); };
    const sky = art.band('#CFEAF5') + art.cloud(-250, 170, .9) + art.cloud(1130, 130);
    const board = (top = 122) => `<div style="position:absolute;left:60px;top:${top}px;width:904px;height:${534 - top}px;background:${C.PAPER};border:4px solid ${C.INK};border-radius:30px;box-shadow:0 7px 0 rgba(59,42,32,.2)"></div>`;
    const badge = (x, y, n) => h(`<div class="pop" style="position:absolute;left:${x - 17}px;top:${y - 17}px;width:34px;height:34px;border-radius:50%;background:${C.HONEY};border:3px solid ${C.INK};font-size:19px;line-height:28px;text-align:center;pointer-events:none;z-index:3">${n}</div>`);
    const pickCss = `border:5px solid transparent;border-radius:28px;background:transparent;padding:0;`;
    const many = p.items && p.items.length > 2;
    const ask = p.mode === 'blocks' ? null : (p.mode === 'v' ? 'v' : 'h') + (p.big ? '+' : '-');
    const changed = ask && state.ask !== null && state.ask !== ask; state.ask = ask;
    const addSign = () => {   // el.innerHTML을 채운 뒤에 부른다
      const s = h(sign(p.mode === 'v', p.big)); el.append(s);
      if (changed) later(() => s.classList.add('pop'), 450);   // 질문이 바뀌었다: 화면이 바뀐 뒤 표지가 한 번 튄다
    };
    function picker(btns, wrongText, rightText) {
      btns.forEach((b, i) => b.addEventListener('click', () => {
        if (api.solved) return;
        b.classList.remove('wiggle'); void b.offsetWidth;
        if (i === p.answer) { b.style.borderColor = C.FOREST; b.style.background = 'rgba(255,200,87,.45)'; api.correct(rightText); }
        else { b.classList.add('wiggle'); api.wrong(wrongText); }
      }));
    }

    if (p.mode === 'blocks') {
      const B = 72, X = 152, name = NAMES[p.kind];
      el.innerHTML = `${art.meadow()}${board()}
<div style="position:absolute;left:${X}px;top:232px">${lying(p.kind, p.n * B, p.color)}</div>
<svg aria-hidden="true" width="1024" height="768" style="position:absolute;left:0;top:0;pointer-events:none"><path d="M${X} 214 V404 M${X + p.n * B} 214 V404" stroke="#4E9CC4" stroke-width="4" stroke-dasharray="3 10" stroke-linecap="round"/></svg>
<div role="img" aria-label="블록 열 개" style="position:absolute;left:${X}px;top:318px;display:flex">${Array.from({ length: 10 }, (_, i) => `<div style="width:${B}px;height:${B}px;border:3px solid ${C.INK};border-radius:14px;background:${i % 2 ? '#FFE0A0' : C.HONEY}"></div>`).join('')}</div>`;
      const ctl = choices(el, p.options.map(v => ({ value: v, html: String(v), label: `${v}` })), v => {
        if (v === p.n) { ctl.mark(v, 'ok'); ctl.lock(); api.correct(`맞아! ${josa(name, '은', '는')} 블록 ${COUNT_ADJ[p.n]} 개만큼 길어!`); }
        else { ctl.mark(v, 'no'); api.wrong(`괜찮아! ${name} 아래에 있는 블록만 하나씩 세어 볼까?`); }
      });
      api.setHint(() => {
        if (hinted) { api.say('숫자가 붙은 블록이 몇 개인지 봐!'); return; } hinted = true;
        api.say('담이랑 블록을 세어 보자. 하나, 둘…');
        for (let i = 0; i < p.n; i++) later(() => el.append(badge(X + i * B + B / 2, 354, i + 1)), 500 + i * 450);
      });
      api.say(`${josa(name, '은', '는')} 블록 몇 개만큼 길까? 아래 블록을 세어 봐!`);
      return done;
    }

    if (p.mode === 'grid') {
      const P = ([x, y]) => [GX + x * G, GY + y * G];
      let lines = ''; for (let i = -2; i <= 15; i++) lines += `M${GX + i * G} ${TOP + 4} V530 `; for (let k = 0; k <= 6; k++) lines += `M64 ${GY + k * G} H960 `;
      const snake = it => {
        // 마디 하나 = 눈금 한 칸 길이의 알약 모양. 마디 사이가 살짝 떨어져 있어 하나씩 셀 수 있다. 마지막 마디가 얼굴
        const pts = pathPts(it).map(P), [hx, hy] = pts[pts.length - 1];
        const segs = pts.slice(1).map((q, i) => { const [ax, ay] = pts[i], ux = Math.sign(q[0] - ax), uy = Math.sign(q[1] - ay); return `M${ax + ux * 16} ${ay + uy * 16} L${q[0] - ux * 16} ${q[1] - uy * 16}`; });
        return `<path d="${segs.join(' ')}" stroke="${C.INK}" stroke-width="28"/><path d="${segs.join(' ')}" stroke="${it.color}" stroke-width="20"/><path d="${segs.filter((_, i) => i % 2).join(' ')}" stroke="#fff" stroke-opacity=".45" stroke-width="20"/>`
          + `<circle cx="${hx - 19}" cy="${hy - 4}" r="2.8" fill="${C.INK}" stroke="none"/><path d="M${hx - 18} ${hy + 3} q5 3 9 -2" stroke-width="2.4"/>`;
      };
      el.innerHTML = `${art.meadow()}${board(TOP)}`; addSign();
      const btns = p.items.map((it, i) => { const b = h(`<button aria-label="${i ? '아래쪽' : '위쪽'} 애벌레" style="position:absolute;left:74px;top:${i ? 374 : 206}px;width:876px;height:156px;${pickCss}"></button>`); el.append(b); return b; });
      el.append(h(`<svg aria-hidden="true" width="1024" height="768" style="position:absolute;left:0;top:0;pointer-events:none" fill="none" stroke="${C.INK}" stroke-linecap="round" stroke-linejoin="round"><path d="${lines}" stroke="#E3CFA8" stroke-width="3"/>${p.items.map(snake).join('')}</svg>`));
      picker(btns, '괜찮아! 몸의 마디를 하나씩 짚어 가며 세어 볼까?', `맞아! 이 애벌레가 더 ${p.big ? '길어' : '짧아'}!`);
      api.setHint(() => {
        if (hinted) { api.say('마지막 숫자가 더 큰 쪽이 더 길어.'); return; } hinted = true;
        api.say('담이랑 마디를 세어 보자. 하나, 둘…');
        p.items.forEach(it => { const pts = pathPts(it).map(P); pts.slice(1).forEach((q, i) => later(() => el.append(badge((pts[i][0] + q[0]) / 2, (pts[i][1] + q[1]) / 2, i + 1)), 400 + i * 380)); });
      });
      api.say(`어느 애벌레가 더 ${p.big ? '길까' : '짧을까'}? 몸의 마디를 세어 봐!`);
      return done;
    }

    const n = p.items.length, name = NAMES[p.items[0].kind], same = p.items.every(i => i.kind === p.items[0].kind);
    const word = p.mode === 'h' ? (p.big ? ['길까', '긴', '길어'] : ['짧을까', '짧은', '짧아']) : (p.big ? ['클까', '큰', '커'] : ['작을까', '작은', '작아']);
    let btns, inner, extra;
    if (p.mode === 'h') {
      const RH = n === 2 ? 150 : 108, y0 = 368 - n * RH / 2, X = 116;
      el.innerHTML = `${art.meadow()}${board(TOP)}`; addSign();
      btns = p.items.map((it, i) => { const b = h(`<button aria-label="위에서 ${i + 1}번째 ${NAMES[it.kind]}" style="position:absolute;left:84px;top:${y0 + i * RH + 6}px;width:856px;height:${RH - 12}px;${pickCss}"><span data-el="it" style="position:absolute;left:${X - 84 - 5 + it.off}px;top:${(RH - 12 - 10 - 56) / 2}px;transition:transform 1s">${lying(it.kind, it.len, it.color)}</span></button>`); el.append(b); return b; });
      inner = btns.map(b => b.querySelector('[data-el="it"]'));
      extra = () => {
        inner.forEach((s, i) => { s.style.transform = `translateX(${-p.items[i].off}px)`; });
        const xe = X + p.items[p.answer].len;
        later(() => el.append(h(`<svg aria-hidden="true" width="1024" height="768" style="position:absolute;left:0;top:0;pointer-events:none"><path d="M${X} ${TOP + 10} V524 M${xe} ${TOP + 10} V524" stroke="${C.BERRY}" stroke-width="5" stroke-dasharray="3 12" stroke-linecap="round"/></svg>`)), p.stage === 3 ? 1000 : 100);
        api.say(`${p.stage === 3 ? '담이가 한쪽 끝을 나란히 맞춰 줄게. ' : '담이가 줄을 그어 줄게. '}${p.big ? '어느 것이 가장 멀리까지 갔을까?' : '어느 것이 가장 먼저 끝날까?'}`);
      };
    } else {
      const gapx = n === 2 ? 300 : 260, BASE = 516;
      el.innerHTML = art.wide(sky + art.band('#8CC66B', BASE) + art.hline(BASE, C.INK, 4) + art.trees([[-110, 446, 1.4], [-260, 436, 1.6], [1130, 446, 1.4], [1280, 436, 1.6]]));
      addSign();
      btns = p.items.map((it, i) => {
        const cx = 512 + (i - (n - 1) / 2) * gapx;
        const b = h(`<button aria-label="${i + 1}번째 ${NAMES[it.kind]}" style="position:absolute;left:${cx - 110}px;top:120px;width:220px;height:414px;${pickCss}">
${it.off ? `<span data-el="st" style="position:absolute;left:35px;bottom:13px;width:140px;height:${it.off}px;background:${C.WOOD};border:4px solid ${C.INK};border-radius:8px;transform-origin:50% 100%;transition:transform 1s"></span>` : ''}
<span data-el="it" style="position:absolute;left:45px;bottom:${13 + it.off}px;transition:transform 1s">${standing(it.kind, it.len, it.color)}</span></button>`);
        el.append(b); return b;
      });
      inner = btns.map(b => b.querySelector('[data-el="it"]'));
      extra = () => {
        inner.forEach((s, i) => { s.style.transform = `translateY(${p.items[i].off}px)`; });
        btns.forEach(b => { const st = b.querySelector('[data-el="st"]'); if (st) st.style.transform = 'scaleY(0)'; });
        const yt = BASE - p.items[p.answer].len;
        later(() => el.append(h(`<svg aria-hidden="true" width="1024" height="768" style="position:absolute;left:0;top:0;pointer-events:none"><path d="M70 ${yt} H954" stroke="${C.BERRY}" stroke-width="5" stroke-dasharray="3 12" stroke-linecap="round"/></svg>`)), p.stage === 3 ? 1000 : 100);
        api.say(`${p.stage === 3 ? '담이가 발판을 치우고 나란히 세워 줄게. ' : '담이가 줄을 그어 줄게. '}${p.big ? '누구 머리가 줄에 닿을까?' : '줄을 넘지 못한 건 누구일까?'}`);
      };
    }
    const which = many ? '가장' : '더';
    picker(btns,
      p.mode === 'h' ? (p.stage === 3 ? '괜찮아! 시작하는 곳이 달라. 처음부터 끝까지 따라가 볼까?' : `괜찮아! 끝이 어디까지 갔는지 보고, ${which} ${word[1]} 걸 다시 골라 볼까?`)
        : (p.stage === 3 ? '괜찮아! 발판은 빼고, 발끝에서 머리까지만 견줘 볼까?' : `괜찮아! 머리 꼭대기가 어디까지 올라갔는지 볼까?`),
      p.mode === 'h' ? `맞아! 이게 ${which} ${word[2]}!` : `맞아! 키가 ${which} ${word[2]}!`);
    api.setHint(() => { if (api.solved) return; if (hinted) { api.say(p.mode === 'h' ? '빨간 줄을 보고 골라 봐!' : '빨간 줄에 머리가 닿는 걸 봐!'); return; } hinted = true; extra(); });
    const thing = same ? name : '것';
    if (p.mode === 'h') api.say((p.stage === 3 ? '시작하는 곳이 서로 달라. ' : '') + (many ? `가장 ${word[1]} ${josa(thing, '을', '를')} 골라 봐!` : `어느 ${josa(thing, '이', '가')} 더 ${word[0]}?`));
    else api.say((p.stage === 3 ? '발판 위에 올라가 있어! 발판은 빼고, ' : '') + (many ? `키가 가장 ${word[1]} ${josa(name, '을', '를')} 골라 봐!` : `어느 ${josa(name, '이', '가')} 키가 더 ${word[0]}?`));
    return done;
  },
};
