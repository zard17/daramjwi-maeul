// 그림자 맞추기 (모양 공방) — 위의 색 그림을 보고, 아래 검은 그림자 가운데 그 그림의 그림자를 고른다.
// 단계: 1) 전혀 다른 사물의 그림자 3개  2) 윤곽이 비슷한 사물이 섞임 (토끼와 고양이, 주전자와 컵)
//       3) 같은 사물인데 한 군데만 다른 그림자 (귀가 하나, 꼬리가 없음)  4) 돌려 놓은 그림자 (90°·180°)
//       5) 좌우로 뒤집힌 그림자와 구별, 보기 4개
// 그림은 모두 이 파일의 오리지널 SVG (120×120). 같은 그림을 한 가지 어두운 색으로 칠한 것이 그림자다.
import * as art from '../art.js';
import { h, josa } from '../ui.js';
const { C } = art;

const DARK = '#2E2630';
// 그림 하나 = (v, f, d) → 마크업. v: ''(온전함) | 'a' | 'b' (한 군데가 다른 모양), f(색): 칠 색, d(마크업): 그림자에는 없는 속 무늬
const FIGS = {
  rabbit: { name: '토끼', draw: (v, f, d) => `<circle cx="15" cy="84" r="${v === 'b' ? 0 : 13}" fill="${f('#fff')}"/><ellipse cx="78" cy="22" rx="7" ry="19" transform="rotate(-12 78 22)" fill="${f('#F3E3D3')}"/>${v === 'a' ? '' : `<ellipse cx="93" cy="23" rx="7" ry="19" transform="rotate(12 93 23)" fill="${f('#F3E3D3')}"/>`}<ellipse cx="56" cy="82" rx="34" ry="26" fill="${f('#F3E3D3')}"/><ellipse cx="80" cy="106" rx="16" ry="7" fill="${f('#F3E3D3')}"/><circle cx="84" cy="52" r="20" fill="${f('#F3E3D3')}"/>${d(`<circle cx="91" cy="48" r="3" fill="${C.INK}"/><path d="M100 56 h4" stroke="${C.BERRY}"/><path d="M40 78 Q52 68 62 80"/>`)}` },
  cat: { name: '고양이', draw: (v, f, d) => `${v === 'a' ? '' : `<path d="M36 102 C8 106 0 76 12 58 C17 51 26 56 21 65 C14 80 22 90 38 88Z" fill="${f(C.FUR)}"/>`}<ellipse cx="58" cy="82" rx="28" ry="28" fill="${f(C.FUR)}"/>${v === 'b' ? '' : `<path d="M57 32 L58 8 L74 22Z" fill="${f(C.FUR)}"/>`}<path d="M80 21 L95 8 L97 32Z" fill="${f(C.FUR)}"/><circle cx="76" cy="44" r="22" fill="${f(C.FUR)}"/>${d(`<circle cx="70" cy="42" r="3" fill="${C.INK}"/><circle cx="86" cy="42" r="3" fill="${C.INK}"/><path d="M75 50 l3 3 l3 -3 M62 54 h-10 M94 54 h10"/>`)}` },
  fish: { name: '물고기', draw: (v, f, d) => `${v === 'b' ? `<path d="M32 60 L12 50 L12 70Z" fill="${f(C.HONEY)}"/>` : `<path d="M32 60 L6 36 L6 84Z" fill="${f(C.HONEY)}"/>`}${v === 'a' ? '' : `<path d="M48 42 Q64 12 86 42Z" fill="${f(C.HONEY)}"/>`}<path d="M58 80 L66 100 L78 80Z" fill="${f(C.HONEY)}"/><ellipse cx="66" cy="60" rx="40" ry="24" fill="${f(C.SKY)}"/>${d(`<circle cx="90" cy="54" r="4" fill="${C.INK}"/><path d="M76 44 Q68 60 76 76 M54 50 q6 5 0 10 M44 58 q6 5 0 10"/>`)}` },
  bird: { name: '새', draw: (v, f, d) => `<path d="M52 86 V110 M66 88 V110 M46 110 H58 M60 110 H72" stroke-width="5"/>${v === 'b' ? `<path d="M36 74 L10 102 L24 68Z" fill="${f('#4E9CC4')}"/>` : `<path d="M36 62 L6 42 L12 72Z" fill="${f('#4E9CC4')}"/>`}<ellipse cx="58" cy="68" rx="30" ry="23" transform="rotate(-10 58 68)" fill="${f(C.SKY)}"/><circle cx="84" cy="40" r="17" fill="${f(C.SKY)}"/>${v === 'a' ? '' : `<path d="M99 34 L116 41 L99 48Z" fill="${f(C.HONEY)}"/>`}${d(`<circle cx="88" cy="36" r="3" fill="${C.INK}"/><path d="M44 66 Q58 84 74 64"/>`)}` },
  duck: { name: '오리', draw: (v, f, d) => `${v === 'b' ? '' : `<path d="M18 74 L2 54 L30 62Z" fill="${f('#FFE08A')}"/>`}<path d="M72 50 L68 80 L98 80 L98 52Z" fill="${f('#FFE08A')}"/><ellipse cx="54" cy="82" rx="42" ry="22" fill="${f('#FFE08A')}"/><circle cx="86" cy="40" r="18" fill="${f('#FFE08A')}"/>${v === 'a' ? '' : `<path d="M102 36 h10 a6 6 0 0 1 0 12 h-10Z" fill="${f(C.FUR)}"/>`}${d(`<circle cx="90" cy="35" r="3" fill="${C.INK}"/><path d="M34 80 Q50 96 68 80"/>`)}` },
  teapot: { name: '주전자', draw: (v, f, d) => `${v === 'a' ? '' : `<path d="M28 56 Q0 58 8 82 Q13 96 32 92" stroke-width="11"/>${d(`<path d="M28 56 Q0 58 8 82 Q13 96 32 92" stroke="${C.APRI}" stroke-width="5"/>`)}`}<path d="M84 72 Q102 66 104 40 L117 44 Q115 84 88 92Z" fill="${f(C.APRI)}"/>${v === 'b' ? '' : `<circle cx="58" cy="34" r="9" fill="${f(C.BERRY)}"/>`}<ellipse cx="58" cy="76" rx="35" ry="29" fill="${f(C.APRI)}"/><path d="M34 54 Q58 34 82 54Z" fill="${f(C.BERRY)}"/>${d(`<path d="M40 82 Q58 96 76 82" stroke="#fff"/>`)}` },
  cup: { name: '컵', draw: (v, f, d) => `${v === 'a' ? '' : `<path d="M84 52 Q112 50 110 68 Q108 86 82 84" stroke-width="11"/>${d(`<path d="M84 52 Q112 50 110 68 Q108 86 82 84" stroke="${C.LEAF}" stroke-width="5"/>`)}`}${v === 'b' ? `<ellipse cx="59" cy="102" rx="46" ry="8" fill="${f('#fff')}"/>` : ''}<path d="M30 36 H88 V84 Q88 102 70 102 H48 Q30 102 30 84Z" fill="${f(C.LEAF)}"/>${d(`<path d="M40 52 H78" stroke="#fff"/><path d="M48 26 q-6 -8 0 -16 M66 26 q-6 -8 0 -16" stroke-width="2.4"/>`)}` },
  house: { name: '집', draw: (v, f, d) => `${v === 'a' ? '' : `<rect x="78" y="14" width="15" height="34" fill="${f(C.WOOD)}"/>`}<rect x="26" y="58" width="68" height="52" fill="${f(C.PAPER)}"/><path d="${v === 'b' ? 'M12 62 L32 30 L88 30 L108 62Z' : 'M10 62 L60 16 L110 62Z'}" fill="${f(C.BERRY)}"/>${d(`<path d="M52 110 V88 a9 9 0 0 1 18 0 V110" fill="${C.WOOD}"/><rect x="34" y="70" width="12" height="12" rx="2" fill="${C.SKY}"/><rect x="76" y="70" width="12" height="12" rx="2" fill="${C.SKY}"/>`)}` },
  boat: { name: '배', draw: (v, f, d) => `<path d="M54 82 V12" stroke-width="5"/><path d="M54 12 L36 19 L54 26Z" fill="${f(C.BERRY)}"/>${v === 'a' ? '' : `<path d="M47 34 L20 72 H47Z" fill="${f('#fff')}"/>`}<path d="${v === 'b' ? 'M61 46 L82 72 H61Z' : 'M61 20 L102 72 H61Z'}" fill="${f(C.HONEY)}"/><path d="M8 80 H112 L96 106 H24Z" fill="${f(C.WOOD)}"/>${d(`<path d="M26 92 H94" stroke="#fff"/>`)}` },
  tree: { name: '나무', draw: (v, f, d) => `<rect x="${v === 'b' ? 42 : 51}" y="70" width="${v === 'b' ? 36 : 18}" height="42" fill="${f(C.WOOD)}"/>${v === 'a' ? '' : `<circle cx="34" cy="60" r="19" fill="${f(C.LEAF)}"/><circle cx="86" cy="60" r="19" fill="${f(C.LEAF)}"/>`}<circle cx="60" cy="42" r="33" fill="${f(C.LEAF)}"/>${d(`<circle cx="48" cy="32" r="6" fill="#7DBF7A" stroke="none"/><circle cx="72" cy="50" r="5" fill="${C.BERRY}"/><circle cx="50" cy="56" r="5" fill="${C.BERRY}"/>`)}` },
  pine: { name: '소나무', draw: (v, f, d) => `${v === 'b' ? '' : `<rect x="52" y="94" width="16" height="20" fill="${f(C.WOOD)}"/>`}<path d="M60 50 L102 98 H18Z" fill="${f(C.FOREST)}"/><path d="M60 26 L93 70 H27Z" fill="${f(C.FOREST)}"/>${v === 'a' ? '' : `<path d="M60 6 L84 42 H36Z" fill="${f(C.FOREST)}"/>`}${d(`<path d="M40 86 l8 6 M70 60 l8 6" stroke="#fff"/>`)}` },
  mushroom: { name: '버섯', draw: (v, f, d) => `<path d="${v === 'a' ? 'M34 60 Q24 110 40 110 H80 Q96 110 86 60Z' : 'M46 60 Q40 108 50 110 H70 Q80 108 74 60Z'}" fill="${f(C.PAPER)}"/><path d="${v === 'b' ? 'M28 62 Q28 28 60 28 Q92 28 92 62Z' : 'M8 62 Q8 14 60 14 Q112 14 112 62Z'}" fill="${f(C.BERRY)}"/>${d(v === 'b' ? `<circle cx="50" cy="46" r="5" fill="#fff"/><circle cx="72" cy="44" r="6" fill="#fff"/>` : `<circle cx="36" cy="44" r="7" fill="#fff"/><circle cx="62" cy="32" r="8" fill="#fff"/><circle cx="86" cy="46" r="6" fill="#fff"/>`)}` },
  umbrella: { name: '우산', draw: (v, f, d) => `<path d="${v === 'a' ? 'M60 56 V108' : 'M60 56 V98 a9 9 0 0 0 18 0'}" stroke-width="6"/>${v === 'b' ? '' : '<path d="M60 16 V6" stroke-width="6"/>'}<path d="${v === 'b' ? 'M8 60 Q8 14 60 14 Q112 14 112 60Z' : 'M8 66 Q8 14 60 14 Q112 14 112 66 Q99 38 86 66 Q73 38 60 66 Q47 38 34 66 Q21 38 8 66Z'}" fill="${f(C.SKY)}"/>${d(`<path d="M60 14 Q42 34 34 64 M60 14 Q78 34 86 64" stroke-width="2.4"/>`)}` },
};
export const FIG_IDS = Object.keys(FIGS);
// 윤곽이 비슷한 짝 (2·4·5단계의 헷갈리는 보기)
const SIM = { rabbit: ['cat'], cat: ['rabbit'], fish: ['bird', 'duck'], bird: ['duck'], duck: ['bird'], teapot: ['cup'], cup: ['teapot'], house: ['boat', 'pine'], boat: ['house'], tree: ['mushroom', 'umbrella'], pine: ['tree', 'house'], mushroom: ['umbrella', 'tree'], umbrella: ['mushroom'] };
const CHIRAL = ['rabbit', 'cat', 'fish', 'bird', 'duck', 'teapot', 'cup', 'house', 'boat'];   // 좌우가 뚜렷이 다른 그림 (5단계)

