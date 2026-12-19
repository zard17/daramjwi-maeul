// 길 찾기 명령 — 화살표 명령을 차례로 쌓고 "출발"을 누르면 보리가 명령대로 한 칸씩 움직인다. 도토리에 닿으면 성공.
// 단계: 1) 한 줄, 한 방향으로 2~3칸  2) 3×3, ㄱ자로 한 번 꺾기 (3~4칸)  3) 4×4, 바위를 피해 두 번 꺾기 (4~6칸)
//       4) 5×5, 바위 여러 개 (6~8칸)  5) 5×5, 사과를 먼저 줍고 도토리로 (6~10칸)
// 바위나 울타리에 부딪히면 처음 자리로 돌아가고(오답 1회), 명령 줄은 그대로 남아 고칠 수 있다.
// 명령이 모자라 도토리에 못 미친 것은 오답으로 치지 않는다 (조금씩 붙여 가며 해 봐도 된다).
// 문제는 BFS로 풀리는지 확인하고, 가장 짧은 길보다 명령 칸이 2칸 이상 넉넉하도록 만든다.
import * as art from '../art.js';
import { h } from '../ui.js';
const { C } = art;

const DIRS = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] }, KEYS = ['L', 'U', 'D', 'R'];
const WORD = { U: '위로', D: '아래로', L: '왼쪽으로', R: '오른쪽으로' }, ANG = { R: 0, D: 90, L: 180, U: 270 };
const CAP = [0, 5, 6, 8, 10, 12];

// 한 칸 움직이기. 막히면 -1
export function move(p, c, d) {
  const x = c % p.w + DIRS[d][0], y = Math.floor(c / p.w) + DIRS[d][1];
  if (x < 0 || y < 0 || x >= p.w || y >= p.h) return -1;
  const n = y * p.w + x; return p.rocks.includes(n) ? -1 : n;
}
// 가장 짧은 명령 줄 (BFS). 상태 = 칸 + 사과를 주웠는지
export function solve(p, from = p.start, got = p.berry < 0) {
  const id = (c, g) => c * 2 + (g ? 1 : 0), prev = new Map([[id(from, got), null]]), queue = [[from, got]];
  for (let qi = 0; qi < queue.length; qi++) {
    const [c, g] = queue[qi];
    if (c === p.goal && g) { const out = []; for (let s = id(c, g); prev.get(s); s = prev.get(s)[0]) out.unshift(prev.get(s)[1]); return out; }
    for (const d of KEYS) {
      const n = move(p, c, d); if (n < 0) continue;
      const g2 = g || n === p.berry; if (prev.has(id(n, g2))) continue;
      prev.set(id(n, g2), [id(c, g), d]); queue.push([n, g2]);
    }
  }
  return null;
}
function minTurns(p) {   // 도토리까지 가는 길 가운데 가장 적게 꺾는 횟수
  const best = new Map(), queue = KEYS.map(d => [p.start, d, 0]); let out = Infinity;
  while (queue.length) {
    queue.sort((a, b) => a[2] - b[2]); const [c, d, t] = queue.shift(), key = `${c}${d}`;
    if (best.has(key)) continue; best.set(key, t);
    if (c === p.goal) out = Math.min(out, t);
    for (const e of KEYS) { const n = e === d ? move(p, c, d) : c; if (n >= 0 && !best.has(`${n}${e}`)) queue.push([n, e, t + (e === d ? 0 : 1)]); }
  }
  return out;
}
const dist = (p, a, b) => { const s = solve({ ...p, start: a, goal: b, berry: -1 }); return s ? s.length : Infinity; };

