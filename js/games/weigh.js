// 저울 무게 비교 (키재기 다리) — 양팔저울이 기울어진 모습을 보고 무게를 견준다.
// 단계: 1) 기울어진 저울에서 더 무거운 쪽  2) 더 가벼운 쪽 (질문이 바뀜)  3) 두 번 잰 저울을 보고 셋 중 가장 무거운 상자
//       4) 도토리를 하나씩 올려 수평 만들기 (사과 1개 = 도토리 몇 개)  5) 두 번 재기로 가장 가벼운 상자, 또는 사과 2~3개 = 도토리 몇 개
import * as art from '../art.js';
import { h, choices, numberOptions, josa, COUNT_WORDS, COUNT_ADJ } from '../ui.js';
const { C } = art;

const svg64 = (w, inner) => `<svg aria-hidden="true" width="${w}" viewBox="0 0 64 64" fill="none" stroke="${C.INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
const BOX = { star: [C.BERRY, '별 상자'], circle: [C.SKY, '동그라미 상자'], triangle: [C.HONEY, '세모 상자'], square: [C.LEAF, '네모 상자'] };   // 크기가 같은 선물 상자 (색 + 무늬)
const NAMES = { feather: '깃털', acorn: '도토리', apple: '사과', pumpkin: '호박' };
const REAL = ['feather', 'acorn', 'apple', 'pumpkin'];        // 가벼운 것부터
const SIZE = { feather: 76, acorn: 62, apple: 80, pumpkin: 110 };
const nameOf = k => NAMES[k] || BOX[k][1];
function thing(kind, w) {
  if (kind === 'apple') return art.apple(w);
  if (kind === 'acorn') return art.acorn(w);
  if (kind === 'feather') return svg64(w, `<path d="M52 8 C28 6 10 26 14 50 C36 50 56 34 52 8 Z" fill="#fff"/><path d="M7 59 L44 17"/><path d="M21 43 l-1 -11 M21 43 l11 -1 M30 33 l-1 -10 M30 33 l10 -1"/>`);
  if (kind === 'pumpkin') return svg64(w, `<ellipse cx="32" cy="39" rx="27" ry="20" fill="#F29A3F"/><path d="M32 19 C20 24 20 54 32 59 M32 19 C44 24 44 54 32 59"/><path d="M32 19 Q30 10 37 6" stroke="${C.FOREST}" stroke-width="5"/>`);
  return svg64(w, `<rect x="9" y="22" width="46" height="37" rx="4" fill="${BOX[kind][0]}"/><rect x="5" y="11" width="54" height="14" rx="4" fill="${BOX[kind][0]}"/><g transform="translate(19 28) scale(.26)" stroke-width="10">${art.shapeInner(kind, C.PAPER)}</g>`);
}

// --- 양팔저울: 받침점을 (0,0)으로 둔 그림. 팔 길이 L, 접시는 팔 끝에서 H만큼 아래에 매달린다 ---
const L = 225, H = 125;
const placed = (kind, x, y, w) => thing(kind, w).replace('<svg ', `<svg x="${x}" y="${y}" height="${w}" `);
function panItems(kinds, w, perRow) {         // 접시 위에 아래 줄부터 쌓는다
  let out = '';
  for (let r = 0; r * perRow < kinds.length; r++) {
    const row = kinds.slice(r * perRow, (r + 1) * perRow);
    row.forEach((k, i) => { out += placed(k, -(row.length * w) / 2 + i * w, H + 3 - w - r * w * 0.86, w); });
  }
  return out;
}
const QMARK = `<text x="0" y="${H - 14}" text-anchor="middle" font-size="84" fill="${C.INK}" stroke="none">?</text>`;
function scaleSvg(id, cx, py, s, left, right) {
  const pan = (side, inner, fill) => `<g data-pan="${side}"><path d="M0 0 L-84 ${H} M0 0 L84 ${H}" stroke-width="3"/><g data-items>${inner}</g><path d="M-96 ${H} h192 q-8 34 -96 34 q-88 0 -96 -34 Z" fill="${fill}"/><circle data-ring cx="0" cy="${H - 38}" r="64" stroke="${C.BERRY}" stroke-width="7" stroke-dasharray="10 13" visibility="hidden"/></g>`;
  return `<g data-scale="${id}" transform="translate(${cx} ${py}) scale(${s})"><path d="M-78 300 q0 -24 78 -24 q78 0 78 24 Z" fill="${C.WOOD}"/><rect x="-10" y="0" width="20" height="280" rx="6" fill="${C.WOOD}"/><g data-beam><rect x="${-L - 12}" y="-9" width="${2 * L + 24}" height="18" rx="9" fill="${C.HONEY}"/></g>${pan('L', left, C.APRI)}${pan('R', right, C.SKY)}<circle r="15" fill="${C.BERRY}"/><g data-fx></g></g>`;
}
const ARROW = 'M-15 -38 h30 v36 h21 l-36 40 l-36 -40 h21 Z';

const KEY = q => q.type === 'pick' ? [q.ask, ...[q.left, q.right].map(o => o.kind + o.count).sort()].join('|') : JSON.stringify(q, (k, v) => k === 'options' ? undefined : v);
// 화면에 실제로 나온 문제(mount에서 적는다). 엔진이 같은 문제를 피하려고 generate를 여러 번 불러도 이 기록은 흔들리지 않는다.
// (예전에는 generate 안에서 적어서, 버려진 문제까지 세는 바람에 같은 쪽이 세 번 이어지기도 했다)
let tried = [];   // 지난 mount 뒤로 generate가 돌려준 문제. generate가 또 불렸다면 엔진이 그 문제를 버린 것(이번 판에 이미 나옴)이니 피한다
const shown = [], tilts = [];   // tilts = 지금까지 보여 준 저울이 내려간 쪽 (사이에 다른 문제가 끼어도 이어서 센다)
const note = p => {
  tried = []; shown.push({ key: KEY(p), type: p.type, answer: p.answer, pos: p.options.indexOf(p.answer), at: p.type === 'infer' ? p.scenes.findIndex(sc => sc.left === p.answer || sc.right === p.answer) : -1 }); if (shown.length > 8) shown.shift();
  tilts.push(...(p.type === 'pick' ? [p.heavy] : p.type === 'infer' ? p.scenes.map(sc => sc.heavy) : [])); tilts.splice(0, tilts.length - 4);
};
// 저울이 같은 쪽으로만 기울지 않게: 같은 쪽이 두 번 이어지면 다음은 반대쪽. pending = 이번 문제에서 이미 정한 쪽
function side(rng, pending) {
  const hist = tilts.concat(pending), n = hist.length;
  const v = n >= 2 && hist[n - 1] === hist[n - 2] ? (hist[n - 1] === 'L' ? 'R' : 'L') : rng.pick(['L', 'R']);
  pending.push(v); return v;
}
// 후보를 여러 개 만들어, 최근에 나온 문제와 바로 앞 문제와 같은 답을 되도록 피한다
function fresh(make) {
  const last = shown[shown.length - 1]; let best = null, bc = Infinity;
  for (let t = 0; t < 30 && bc > 0; t++) {
    const q = make(), k = KEY(q), c = (tried.includes(k) ? 1000 : 0) + (shown.slice(-2).some(s => s.key === k) ? 100 : 0) + (last && last.type === q.type && last.answer === q.answer ? 10 : 0);
    if (c < bc) { best = q; bc = c; }
  }
  tried.push(KEY(best)); if (tried.length > 30) tried.shift();
  return best;
}
// 답 보기 3개: lo(정답보다 작은 후보), hi(큰 후보)에서 골라, 최근에 덜 나온 자리에 정답이 오게 한다
function place(answer, lo, hi, rng) {
  const feas = [0, 1, 2].filter(i => lo.length >= i && hi.length >= 2 - i);
  const used = i => shown.slice(-6).filter(s => s.pos === i).length, least = Math.min(...feas.map(used));
  const pos = rng.pick(feas.filter(i => used(i) === least));
  return [...lo.slice(0, pos), answer, ...hi.slice(0, 2 - pos)].sort((x, y) => x - y);
}
export default {
  id: 'weigh', zone: 'meas', name: '저울 무게 비교', icon: 'scale',
  key: KEY,
  _note: note,
  generate(stage, rng) {
    if (stage <= 2) {
      const ask = stage === 1 ? 'heavy' : 'light'; let a, b;          // a가 더 무겁다
      if (rng() < 0.6) { const [i, j] = rng.shuffle([0, 1, 2, 3]).slice(0, 2).sort((x, y) => y - x); a = { kind: REAL[i], count: 1 }; b = { kind: REAL[j], count: 1 }; }
      else { const kind = rng.pick(['acorn', 'apple']), [m, n] = rng.shuffle([1, 2, 3, 4]).slice(0, 2).sort((x, y) => y - x); a = { kind, count: m }; b = { kind, count: n }; }
      const heavy = side(rng, []), light = heavy === 'L' ? 'R' : 'L';
      return { type: 'pick', ask, left: heavy === 'L' ? a : b, right: heavy === 'L' ? b : a, heavy, answer: ask === 'heavy' ? heavy : light, options: ['L', 'R'] };
    }
    if (stage === 3 || (stage === 5 && rng() < 0.5)) {
      const ask = stage === 3 ? 'heavy' : 'light', ansOf = o => (ask === 'heavy' ? o[0] : o[2]);
      const recent = shown.filter(s => s.type === 'infer').slice(-2).map(s => s.answer);   // 같은 상자가 답으로 이어지지 않게
      let order = rng.shuffle(Object.keys(BOX)).slice(0, 3);                                // 무거운 것부터 A, B, C
      for (let t = 0; t < 12 && recent.includes(ansOf(order)); t++) order = rng.shuffle(Object.keys(BOX)).slice(0, 3);
      // 두 저울의 화면 순서를 섞는다: 답 상자가 늘 왼쪽 저울에 있으면 추론 없이 풀린다. 최근에 답이 덜 나온 쪽 저울에 답이 오게 한다
      let pairs = [[order[0], order[1]], [order[1], order[2]]];
      const ats = shown.filter(s => s.type === 'infer').slice(-4).map(s => s.at), n0 = ats.filter(v => v === 0).length, n1 = ats.length - n0;
      const want = n0 === n1 ? rng.int(0, 1) : n0 < n1 ? 0 : 1;   // 답이 있는 저울: 0 = 왼쪽, 1 = 오른쪽
      if (pairs[want].indexOf(ansOf(order)) < 0) pairs.reverse();
      const pend = [], scenes = pairs.map(([hv, lt]) => { const heavy = side(rng, pend); return { left: heavy === 'L' ? hv : lt, right: heavy === 'L' ? lt : hv, heavy }; });
      return { type: 'infer', ask, order, scenes, answer: ansOf(order), options: rng.shuffle(order) };
    }
    if (stage === 4) {
      const q = fresh(() => { const heavy = rng.pick(['apple', 'pumpkin']), n = heavy === 'apple' ? rng.int(2, 4) : rng.int(4, 6); return { type: 'balance', heavy, n, answer: n }; });
      const n = q.n, near = arr => (rng() < 0.6 ? arr : [arr[1], arr[0]]).filter(v => v >= 1);   // 가까운 수를 조금 더 자주
      return { ...q, options: place(n, near([n - 1, n - 2]), near([n + 1, n + 2]), rng) };
    }
    const q = fresh(() => { const heavy = rng.pick(['apple', 'pumpkin']), [k, n] = rng.pick([[2, 2], [2, 3], [2, 4], [3, 2]]); return { type: 'sub', heavy, n, k, answer: k * n }; });
    const pool = [...new Set([q.n, q.k + q.n, q.answer - 1, q.answer + 1, q.answer + 2])].filter(v => v !== q.answer);   // 한 개 분량, 더하기 실수, 가까운 수
    return { ...q, options: place(q.answer, rng.shuffle(pool.filter(v => v < q.answer)), rng.shuffle(pool.filter(v => v > q.answer)), rng) };
  },
  mount(el, p, api) {
    note(p);
    const timers = [], scales = [];
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));
    const kindsOf = o => Array(o.count).fill(o.kind);
    const itemsOf = o => o.count === 1 ? panItems([o.kind], SIZE[o.kind], 1) : panItems(kindsOf(o), 54, o.count === 4 ? 2 : 3);
    const phrase = o => `${nameOf(o.kind)} ${COUNT_ADJ[o.count]} 개`;

    // --- 장면 그리기 ---
    let body, label;
    if (p.type === 'pick') { body = scaleSvg(0, 512, 185, 1, itemsOf(p.left), itemsOf(p.right)); label = `양팔저울. 왼쪽 접시에 ${phrase(p.left)}, 오른쪽 접시에 ${phrase(p.right)}. ${p.heavy === 'L' ? '왼쪽' : '오른쪽'}이 내려갔다`; }
    else if (p.type === 'infer') {
      body = p.scenes.map((sc, i) => scaleSvg(i, i ? 760 : 264, 175, 0.76, panItems([sc.left], 92, 1), panItems([sc.right], 92, 1))).join('');
      label = p.scenes.map((sc, i) => `${i ? '둘째' : '첫째'} 저울: 왼쪽 ${nameOf(sc.left)}, 오른쪽 ${nameOf(sc.right)}, ${sc.heavy === 'L' ? '왼쪽' : '오른쪽'}이 내려갔다`).join('. ');
    } else if (p.type === 'balance') { body = scaleSvg(0, 512, 185, 1, panItems([p.heavy], SIZE[p.heavy], 1), ''); label = `양팔저울. 왼쪽 접시에 ${nameOf(p.heavy)} 한 개. 오른쪽 접시에 도토리를 올린다`; }
    else {
      body = scaleSvg(0, 205, 215, 0.6, panItems([p.heavy], 84, 1), panItems(Array(p.n).fill('acorn'), 46, 4)) + scaleSvg(1, 690, 170, 0.85, panItems(Array(p.k).fill(p.heavy), 62, 3), QMARK);
      label = `작은 저울: ${nameOf(p.heavy)} 한 개와 도토리 ${COUNT_ADJ[p.n]} 개가 수평. 큰 저울: 왼쪽에 ${nameOf(p.heavy)} ${COUNT_ADJ[p.k]} 개, 오른쪽은 빈칸`;
    }
    el.innerHTML = `${art.wide(art.band('#CFEAF5') + art.cloud(-270, 150) + art.cloud(1160, 190, .9) + art.hill('M0 398 Q260 362 540 392 T1024 376', '#A9D58A') + art.trees([[-80, 360, 1.3], [-240, 380, 1], [1100, 345, 1.3], [1265, 370, 1]]) + art.hill('M0 540 Q300 500 600 532 T1024 516', '#8CC66B'))}
