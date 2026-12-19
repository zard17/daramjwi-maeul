// 패턴 잇기 — 기준 구현. 기차 칸에 실린 모양의 규칙을 찾아 빈칸에 탈 것을 고른다.
// 단계: 1) AB  2) ABB·AAB  3) ABC  4) 가운데 빈칸  5) 모양과 색이 따로 바뀜
import * as art from '../art.js';
import { h, choices } from '../ui.js';
const { C } = art;
const COLOR_NAMES = { [C.BERRY]: '빨간', [C.SKY]: '파란', [C.HONEY]: '노란', [C.LEAF]: '초록' };
const key = t => t.kind + t.color;
const nameOf = t => `${COLOR_NAMES[t.color]} ${art.SHAPE_NAMES[t.kind]}`;
const N = 6;

// 화면에 실제로 나온 문제의 답(mount에서 적는다). 같은 것(빨간 별…)이 답으로 이어지지 않게 바로 앞 두 문제의 답은 피한다
const shown = [];
const note = p => { shown.push(key(p.seq[p.blank])); if (shown.length > 2) shown.shift(); };
function make(stage, rng) {
  const kinds = rng.shuffle(['circle', 'square', 'triangle', 'star']), cols = rng.shuffle([C.BERRY, C.SKY, C.HONEY, C.LEAF]);
  const T = i => ({ kind: kinds[i], color: cols[i] });
  let seq, blank = N - 1, wrong, unitLen = 0;
  if (stage === 5) {
    seq = Array.from({ length: N }, (_, i) => ({ kind: kinds[i % 2], color: cols[i % 3] }));
    blank = rng.pick([3, 4, 5]); const a = seq[blank];
    wrong = [{ kind: a.kind, color: rng.pick(cols.slice(0, 3).filter(c => c !== a.color)) }, { kind: kinds[a.kind === kinds[0] ? 1 : 0], color: a.color }];
  } else {
    const unit = stage === 1 ? [0, 1] : stage === 2 ? rng.pick([[0, 1, 1], [0, 0, 1]]) : stage === 3 ? [0, 1, 2] : rng.pick([[0, 1], [0, 1, 1], [0, 0, 1], [0, 1, 2]]);
    unitLen = unit.length; seq = Array.from({ length: N }, (_, i) => T(unit[i % unitLen]));
    if (stage === 4) blank = rng.int(2, 4);
    const a = seq[blank];
    wrong = [0, 1, 2, 3].map(i => ({ t: T(i), inUnit: unit.includes(i) })).filter(o => key(o.t) !== key(a)).sort((x, y) => y.inUnit - x.inUnit).slice(0, 2).map(o => o.t);
  }
  return { seq, blank, unitLen, options: rng.shuffle([seq[blank], ...wrong]) };
}

