// 순서 정하기 (키재기 다리) — 크기·키·무게가 다른 것들을 작은 것부터(또는 큰 것부터) 차례로 눌러 아래 빈 칸을 채운다.
// 단계: 1) 3개, 차이가 큼  2) 4개  3) 5개  4) 큰 것부터 거꾸로 + 차이가 작음 (4~5개)
//       5) 눈에 안 보이는 순서: 저울 그림 두 장(A>B, B>C)으로 상자 3개의 무게 순서를 알아내거나,
//          발판 위에 선 4개를 발판은 빼고 키 순서로
// 차례가 아닌 것을 누르면 살짝 내려갔다가 제자리로 돌아오고 다정한 안내 (오답 1회). 맞으면 아래 칸으로 간다.
// 질문 표지 = 아래 빈 칸의 본보기 그림: 칸마다 그 자리에 올 것의 크기(동그라미)·키(막대)·무게(추)가 계단처럼 커지거나 작아진다.
//   글·소리 없이도 작은 것부터인지 큰 것부터인지 알 수 있다. 질문(방향·종류)이 직전 문제와 달라지면 칸이 차례로 한 번씩 튄다.
// 크기 차이(px): 1단계 44↑, 2단계 30↑, 3단계 26↑, 4단계 17↑ / 키: 56↑, 40↑, 32↑, 20↑, 발판 단계 26↑.
import * as art from '../art.js';
import { h } from '../ui.js';
const { C } = art;

