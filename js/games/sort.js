// 분류하기 (칙칙 기차역 짐 나르기) — 그림을 눌러 고른 뒤, 알맞은 바구니를 눌러 넣는다. 모두 넣으면 정답.
// 단계: 1) 색으로 두 바구니 (이름표에 색·무늬·이름), 4개  2) 모양으로 두 바구니, 6개  3) 세 바구니 (색 또는 모양), 6개
//       4) 이름표 없이 바구니에 먼저 든 두 개씩을 보고 기준 찾기, 4개
//       5) 두 속성 (큰 빨강 / 작은 빨강 / 파랑), 6개 — 또는 두 바구니 어디에도 안 맞는 하나를 "안 맞는 것" 상자에 골라내기, 5개
// 색은 늘 무늬와 짝을 이룬다 (빨강 점무늬, 파랑 줄무늬, 노랑 민무늬, 초록 격자무늬). 이름표에는 글자 이름도 함께 적는다.
import * as art from '../art.js';
import { h, josa } from '../ui.js';
const { C } = art;

const KINDS = ['circle', 'square', 'triangle', 'star'], COLS = [C.BERRY, C.SKY, C.HONEY, C.LEAF];
const CNAME = { [C.BERRY]: '빨강', [C.SKY]: '파랑', [C.HONEY]: '노랑', [C.LEAF]: '초록' };
const CADJ = { [C.BERRY]: '빨간', [C.SKY]: '파란', [C.HONEY]: '노란', [C.LEAF]: '초록' };
const PAT = { [C.BERRY]: 'dots', [C.SKY]: 'stripes', [C.LEAF]: 'grid' };
const SIZE_NAME = ['', '작은 ', '큰 '];
const DEFS = `<svg aria-hidden="true" width="0" height="0" style="position:absolute"><defs>
<pattern id="sortp-dots" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="6" cy="6" r="4" fill="#fff"/><circle cx="18" cy="18" r="4" fill="#fff"/></pattern>
<pattern id="sortp-stripes" width="16" height="16" patternUnits="userSpaceOnUse"><rect x="0" y="5" width="16" height="6" fill="#fff"/></pattern>
<pattern id="sortp-grid" width="18" height="18" patternUnits="userSpaceOnUse"><path d="M9 0 V18 M0 9 H18" stroke="#1F5C40" stroke-width="3"/></pattern></defs></svg>`;
const BLOB = 'M50 10 C70 2 94 20 88 44 C100 64 82 92 58 88 C40 100 10 86 14 60 C0 40 22 10 50 10Z';
const draw = (inner, w) => `<svg aria-hidden="true" width="${w}" height="${w}" viewBox="0 0 100 100" fill="none" stroke="${C.INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
const withPat = (shapeOf, color) => shapeOf(color) + (PAT[color] ? shapeOf(`url(#sortp-${PAT[color]})`) : '');
const itemSvg = (t, w) => draw(withPat(f => art.shapeInner(t.kind, f), t.color), w);
const blobSvg = (color, w) => draw(withPat(f => `<path d="${BLOB}" fill="${f}"/>`, color), w);
const ikey = t => t.kind + t.color + t.size;
const nameOf = t => `${SIZE_NAME[t.size]}${CNAME[t.color]} ${art.SHAPE_NAMES[t.kind]}`;
const binName = b => b.other ? '안 맞는 것' : `${SIZE_NAME[b.size || 0]}${b.color ? CNAME[b.color] : ''}${b.kind ? art.SHAPE_NAMES[b.kind] : ''}`;
// 그림 t가 바구니 b에 맞는가. '안 맞는 것' 상자는 다른 어느 바구니에도 안 맞을 때만.
export function fits(t, b, bins) {
  if (b.other) return !bins.some(o => !o.other && fits(t, o, bins));
  return (!b.color || t.color === b.color) && (!b.kind || t.kind === b.kind) && (!b.size || t.size === b.size);
}
const combos = (kinds, cols, sizes = [0]) => kinds.flatMap(kind => cols.flatMap(color => sizes.map(size => ({ kind, color, size }))));

export default {
  id: 'sort', zone: 'pat', name: '분류하기',
  iconArt: `<circle cx="13" cy="9" r="5.5" fill="${C.BERRY}" stroke-width="2.5"/><rect x="29.5" y="3.5" width="11" height="11" rx="2" fill="${C.SKY}" stroke-width="2.5"/><path d="M13 17 v5 m-3 -3 l3 3 l3 -3 M35 17 v5 m-3 -3 l3 3 l3 -3" stroke-width="2.5"/><path d="M4 27 H22 L19.5 43 H6.5 Z" fill="${C.HONEY}"/><path d="M26 27 H44 L41.5 43 H28.5 Z" fill="${C.HONEY}"/><path d="M5 33 H21 M27 33 H43" stroke-width="2"/>`,
  key: p => [p.bins.map(binName).join('/'), p.labelled ? 'L' : 'U', p.items.map(ikey).sort().join(',')].join('|'),
  generate(stage, rng) {
    const ks = rng.shuffle(KINDS), cs = rng.shuffle(COLS), byColor = rng() < 0.5;
    let bins, pool, count, labelled = true, mode = byColor ? 'color' : 'kind';
    if (stage === 1) { mode = 'color'; bins = [{ color: cs[0] }, { color: cs[1] }]; pool = combos(KINDS, cs.slice(0, 2)); count = 4; }
    else if (stage === 2) { mode = 'kind'; bins = [{ kind: ks[0] }, { kind: ks[1] }]; pool = combos(ks.slice(0, 2), COLS); count = 6; }
    else if (stage === 3) {
      bins = [0, 1, 2].map(i => byColor ? { color: cs[i] } : { kind: ks[i] });
      pool = byColor ? combos(KINDS, cs.slice(0, 3)) : combos(ks.slice(0, 3), COLS); count = 6;
    } else if (stage === 4) {
      // 먼저 든 두 개는 기준 속성만 같고 다른 속성은 두 바구니가 똑같이 섞여 있다 → 기준이 하나로 정해진다
      labelled = false; count = 4;
      bins = [0, 1].map(i => byColor ? { color: cs[i], seeds: [0, 1].map(j => ({ kind: ks[j], color: cs[i], size: 0 })) } : { kind: ks[i], seeds: [0, 1].map(j => ({ kind: ks[i], color: cs[j], size: 0 })) });
      pool = byColor ? combos(ks.slice(2), cs.slice(0, 2)) : combos(ks.slice(0, 2), cs.slice(2));
    } else if (rng() < 0.5) {
      mode = 'two'; bins = [{ color: cs[0], size: 2 }, { color: cs[0], size: 1 }, { color: cs[1] }]; pool = combos(KINDS, cs.slice(0, 2), [1, 2]); count = 6;
    } else {
      mode = 'odd'; count = 5;
      bins = [...[0, 1].map(i => byColor ? { color: cs[i] } : { kind: ks[i] }), { other: true }];
      pool = byColor ? combos(KINDS, cs.slice(0, 3)) : combos(ks.slice(0, 3), COLS);
    }
    // 바구니마다 하나 이상('안 맞는 것'은 꼭 하나), 나머지는 고르게 채운다
    const per = bins.map((b, i) => rng.shuffle(pool.filter(t => fits(t, b, bins) && bins.filter(o => fits(t, o, bins)).length === 1)));
    const quota = bins.map(() => 1), cap = Math.ceil(count / bins.length) + 1;
    for (let left = count - bins.length, guard = 0; left > 0 && guard < 200; guard++) {
      const i = rng.int(0, bins.length - 1);
      if (!bins[i].other && quota[i] < Math.min(cap, per[i].length)) { quota[i]++; left--; }
    }
    const items = rng.shuffle(bins.flatMap((b, i) => per[i].slice(0, quota[i])));
    return { mode, labelled, bins, items };
  },
  mount(el, p, api) {
    const nb = p.bins.length, n = p.items.length, timers = [];
    const target = p.items.map(t => p.bins.findIndex(b => fits(t, b, p.bins)));
    const BW = nb === 2 ? 330 : 296, BG = nb === 2 ? 70 : 18, BX = Math.round(512 - (nb * BW + (nb - 1) * BG) / 2);
    const SW = 148, IX = Math.round(512 - n * SW / 2);
    const big = t => t.size === 2 ? 100 : t.size === 1 ? 52 : 86, small = t => t.size === 2 ? 60 : t.size === 1 ? 34 : 50;
    let sel = -1, left = n, done = false;

    const plate = b => {
      if (!p.labelled) return '';
      const icon = b.other ? `<span style="font-size:44px;line-height:1;width:52px;text-align:center">?</span>` : b.color ? (p.mode === 'two' && !b.size ? blobSvg(b.color, 30) + blobSvg(b.color, 50) : blobSvg(b.color, b.size === 1 ? 34 : 56)) : draw(art.shapeInner(b.kind, '#fff'), 54);
      return `<span style="display:flex;align-items:center;justify-content:center;gap:8px;height:70px;margin:0 14px;background:${C.PAPER};border:3px solid ${C.INK};border-radius:18px;font-size:${nb === 3 ? 29 : 32}px;white-space:nowrap"><span style="min-width:58px;display:flex;align-items:center;justify-content:center">${icon}</span>${binName(b)}</span>`;
    };
    const aria = (b, i) => p.labelled ? `${binName(b)} ${b.other ? '상자' : '바구니'}` : `${i + 1}번 바구니`;
    el.innerHTML = DEFS + art.wide(art.band('#CFEAF5') + art.cloud(-250, 170, .9) + art.cloud(1140, 150) + art.hill('M0 350 Q260 310 540 345 T1024 335', '#A9D58A') + art.trees([[-100, 420, 1.3], [-270, 440, 1], [1110, 410, 1.3], [1280, 450, 1]]) +
      art.band('#E7C99A', 262, 26) + art.hline(262, C.INK, 4) + art.hline(288, C.INK, 4) + `<path d="${Array.from({ length: 12 }, (_, i) => `M${-300 + i * 150} 288 V300`).join(' ')}" stroke="${C.INK}" stroke-width="8"/>` + art.band('#8CC66B', 548) + art.hline(548, C.INK, 4)) +
      p.items.map((t, i) => `<button data-item="${i}" class="abs" aria-label="${nameOf(t)}" aria-pressed="false" style="left:${IX + i * SW + 12}px;top:134px;width:124px;height:124px;border-radius:30px;border:0;background:transparent;padding:0;display:flex;align-items:flex-end;justify-content:center;transition:transform .15s">${itemSvg(t, big(t))}</button>`).join('') +
      p.bins.map((b, i) => `<button data-bin="${i}" class="abs" aria-label="${aria(b, i)}" style="left:${BX + i * (BW + BG)}px;top:312px;width:${BW}px;height:222px;box-sizing:border-box;padding:12px 0 0;border:4px solid ${C.INK};border-radius:22px 22px 64px 64px;background:${b.other ? '#D8CDBE' : '#E3B877'} repeating-linear-gradient(90deg,transparent 0 26px,rgba(59,42,32,.13) 26px 30px);box-shadow:0 7px 0 rgba(59,42,32,.22);display:flex;flex-direction:column;gap:8px;font:inherit;color:inherit">${plate(b)}<span data-in style="flex:1;margin:0 14px 16px;border-radius:14px 14px 50px 50px;background:rgba(255,246,229,.6);display:flex;flex-wrap:wrap;align-content:center;align-items:center;justify-content:center;gap:4px 8px;padding:4px 10px">${(b.seeds || []).map(t => itemSvg(t, 64)).join('')}</span></button>`).join('');
    const $item = i => el.querySelector(`[data-item="${i}"]`), $bin = i => el.querySelector(`[data-bin="${i}"]`);
    const anim = (node, cls) => { node.classList.remove('pop', 'wiggle'); void node.offsetWidth; node.classList.add(cls); };
    const glow = (b, on) => { b.style.outline = on ? `7px solid ${C.HONEY}` : ''; b.style.outlineOffset = '3px'; };
    function clearGlow() { timers.splice(0).forEach(clearTimeout); p.bins.forEach((_, i) => glow($bin(i), false)); }
    function select(i) {
      if (sel >= 0 && $item(sel)) { const o = $item(sel); o.style.transform = ''; o.style.background = 'transparent'; o.style.boxShadow = ''; o.setAttribute('aria-pressed', 'false'); }
      sel = i; if (i < 0) return;
      const b = $item(i); b.style.transform = 'translateY(-8px) scale(1.06)'; b.style.background = '#fff'; b.style.boxShadow = `0 0 0 5px ${C.HONEY}, 0 8px 0 rgba(59,42,32,.2)`; b.setAttribute('aria-pressed', 'true');
    }
    const remaining = () => p.items.map((_, i) => i).filter(i => $item(i));
    p.items.forEach((t, i) => $item(i).addEventListener('click', () => { if (done) return; clearGlow(); select(i); }));   // 고른 그림을 또 눌러도 그대로 들고 있는다 (다시 누르면 내려놓게 했더니, 바구니를 눌러도 아무 일이 없어 헷갈린다)
    p.bins.forEach((b, bi) => $bin(bi).addEventListener('click', () => {
      if (done) return; clearGlow();
      if (sel < 0) { api.say('먼저 위에 있는 그림을 하나 눌러 봐!'); remaining().forEach(i => anim($item(i), 'pop')); return; }
      const i = sel, t = p.items[i], node = $item(i), bin = $bin(bi);
      if (target[i] !== bi) {                // 튕겨 나온다: 바구니 쪽에서 제자리로 통통
        const a = node.getBoundingClientRect(), z = bin.getBoundingClientRect(), k = a.width / node.offsetWidth || 1;
        const dx = ((z.left + z.width / 2) - (a.left + a.width / 2)) / k, dy = ((z.top + z.height / 3) - (a.top + a.height / 2)) / k;
        node.animate?.([{ transform: `translate(${dx}px,${dy}px) scale(.6)` }, { transform: `translate(${dx * .3}px,${dy * .3 - 40}px) scale(.9)`, offset: .5 }, { transform: 'translateY(-8px) scale(1.06)' }], { duration: 520, easing: 'ease-out' });
        anim(bin, 'wiggle');
        api.wrong(p.labelled ? `괜찮아! 이건 ${nameOf(t)}. 이름표를 다시 볼까?` : '괜찮아! 바구니에 든 두 그림이 어디가 같은지 볼까?');
        return;
      }
      select(-1); node.remove(); left--;
      const inn = bin.querySelector('[data-in]'); inn.append(h(`<span class="pop" style="display:flex">${itemSvg(t, small(t))}</span>`)); anim(bin, 'pop');
      if (!left) { done = true; api.correct(p.mode === 'odd' ? '맞아! 안 맞는 것도 잘 골라냈어!' : '맞아! 모두 알맞게 나눠 담았어!'); }
    }));

    // 담이 힌트: 고른 그림(없으면 남은 첫 그림)을 들어 주고, 맞는 바구니를 반짝이며 기준을 말해 준다
    api.setHint(() => {
      if (done) return; clearGlow();
      const i = sel >= 0 ? sel : remaining()[0], t = p.items[i], bi = target[i], b = p.bins[bi];
      select(i); glow($bin(bi), true); anim($bin(bi), 'pop');
      timers.push(setTimeout(() => anim($bin(bi), 'pop'), 900), setTimeout(() => glow($bin(bi), false), 3600));
      api.say(b.other ? '이건 어디에도 안 맞아! 반짝이는 상자에 넣어 봐.'
        : p.labelled ? `이건 ${nameOf(t)}. ${binName(b)} 바구니가 반짝여!`
          : `반짝이는 바구니는 모두 ${b.color ? CADJ[b.color] + '색' : art.SHAPE_NAMES[b.kind]}! 이것도 ${b.color ? CADJ[b.color] + '색이야' : josa(art.SHAPE_NAMES[b.kind], '이야', '야')}.`);
    });

    api.say(p.mode === 'odd' ? '나눠 담자! 안 맞는 건 물음표 상자에 넣어 줘.'
      : !p.labelled ? '바구니에 든 그림을 잘 봐! 같은 것끼리 모이게 넣어 볼까?'
        : p.mode === 'two' ? '크기와 색을 함께 보고 바구니에 나눠 담아 볼까?'
          : `${p.mode === 'color' ? '같은 색' : '같은 모양'}끼리 담자! 그림을 누르고 바구니를 눌러 봐.`);
    return () => timers.forEach(clearTimeout);
  },
};