export default {
  id: 'pattern', zone: 'pat', name: '패턴 잇기', icon: 'pat',
  _note: note,
  generate(stage, rng) {
    let q = make(stage, rng);
    for (let t = 0; t < 12 && shown.includes(key(q.seq[q.blank])); t++) q = make(stage, rng);
    return q;
  },
  mount(el, p, api) {
    note(p);
    const ans = p.seq[p.blank];
    const car = (i, inner) => `<g transform="translate(${176 + i * 136} 0)"><path d="M-10 118 h10"/><rect x="0" y="70" width="116" height="70" rx="12" fill="${C.PAPER}"/><circle cx="28" cy="146" r="15" fill="${C.INK}"/><circle cx="88" cy="146" r="15" fill="${C.INK}"/><circle cx="28" cy="146" r="5" fill="${C.HONEY}" stroke="none"/><circle cx="88" cy="146" r="5" fill="${C.HONEY}" stroke="none"/><g data-car="${i}">${inner}</g></g>`;
    const tok = t => `<g transform="translate(22 4) scale(.72)" stroke-width="5.5">${art.shapeInner(t.kind, t.color)}</g>`;
    const hole = `<rect x="28" y="12" width="60" height="60" rx="8" fill="rgba(255,255,255,.01)" stroke-dasharray="4 12"/><text x="58" y="58" text-anchor="middle" font-size="46" fill="${C.INK}" stroke="none">?</text>`;
    const label = p.seq.map((t, i) => i === p.blank ? '빈칸' : nameOf(t)).join(', ');
    el.innerHTML = `${art.wide(art.band('#CFEAF5') + art.cloud(-260, 130) + art.cloud(1150, 150, .9) + art.hill('M0 300 Q250 220 520 290 T1024 250', '#A9D58A') + art.trees([[-90, 290, 1.3], [-250, 320, 1], [1110, 250, 1.3], [1270, 300, 1]]) + art.band('#8CC66B', 420) + art.hline(412, C.INK, 5) + `<path d="${Array.from({ length: 29 }, (_, i) => `M${-340 + i * 60} 412 v16`).join(' ')}" stroke="#7A4A2A" stroke-width="8" stroke-linecap="round"/>`)}
<svg role="img" aria-label="기차에 실린 모양: ${label}" width="1024" height="200" viewBox="0 0 1024 200" style="position:absolute;left:0;top:250px" fill="none" stroke="${C.INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
<path d="M40 20 q-6 -18 10 -22 q14 -10 24 4" fill="#fff"/><rect x="36" y="34" width="26" height="40" fill="${C.INK}"/><rect x="22" y="70" width="110" height="70" rx="12" fill="${C.FOREST}"/><rect x="92" y="30" width="62" height="110" rx="10" fill="${C.LEAF}"/><rect x="106" y="46" width="34" height="34" rx="6" fill="#CFEAF5"/>
<circle cx="52" cy="146" r="15" fill="${C.INK}"/><circle cx="118" cy="140" r="21" fill="${C.INK}"/><circle cx="118" cy="140" r="7" fill="${C.HONEY}" stroke="none"/><circle cx="52" cy="146" r="5" fill="${C.HONEY}" stroke="none"/>
${p.seq.map((t, i) => car(i, i === p.blank ? hole : tok(t))).join('')}
<g data-el="units" stroke="${C.BERRY}" stroke-width="6"></g></svg>`;
    const ctl = choices(el, p.options.map(t => ({ value: key(t), html: art.shape(t.kind, t.color, 84), label: nameOf(t) })), (v) => {
      if (v === key(ans)) {
        ctl.mark(v, 'ok'); ctl.lock();
        const g = el.querySelector(`[data-car="${p.blank}"]`); g.innerHTML = tok(ans); g.classList.add('pop');
        api.correct(`맞아! 빈칸에는 ${nameOf(ans)}${ans.kind === 'star' ? '이' : '가'} 타!`);
      } else { ctl.mark(v, 'no'); api.wrong('괜찮아! 앞 칸부터 소리 내어 읽어 볼까?'); }
    });
    // 담이 힌트: 되풀이되는 묶음마다 밑줄을 그어 준다 (5단계는 모양만 따로 그려 준다)
    api.setHint(() => {
      const u = el.querySelector('[data-el="units"]'); let d = '';
      if (!p.unitLen) {                       // 5단계: 칸마다 모양만 따로 작게 그려 준다 (빈칸 모양도 보인다 → 남은 것은 색)
        u.innerHTML = p.seq.map((t, i) => `<g transform="translate(${176 + i * 136 + 42} 166) scale(.32)" stroke="${C.INK}" stroke-width="10">${art.shapeInner(t.kind, '#fff')}</g>`).join('');
        api.say('모양만 먼저 볼까? 밑에 그린 모양을 봐. 그다음에 색을 봐!'); return;
      }
      for (let s = 0; s < N; s += p.unitLen) { const x1 = 176 + s * 136 + 6, x2 = 176 + Math.min(N, s + p.unitLen) * 136 - 26; d += `<path d="M${x1} 180 v10 H${x2} v-10"/>`; }
      u.innerHTML = d; api.say(`${p.unitLen === 2 ? '두' : '세'} 칸씩 같은 묶음이 되풀이돼. 빨간 줄을 봐!`);
    });
    api.say('빈칸에는 무엇이 탈까?');
  },
};
