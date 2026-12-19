// 하나씩 세기 — 기준 구현. 사물을 하나씩 누르면 번호가 붙고, 모두 몇 개인지 고른다.
// 단계: 1) 5까지 한 줄  2) 10까지 다섯 개씩 두 줄  3) 10까지 흩어진 배치  4) 15까지 흩어짐  5) 20까지 흩어짐
import * as art from '../art.js';
import { h, choices, numberOptions, josa, COUNT_WORDS, COUNT_ADJ } from '../ui.js';

const RANGE = { 1: [2, 5], 2: [4, 10], 3: [5, 10], 4: [9, 15], 5: [12, 20] };

// 화면에 실제로 나온 문제(mount에서 적는다). 엔진이 generate를 여러 번 불러 다시 뽑아도 이 기록은 흔들리지 않는다.
const shown = [];
const note = p => { shown.push({ n: p.n, kind: p.kind, pos: p.options.indexOf(p.n) }); if (shown.length > 8) shown.shift(); };
// 답 보기 3개: 정답 자리가 가운데로 쏠리지 않게, 최근에 덜 나온 자리에 정답을 두고 가까운 수로 채운다
function options(n, rng, min, max) {
  const feas = [0, 1, 2].filter(i => n - i >= min && n + 2 - i <= max);          // i = 정답보다 작은 보기 수
  if (!feas.length) return numberOptions(n, rng, min, max);
  const used = i => shown.slice(-6).filter(s => s.pos === i).length, least = Math.min(...feas.map(used));
  const pos = rng.pick(feas.filter(i => used(i) === least));
  if (pos === 0) return [n, n + 1, n + 2];
  if (pos === 2) return [n - 2, n - 1, n];
  return [n - (n - 2 >= min && rng() < 0.4 ? 2 : 1), n, n + (n + 2 <= max && rng() < 0.4 ? 2 : 1)];
}

function scatter(n, size, rng) {           // 놀이 영역(x 60–964, y 120–520)을 칸으로 나눠 겹치지 않게 흩는다 (서로 12px 넘게 떨어진다)
  const cols = n > 10 ? 7 : 6, rows = 3, cw = 904 / cols, ch = 400 / rows;
  const cells = rng.shuffle(Array.from({ length: cols * rows }, (_, i) => i)).slice(0, n);
  return cells.map(c => ({
    x: Math.round(60 + (c % cols) * cw + rng() * (cw - size - 14) + 7),
    y: Math.round(120 + Math.floor(c / cols) * ch + rng() * (ch - size - 14) + 7),
  }));
}

export default {
  id: 'count', zone: 'num', name: '하나씩 세기', icon: 'count',
  key: q => String(q.n),                    // 그림만 다른 같은 수(사과 4개, 꽃 4개)도 같은 문제로 본다
  _note: note,
  generate(stage, rng) {
    const [lo, hi] = RANGE[stage], recent = shown.slice(-2).map(s => s.n);   // 바로 앞 두 문제와 같은 수는 피한다
    let n = rng.int(lo, hi); for (let t = 0; t < 20 && recent.includes(n); t++) n = rng.int(lo, hi);
    // 수가 4가지뿐인 1단계는 한 판에 같은 수가 또 나올 수밖에 없다. 그때는 그림이라도 다르게, 그리고 바로 앞과 다른 그림으로
    const KINDS = ['apple', 'acorn', 'flower'], lastKind = shown.length ? shown[shown.length - 1].kind : '', withN = shown.filter(s => s.n === n).map(s => s.kind);
    const kind = rng.pick([KINDS.filter(k => k !== lastKind && !withN.includes(k)), KINDS.filter(k => !withN.includes(k)), KINDS.filter(k => k !== lastKind)].find(a => a.length));
    let size, pos;
    if (stage === 1) { size = 96; const gap = 150, x0 = 512 - ((n - 1) * gap) / 2 - size / 2; pos = Array.from({ length: n }, (_, i) => ({ x: x0 + i * gap, y: 280 })); }
    else if (stage === 2) { size = 88; pos = Array.from({ length: n }, (_, i) => ({ x: 512 - 2 * 140 - size / 2 + (i % 5) * 140, y: 210 + Math.floor(i / 5) * 150 })); }
    else { size = 84; pos = scatter(n, size, rng); }   // 폰에서도 누르기 쉽게 84px
    return { n, kind, size, pos, options: options(n, rng, 1, 20) };
  },
  mount(el, p, api) {
    note(p);
    const name = art.THING_NAMES[p.kind]; let counted = 0; const timers = [];
    el.innerHTML = art.meadow();
    const items = p.pos.map(q => {
      const b = h(`<button class="item" aria-label="${name}" style="left:${q.x}px;top:${q.y}px;width:${p.size}px;height:${p.size}px">${art.THINGS[p.kind](Math.round(p.size * 0.74))}</button>`);
      b.addEventListener('click', () => tap(b)); el.append(b); return b;
    });
    // 눌러서 셀 수 있다는 것을 그림으로: 첫 탭 전까지 (읽는 순서로) 첫 사물이 반짝인다
    const band = q => Math.floor((q.y - 120) / (400 / 3));   // 흩어진 배치는 세 줄 칸 (scatter)
    const first = items[p.pos.reduce((m, q, i) => (band(q) < band(p.pos[m]) || (band(q) === band(p.pos[m]) && q.x < p.pos[m].x) ? i : m), 0)];
    first.classList.add('pulse'); first.style.background = 'rgba(255,255,255,.7)';   // 풀밭·하늘 위에서도 반짝임이 보이게 흰 바탕
    const unpulse = () => { first.classList.remove('pulse'); first.style.background = ''; };
    function tap(b, quiet) {
      unpulse();
      if (b.classList.contains('on')) return;
      counted++; b.classList.add('on', 'pop'); b.append(h(`<span class="n">${counted}</span>`));
      if (!quiet && !api.solved) api.say(counted === p.n ? `${COUNT_WORDS[counted]}! 모두 몇 개일까?` : `${COUNT_WORDS[counted]}!`);
    }
    function clear() { counted = 0; items.forEach(b => { b.classList.remove('on', 'pop'); b.querySelector('.n')?.remove(); }); }
    const ctl = choices(el, p.options.map(v => ({ value: v, html: String(v), label: `${v}` })), (v) => {
      if (v === p.n) { ctl.mark(v, 'ok'); ctl.lock(); unpulse(); api.correct(`맞아! ${josa(name, '은', '는')} 모두 ${COUNT_ADJ[p.n]} 개야!`); }
      else { ctl.mark(v, 'no'); api.wrong(`괜찮아! ${josa(name, '을', '를')} 하나씩 눌러 가며 다시 세어 볼까?`); }
    });
    // 담이 힌트: 처음부터 하나씩 대신 세어 준다
    api.setHint(() => {
      timers.splice(0).forEach(clearTimeout);   // 힌트를 또 눌러도 번호가 뒤섞이지 않게
      unpulse(); clear(); api.say('담이랑 같이 세어 보자. 하나, 둘…');
      items.forEach((b, i) => timers.push(setTimeout(() => tap(b, true), 500 + i * 450)));
      timers.push(setTimeout(() => { if (!api.solved) api.say(`${COUNT_WORDS[p.n]}! 모두 몇 개일까?`); }, 500 + items.length * 450));
    });
    api.say(`${josa(name, '은', '는')} 모두 몇 개일까? 하나씩 눌러 세어 봐!`);
    return () => timers.forEach(clearTimeout);
  },
};