function gen(stage, rng) {
  if (stage <= 1) {
    const flat = rng() < 0.5, len = rng.int(2, 3), fwd = rng() < 0.5, start = fwd ? 0 : 3;
    return { w: flat ? 4 : 1, h: flat ? 1 : 4, rocks: [], start, goal: fwd ? len : 3 - len, berry: -1 };
  }
  const n = stage === 2 ? 3 : stage === 3 ? 4 : 5, rocksN = stage === 2 ? [0, 0] : stage === 3 ? [3, 4] : stage === 4 ? [5, 7] : [4, 6];
  const len = stage === 2 ? [3, 4] : stage === 3 ? [4, 6] : stage === 4 ? [6, 8] : [6, 10];
  for (let t = 0; t < 4000; t++) {
    const cells = rng.shuffle(Array.from({ length: n * n }, (_, c) => c)), k = rng.int(...rocksN);
    const p = { w: n, h: n, rocks: cells.slice(0, k).sort((a, b) => a - b), start: cells[k], goal: cells[k + 1], berry: stage >= 5 ? cells[k + 2] : -1 };
    const sol = solve(p); if (!sol || sol.length < len[0] || sol.length > len[1]) continue;
    if (stage === 2 && (p.start % n === p.goal % n || Math.floor(p.start / n) === Math.floor(p.goal / n))) continue;
    if ((stage === 3 || stage === 4) && minTurns(p) < 2) continue;
    if (stage >= 5) { const direct = dist(p, p.start, p.goal); if (direct < 3 || dist(p, p.start, p.berry) + dist(p, p.berry, p.goal) <= direct) continue; }   // 사과는 길에서 벗어난 곳에
    return p;
  }
  return stage === 2 ? { w: 3, h: 3, rocks: [], start: 6, goal: 2, berry: -1 }
    : stage === 3 ? { w: 4, h: 4, rocks: [1, 9, 14], start: 0, goal: 15, berry: -1 }
      : stage === 4 ? { w: 5, h: 5, rocks: [1, 6, 13, 17, 23], start: 0, goal: 24, berry: -1 }
        : { w: 5, h: 5, rocks: [6, 8, 16, 18], start: 20, goal: 24, berry: 2 };
}

const arrow = (d, w = 44, color = C.INK) => `<svg aria-hidden="true" width="${w}" height="${w}" viewBox="-24 -24 48 48" fill="none" stroke="${color}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><g transform="rotate(${ANG[d]})"><path d="M-15 0 H15 M3 -12 L15 0 L3 12"/></g></svg>`;
const BTN = 'position:absolute;border:4px solid #3B2A20;box-shadow:0 6px 0 rgba(59,42,32,.25);padding:0;display:flex;align-items:center;justify-content:center;';

