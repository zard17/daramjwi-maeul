// 빠진 칸 찾기 (칙칙 기차역) — 역에 걸린 깃발 줄이나 그림 표에서 가운데 빠진 칸에 들어갈 것을 고른다.
// 단계: 1) AB 깃발 5장, 가운데 한 칸  2) ABB·AAB 깃발 7장  3) ABC 깃발 7장
//       4) 3×3 그림 표 (옆줄마다 모양, 아랫줄마다 색)  5) 수 규칙 깃발 (2,4,□,8 / 10,8,□,4) 또는 3×3 표 (모양 × 개수)
// 패턴 잇기(pattern.js)는 기차 칸의 "끝 칸"을 잇고, 여기는 늘 양옆에 실마리가 있는 "가운데 칸"·표·수 규칙을 다룬다.
import * as art from '../art.js';
import { h, choices, josa, COUNT_ADJ } from '../ui.js';
const { C } = art;

const COLOR_NAMES = { [C.BERRY]: '빨간', [C.SKY]: '파란', [C.HONEY]: '노란', [C.LEAF]: '초록' };
const SHAPES = ['circle', 'square', 'triangle', 'star'], COLORS = [C.BERRY, C.SKY, C.HONEY, C.LEAF];
// 깃발에 그리는 것: 숲 열매 셋 + 색이 정해진 모양 넷 (색과 모양이 늘 함께 달라서 색만으로 가리지 않는다)
const POOL = [{ kind: 'apple' }, { kind: 'acorn' }, { kind: 'flower' }, { kind: 'star', color: C.HONEY }, { kind: 'circle', color: C.SKY }, { kind: 'square', color: C.LEAF }, { kind: 'triangle', color: C.BERRY }];
const isThing = t => t.kind in art.THINGS;
const tkey = t => typeof t === 'number' ? 'n' + t : t.kind + (t.color || '') + (t.n ? 'x' + t.n : '');
const nameOf = t => typeof t === 'number' ? String(t) : (isThing(t) ? art.THING_NAMES[t.kind] : `${COLOR_NAMES[t.color]} ${art.SHAPE_NAMES[t.kind]}`) + (t.n ? ` ${COUNT_ADJ[t.n]} 개` : '');
const one = (t, w) => isThing(t) ? art.THINGS[t.kind](w) : art.shape(t.kind, t.color, w);
// 그림 하나, 또는 같은 모양 n개 묶음(개수가 크기로 드러나지 않게 늘 같은 크기), 또는 숫자
const pic = (t, w) => typeof t === 'number' ? `<span style="font-size:${Math.round(w * .82)}px;line-height:1">${t}</span>`
  : t.n ? `<span style="display:flex;gap:3px;align-items:center;justify-content:center;width:${w + 24}px">${one(t, Math.round(w * .4)).repeat(t.n)}</span>` : one(t, w);

// 숫자 보기 3개 (작은 수부터, 1~20). 정답이 가운데로 몰리지 않게 정답보다 작은 보기를 몇 개 둘지(0~2)부터 고른다.
function numOpts(n, rng) {
  const below = rng.int(0, 2), set = new Set([n]), lows = [n - 1, n - 2, n - 3], highs = [n + 1, n + 2, n + 3];
  for (const v of lows) if (set.size < 1 + below && v >= 1) set.add(v);
  for (const v of highs) if (set.size < 3 && v <= 20) set.add(v);
  for (const v of lows) if (set.size < 3 && v >= 1) set.add(v);
  return [...set].sort((a, b) => a - b);
}