<svg role="img" aria-label="${label}" width="1024" height="768" viewBox="0 0 1024 768" style="position:absolute;left:0;top:0;pointer-events:none" fill="none" stroke="${C.INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

    // --- 저울 움직이기 ---
    el.querySelectorAll('[data-scale]').forEach(g => {
      const beam = g.querySelector('[data-beam]'), pl = g.querySelector('[data-pan="L"]'), pr = g.querySelector('[data-pan="R"]');
      const sc = {
        g, angle: 0, raf: 0, pan: { L: pl, R: pr },
        set(a) {                                // a > 0 이면 오른쪽이 내려간다
          sc.angle = a; const r = a * Math.PI / 180, x = L * Math.cos(r), y = L * Math.sin(r);
          beam.setAttribute('transform', `rotate(${a})`); pl.setAttribute('transform', `translate(${-x} ${-y})`); pr.setAttribute('transform', `translate(${x} ${y})`);
        },
        to(target, wobble = 0, ms = 800) {      // 부드럽게 기울이기 (wobble: 흔들리다 멈춤)
          cancelAnimationFrame(sc.raf); if (still) { sc.set(target); return; }
          const from = sc.angle, t0 = performance.now();
          const step = now => { const t = Math.min(1, (now - t0) / ms), e = 1 - (1 - t) ** 3; sc.set(from + (target - from) * e + wobble * Math.sin(t * Math.PI * 4) * (1 - t)); if (t < 1) sc.raf = requestAnimationFrame(step); };
          sc.raf = requestAnimationFrame(step);
        },
        items(side, html) { sc.pan[side].querySelector('[data-items]').innerHTML = html; },
        arrows(a) {                             // 내려간 쪽 ↓, 올라간 쪽 ↑ (기둥과 접시 사이)
          const y = Math.sin(Math.abs(a) * Math.PI / 180) * L, dn = a > 0 ? 1 : -1;
          sc.g.querySelector('[data-fx]').innerHTML = `<path d="${ARROW}" transform="translate(${dn * 66} ${y + H - 30})" fill="${C.BERRY}"/><path d="${ARROW}" transform="translate(${-dn * 66} ${-y + H - 30}) rotate(180)" fill="#fff"/>`;
        },
        ring(side, on = true) { sc.pan[side].querySelector('[data-ring]').setAttribute('visibility', on ? 'visible' : 'hidden'); },
      };
      sc.set(0); scales.push(sc);
    });
    const TILT = 11, side = a => (a === 'L' ? -TILT : TILT);

    if (p.type === 'pick') {
      const sc = scales[0]; sc.to(side(p.heavy), 3, 1100);
      const mini = o => o.count === 1 ? thing(o.kind, 88) : `<span style="display:flex;flex-wrap:wrap;justify-content:center;gap:2px;width:${o.count === 4 ? 92 : 136}px">${thing(o.kind, 42).repeat(o.count)}</span>`;
      const same = p.left.kind === p.right.kind, ans = p.answer === 'L' ? p.left : p.right;
      const ctl = choices(el, [['L', p.left, '왼쪽'], ['R', p.right, '오른쪽']].map(([v, o, s]) => ({ value: v, html: mini(o), label: `${s} 접시, ${phrase(o)}` })), (v) => {
        if (v !== p.answer) { ctl.mark(v, 'no'); api.wrong(p.ask === 'heavy' ? '괜찮아! 어느 접시가 아래로 내려갔는지 볼까?' : '괜찮아! 어느 접시가 위로 올라갔는지 볼까?'); return; }
        ctl.mark(v, 'ok'); ctl.lock(); sc.ring(v); sc.to(side(p.heavy), 5, 1300);
        api.correct(p.ask === 'heavy' ? (same ? '맞아! 많은 쪽이 더 무거워!' : `맞아! ${josa(nameOf(ans.kind), '이', '가')} 더 무거워!`)
          : (same ? '맞아! 적은 쪽이 더 가벼워!' : `맞아! ${josa(nameOf(ans.kind), '이', '가')} 더 가벼워!`));
      });
      api.setHint(() => { sc.arrows(side(p.heavy)); sc.to(side(p.heavy), 5, 1300); api.say(p.ask === 'heavy' ? '무거운 쪽은 아래로 내려가. 어느 접시가 내려갔을까?' : '가벼운 쪽은 위로 올라가. 어느 접시가 올라갔을까?'); });
      api.say(p.ask === 'heavy' ? '어느 쪽이 더 무거울까?' : '어느 쪽이 더 가벼울까?', { pic: art.maxMin(p.ask === 'heavy') });
    }

    if (p.type === 'infer') {
      scales.forEach((sc, i) => later(() => sc.to(side(p.scenes[i].heavy), 3, 1100), i * 350));
      const word = p.ask === 'heavy' ? '무거운' : '가벼운', mid = p.order[1];
      const ctl = choices(el, p.options.map(k => ({ value: k, html: thing(k, 92), label: nameOf(k) })), (v) => {
        if (v !== p.answer) { ctl.mark(v, 'no'); api.wrong('괜찮아! 저울을 하나씩 천천히 다시 볼까?'); return; }
        ctl.mark(v, 'ok'); ctl.lock();
        scales.forEach((sc, i) => { sc.ring('L', false); sc.ring('R', false); sc.to(side(p.scenes[i].heavy), 4, 1200); });
        // 무거운 것부터 차례로 줄 세워 보여 준다
        const row = h(`<div class="pill abs pop" role="img" aria-label="무거운 것부터 ${p.order.map(nameOf).join(', ')}" style="left:262px;top:428px;width:500px;height:104px;box-sizing:border-box;padding:0 18px;display:flex;align-items:center;justify-content:space-between;font-size:26px"><span>무거워</span>${p.order.map((k, i) => thing(k, 86 - i * 14)).join('')}<span>가벼워</span></div>`);
        el.append(row);
        api.correct(`맞아! ${josa(nameOf(v), '이', '가')} 가장 ${p.ask === 'heavy' ? '무거워' : '가벼워'}!`);
      });
      api.setHint(() => {
        scales.forEach((sc, i) => { const s = p.scenes[i]; sc.arrows(side(s.heavy)); sc.ring(s.left === mid ? 'L' : 'R'); });
        api.say(`두 번 다 나온 상자를 봐. 그 상자보다 더 ${word} 상자가 있어!`);
      });
      api.say(`저울로 두 번 쟀어. 가장 ${word} 상자는 무엇일까?`, { pic: art.maxMin(p.ask === 'heavy') });
    }

    if (p.type === 'balance') {
      const sc = scales[0], hn = nameOf(p.heavy); let r = 0, busy = false;
      const angleFor = d => d === 0 ? 0 : -Math.sign(d) * Math.min(12, 4.5 + Math.abs(d) * 2.5);   // d = 모자란 도토리 수
      const put = (n, quiet) => {
        r = Math.max(0, Math.min(8, n)); sc.items('R', panItems(Array(r).fill('acorn'), 42, 4)); sc.to(angleFor(p.n - r), r === p.n ? 2.5 : 1.5, 700);
        if (!quiet) api.say(r === p.n ? `${COUNT_WORDS[r]}! 저울이 똑바로 됐어! 도토리는 몇 개일까?` : r === 0 ? '도토리를 하나씩 올려 봐!' : r > p.n ? `${COUNT_WORDS[r]}! 이번엔 도토리 쪽이 내려갔네.` : `${COUNT_WORDS[r]}!`);
      };
      const mk = (x, lab, sign, bg) => {
        const b = h(`<button class="round" aria-label="${lab}" style="position:absolute;left:${x}px;top:424px;width:88px;height:88px">${art.acorn(50)}<svg aria-hidden="true" width="38" viewBox="0 0 38 38" style="position:absolute;right:-10px;top:-10px"><circle cx="19" cy="19" r="16" fill="${bg}" stroke="${C.INK}" stroke-width="3"/><path d="${sign}" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg></button>`);
        el.append(b); return b;
      };
      const plus = mk(680, '도토리 하나 올리기', 'M11 19h16M19 11v16', C.FOREST), minus = mk(800, '도토리 하나 내리기', 'M11 19h16', C.BERRY);
      plus.classList.add('pulse');             // 처음에 어디를 눌러야 하는지 반짝여 알려 준다
      plus.addEventListener('click', () => { plus.classList.remove('pulse'); if (!api.solved && !busy) put(r + 1); });
      minus.addEventListener('click', () => { if (!api.solved && !busy) put(r - 1); });
      sc.to(angleFor(p.n), 2, 1000);
      const ctl = choices(el, p.options.map(v => ({ value: v, html: String(v), label: `${v}` })), (v) => {
        if (v !== p.answer) { ctl.mark(v, 'no'); api.wrong(r === p.n ? '괜찮아! 접시 위 도토리를 다시 세어 볼까?' : '괜찮아! 도토리를 하나씩 올려서 저울을 똑바로 만들어 볼까?'); return; }
        ctl.mark(v, 'ok'); ctl.lock(); timers.splice(0).forEach(clearTimeout); put(p.n, true); sc.to(0, 4, 1300);
        api.correct(`맞아! 도토리 ${COUNT_ADJ[p.n]} 개랑 무게가 같아!`);
      });
      // 담이 힌트: 처음부터 하나씩 대신 올려 준다
      api.setHint(() => {
        timers.splice(0).forEach(clearTimeout); busy = true; put(0, true); api.say('담이랑 같이 하나씩 올려 보자. 하나, 둘…');
        for (let i = 1; i <= p.n; i++) later(() => { put(i, true); if (i === p.n) { busy = false; api.say('저울이 똑바로 됐어! 도토리는 몇 개일까?'); } }, 300 + i * 650);
      });
      api.say(`${hn} 한 개는 도토리 몇 개랑 무게가 같을까? 도토리를 올려 봐!`);
    }

    if (p.type === 'sub') {
      const [ref, sc] = scales, hn = nameOf(p.heavy);
      ref.to(0, 3, 1000); sc.to(-TILT, 2, 1000);
      const show = n => sc.items('R', panItems(Array(n).fill('acorn'), 44, p.n === 2 ? 4 : p.n));
      const ctl = choices(el, p.options.map(v => ({ value: v, html: String(v), label: `${v}` })), (v) => {
        if (v !== p.answer) { ctl.mark(v, 'no'); api.wrong(`괜찮아! ${hn} 하나에 도토리가 몇 개였는지 작은 저울을 볼까?`); return; }
        ctl.mark(v, 'ok'); ctl.lock(); timers.splice(0).forEach(clearTimeout); show(p.answer); sc.to(0, 4, 1300);
        api.correct(`맞아! 도토리 ${COUNT_ADJ[p.answer]} 개랑 무게가 같아!`);
      });
      // 담이 힌트: 사과 하나 분량씩 도토리를 올려 준다
      api.setHint(() => {
        timers.splice(0).forEach(clearTimeout); show(0); sc.to(-TILT, 0, 300);
        api.say(`${hn} 하나에 도토리 ${COUNT_ADJ[p.n]} 개씩이야. 같이 올려 보자!`);
        for (let i = 1; i <= p.answer; i++) later(() => { show(i); if (i % p.n === 0) sc.to(i === p.answer ? 0 : -TILT + (TILT - 4) * i / p.answer, 1.5, 500); }, 500 + i * 450 + Math.floor((i - 1) / p.n) * 500);
      });
      api.say(`${hn} 한 개는 도토리 ${COUNT_ADJ[p.n]} 개랑 같아. ${hn} ${COUNT_ADJ[p.k]} 개는 도토리 몇 개랑 같을까?`);
    }

    return () => { timers.forEach(clearTimeout); scales.forEach(sc => cancelAnimationFrame(sc.raf)); };
  },
};
