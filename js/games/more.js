// 많다·적다 — 돗자리에 놓인 두(세) 무리를 견주어 더 많은/더 적은 쪽을 고른다. 돗자리 자체가 큰 버튼.
// 단계: 1) 5 이하, 차이 2 이상, 줄 맞춤  2) 10 이하, 차이 2 이상, 줄 맞춤  3) 10 이하, 차이 1, 흩어진 배치
//       4) 크기가 다른 사물 + "더 적은 쪽" 질문이 섞임. 세 문제에 두 번은 큰 것이 더 적고, 한 번은 큰 것이 더 많다
//          ("작은 것이 많다"로 외우지 못하게)  5) 세 무리에서 가장 많은/가장 적은 것
// 질문 표지(위쪽 가운데): 점이 많은 무리와 적은 무리 그림. 묻는 쪽만 노랗게 켜지고 별이 붙는다. 글·소리 없이도 무엇을 고를지 알 수 있다.
//   질문이 직전 문제와 달라지면 표지가 한 번 튄다.
// 담이 힌트: 사물을 줄 세우고 위아래로 하나씩 짝짓기 선을 그어 일대일 대응을 보여 준다. 짝 없이 남은 것에는 동그라미.
import * as art from '../art.js';
import { h, josa, COUNT_ADJ } from '../ui.js';
const { C } = art;

const SX = 24, SW = 976, BORD = 4;                    // 돗자리(버튼) 왼쪽 끝, 너비, 테두리
const ALIGN = i => 96 + i * 86;                       // 줄 맞춤 자리(돗자리 안 가운데 x)
const TONES = ['#FFF3D6', '#E6F4DF', '#E4F1FA'];
const STRIPS = { 2: [{ y: 202, h: 161 }, { y: 373, h: 161 }], 3: [{ y: 202, h: 105 }, { y: 315, h: 105 }, { y: 428, h: 105 }] };   // y 114~194는 질문 표지 자리
const WHERE = { 2: ['위쪽', '아래쪽'], 3: ['위쪽', '가운데', '아래쪽'] };

const state = { ask: null };                          // 직전 문제의 질문 (표지를 튀게 할지 정한다)
// 질문 표지: 왼쪽은 많은 무리, 오른쪽은 적은 무리. 묻는 쪽만 켠다
function sign(ask, pop) {
  const panel = (x, on, dots) => `<g${on ? '' : ' opacity=".42"'}><rect x="${x}" y="${on ? 7 : 12}" width="${on ? 176 : 150}" height="${on ? 66 : 56}" rx="20" fill="${on ? C.HONEY : '#EFE9DD'}" stroke-width="${on ? 5 : 3}"${on ? '' : ' stroke-dasharray="7 8"'}/>${dots.map(([dx, dy]) => `<circle cx="${x + (on ? 88 : 75) + dx}" cy="${40 + dy}" r="${on ? 10 : 8}" fill="${on ? C.BERRY : '#B9AFA2'}" stroke-width="3"/>`).join('')}${on ? `<path d="M${x + 168} -2 l5.6 11.4 12.6 1.8 -9.1 8.9 2.1 12.5 -11.2 -5.9 -11.2 5.9 2.1 -12.5 -9.1 -8.9 12.6 -1.8Z" fill="#fff" stroke-width="3.5"/>` : ''}</g>`;
  const many = [-54, -18, 18, 54].flatMap(dx => [[dx, -14], [dx, 14]]), few = [[-16, 0], [16, 0]], more = ask === 'more';
  return `<div data-sign="${ask}" role="img" aria-label="${more ? '많은 쪽을 고르기' : '적은 쪽을 고르기'}"${pop ? ' class="pop"' : ''} style="position:absolute;left:322px;top:114px;width:380px;height:80px;pointer-events:none"><svg aria-hidden="true" width="380" height="80" viewBox="0 0 380 80" overflow="visible" fill="none" stroke="${C.INK}" stroke-linejoin="round" style="display:block">${panel(more ? 8 : 20, more, many)}${panel(more ? 212 : 196, !more, few)}</svg></div>`;
}
function scatter(n, size, rows, hh, rng) {            // 돗자리 안을 칸으로 나눠 겹치지 않게 흩는다 (가운데 좌표)
  const cols = 10, cw = 88, ch = (hh - 2 * BORD - 12) / rows;
  return rng.shuffle(Array.from({ length: cols * rows }, (_, i) => i)).slice(0, n).map(c => ({
    x: Math.round(48 + (c % cols) * cw + size / 2 + rng() * Math.max(0, cw - size)),
    y: Math.round(6 + Math.floor(c / cols) * ch + size / 2 + rng() * Math.max(0, ch - size)),
  }));
}