export default {
  id: 'missing', zone: 'pat', name: '빠진 칸 찾기',
  iconArt: `<circle cx="8.5" cy="24" r="6" fill="${C.BERRY}"/><rect x="16.5" y="16" width="15" height="16" rx="4" fill="#fff" stroke-dasharray="3 4.5"/><text x="24" y="29.5" text-anchor="middle" font-size="14" fill="${C.INK}" stroke="none">?</text><circle cx="39.5" cy="24" r="6" fill="${C.BERRY}"/>`,
  key: p => [p.mode, p.cells.map(tkey).join(','), p.blank].join('|'),
  generate(stage, rng) {
    if (stage <= 3) {                        // 깃발 줄: 되풀이 묶음에서 가운데 한 칸
      const toks = rng.shuffle(POOL).slice(0, 3);
      const unit = stage === 1 ? [0, 1] : stage === 2 ? rng.pick([[0, 1, 1], [0, 0, 1]]) : [0, 1, 2];
      const n = stage === 1 ? 5 : 7, cells = Array.from({ length: n }, (_, i) => toks[unit[i % unit.length]]);
      const blank = stage === 1 ? rng.int(1, 3) : rng.int(2, 4), ans = cells[blank];
      return { mode: 'seq', cells, blank, cols: n, unitLen: unit.length, answer: tkey(ans), options: rng.shuffle([ans, ...toks.filter(t => t !== ans)]) };
    }
    if (stage === 5 && rng() < 0.55) {       // 수 규칙: 같은 만큼씩 커지거나 작아진다
      const step = rng.pick([2, 2, -2, -2, 3, -3, 5, -5]), n = Math.abs(step) === 5 ? 4 : rng.pick([4, 5]), span = Math.abs(step) * (n - 1);
      const lo = Math.abs(step) === 5 ? 5 : rng.int(1, 20 - span), start = step > 0 ? lo : lo + span;
      const cells = Array.from({ length: n }, (_, i) => start + i * step), blank = rng.int(1, n - 2);   // 늘 가운데 칸 (양옆에 실마리)
      return { mode: 'num', cells, blank, cols: n, step, answer: tkey(cells[blank]), options: numOpts(cells[blank], rng) };
    }
    // 3×3 표: 가로줄(행)마다 모양이 같다. 4단계는 세로줄(열)마다 색, 5단계는 열마다 개수(1·2·3)가 같다.
    const count = stage === 5, kinds = rng.shuffle(SHAPES).slice(0, 3), cols = rng.shuffle(COLORS).slice(0, 3);
    const cell = (r, c) => count ? { kind: kinds[r], color: cols[r], n: c + 1 } : { kind: kinds[r], color: cols[c] };
    const r = rng.int(0, 2), c = rng.int(0, 2), r2 = rng.pick([0, 1, 2].filter(v => v !== r)), c2 = rng.pick([0, 1, 2].filter(v => v !== c));
    return { mode: 'grid', count, cells: Array.from({ length: 9 }, (_, i) => cell(Math.floor(i / 3), i % 3)), blank: r * 3 + c, cols: 3,
      answer: tkey(cell(r, c)), options: rng.shuffle([cell(r, c), cell(r, c2), cell(r2, c)]) };
  },
  mount(el, p, api) {
    const timers = [], ans = p.cells[p.blank], grid = p.mode === 'grid';
    const sky = art.band('#CFEAF5') + art.cloud(-250, 140, .9) + art.cloud(120, 128, .7) + art.cloud(1120, 150) + art.hill('M0 430 Q260 360 540 420 T1024 400', '#A9D58A') + art.trees([[-110, 410, 1.3], [-270, 440, 1], [1120, 380, 1.3], [1280, 430, 1]]) + art.band('#8CC66B', 548) + art.hline(548, C.INK, 4);
    const label = p.cells.map((t, i) => i === p.blank ? '빈칸' : nameOf(t)).join(', ');
    const Q = s => `<span style="font-size:${s}px;line-height:1">?</span>`;
    let html;
    if (grid) {
      // 역 알림판: 122px 칸 아홉 개
      html = art.wide(sky + `<g stroke="${C.INK}" stroke-width="4"><rect x="352" y="520" width="18" height="40" fill="${C.WOOD}"/><rect x="654" y="520" width="18" height="40" fill="${C.WOOD}"/></g>`) +
        `<div class="abs" role="img" aria-label="그림 표: ${label}" style="left:301px;top:116px;width:422px;height:422px;box-sizing:border-box;padding:14px;background:${C.WOOD};border:4px solid ${C.INK};border-radius:26px;box-shadow:0 6px 0 rgba(59,42,32,.2);display:grid;grid-template-columns:repeat(3,122px);gap:10px">` +
        p.cells.map((t, i) => `<div data-cell="${i}" style="width:122px;height:122px;box-sizing:border-box;border-radius:18px;border:3px ${i === p.blank ? 'dashed' : 'solid'} ${C.INK};background:${i === p.blank ? '#fff' : C.PAPER};display:flex;align-items:center;justify-content:center">${i === p.blank ? Q(64) : pic(t, 84)}</div>`).join('') +
        `<div data-el="marks" style="position:absolute;inset:0;pointer-events:none"></div></div>`;
    } else {
      // 깃발 줄: 양쪽 기둥 사이 줄에 깃발이 걸려 있다
      const n = p.cols, step = 134, x0 = Math.round(512 - ((n - 1) * step + 120) / 2);
      const flag = dashed => `<svg aria-hidden="true" width="120" height="176" viewBox="0 0 120 176" style="position:absolute;left:0;top:0" fill="none" stroke="${C.INK}" stroke-width="4" stroke-linejoin="round"><rect x="50" y="2" width="20" height="18" rx="4" fill="${C.WOOD}"/><path d="M6 14 H114 V132 L60 170 L6 132 Z" fill="${dashed ? '#fff' : C.PAPER}" ${dashed ? 'stroke-dasharray="6 10"' : ''}/></svg>`;
      html = art.wide(sky + `<g stroke="${C.INK}" stroke-width="4"><rect x="-6" y="176" width="20" height="374" fill="${C.WOOD}"/><rect x="1010" y="176" width="20" height="374" fill="${C.WOOD}"/><circle cx="4" cy="172" r="12" fill="${C.HONEY}"/><circle cx="1020" cy="172" r="12" fill="${C.HONEY}"/></g><path d="M4 196 Q512 222 1020 196" fill="none" stroke="${C.INK}" stroke-width="4"/>`) +
        `<div role="img" aria-label="${p.mode === 'num' ? '수' : '그림'} 깃발: ${label}">` +
        p.cells.map((t, i) => `<div class="abs" data-cell="${i}" data-x="${x0 + i * step}" style="left:${x0 + i * step}px;top:${200 + Math.round(8 - Math.abs(i - (n - 1) / 2) * 3)}px;width:120px;height:176px">${flag(i === p.blank)}<div data-in style="position:absolute;left:0;top:22px;width:120px;height:108px;display:flex;align-items:center;justify-content:center">${i === p.blank ? Q(70) : pic(t, p.mode === 'num' ? 84 : 80)}</div></div>`).join('') +
        `</div><div data-el="marks" style="position:absolute;left:0;top:0;pointer-events:none"></div>`;
    }
    el.innerHTML = html;
    const marks = el.querySelector('[data-el="marks"]');

    const ctl = choices(el, p.options.map(t => ({ value: tkey(t), html: pic(t, 84), label: nameOf(t) })), (v) => {
      if (v !== p.answer) {
        ctl.mark(v, 'no');
        api.wrong(grid ? '괜찮아! 가로줄과 세로줄을 살펴볼까?' : p.mode === 'num' ? '괜찮아! 수가 얼마씩 바뀌는지 볼까?' : '괜찮아! 처음부터 차례로 읽어 볼까?');
        return;
      }
      ctl.mark(v, 'ok'); ctl.lock();
      const d = el.querySelector(`[data-cell="${p.blank}"]`);
      if (grid) { d.style.borderStyle = 'solid'; d.style.background = C.PAPER; d.innerHTML = pic(ans, 84); d.classList.add('pop'); }
      else { d.querySelector('path').removeAttribute('stroke-dasharray'); d.querySelector('path').setAttribute('fill', C.PAPER); const inn = d.querySelector('[data-in]'); inn.innerHTML = pic(ans, p.mode === 'num' ? 84 : 80); inn.classList.add('pop'); }
      api.correct(p.mode === 'num' ? `맞아! ${Math.abs(p.step)}씩 ${p.step > 0 ? '커지는' : '작아지는'} 규칙이야!` : `맞아! ${josa(nameOf(ans), '이', '가')} 들어가!`);
    });

    // 담이 힌트: 깃발은 되풀이 묶음마다 밑줄, 수는 칸 사이에 뛴 만큼 표시, 표는 빈칸의 옆줄과 아랫줄을 테두리로
    api.setHint(() => {
      timers.splice(0).forEach(clearTimeout); marks.innerHTML = '';
      if (grid) {
        const r = Math.floor(p.blank / 3), c = p.blank % 3, at = i => 9 + i * 132;
        marks.append(h(`<div class="pop" style="position:absolute;left:9px;top:${at(r)}px;width:396px;height:132px;box-sizing:border-box;border:6px solid ${C.BERRY};border-radius:22px"></div>`));
        timers.push(setTimeout(() => marks.append(h(`<div class="pop" style="position:absolute;left:${at(c)}px;top:9px;width:132px;height:396px;box-sizing:border-box;border:6px solid ${C.FOREST};border-radius:22px"></div>`)), 900));
        api.say(`가로줄은 모두 ${art.SHAPE_NAMES[ans.kind]}! 세로줄은 모두 ${p.count ? `${COUNT_ADJ[ans.n]} 개` : `${COLOR_NAMES[ans.color]}색`}!`);
      } else if (p.mode === 'num') {
        const xs = [...el.querySelectorAll('[data-cell]')].map(d => +d.dataset.x), sign = p.step > 0 ? '+' : '−';
        let k = 0;
        for (let i = 0; i + 1 < p.cols; i++) {
          if (i === p.blank || i + 1 === p.blank) continue;
          timers.push(setTimeout(() => marks.append(h(`<div class="pop" style="position:absolute;left:${xs[i] + 127 - 36}px;top:396px;width:72px;height:50px;box-sizing:border-box;border-radius:25px;background:${C.HONEY};border:3px solid ${C.INK};font-size:30px;line-height:44px;text-align:center">${sign}${Math.abs(p.step)}</div>`)), 300 + 700 * k++));
        }
        api.say(`옆으로 갈 때마다 ${Math.abs(p.step)}씩 ${p.step > 0 ? '커져' : '작아져'}. 빈칸은 얼마일까?`);
      } else {
        const xs = [...el.querySelectorAll('[data-cell]')].map(d => +d.dataset.x);
        for (let s = 0, k = 0; s < p.cols; s += p.unitLen, k++) {
          const e = Math.min(p.cols, s + p.unitLen) - 1;
          timers.push(setTimeout(() => marks.append(h(`<div class="pop" style="position:absolute;left:${xs[s] + 6}px;top:392px;width:${xs[e] - xs[s] + 108}px;height:16px;box-sizing:border-box;border:6px solid ${C.BERRY};border-top:0;border-radius:0 0 12px 12px"></div>`)), 200 + 500 * k));
        }
        api.say(`${p.unitLen === 2 ? '두' : '세'} 장씩 되풀이돼. 빨간 줄을 봐!`);
      }
    });
    api.say(grid ? '그림 표에 빈칸이 있어! 무엇이 들어갈까?' : p.mode === 'num' ? '수 깃발에 규칙이 있어! 빈칸은 얼마일까?' : '깃발 한 칸이 비었어! 무엇이 들어갈까?');
    return () => timers.forEach(clearTimeout);
  },
};
