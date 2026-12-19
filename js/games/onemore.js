// 하나 더·하나 덜 — 쟁반에 놓인 사물에 하나를 더 놓거나 하나를 치우면 몇 개가 되는지 직접 해 보고 숫자를 고른다.
// 단계: 1) 하나 더, 7 이하 (1~6개에 하나 더: 6가지)  2) 하나 덜, 7 이하 (2~7개에서 하나 덜: 6가지)  3) 하나 더·하나 덜이 섞임, 10 이하
//       4) 둘 더·둘 덜, 10 이하  5) 그림 없이 숫자 줄(수직선)에서 하나 더 큰 수·하나 더 작은 수, 20 이하
// 직전 문제와 답이 같은 문제는 이어서 내지 않는다 (mount에서 직전 답을 적어 두고 generate가 피한다).
// 탐색: 바구니의 사물을 누르면 쟁반에 놓이고(다시 누르면 돌아감), 쟁반의 사물을 누르면 치워진다(다시 누르면 돌아옴). 오답으로 세지 않는다.
// 담이 힌트: 대신 더 놓거나 치운 뒤 하나씩 번호를 붙여 세어 준다. 5단계는 숫자 줄에서 한 칸 뛰는 화살표.
import * as art from '../art.js';
import { h, choices, josa, COUNT_ADJ } from '../ui.js';
const { C } = art;

const nj = (n, a, b) => n + ([0, 1, 3, 6, 7, 8].includes(n % 10) ? a : b);   // 숫자를 한자어로 읽을 때의 조사
const HOW = ['', '하나', '둘'];
const SIZE = 88;
const state = { prev: null };                         // 직전에 화면에 나온 문제의 답