const svg = (w, hh, vb, inner) => `<svg aria-hidden="true" width="${w}" height="${hh}" viewBox="${vb}" fill="none" stroke="${C.INK}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" style="display:block;pointer-events:none">${inner}</svg>`;
const SIZED = {   // 크기만 다른 것 (정사각 64 그림)
  apple: { name: '사과', draw: w => art.apple(w) },
  acorn: { name: '도토리', draw: w => art.acorn(w) },
  ball: { name: '공', draw: w => svg(w, w, '0 0 64 64', `<circle cx="32" cy="32" r="28" fill="${C.SKY}"/><path d="M7 20 Q32 36 57 20 M7 44 Q32 28 57 44" stroke="#fff"/>`) },
  mushroom: { name: '버섯', draw: w => svg(w, w, '0 0 64 64', `<path d="M24 34 Q20 58 26 60 H38 Q44 58 40 34Z" fill="${C.PAPER}"/><path d="M4 36 Q4 6 32 6 Q60 6 60 36Z" fill="${C.BERRY}"/><circle cx="20" cy="24" r="4" fill="#fff"/><circle cx="36" cy="16" r="5" fill="#fff"/><circle cx="48" cy="26" r="3.5" fill="#fff"/>`) },
};
const TALL = {    // 키만 다른 것 (너비 96, 높이 H). k = 그릴 때의 배율
  pencil: { name: '연필', draw: (H, k) => svg(96 * k, H * k, `0 0 96 ${H}`, `<path d="M30 40 H66 V${H - 2} H30Z" fill="${C.HONEY}"/><path d="M30 ${H - 18} H66 V${H - 2} H30Z" fill="#F2A7A0"/><path d="M30 40 L48 3 L66 40Z" fill="#F3D9A4"/><path d="M43 14 L48 3 L53 14Z" fill="${C.INK}"/><path d="M42 48 V${H - 26}" stroke="#fff" stroke-opacity=".7"/>`) },
  flower: { name: '꽃', draw: (H, k) => svg(96 * k, H * k, `0 0 96 ${H}`, `<path d="M48 ${H - 2} V44" stroke="${C.FOREST}" stroke-width="6"/>${H > 100 ? `<path d="M48 ${H - 24} q22 -20 34 -5 q-16 14 -34 5Z" fill="${C.LEAF}"/>` : ''}${[0, 72, 144, 216, 288].map(a => `<circle cx="48" cy="14" r="11" fill="${C.APRI}" transform="rotate(${a} 48 29)"/>`).join('')}<circle cx="48" cy="29" r="9" fill="${C.HONEY}"/>`) },
  tree: { name: '나무', draw: (H, k) => svg(96 * k, H * k, `0 0 96 ${H}`, `<rect x="39" y="54" width="18" height="${H - 56}" fill="${C.WOOD}"/><circle cx="48" cy="33" r="30" fill="${C.LEAF}"/><path d="M32 26 q6 -10 16 -10" stroke="#fff" stroke-opacity=".7"/>`) },
};
const BOX = { circle: [C.SKY, '동그라미 상자'], triangle: [C.HONEY, '세모 상자'], star: [C.BERRY, '별 상자'], square: [C.LEAF, '네모 상자'] };
const boxInner = s => `<rect x="8" y="20" width="48" height="40" rx="4" fill="${BOX[s][0]}"/><rect x="4" y="9" width="56" height="14" rx="4" fill="${BOX[s][0]}"/><g transform="translate(20 28) scale(.24)" stroke-width="10">${art.shapeInner(s, C.PAPER)}</g>`;
const box = (s, w) => svg(w, w, '0 0 64 64', boxInner(s));
// 양팔저울 그림 한 장: 왼쪽 접시에 l, 오른쪽에 r. down = 내려간(무거운) 쪽
function scalePic(l, r, down) {
  const dy = down === 'l' ? 16 : -16, pan = (ex, ey, s) => `<path d="M${ex} ${ey} L${ex - 34} ${ey + 62} M${ex} ${ey} L${ex + 34} ${ey + 62}" stroke-width="2.6"/><g transform="translate(${ex - 24} ${ey + 14}) scale(.75)">${boxInner(s)}</g><path d="M${ex - 42} ${ey + 62} H${ex + 42} Q${ex + 30} ${ey + 78} ${ex} ${ey + 78} Q${ex - 30} ${ey + 78} ${ex - 42} ${ey + 62}Z" fill="#E9E2D6"/>`;
  return svg(284, 159, '0 0 300 168', `<path d="M150 40 V150" stroke-width="9"/><path d="M106 160 Q150 136 194 160Z" fill="${C.WOOD}"/><path d="M54 ${40 + dy} L246 ${40 - dy}" stroke-width="9"/><path d="M54 ${40 + dy} L246 ${40 - dy}" stroke="${C.WOOD}" stroke-width="4"/><circle cx="150" cy="40" r="8" fill="${C.HONEY}"/>${pan(54, 40 + dy, l)}${pan(246, 40 - dy, r)}`);
}
const state = { ask: null };                          // 직전 문제의 질문 (칸을 튀게 할지 정한다)
// 빈 칸의 본보기 그림. g = 26(가장 작은 것) ~ 84(가장 큰 것)
function ghost(mode, g) {
  const css = `flex:none;box-sizing:border-box;border:3px dashed ${C.INK};background:rgba(59,42,32,.16);opacity:.6`;
  if (mode === 'tall') return `<span style="width:30px;height:${g + 16}px;border-radius:10px;${css}"></span>`;
  if (mode === 'size') return `<span style="width:${g}px;height:${g}px;border-radius:50%;${css}"></span>`;
  const w = Math.round(g * .78 + 22);   // 무게: 추 그림
  return `<span style="display:flex;opacity:.6">${svg(w, w, '0 0 64 64', `<circle cx="32" cy="13" r="8" stroke-width="5"/><path d="M19 22 H45 L58 58 H6Z" fill="rgba(59,42,32,.28)" stroke-width="4"/>`)}</span>`;
}
function ladder(n, base, lo, hi, rng) { const v = [base]; while (v.length < n) v.push(v[v.length - 1] + rng.int(lo, hi)); return v; }
const P = {   // [개수 후보, 밑값 범위, 차이 범위]
  size: { 1: [[3], [60, 72], [44, 54]], 2: [[4], [60, 66], [30, 36]], 3: [[5], [60, 64], [26, 28]], 4: [[4, 5], [84, 96], [17, 20]] },
  tall: { 1: [[3], [80, 96], [56, 66]], 2: [[4], [76, 86], [40, 46]], 3: [[5], [76, 84], [32, 36]], 4: [[4, 5], [110, 130], [20, 24]], 5: [[4], [76, 84], [26, 30]] },
};
const rankOf = vals => vals.map(v => vals.filter(x => x < v).length);