function figSvg(id, { v = '', sil = false, w = 150 } = {}) {
  const f = c => (sil ? DARK : c), d = m => (sil ? '' : m);
  return `<svg aria-hidden="true" width="${w}" height="${w}" viewBox="0 0 120 120" fill="none" stroke="${sil ? DARK : C.INK}" stroke-width="${sil ? 2 : 3}" stroke-linecap="round" stroke-linejoin="round" style="display:block">${FIGS[id].draw(v, f, d)}</svg>`;
}
const opt = (fig, v = '', rot = 0, flip = false) => ({ fig, v, rot, flip });
export const sig = o => `${o.fig}/${o.v}/${o.flip ? 1 : 0}`;   // 돌리기 전의 모양

export default {
  id: 'shadow', zone: 'shape', name: '그림자 맞추기',
  iconArt: `<path d="M22 28 Q22 14 33 14 Q44 14 44 28Z M29 28 v12 h8 v-12" fill="${C.INK}"/><path d="M4 20 Q4 6 15 6 Q26 6 26 20Z" fill="${C.BERRY}"/><path d="M11 20 v12 h8 v-12Z" fill="${C.PAPER}"/>`,
  generate(stage, rng) {
    const fig = rng.pick(stage === 5 ? CHIRAL : FIG_IDS);
    const others = rng.shuffle(FIG_IDS.filter(k => k !== fig));
    const near = rng.pick(SIM[fig]), far = others.filter(k => !SIM[fig].includes(k) && !(SIM[k] || []).includes(fig));
    const rots = rng.shuffle([90, 180, 270]);
    let options;
    if (stage === 1) options = [opt(fig), opt(far[0]), opt(far[1])];
    else if (stage === 2) options = [opt(fig), opt(near), opt(far[0])];
    else if (stage === 3) options = [opt(fig), opt(fig, 'a'), opt(fig, 'b')];
    else if (stage === 4) options = [opt(fig, '', rots[0]), opt(near, '', rng.pick([0, 90, 180, 270])), opt(fig, rng.pick(['a', 'b']), rots[1])];
    else { const v = rng.pick(['a', 'b']); options = [opt(fig), opt(fig, '', 0, true), opt(fig, v), rng() < 0.5 ? opt(fig, v, 0, true) : opt(near)]; }
    options = rng.shuffle(options);
    return { stage, fig, options, answer: options.findIndex(o => o.fig === fig && !o.v && !o.flip) };
  },
  key: p => p.fig,   // 한 판에서 같은 그림이 두 번 나오지 않게
  mount(el, p, api) {
    const timers = []; let dead = false;
    const later = (fn, ms) => timers.push(setTimeout(() => { if (!dead) fn(); }, ms));
    const name = FIGS[p.fig].name, n = p.options.length, ans = p.options[p.answer];
    const CW = 184, gap = n === 4 ? 22 : 34, x0 = 512 - (n * CW + (n - 1) * gap) / 2;
    el.innerHTML = `${art.wide(art.room('#FBE9C8', '#E7BE8C'))}
<div role="img" aria-label="${name} 그림" style="position:absolute;left:402px;top:114px;width:220px;height:220px;background:#fff;border:4px solid ${C.INK};border-radius:34px;box-shadow:0 7px 0 rgba(59,42,32,.2);display:flex;align-items:center;justify-content:center">
<div data-el="pic" style="position:relative;width:180px;height:180px;transition:transform .8s"><div data-el="lit" style="transition:opacity .7s">${figSvg(p.fig, { w: 180 })}</div><div data-el="dark" style="position:absolute;inset:0;opacity:0;transition:opacity .7s">${figSvg(p.fig, { w: 180, sil: true })}</div></div></div>`;
    const pic = el.querySelector('[data-el="pic"]'), dark = el.querySelector('[data-el="dark"]'), lit = el.querySelector('[data-el="lit"]');
    const lights = on => { dark.style.opacity = on ? 0 : 1; lit.style.opacity = on ? 1 : 0; if (on) pic.style.transform = ''; };
    let locked = false;
    const btns = p.options.map((o, i) => {
      const b = h(`<button aria-label="${i + 1}번 그림자" style="position:absolute;left:${x0 + i * (CW + gap)}px;top:352px;width:${CW}px;height:${CW}px;background:${C.PAPER};border:4px solid ${C.INK};border-radius:32px;box-shadow:0 7px 0 rgba(59,42,32,.22);padding:0;display:flex;align-items:center;justify-content:center"><span style="display:block;transform:rotate(${o.rot}deg) scaleX(${o.flip ? -1 : 1})">${figSvg(o.fig, { v: o.v, sil: true, w: 148 })}</span></button>`);
      b.addEventListener('click', () => {
        if (locked || api.solved) return;
        b.classList.remove('wiggle', 'pop'); void b.offsetWidth;
        if (i === p.answer) {
          locked = true; b.classList.add('pop'); b.style.background = C.HONEY; b.style.outline = `6px solid ${C.FOREST}`;
          lights(true);
          api.correct(`맞아! ${josa(name, '이', '가')} 만든 그림자야!`);
        } else {
          b.classList.add('wiggle'); b.disabled = true; b.style.opacity = .45;
          api.wrong(o.fig !== p.fig ? `괜찮아! 그건 ${FIGS[o.fig].name} 그림자 같아. 바깥 모양을 다시 볼까?`
            : o.flip ? '괜찮아! 그건 반대쪽을 보고 있어. 어느 쪽을 볼까?'
              : '괜찮아! 튀어나온 곳이 조금 달라. 하나씩 견줘 볼까?');
        }
      });
      el.append(b); return b;
    });
    // 담이 힌트: 위 그림의 불을 꺼서 그림자로 바꿔 보여 준다 (돌려 놓은 단계에서는 같은 쪽으로 돌려서)
    api.setHint(() => {
      if (api.solved) return;
      lights(false); if (ans.rot) later(() => { pic.style.transform = `rotate(${ans.rot}deg)`; }, 800);
      later(() => lights(true), ans.rot ? 5200 : 3800);
      api.say(ans.rot ? '불을 끄고 빙글 돌렸어. 똑같은 그림자를 찾아봐!' : '담이가 불을 꺼 볼게. 이런 그림자가 생겨. 똑같은 걸 찾아봐!');
    });
    api.say(p.stage === 4 ? `${name}의 그림자가 빙글 돌아가 있어. 어느 것일까?` : p.stage === 5 ? `${name}의 그림자는 어느 것일까? 보는 쪽도 잘 봐!` : `${name}의 그림자는 어느 것일까?`);
    return () => { dead = true; timers.forEach(clearTimeout); };
  },
};