export default {
  id: 'more', zone: 'num', name: '많다·적다',
  iconArt: `<rect x="4" y="7" width="40" height="15" rx="6" fill="${C.PAPER}"/><rect x="4" y="27" width="40" height="15" rx="6" fill="${C.PAPER}"/><circle cx="11" cy="14.5" r="3.6" fill="${C.BERRY}" stroke-width="2"/><circle cx="20" cy="14.5" r="3.6" fill="${C.BERRY}" stroke-width="2"/><circle cx="29" cy="14.5" r="3.6" fill="${C.BERRY}" stroke-width="2"/><circle cx="38" cy="14.5" r="3.6" fill="${C.BERRY}" stroke-width="2"/><circle cx="11" cy="34.5" r="3.6" fill="${C.HONEY}" stroke-width="2"/><circle cx="20" cy="34.5" r="3.6" fill="${C.HONEY}" stroke-width="2"/>`,
  key: p => p.ask + '|' + p.groups.map(g => g.n).sort((a, b) => a - b).join(','),   // 위아래 자리만 바뀐 같은 수는 같은 문제로 본다
  generate(stage, rng) {
    let ns, ask = 'more', sizes;
    if (stage === 1) { const a = rng.int(1, 3); ns = [a, rng.int(a + 2, 5)]; sizes = [76, 76]; }
    else if (stage === 2) { const a = rng.int(3, 8); ns = [a, rng.int(a + 2, 10)]; sizes = [70, 70]; }
    else if (stage === 3) { const a = rng.int(4, 9); ns = [a, a + 1]; sizes = [62, 62]; }
    else if (stage === 4) { const a = rng.int(2, 5); ns = [a, a + rng.int(1, 3)]; sizes = rng() < 1 / 3 ? [46, 84] : [84, 46]; ask = rng.pick(['more', 'less']); }   // 보통은 큰 것이 더 적고, 세 번에 한 번은 큰 것이 더 많다
    else { ns = rng.shuffle([2, 3, 4, 5, 6, 7, 8, 9, 10]).slice(0, 3); sizes = [60, 60, 60]; ask = rng.pick(['more', 'less']); }
    const k = ns.length, kinds = rng.shuffle(['apple', 'acorn', 'flower']), hh = STRIPS[k][0].h;
    const groups = rng.shuffle(ns.map((n, i) => ({ n, size: sizes[i] }))).map((g, i) => ({
      ...g, kind: kinds[i],
      pos: stage <= 2 ? Array.from({ length: g.n }, (_, j) => ({ x: ALIGN(j), y: Math.round(hh / 2 - BORD) })) : scatter(g.n, g.size, k === 2 && g.size <= 70 ? 2 : 1, hh, rng),
    }));
    const best = ask === 'more' ? Math.max(...ns) : Math.min(...ns);
    return { ask, groups, answer: groups.findIndex(g => g.n === best), options: groups.map((_, i) => i) };
  },
  mount(el, p, api) {
    const timers = [], k = p.groups.length, strips = STRIPS[k], where = WHERE[k];
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const names = p.groups.map(g => art.THING_NAMES[g.kind]);
    const word = k === 2 ? (p.ask === 'more' ? '더 많' : '더 적') : (p.ask === 'more' ? '가장 많' : '가장 적');
    const changed = state.ask !== null && state.ask !== p.ask; state.ask = p.ask;
    el.innerHTML = `${art.meadow()}${sign(p.ask, false)}<svg data-fx aria-hidden="true" width="1024" height="768" viewBox="0 0 1024 768" style="position:absolute;left:0;top:0;z-index:2;pointer-events:none" fill="none" stroke="${C.BERRY}" stroke-width="6" stroke-linecap="round"></svg>`;
    const fx = el.querySelector('[data-fx]');
    if (changed) timers.push(setTimeout(() => el.querySelector('[data-sign]').classList.add('pop'), 450));   // 질문이 바뀌었다: 화면이 바뀐 뒤 표지가 한 번 튄다
    let done = false, missAt = -1, missT = 0;
    const btns = p.groups.map((g, gi) => {
      const s = strips[gi];
      const b = h(`<button aria-label="${where[gi]} 돗자리: ${names[gi]} ${COUNT_ADJ[g.n]} 개" style="position:absolute;left:${SX}px;top:${s.y}px;width:${SW}px;height:${s.h}px;border:${BORD}px solid ${C.INK};border-radius:32px;background:${TONES[gi]};padding:0;box-shadow:0 6px 0 rgba(59,42,32,.18)">${g.pos.map((q, i) => `<span data-i="${i}" style="position:absolute;left:${q.x - g.size / 2}px;top:${q.y - g.size / 2}px;width:${g.size}px;height:${g.size}px;display:flex;${still ? '' : 'transition:left .6s,top .6s;'}">${art.THINGS[g.kind](g.size)}</span>`).join('')}</button>`);
      b.addEventListener('click', () => pick(gi)); el.append(b); return b;
    });
    function pick(gi) {
      if (done) return;
      const b = btns[gi];
      if (gi !== p.answer) {
        const now = Date.now(); if (gi === missAt && now - missT < 700) return;   // 서툰 손가락의 두 번 탭을 오답 두 번으로 세지 않는다
        missAt = gi; missT = now;
        b.classList.remove('wiggle'); void b.offsetWidth; b.classList.add('wiggle');
        api.wrong(k === 2 ? '괜찮아! 하나씩 짝을 지어 보고 다시 골라 볼까?' : '괜찮아! 하나씩 세어 보고 다시 골라 볼까?');
        return;
      }
      done = true; b.style.background = C.HONEY; b.style.boxShadow = `0 0 0 8px ${C.FOREST}`;
      api.correct(`맞아! ${josa(names[gi], '이', '가')} ${COUNT_ADJ[p.groups[gi].n]} 개로 ${word}${p.ask === 'more' ? '아' : '어'}!`);
    }
    // 담이 힌트: 줄을 세운 다음 위아래로 하나씩 짝을 잇는다
    const cy = gi => strips[gi].y + strips[gi].h / 2;
    function lines() {
      let d = '';
      for (let r = 0; r + 1 < k; r++) {
        const a = p.groups[r], b = p.groups[r + 1];
        for (let i = 0; i < Math.min(a.n, b.n); i++) { const x = SX + BORD + ALIGN(i); d += `<path d="M${x} ${cy(r) + a.size / 2 - 4} V${cy(r + 1) - b.size / 2 + 4}"/>`; }
      }
      if (k === 2) {                                     // 짝이 없는 것에 동그라미
        const big = p.groups[0].n > p.groups[1].n ? 0 : 1, g = p.groups[big];
        for (let i = p.groups[1 - big].n; i < g.n; i++) d += `<circle cx="${SX + BORD + ALIGN(i)}" cy="${cy(big)}" r="${g.size / 2 + 5}" stroke-dasharray="9 11"/>`;
      }
      fx.innerHTML = d;
    }
    api.setHint(() => {
      timers.splice(0).forEach(clearTimeout); fx.innerHTML = '';
      btns.forEach((b, gi) => b.querySelectorAll('[data-i]').forEach((s, i) => {
        const g = p.groups[gi]; s.style.left = `${ALIGN(i) - g.size / 2}px`; s.style.top = `${strips[gi].h / 2 - BORD - g.size / 2}px`;
      }));
      api.say(k === 2 ? `하나씩 짝을 지어 보자. ${p.ask === 'more' ? '짝 없이 남는 쪽이 더 많아!' : '짝이 모자란 쪽이 더 적어!'}` : `줄을 세워 보자. ${p.ask === 'more' ? '줄이 가장 긴 것이 가장 많아!' : '줄이 가장 짧은 것이 가장 적어!'}`);
      timers.push(setTimeout(lines, still ? 0 : 750));
    });
    api.say(k === 2 ? `어느 쪽이 ${word}을까? ${word}은 쪽을 눌러 봐!` : `어느 것이 ${word}을까? ${word}은 것을 눌러 봐!`);
    return () => timers.forEach(clearTimeout);
  },
};