export default {
  id: 'route', zone: 'blk', name: '길 찾기 명령',
  iconArt: `<rect x="5" y="5" width="38" height="38" rx="8" fill="${C.PAPER}"/><path d="M12 36 H30 V17" stroke="${C.BERRY}" stroke-width="5"/><path d="M22 23 L30 13 L38 23" stroke="${C.BERRY}" stroke-width="5"/><circle cx="12" cy="36" r="4.5" fill="${C.FUR}"/>`,
  key(p) { return `${p.w}x${p.h} ${p.start}>${p.goal} b${p.berry} r${p.rocks.join('.')}`; },
  generate(stage, rng) { const p = gen(stage, rng); return { stage, ...p, cap: CAP[stage] || 12, min: solve(p).length }; },
  mount(el, p, api) {
    const s = Math.min(100, Math.floor(400 / Math.max(p.w, p.h))), W = p.w * s, Hh = p.h * s, x0 = Math.round(290 - W / 2), y0 = Math.round(328 - Hh / 2);
    const cx = c => x0 + (c % p.w) * s + s / 2, cy = c => y0 + Math.floor(c / p.w) * s + s / 2, k = s / 100;
    const timers = [], later = (fn, ms) => timers.push(setTimeout(fn, ms));
    let prog = [], running = false, got = p.berry < 0, bad = -1;

    let grid = '';
    for (let x = 1; x < p.w; x++) grid += `M${x0 + x * s} ${y0}V${y0 + Hh}`;
    for (let y = 1; y < p.h; y++) grid += `M${x0} ${y0 + y * s}H${x0 + W}`;
    const rock = c => `<g transform="translate(${cx(c)} ${cy(c)}) scale(${k})" stroke-width="${3.5 / k}"><path d="M-34 26 Q-42 2 -24 -18 Q-6 -36 18 -26 Q40 -14 36 12 Q34 28 20 28 Z" fill="#B8B0A6"/><path d="M-16 -8 Q-6 -18 6 -14 M12 4 Q20 6 22 14" stroke="#8E857A" fill="none"/></g>`;
    const posts = []; for (let x = 0; x <= p.w; x++) posts.push([x0 + x * s, y0], [x0 + x * s, y0 + Hh]); for (let y = 1; y < p.h; y++) posts.push([x0, y0 + y * s], [x0 + W, y0 + y * s]);
    const rows = Math.ceil(p.cap / 6), ph = rows * 58 + (rows - 1) * 10 + 24, px = 574, py = 528 - ph;
    el.innerHTML = `${art.wide(art.band('#CFEAF5') + art.cloud(-270, 140) + art.cloud(1140, 160, .9) + art.cloud(700, 130, .8) + art.hill('M0 220 Q260 160 520 200 T1024 180', '#A9D58A') + art.hill('M0 560 Q300 520 600 550 T1024 535', '#8CC66B') + art.trees([[640, 300, 1.3], [800, 250, 1.6], [950, 320, 1.2], [-70, 300, 1.2], [-190, 190, 1.5], [-270, 430, 1.1], [1095, 310, 1.2], [1210, 200, 1.5], [1290, 440, 1.1]]))}
<svg role="img" aria-label="가로 ${p.w}칸, 세로 ${p.h}칸 길. 보리, 도토리${p.berry >= 0 ? ', 사과' : ''}${p.rocks.length ? `, 바위 ${p.rocks.length}개` : ''}" width="1024" height="768" viewBox="0 0 1024 768" style="position:absolute;left:0;top:0;pointer-events:none" fill="none" stroke="${C.INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
<rect x="${x0 - 9}" y="${y0 - 9}" width="${W + 18}" height="${Hh + 18}" rx="14" fill="#F6E7C3" stroke-width="5"/>
<path d="${grid}" stroke="#D9C39A" stroke-width="3" stroke-dasharray="2 9"/>
<circle cx="${cx(p.start)}" cy="${cy(p.start)}" r="${s * .4}" fill="#FFE2A0" stroke="#D9A566" stroke-dasharray="6 8"/>
<circle cx="${cx(p.goal)}" cy="${cy(p.goal)}" r="${s * .38}" fill="#fff" stroke="none"/>
${posts.map(([x, y]) => `<rect x="${x - 7}" y="${y - 7}" width="14" height="14" rx="4" fill="${C.WOOD}"/>`).join('')}
${p.rocks.map(rock).join('')}
<g data-el="tips"></g></svg>
<div class="abs" role="group" aria-label="명령 줄, ${p.cap}칸" data-el="panel" style="left:${px}px;top:${py}px;width:${Math.min(6, p.cap) * 68 + 14}px;height:${ph}px;border-radius:26px;border:4px solid ${C.INK};background:${C.PAPER};box-sizing:border-box"></div>`;
    const $ = name => el.querySelector(`[data-el="${name}"]`);
    const thing = (c, svg, w) => { const d = h(`<div class="abs" style="left:${cx(c) - w / 2}px;top:${cy(c) - w / 2}px;width:${w}px;height:${w}px;pointer-events:none">${svg}</div>`); el.append(d); return d; };
    const aw = Math.round(s * .58); thing(p.goal, art.acorn(aw), aw);
    const berry = p.berry >= 0 ? thing(p.berry, art.apple(aw), aw) : null;
    const bw = Math.round(s * .66), bh = Math.round(bw * 140 / 124);
    const bori = h(`<div class="abs" style="width:${bw}px;height:${bh}px;pointer-events:none;transition:left .3s,top .3s">${art.bori(bw)}<div data-el="held" style="position:absolute;right:${-Math.round(bw * .22)}px;bottom:0;display:none">${art.apple(Math.round(bw * .42))}</div></div>`);
    el.append(bori);
    const place = (c, dx = 0, dy = 0) => { bori.style.left = `${cx(c) - bw / 2 + dx}px`; bori.style.top = `${cy(c) - bh / 2 - 2 + dy}px`; };
    const carry = on => { got = on || p.berry < 0; if (berry) { berry.style.display = on ? 'none' : ''; bori.querySelector('[data-el="held"]').style.display = on ? '' : 'none'; } };

    // 명령 줄: 칸마다 화살표. active = 지금 하는 명령
    function drawProg(active = -1) {
      $('panel').innerHTML = Array.from({ length: p.cap }, (_, n) => {
        const d = prog[n], x = 10 + (n % 6) * 68, y = 8 + Math.floor(n / 6) * 68, on = n === active, no = n === bad;
        return `<div ${d ? `role="img" aria-label="${n + 1}번 명령: ${WORD[d]}${no ? ', 여기서 부딪혔어' : ''}"` : 'aria-hidden="true"'} class="${no ? 'wiggle' : ''}" style="position:absolute;left:${x}px;top:${y}px;width:58px;height:58px;box-sizing:border-box;border-radius:16px;border:${d ? `3px solid ${C.INK}` : '3px dashed #C9B79A'};background:${on ? C.HONEY : d ? '#fff' : 'transparent'};display:flex;align-items:center;justify-content:center;${on ? 'transform:scale(1.12);' : ''}">${d ? arrow(d, 38) : `<span style="font-size:20px;color:#C9B79A">${n + 1}</span>`}${no ? `<span style="position:absolute;right:-9px;top:-11px;width:26px;height:26px;border-radius:13px;background:${C.BERRY};border:3px solid ${C.INK};color:#fff;font-size:20px;line-height:24px;text-align:center">!</span>` : ''}</div>`;
      }).join('');
    }
    const clearHint = () => { $('tips').innerHTML = ''; btns.forEach(b => b.classList.remove('pulse')); };
    function edit(fn) { if (running || api.solved) return; clearHint(); bad = -1; fn(); drawProg(); }

    // 버튼들: 화살표 넷, 하나 지우기 / 모두 지우기, 출발
    const btns = [];
    const add = (html, label, style, fn) => { const b = h(`<button aria-label="${label}" style="${BTN}${style}">${html}</button>`); b.addEventListener('click', fn); el.append(b); btns.push(b); return b; };
    KEYS.forEach((d, n) => add(arrow(d, 54), `${WORD[d]} 한 칸`, `left:${536 + n * 92}px;top:550px;width:84px;height:84px;border-radius:26px;background:${C.HONEY};`, () => edit(() => {
      if (prog.length >= p.cap) { api.say('명령 칸이 다 찼어. 출발을 누르거나 지우고 고쳐 봐!'); return; }
      prog.push(d);
    })));
    add(`<svg aria-hidden="true" width="46" height="46" viewBox="0 0 48 48" fill="none" stroke="${C.INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M17 10 H42 V38 H17 L4 24 Z" fill="#fff"/><path d="M23 18 L35 30 M35 18 L23 30"/></svg>`, '마지막 명령 지우기', `left:916px;top:550px;width:84px;height:84px;border-radius:26px;background:${C.PAPER};`, () => edit(() => { prog.pop(); }));
    add(`<svg aria-hidden="true" width="44" height="44" viewBox="0 0 48 48" fill="none" stroke="${C.INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M10 14 H38 L35 43 H13 Z" fill="#fff"/><path d="M6 14 H42 M19 14 V7 H29 V14 M20 22 V35 M28 22 V35"/></svg>`, '명령 모두 지우기', `left:536px;top:648px;width:84px;height:84px;border-radius:26px;background:${C.PAPER};`, () => edit(() => { prog = []; api.say('모두 지웠어. 처음부터 다시 넣어 보자!'); }));
    const goBtn = add(`<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="#fff" stroke="${C.INK}" stroke-width="2.4" stroke-linejoin="round"><path d="M6 3 L20 12 L6 21 Z"/></svg><span style="margin-left:10px">출발</span>`, '출발', `left:636px;top:648px;width:364px;height:84px;border-radius:42px;background:${C.FOREST};color:#fff;font-size:36px;`, go);

    function reset() { place(p.start); carry(false); running = false; btns.forEach(b => { b.disabled = false; }); drawProg(); }
    function go() {
      if (running || api.solved) return;
      if (!prog.length) { api.say('명령이 아직 없어. 화살표를 먼저 눌러 봐!'); return; }
      clearHint(); bad = -1; running = true; btns.forEach(b => { b.disabled = true; });
      let pos = p.start; carry(false);
      const step = n => {
        if (n >= prog.length) {   // 명령이 끝났는데 도토리가 아니다
          drawProg();
          api.say(pos === p.goal ? '사과를 먼저 주워야 해! 사과 쪽으로 가는 명령을 넣어 볼까?' : prog.length >= p.cap ? '아직 못 갔어. 몇 개 지우고 더 짧은 길로 가 볼까?' : '아직 도토리에 못 갔어. 명령을 더 붙여 볼까?');
          later(reset, 1100); return;
        }
        drawProg(n);
        const d = prog[n], next = move(p, pos, d);
        if (next < 0) {   // 쿵! 반 걸음 갔다가 되돌아온다
          const x = pos % p.w + DIRS[d][0], y = Math.floor(pos / p.w) + DIRS[d][1], fence = x < 0 || y < 0 || x >= p.w || y >= p.h;
          place(pos, DIRS[d][0] * s * .28, DIRS[d][1] * s * .28);
          later(() => { place(pos); bori.classList.remove('wiggle'); void bori.offsetWidth; bori.classList.add('wiggle'); }, 260);
          bad = n; later(() => drawProg(), 260);
          api.wrong(`괜찮아! ${fence ? '울타리에 막혔어' : '바위에 쿵 부딪혔어'}. 느낌표 명령을 고쳐 볼까?`);
          later(reset, 1200); return;   // 엔진의 자동 힌트(두 번째 오답 1.4초 뒤)보다 먼저 끝나야 힌트가 나온다
        }
        pos = next; place(pos);
        later(() => {
          if (pos === p.berry && !got) carry(true);
          if (pos === p.goal && got) { drawProg(); running = false; api.correct(p.berry >= 0 ? '도착! 사과도 줍고 도토리도 찾았어!' : '도착! 명령대로 잘 갔어!'); return; }
          step(n + 1);
        }, 430);
      };
      later(() => step(0), 250);
    }

    // 담이 힌트: 지금 명령대로 갈 수 있는 데까지 점선으로 잇고, 거기서 다음 한두 걸음을 점선 화살표로 보여 준다
    api.setHint(() => {
      if (running || api.solved) return;
      let pos = p.start, g = p.berry < 0, trail = [pos], stopAt = -1;
      for (let n = 0; n < prog.length; n++) {
        const nx = move(p, pos, prog[n]); if (nx < 0) { stopAt = n; break; } pos = nx; if (pos === p.berry) g = true; trail.push(pos);
        if (pos === p.goal && g) {   // 지금 명령대로 가면 도착한다: 고칠 것이 없으니 출발 버튼을 반짝인다
          clearHint(); bad = -1; drawProg(); goBtn.classList.add('pulse'); api.say('명령은 다 됐어! 반짝이는 출발을 눌러 봐!'); return;
        }
      }
      let route = solve(p, pos, g), fresh = false;
      const used = stopAt >= 0 ? stopAt : prog.length;
      if (!route || !route.length || used + route.length > p.cap) { pos = p.start; g = p.berry < 0; trail = [pos]; route = solve(p); fresh = prog.length > 0; }
      bad = fresh ? -1 : stopAt; drawProg();
      let svg = trail.length > 1 ? `<polyline points="${trail.map(c => `${cx(c)},${cy(c)}`).join(' ')}" stroke="#B99A6B" stroke-width="5" stroke-dasharray="2 12"/><circle cx="${cx(pos)}" cy="${cy(pos)}" r="${s * .3}" stroke="${C.INK}" stroke-width="4" stroke-dasharray="7 8" fill="rgba(255,255,255,.6)"/>` : '';
      let c = pos;
      route.slice(0, 2).forEach((d, n) => {
        const nx = move(p, c, d), x1 = cx(c) + DIRS[d][0] * s * .2, y1 = cy(c) + DIRS[d][1] * s * .2, x2 = cx(nx) - DIRS[d][0] * s * .2, y2 = cy(nx) - DIRS[d][1] * s * .2;
        svg += `<g opacity="${n ? .55 : 1}"><path d="M${x1} ${y1} L${x2} ${y2}" stroke="${C.INK}" stroke-width="11"/><path d="M${x1} ${y1} L${x2} ${y2}" stroke="${C.BERRY}" stroke-width="6" stroke-dasharray="9 9"/><g transform="translate(${x2} ${y2}) rotate(${ANG[d]})"><path d="M-12 -15 L8 0 L-12 15 Z" fill="${C.BERRY}" stroke-width="3.5"/></g></g>`;
        c = nx;
      });
      $('tips').innerHTML = svg;
      btns.forEach(b => b.classList.remove('pulse'));   // 다음에 누를 버튼을 반짝인다: 모두 지우기 / 하나 지우기 / 다음 화살표
      (fresh ? btns[5] : stopAt >= 0 ? btns[4] : btns[KEYS.indexOf(route[0])]).classList.add('pulse');
      const first = `${WORD[route[0]]} 한 칸`;
      api.say(fresh ? `모두 지우고 다시 해 보자. 먼저 ${first}!` : stopAt >= 0 ? `느낌표에서 부딪혀. 거기까지 지우고 ${first}!` : trail.length > 1 ? `점선 동그라미까지 잘 갔어. 다음은 ${first}!` : `점선 화살표를 봐! 먼저 ${first}.`);
    });

    place(p.start); drawProg();
    api.say(p.berry >= 0 ? '사과 먼저, 그다음 도토리! 화살표를 누르고 출발!' : '도토리까지 가자! 화살표를 차례로 누르고 출발!');
    return () => { timers.forEach(clearTimeout); };
  },
};