export default {
  id: 'onemore', zone: 'op', name: '하나 더·하나 덜',
  iconArt: `<ellipse cx="20" cy="34" rx="17" ry="7" fill="#fff"/><circle cx="12" cy="26" r="6" fill="${C.BERRY}"/><circle cx="26" cy="26" r="6" fill="${C.BERRY}"/><circle cx="38" cy="12" r="6" fill="${C.PAPER}" stroke-dasharray="3 4"/><path d="M38 9 v6 M35 12 h6" stroke-width="2.5"/>`,
  key: p => `${p.dir}${p.k}|${p.n}`,   // 사물 종류만 다른 같은 수는 같은 문제로 본다
  generate(stage, rng) {
    let dir = 'more', k = 1, n, answer;
    for (let t = 0; t < 20; t++) {   // 직전 문제와 답이 같으면 다시 뽑는다
      if (stage === 1) n = rng.int(1, 6);
      else if (stage === 2) { dir = 'less'; n = rng.int(2, 7); }
      else if (stage === 3) { dir = rng.pick(['more', 'less']); n = dir === 'more' ? rng.int(4, 9) : rng.int(5, 10); }
      else if (stage === 4) { k = 2; dir = rng.pick(['more', 'less']); n = dir === 'more' ? rng.int(2, 8) : rng.int(3, 10); }
      else { dir = rng.pick(['more', 'less']); n = dir === 'more' ? rng.int(9, 19) : rng.int(10, 20); }
      answer = n + (dir === 'more' ? 1 : -1) * k;
      if (answer !== state.prev) break;
    }
    const max = stage === 5 ? 20 : 10;
    // 보기(작은 수부터): 정답 자리가 한쪽으로 쏠리지 않게 "정답보다 작은 보기가 몇 개인지"를 먼저 고른다.
    // 될 수 있으면 처음 수 n(그대로 둔 실수)을 넣고, 범위 끝에 가까운 답은 반대쪽 자리를 더 자주 준다.
    const lo = Math.min(2, answer - 1), hi = Math.min(2, max - answer);
    const ok = [0, 1, 2].filter(j => j <= lo && 2 - j <= hi);
    const w = ok.map(j => answer - 1 < 4 ? j + 1 : max - answer < 4 ? 3 - j : 1);
    let r = rng() * w.reduce((x, y) => x + y, 0), j = ok[ok.length - 1];
    for (let i = 0; i < ok.length; i++) { r -= w[i]; if (r < 0) { j = ok[i]; break; } }
    const options = j === 0 ? [answer, answer + 1, answer + 2] : j === 2 ? [answer - 2, answer - 1, answer]
      : [n < answer ? n : answer - 1, answer, n > answer ? n : answer + 1];
    return { dir, k, n, answer, line: stage === 5, kind: rng.pick(['apple', 'acorn', 'flower']), options };
  },
  _state: state,
  mount(el, p, api) {
    state.prev = p.answer;
    const timers = [], still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const more = p.dir === 'more', name = art.THING_NAMES[p.kind];
    let apply = () => {};                                  // 정답 뒤·힌트 때 그림을 답의 모습으로 바꾼다

    if (p.line) {
      // --- 5단계: 숫자 줄 ---
      const lo = Math.max(0, Math.min(14, p.n - 3)), tx = v => 152 + (v - lo) * 120, vals = Array.from({ length: 7 }, (_, i) => lo + i);
      el.innerHTML = `${art.meadow()}
<svg role="img" aria-label="${lo}부터 ${lo + 6}까지의 숫자 줄. ${p.n}에 보리가 서 있고, ${more ? '바로 뒤' : '바로 앞'} 칸은 빈칸" width="1024" height="768" viewBox="0 0 1024 768" style="position:absolute;left:0;top:0;pointer-events:none" fill="none" stroke="${C.INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
<rect x="60" y="150" width="904" height="330" rx="34" fill="${C.PAPER}" stroke-width="4"/><path d="M96 330 H928 M912 316 l16 14 l-16 14 M112 316 l-16 14 l16 14 ${vals.map(v => `M${tx(v)} 314 v32`).join(' ')}"/><g data-arc stroke="${C.BERRY}" stroke-width="7"></g></svg>
<div data-mark aria-hidden="true" style="position:absolute;left:${tx(p.n) - 36}px;top:224px;width:72px;${still ? '' : 'transition:left .5s;'}pointer-events:none">${art.bori(72)}</div>`;
      const mark = el.querySelector('[data-mark]'), arc = el.querySelector('[data-arc]');
      const ticks = new Map();
      vals.forEach(v => {
        const q = v === p.answer;
        const b = h(`<button aria-label="${q ? '빈칸' : v}" style="position:absolute;left:${tx(v) - 46}px;top:360px;width:92px;height:84px;border:4px ${q ? 'dashed' : 'solid'} ${C.INK};border-radius:24px;background:${v === p.n ? C.HONEY : '#fff'};padding:0;font-size:50px;line-height:1">${q ? '?' : v}</button>`);
        b.addEventListener('click', () => { if (api.solved) return; mark.style.left = `${tx(v) - 36}px`; api.say(q ? '여기는 몇일까?' : `${v}!`); });
        el.append(b); ticks.set(v, b);
      });
      apply = (reveal) => {
        mark.style.left = `${tx(p.answer) - 36}px`;
        const a = tx(p.n), b = tx(p.answer), d = more ? -1 : 1;
        arc.innerHTML = `<path d="M${a} 300 Q${(a + b) / 2} 236 ${b} 300"/><path d="M${b + d * 22} 290 L${b} 300 L${b + d * 6} 276"/>`;
        if (reveal) { const t = ticks.get(p.answer); t.textContent = p.answer; t.style.borderStyle = 'solid'; t.style.background = '#DDF0DF'; t.classList.add('pop'); }
      };
      api.setHint(() => { apply(false); api.say(more ? `오른쪽으로 한 칸 가면 하나 더 커져. ${p.n} 바로 다음 수는 뭘까?` : `왼쪽으로 한 칸 가면 하나 더 작아져. ${p.n} 바로 앞의 수는 뭘까?`); });
      api.say(`${p.n}보다 하나 더 ${more ? '큰' : '작은'} 수는 뭘까?`);
    } else {
      // --- 1~4단계: 쟁반과 바구니 ---
      const total = more ? p.n + p.k : p.n, rows = total > 5 ? 2 : 1, y0 = rows === 1 ? 268 : 208;
      const slot = i => ({ x: 140 + (i % 5) * 100, y: y0 + Math.floor(i / 5) * 124 });
      const spot = j => ({ x: 828 - (p.k * 104 - 16) / 2 + j * 104, y: 270 });   // 바구니 가운데에 나란히
      el.innerHTML = `${art.wide(art.room('#FBE9C8', '#E7BE8C', 548, 4))}
<svg aria-hidden="true" width="1024" height="768" viewBox="0 0 1024 768" style="position:absolute;left:0;top:0;pointer-events:none" fill="none" stroke="${C.INK}" stroke-width="4" stroke-linejoin="round">
<rect x="56" y="150" width="912" height="372" rx="36" fill="#F3D7A6"/><rect x="112" y="${y0 - 24}" width="544" height="${rows * 124 + 12}" rx="40" fill="#fff"/><rect x="124" y="${y0 - 12}" width="520" height="${rows * 124 - 12}" rx="30" fill="${C.PAPER}" stroke-width="2.5"/>
${more ? `<path d="M706 300 h244 l-18 112 q-4 16 -20 16 h-168 q-16 0 -20 -16 Z" fill="${C.WOOD}"/><path d="M746 258 q82 -70 164 0" stroke-width="7" stroke="${C.WOOD}"/><path d="M728 340 h200 M734 376 h188" stroke-width="3"/>` : ''}</svg>`;
      const pic = art.THINGS[p.kind](Math.round(SIZE * 0.8));
      const base = `position:absolute;width:${SIZE}px;height:${SIZE}px;display:flex;align-items:center;justify-content:center;padding:0;background:transparent;border-radius:50%;`;
      const put = (node, q) => { node.style.left = `${q.x}px`; node.style.top = `${q.y}px`; };
      const fixed = [], extra = [], onPlate = [];
      const clearBadges = () => { timers.splice(0).forEach(clearTimeout); el.querySelectorAll('[data-badge]').forEach(b => b.remove()); };
      const calm = () => el.querySelectorAll('.pulse').forEach(b => b.classList.remove('pulse'));   // 처음 누를 곳을 알려 주던 반짝임을 끈다
      if (more) {
        for (let i = 0; i < p.n; i++) { const s = h(`<span style="${base}border:4px solid transparent">${pic}</span>`); put(s, slot(i)); el.append(s); fixed.push(s); }
        for (let j = 0; j < p.k; j++) {
          const b = h(`<button style="${base}border:4px dashed ${C.INK};background:rgba(255,255,255,.85);${still ? '' : 'transition:left .35s,top .35s;'}">${pic}</button>`);
          b.classList.add('pulse');
          b.addEventListener('click', () => { if (api.solved) return; calm(); clearBadges(); b._on = !b._on; layout(); api.say(b._on ? `${HOW[1]} 더 놓았어. 이제 몇 개일까?` : '바구니에 도로 넣었어.'); });
          el.append(b); extra.push(b);
        }
      } else {
        for (let i = 0; i < p.n; i++) {
          const b = h(`<button style="${base}border:4px solid transparent;${still ? '' : 'transition:opacity .3s;'}">${pic}</button>`); put(b, slot(i));
          if (i === p.n - 1) b.classList.add('pulse');
          b.addEventListener('click', () => {
            if (api.solved) return; calm();
            if (!b._off && fixed.filter(x => x._off).length >= p.k) { api.say(`${HOW[p.k]}만 치우면 돼! 치운 걸 다시 누르면 돌아와.`); return; }
            clearBadges(); b._off = !b._off; layout(); api.say(b._off ? `${HOW[1]} 치웠어. 이제 몇 개 남았을까?` : '다시 놓았어.');
          });
          el.append(b); fixed.push(b);
        }
      }
      function layout() {
        onPlate.length = 0;
        if (more) {
          fixed.forEach(s => onPlate.push(s)); let c = p.n;
          extra.forEach((b, j) => {
            put(b, b._on ? slot(c++) : spot(j)); if (b._on) onPlate.push(b);
            b.style.borderStyle = b._on ? 'solid' : 'dashed'; b.style.borderColor = b._on ? C.HONEY : C.INK;
            b.setAttribute('aria-label', b._on ? `쟁반에 더 놓은 ${name}. 누르면 바구니로 돌아가요` : `바구니의 ${name}. 누르면 쟁반에 놓아요`);
          });
        } else fixed.forEach(b => {
          if (!b._off) onPlate.push(b);
          b.style.opacity = b._off ? '.3' : '1'; b.firstElementChild.style.transform = b._off ? 'scale(.78)' : ''; /* 단추 크기는 그대로, 그림만 줄인다 */ b.style.borderColor = b._off ? C.INK : 'transparent'; b.style.borderStyle = b._off ? 'dashed' : 'solid';
          b.setAttribute('aria-label', b._off ? `치운 ${name}. 누르면 다시 놓아요` : `쟁반의 ${name}. 누르면 치워요`);
        });
      }
      layout();
      const how = josa(HOW[p.k], '을', '를');
      apply = () => {
        calm();
        if (more) extra.forEach(b => { b._on = true; });
        else { let off = fixed.filter(b => b._off).length; for (let i = fixed.length - 1; i >= 0 && off < p.k; i--) if (!fixed[i]._off) { fixed[i]._off = true; off++; } }
        layout();
      };
      api.setHint(() => {
        calm(); clearBadges(); apply();
        api.say(more ? `${how} 더 놓았어. 담이랑 같이 세어 보자. 하나, 둘…` : `${how} 치웠어. 남은 걸 같이 세어 보자. 하나, 둘…`);
        onPlate.forEach((node, i) => timers.push(setTimeout(() => node.append(h(`<b data-badge class="pop" style="position:absolute;right:-6px;top:-6px;min-width:34px;height:34px;box-sizing:border-box;border-radius:17px;background:${C.HONEY};border:3px solid ${C.INK};font-size:21px;line-height:28px;text-align:center;font-weight:normal;color:${C.INK};opacity:1">${i + 1}</b>`)), 700 + i * 450)));
      });
      api.say(more ? `${name} ${COUNT_ADJ[p.n]} 개에 ${how} 더 놓으면 몇 개일까?` : `${name} ${COUNT_ADJ[p.n]} 개에서 ${how} 치우면 몇 개일까?`);   // 말풍선 세 줄 이하. 누를 곳은 반짝임으로 알려 준다
    }

    const ctl = choices(el, p.options.map(v => ({ value: v, html: String(v), label: `${v}` })), (v) => {
      if (v !== p.answer) {
        ctl.mark(v, 'no');
        api.wrong(p.line ? `괜찮아! 숫자 줄에서 ${p.n}의 ${more ? '오른쪽' : '왼쪽'} 칸을 살펴볼까?` : more ? `괜찮아! 바구니에서 ${HOW[p.k]} 꺼내 놓고 다시 세어 볼까?` : `괜찮아! ${HOW[p.k]} 눌러 치우고 남은 걸 세어 볼까?`);
        return;
      }
      ctl.mark(v, 'ok'); ctl.lock(); apply(true);
      api.correct(p.line ? `맞아! ${p.n}보다 하나 더 ${more ? '큰' : '작은'} 수는 ${nj(p.answer, '이야', '야')}!` : `맞아! ${p.n}보다 ${HOW[p.k]} 더 ${more ? '많으면' : '적으면'} ${nj(p.answer, '이야', '야')}!`);
    });
    return () => timers.forEach(clearTimeout);
  },
};
