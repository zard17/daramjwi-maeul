// 가르기·모으기 (도토리 창고) — 도토리를 바구니에 나눠 담거나 한데 모은다. 빈 바구니에 들어갈 수를 고른다.
// 단계: 1) 5 이하 가르기 (전체와 한쪽이 그림)  2) 5 이하 모으기 (두 묶음을 모으면?)  3) 6~10 가르기
//       4) 6~10 가르기, 한쪽은 숫자 자루로 가려짐  5) 같은 수를 가르는 다른 짝 찾기, 또는 세 바구니로 가르기
import * as art from '../art.js';
import { h, choices, numberOptions, josa, COUNT_ADJ } from '../ui.js';
const { C } = art;

const READ = ['영', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구', '십'];   // 숫자 뒤 조사를 맞추려고 읽는 소리를 쓴다
const nj = (n, a, b) => n + josa(READ[n], a, b).slice(1);
const ro = n => { const f = (READ[n].charCodeAt(0) - 0xAC00) % 28; return n + (f === 0 || f === 8 ? '로' : '으로'); };

const acornCell = w => `<span data-a style="position:relative;display:block;width:${w}px;height:${w}px">${art.acorn(w)}</span>`;
// 다섯 개씩 한 줄 (열 칸 틀처럼 보이게)
const pile = (n, w) => `<div style="display:flex;flex-wrap:wrap;gap:4px;width:${Math.min(n, 5) * (w + 4)}px">${acornCell(w).repeat(n)}</div>`;
const sack = n => `<svg aria-hidden="true" width="124" viewBox="0 0 120 130" fill="none" stroke="${C.INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M38 30 C10 60 8 124 60 124 C112 124 110 60 82 30 Z" fill="#E3C08A"/><path d="M36 30 Q60 40 84 30 L94 8 Q60 20 26 8 Z" fill="#D9A566"/><path d="M38 31 H82" stroke="#7A4A2A" stroke-width="7"/><text x="60" y="102" text-anchor="middle" font-size="58" fill="${C.INK}" stroke="none">${n}</text></svg>`;
const numBadge = n => `<span data-num style="position:absolute;right:-16px;top:-20px;min-width:54px;height:54px;box-sizing:border-box;border-radius:27px;background:${C.HONEY};border:3px solid ${C.INK};font-size:36px;line-height:48px;text-align:center">${n}</span>`;

// 같은 문제 = 전체 수와 물어보는 수가 같은 문제. 좌우만 바뀐 것(5를 2와 ?, 5를 ?와 2)도 같은 문제다
const sorted = a => [...a].sort((x, y) => x - y).join('+');
const KEY = q => [q.mode, q.n, q.answer, q.mode === 'split' ? '' : sorted(q.parts), q.pair ? sorted(q.pair) : ''].join('|');
const SPLIT = q => q.n + '=' + sorted(q.parts);   // 같은 가르기(5 = 2 + 3). 어느 쪽을 물어도 닮은 문제라 이어서 내지 않는다
// 화면에 실제로 나온 문제(mount에서 적는다). 엔진이 generate를 여러 번 불러 다시 뽑아도 이 기록은 흔들리지 않는다.
const shown = [];
let tried = [];   // 지난 mount 뒤로 generate가 돌려준 문제. generate가 또 불렸다면 엔진이 그 문제를 버린 것(이번 판에 이미 나옴)이니 피한다
const note = p => { tried = []; shown.push({ key: KEY(p), split: SPLIT(p), n: p.n, answer: p.answer, pos: p.options.indexOf(p.answer) }); if (shown.length > 8) shown.shift(); };
// 후보를 여러 개 만들어, 최근에 나온 문제·닮은 문제·바로 앞 두 문제와 같은 답·같은 전체 수를 되도록 피한다
function cost(q) {
  const k = KEY(q), sp = SPLIT(q), a = shown[shown.length - 1];
  return (tried.includes(k) ? 1000 : 0) + (shown.slice(-2).some(s => s.key === k) ? 100 : 0) + [30, 12, 6].reduce((c, w, i) => c + (shown[shown.length - 1 - i]?.split === sp ? w : 0), 0)
    + (a && a.answer === q.answer ? 10 : 0) + 5 * shown.slice(-4, -1).filter(s => s.answer === q.answer).length + (a && a.n === q.n ? 1 : 0);
}
// 답 보기 3개: 정답 자리가 한쪽으로 쏠리지 않게, 최근에 덜 나온 자리에 정답을 두고 가까운 수로 채운다
function options(n, rng, min, max) {
  const feas = [0, 1, 2].filter(i => n - i >= min && n + 2 - i <= max);          // i = 정답보다 작은 보기 수
  if (!feas.length) return numberOptions(n, rng, min, max);
  const used = i => shown.slice(-6).filter(s => s.pos === i).length, least = Math.min(...feas.map(used));
  const pos = rng.pick(feas.filter(i => used(i) === least));
  if (pos === 0) return [n, n + 1, n + 2];
  if (pos === 2) return [n - 2, n - 1, n];
  return [n - (n - 2 >= min && rng() < 0.4 ? 2 : 1), n, n + (n + 2 <= max && rng() < 0.4 ? 2 : 1)];
}
function make(stage, rng) {
  if (stage === 2) {                       // 모으기
    const n = rng.pick([2, 3, 3, 4, 4, 4, 5, 5, 5]), a = rng.int(1, n - 1);
    return { mode: 'join', n, parts: [a, n - a], hide: -1, sack: -1, pair: null, answer: n, top: 7 };   // 보기는 7까지 (5가 늘 맨 끝에 오지 않게)
  }
  const n = stage === 1 ? rng.pick([2, 3, 3, 4, 4, 4, 5, 5, 5]) : rng.int(6, 10), top = stage === 1 ? 5 : 9;
  if (stage === 5 && rng() < 0.5) {        // 세 바구니
    const a = rng.int(1, n - 2), b = rng.int(1, n - a - 1), parts = [a, b, n - a - b], hide = rng.int(0, 2);
    return { mode: 'three', n, parts, hide, sack: -1, pair: null, answer: parts[hide], top };
  }
  if (stage === 5) {                       // 다른 짝: n은 a와 b, 또 c와 ?
    const a = rng.int(1, n - 1), c = rng.pick(Array.from({ length: n - 1 }, (_, i) => i + 1).filter(v => v !== a && v !== n - a));
    return { mode: 'pair', n, parts: [c, n - c], hide: 1, sack: -1, pair: [a, n - a], answer: n - c, top };
  }
  const a = rng.int(1, n - 1), hide = rng.int(0, 1), parts = [a, n - a];
  return { mode: 'split', n, parts, hide, sack: stage === 4 ? 1 - hide : -1, pair: null, answer: parts[hide], top };
}

export default {
  id: 'split', zone: 'op', name: '가르기·모으기', icon: 'split',
  key: KEY,
  _note: note,
  generate(stage, rng) {
    let best = null, bc = Infinity;
    for (let t = 0; t < 40 && bc > 0; t++) { const q = make(stage, rng), c = cost(q); if (c < bc) { best = q; bc = c; } }
    tried.push(KEY(best)); if (tried.length > 30) tried.shift();
    const { top, ...q } = best;
    return { ...q, options: options(q.answer, rng, 1, top) };
  },
  mount(el, p, api) {
    note(p);
    const timers = []; const [a, b] = p.parts;
    // --- 바구니 자리 ---
    const boxes = [], lines = []; const WHOLE = '#FFE9B0', PART = C.PAPER;
    const part = (i, cx, y, w, hh, aw, num) => boxes.push({ key: 'p' + i, cx, y, w, h: hh, n: p.parts[i], aw, num, tone: PART, show: i === p.hide ? 'q' : i === p.sack ? 'sack' : 'pics' });
    if (p.mode === 'split') {
      boxes.push({ key: 'w', cx: 512, y: 126, w: 360, h: 158, n: p.n, aw: 56, tone: WHOLE, show: 'pics' });
      part(0, 290, 372, 360, 158, 56); part(1, 734, 372, 360, 158, 56);
      lines.push('M452 284 L330 372', 'M572 284 L694 372');
    } else if (p.mode === 'join') {
      part(0, 290, 126, 360, 158, 56); part(1, 734, 126, 360, 158, 56);
      boxes.push({ key: 'w', cx: 512, y: 372, w: 360, h: 158, n: p.n, aw: 56, tone: WHOLE, show: 'q' });
      lines.push('M330 284 L452 372', 'M694 284 L572 372');
    } else if (p.mode === 'three') {
      boxes.push({ key: 'w', cx: 512, y: 130, w: 330, h: 136, n: p.n, aw: 46, tone: WHOLE, show: 'pics', num: true });
      [190, 512, 834].forEach((cx, i) => part(i, cx, 380, 290, 146, 46, true));
      lines.push('M430 266 L230 380', 'M512 266 L512 380', 'M594 266 L794 380');
    } else {
      boxes.push({ key: 'w', cx: 512, y: 130, w: 330, h: 136, n: p.n, aw: 46, tone: WHOLE, show: 'pics', num: true });
      [140, 366].forEach((cx, i) => boxes.push({ key: 'e' + i, cx, y: 386, w: 206, h: 140, n: p.pair[i], aw: 32, num: true, tone: PART, show: 'pics' }));
      part(0, 658, 386, 206, 140, 32, true); part(1, 884, 386, 206, 140, 32, true);
      lines.push('M420 266 L253 330 M253 330 L160 386 M253 330 L346 386', 'M604 266 L771 330 M771 330 L678 386 M771 330 L864 386');
    }
    const inner = bx => bx.show === 'q' ? `<span style="font-size:${bx.h > 145 ? 92 : 78}px;line-height:1">?</span>` : bx.show === 'sack' ? sack(bx.n) : pile(bx.n, bx.aw) + (bx.num ? numBadge(bx.n) : '');
    const label = p.mode === 'join' ? `도토리 ${COUNT_ADJ[a]} 개와 ${COUNT_ADJ[b]} 개를 모으기`
      : `도토리 ${COUNT_ADJ[p.n]} 개를 ${p.parts.map((v, i) => i === p.hide ? '빈칸' : `${COUNT_ADJ[v]} 개`).join(', ')}${p.pair ? ` (또는 ${p.pair.map(v => `${COUNT_ADJ[v]} 개`).join(', ')})` : ''}로 가르기`;
    el.innerHTML = `${art.wide(art.room('#FCE9C8', '#D9A566', 548, 5, `<path d="${Array.from({ length: 13 }, (_, i) => `M${-256 + i * 128} 0 V548`).join(' ')}" stroke="#F3D7A6" stroke-width="5"/>`) + art.hline(620, '#C48F52') + art.hline(694, '#C48F52') + `<path d="${lines.join(' ')}" fill="none" stroke="${C.INK}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`)}
<div role="img" aria-label="${label}">${boxes.map(bx => `<div class="abs" data-box="${bx.key}" style="left:${bx.cx - bx.w / 2}px;top:${bx.y}px;width:${bx.w}px;height:${bx.h}px;box-sizing:border-box;border:4px ${bx.show === 'q' ? 'dashed' : 'solid'} ${C.INK};border-radius:28px;background:${bx.show === 'q' ? '#fff' : bx.tone};display:flex;align-items:center;justify-content:center;box-shadow:0 6px 0 rgba(59,42,32,.16)">${inner(bx)}</div>`).join('')}</div>`;
    const $box = k => el.querySelector(`[data-box="${k}"]`);
    const spec = k => boxes.find(bx => bx.key === k);
    const fill = (k, pop) => {               // 빈칸·자루를 도토리 그림으로 바꾼다
      const bx = spec(k), d = $box(k); d.style.borderStyle = 'solid'; d.style.background = bx.tone;
      d.innerHTML = pile(bx.n, bx.aw) + (bx.num || bx.show !== 'pics' ? numBadge(bx.n) : '');
      if (pop) { d.classList.remove('pop'); void d.offsetWidth; d.classList.add('pop'); }
    };
    const qKey = p.mode === 'join' ? 'w' : 'p' + p.hide;

    const ctl = choices(el, p.options.map(v => ({ value: v, html: String(v), label: `${v}` })), (v) => {
      if (v !== p.answer) {
        ctl.mark(v, 'no');
        api.wrong(p.mode === 'join' ? '괜찮아! 두 바구니 도토리를 이어서 세어 볼까?' : p.sack >= 0 ? '괜찮아! 자루에 든 만큼 빼고 남은 걸 세어 볼까?' : '괜찮아! 남은 도토리를 하나씩 세어 볼까?');
        return;
      }
      ctl.mark(v, 'ok'); ctl.lock(); stopHint(); fill(qKey, true);
      api.correct(p.mode === 'three' ? `맞아! ${p.parts[0]}, ${p.parts[1]}, ${nj(p.parts[2], '을', '를')} 모으면 ${nj(p.n, '이야', '야')}!`
        : p.mode === 'join' ? `맞아! ${nj(a, '과', '와')} ${nj(b, '을', '를')} 모으면 ${nj(p.n, '이야', '야')}!`
          : `맞아! ${nj(p.n, '은', '는')} ${nj(a, '과', '와')} ${ro(b)} 가를 수 있어!`);
    });

    // 담이 힌트: 이미 담은 만큼은 흐리게 하고, 남은 도토리에 하나씩 번호를 붙여 세어 준다
    function stopHint() {
      timers.splice(0).forEach(clearTimeout);
      el.querySelectorAll('[data-a]').forEach(s => { s.style.opacity = ''; s.querySelector('b')?.remove(); });
    }
    const tag = (s, i) => {
      const small = s.offsetWidth < 40;
      s.append(h(`<b class="pop" style="position:absolute;right:-5px;top:-7px;min-width:${small ? 22 : 28}px;height:${small ? 22 : 28}px;box-sizing:border-box;border-radius:14px;background:${C.HONEY};border:2.5px solid ${C.INK};font-size:${small ? 15 : 19}px;line-height:${small ? 17 : 23}px;text-align:center;font-weight:normal">${i}</b>`));
    };
    api.setHint(() => {
      stopHint();
      if (p.mode === 'join') {
        const all = [...$box('p0').querySelectorAll('[data-a]'), ...$box('p1').querySelectorAll('[data-a]')];
        api.say('담이랑 같이 세어 보자. 하나, 둘…');
        all.forEach((s, i) => timers.push(setTimeout(() => tag(s, i + 1), 500 + i * 450)));
        return;
      }
      if (p.sack >= 0 && $box('p' + p.sack).querySelector('svg text')) fill('p' + p.sack, true);   // 자루를 열어 보여 준다
      const known = p.n - p.answer, all = [...$box('w').querySelectorAll('[data-a]')];
      api.say(`${COUNT_ADJ[known]} 개는 벌써 담았어. 남은 도토리를 세어 보자!`);
      all.slice(0, known).forEach(s => { s.style.opacity = '.3'; });
      all.slice(known).forEach((s, i) => timers.push(setTimeout(() => tag(s, i + 1), 900 + i * 450)));
    });

    api.say(p.mode === 'join' ? '두 바구니 도토리를 한데 모으자! 모두 몇 개일까?'
      : p.mode === 'three' ? `도토리 ${COUNT_ADJ[p.n]} 개를 세 바구니에 나눠 담자! 빈 바구니에는 몇 개일까?`
        : p.mode === 'pair' ? `${nj(p.n, '은', '는')} ${nj(p.pair[0], '과', '와')} ${p.pair[1]}! 또 ${nj(a, '과', '와')} 몇일까?`
          : p.sack >= 0 ? `자루에 ${COUNT_ADJ[p.parts[p.sack]]} 개 담았어. 빈 바구니에는 몇 개일까?`
            : `도토리 ${COUNT_ADJ[p.n]} 개를 두 바구니에 나눠 담자! 빈 바구니에는 몇 개일까?`);
    return () => timers.forEach(clearTimeout);
  },
};