export default {
  id: 'order', zone: 'meas', name: '순서 정하기',
  iconArt: `<rect x="6" y="28" width="9" height="12" rx="2" fill="${C.LEAF}"/><rect x="19.5" y="19" width="9" height="21" rx="2" fill="${C.HONEY}"/><rect x="33" y="9" width="9" height="31" rx="2" fill="${C.BERRY}"/><path d="M4 44 H44"/>`,
  generate(stage, rng) {
    if (stage === 5 && rng() < 0.5) {
      const syms = rng.shuffle(Object.keys(BOX)).slice(0, 3), w = rng.shuffle([0, 1, 2]);   // w[i] = i번째 상자의 무게 순위 (2가 가장 무거움)
      const by = r => w.indexOf(r), dir = rng.pick(['asc', 'desc']);
      const clues = rng.shuffle([[by(2), by(1)], [by(1), by(0)]]).map(([heavy, light]) => (rng() < 0.5 ? { l: heavy, r: light, down: 'l' } : { l: light, r: heavy, down: 'r' }));
      const order = [0, 1, 2].sort((a, b) => (dir === 'asc' ? w[a] - w[b] : w[b] - w[a]));
      return { stage, mode: 'weigh', dir, items: syms.map((sym, i) => ({ sym, v: w[i] })), clues, order };
    }
    const mode = stage === 5 ? 'tall' : rng.pick(['size', 'tall']);
    const [ns, base, gap] = P[mode][stage], n = rng.pick(ns), dir = stage === 4 ? 'desc' : 'asc';
    const kind = rng.pick(Object.keys(mode === 'size' ? SIZED : TALL));
    const sorted = ladder(n, rng.int(base[0], base[1]), gap[0], gap[1], rng);
    for (let t = 0; ; t++) {
      const v = rng.shuffle(sorted), offs = stage === 5 ? rng.shuffle([0, 16, 32, 48]) : v.map(() => 0);
      const order = v.map((_, i) => i).sort((a, b) => (dir === 'asc' ? v[a] - v[b] : v[b] - v[a]));
      if (t < 50 && order.every((x, i) => x === i)) continue;                                  // 놓인 그대로가 답이면 다시
      if (stage === 5 && t < 50 && String(rankOf(v.map((x, i) => x + offs[i]))) === String(rankOf(v))) continue;   // 발판 때문에 순서가 달라 보이게
      return { stage, mode, kind, dir, items: v.map((x, i) => ({ v: x, off: offs[i] })), order };
    }
  },
  key: p => `${p.mode}${p.dir}${p.kind || ''}|${p.items.map(i => `${i.sym || ''}${i.v}/${i.off || 0}`).join(',')}`,
  mount(el, p, api) {
    const timers = []; let dead = false, step = 0;
    const later = (fn, ms) => timers.push(setTimeout(() => { if (!dead) fn(); }, ms));
    const n = p.items.length, W = p.mode === 'weigh', asc = p.dir === 'asc', stool = p.items.some(i => i.off);
    const SHELF = W ? 384 : 356, gapx = W ? 170 : n === 5 ? 184 : 200;
    const maxV = Math.max(...p.items.map(i => i.v)), k = W ? 1 : Math.min(1, (p.mode === 'size' ? 108 : 116) / maxV);
    const draw = (it, s = 1) => W ? box(it.sym, 84) : p.mode === 'size' ? SIZED[p.kind].draw(Math.round(it.v * s)) : TALL[p.kind].draw(it.v, s);
    const nameOf = it => W ? BOX[it.sym][1] : (p.mode === 'size' ? SIZED : TALL)[p.kind].name;
    const small = W ? '가벼운' : p.mode === 'size' ? '작은' : '키가 작은', large = W ? '무거운' : p.mode === 'size' ? '큰' : '키가 큰';
    const first = asc ? small : large;
    const sw = n === 5 ? 150 : 160, sg = 16, sx0 = 512 - (n * sw + (n - 1) * sg) / 2;

    el.innerHTML = `${art.wide(art.room('#F6E7D2', '#DDB888', 548, 4, `<rect x="20" y="${SHELF}" width="984" height="16" rx="7" fill="${C.WOOD}" stroke="${C.INK}" stroke-width="4"/><path d="M90 ${SHELF + 16} v22 M934 ${SHELF + 16} v22" stroke="${C.INK}" stroke-width="10" stroke-linecap="round"/>`))}
${W ? p.clues.map((c, i) => `<div role="img" aria-label="저울 그림 ${i + 1}: ${BOX[p.items[c.down === 'l' ? c.l : c.r].sym][1]}가 ${BOX[p.items[c.down === 'l' ? c.r : c.l].sym][1]}보다 무겁다" style="position:absolute;left:${i ? 530 : 174}px;top:112px;width:320px;height:170px;background:#fff;border:4px solid ${C.INK};border-radius:28px;box-shadow:0 6px 0 rgba(59,42,32,.18);display:flex;align-items:center;justify-content:center">${scalePic(p.items[c.l].sym, p.items[c.r].sym, c.down)}</div>`).join('') : ''}`;
    // 아래 빈 칸: 번호와 함께, 어느 쪽이 작은(가벼운) 쪽인지 흐린 표시로 알려 준다
    const slots = Array.from({ length: n }, (_, i) => {
      const g = Math.round(26 + 58 * (asc ? i : n - 1 - i) / (n - 1));
      const s = h(`<div style="position:absolute;left:${sx0 + i * (sw + sg)}px;top:398px;width:${sw}px;height:136px;border:4px dashed ${C.INK};border-radius:26px;background:rgba(255,246,229,.85);display:flex;align-items:flex-end;justify-content:center;padding-bottom:10px"><span style="position:absolute;left:8px;top:6px;font-size:24px;opacity:.6">${i + 1}</span>${ghost(p.mode, g)}</div>`);
      el.append(s); return s;
    });
    const ask = p.mode + p.dir, changed = state.ask !== null && state.ask !== ask; state.ask = ask;
    if (changed) slots.forEach((s, i) => later(() => s.classList.add('pop'), 450 + i * 140));   // 질문이 바뀌었다: 칸이 왼쪽부터 차례로 튄다
    const btns = p.items.map((it, i) => {
      const cx = 512 + (i - (n - 1) / 2) * gapx;
      const bw = W ? 104 : p.mode === 'size' ? Math.max(it.v, 74) + 10 : 110, bh = W ? 100 : p.mode === 'size' ? bw : Math.max(it.v + it.off, 72) + 10;
      const b = h(`<button aria-label="${i + 1}번째 ${nameOf(it)}" style="position:absolute;left:${cx - bw / 2}px;top:${SHELF - bh + 5}px;width:${bw}px;height:${bh}px;border:5px solid transparent;border-radius:24px;background:transparent;padding:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-end">${draw(it)}${it.off ? `<span style="display:block;width:96px;height:${it.off}px;background:${C.WOOD};border:4px solid ${C.INK};border-radius:6px;flex:none"></span>` : ''}</button>`);
      b.addEventListener('click', () => tap(i)); el.append(b); return b;
    });
    function tap(i) {
      if (api.solved || btns[i].disabled) return;
      const b = btns[i];
      if (i !== p.order[step]) {   // 아직 차례가 아니다: 살짝 내려갔다가 제자리로
        if (b.animate) b.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(30px)' }, { transform: 'translateY(0)' }], { duration: 480, easing: 'ease-out' });
        else { b.classList.remove('wiggle'); void b.offsetWidth; b.classList.add('wiggle'); }
        api.wrong(W ? `괜찮아! 저울을 다시 볼까? ${asc ? '위로 올라간 쪽이 더 가벼워' : '아래로 내려간 쪽이 더 무거워'}.`
          : (stool ? `괜찮아! 발판은 빼고, 가장 ${first} 걸 찾아볼까?` : `괜찮아! 남은 것 가운데 가장 ${first} 걸 찾아볼까?`));
        return;
      }
      b.disabled = true; b.style.opacity = .22; b.classList.remove('pulse'); b.style.outline = '';
      const s = slots[step]; s.querySelectorAll('span').forEach(x => x.remove());
      s.style.borderStyle = 'solid'; s.style.background = '#fff';
      s.append(h(`<span class="pop" style="display:block">${draw(p.items[i], k)}</span>`));
      step++;
      if (step === n) api.correct(`맞아! ${first} 것부터 차례대로 줄을 섰어!`);
      else api.say(step === n - 1 ? '좋아! 이제 하나 남았어.' : `좋아! 그다음으로 ${first} 것은?`);
    }
    // 담이 힌트: 다음 차례인 것을 반짝인다
    api.setHint(() => {
      if (api.solved) return;
      const b = btns[p.order[step]]; b.classList.add('pulse'); b.style.outline = `6px solid ${C.HONEY}`;
      later(() => { b.classList.remove('pulse'); b.style.outline = ''; }, 3600);
      api.say(`반짝이는 게 남은 것 가운데 가장 ${first} 거야!`);
    });
    api.say(W ? `저울을 잘 봐! ${first} 상자부터 차례대로 눌러 봐.`
      : stool ? `발판은 빼고, ${first} 것부터 차례대로 눌러 봐.`
        : asc ? `${first} 것부터 차례대로 눌러서 아래 칸을 채워 봐!` : `이번엔 거꾸로야! ${first} 것부터 차례대로 눌러 봐.`);
    return () => { dead = true; timers.forEach(clearTimeout); };
  },
};
