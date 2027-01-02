// 수 순서 잇기 — 연못의 숫자 돌(징검다리)을 차례로 눌러 길을 잇는다.
// 단계(문제마다 수열이 달라진다. 괄호는 서로 다른 수열의 수):
//   1) 다섯 개, 10 이하, 한 줄 (1~5, 2~6 … 6~10: 6가지)
//   2) 여섯~열 개, 10 이하, 흩어짐 (1~6, 2~8, 3~10, 1~10 …: 15가지)
//   3) 일곱~여덟 개, 10을 넘어감(11~14에서 끝남), 흩어짐 (4~11, 5~11, 7~14 …: 8가지)
//   4) 아홉~열두 개, 15 이하(12~15에서 끝남), 흩어짐 + 1~15 (4~12, 3~12, 1~12, 4~15 …: 17가지)
//   5) 여덟 개: 거꾸로 세기(8→1 … 12→5) 또는 10을 넘는 수(9~16 … 13~20) (10가지)
//   단계가 오르면 1→2 돌 수·흩어짐, 2→3 10을 넘음, 3→4 돌 수, 4→5 거꾸로·20까지.
// 틀린 돌을 누르면 다음 수를 알려 주고, 담이 힌트는 다음 돌을 반짝여 준다.
import * as art from '../art.js';
import { h, COUNT_WORDS } from '../ui.js';
const { C } = art;

const range = (a, n, step = 1) => Array.from({ length: n }, (_, i) => a + i * step);
// 숫자를 한자어로 읽을 때 받침이 있는지 (일·삼·육·칠·팔·십)
const nj = (n, a, b) => n + ([0, 1, 3, 6, 7, 8].includes(n % 10) ? a : b);

function layout(vals, stage, rng) {
  const n = vals.length;
  if (stage === 1) return vals.map((v, i) => ({ v, x: 132 + i * 190, y: 300 + (i % 2 ? 46 : -46), size: 124 }));
  const cols = 5, rows = Math.ceil(n / cols), size = rows > 2 ? 96 : 112, cw = 944 / cols, ch = 408 / rows;
  const cells = rng.shuffle(range(0, cols * rows)).slice(0, n);
  return vals.map((v, i) => ({
    v, size,
    x: Math.round(40 + (cells[i] % cols) * cw + size / 2 + 6 + rng() * (cw - size - 12)),
    y: Math.round(124 + Math.floor(cells[i] / cols) * ch + size / 2 + 4 + rng() * (ch - size - 8)),
  }));
}

// 질문 그림(보리 말풍선): 시작하는 돌을 노랗게, 그다음 두 돌을 화살표로 잇는다. 소리 없이도 어디서 시작해 어느 쪽으로 세는지 보인다
function askPic(seq) {
  const stone = (x, v, on) => `<circle cx="${x}" cy="52" r="33" fill="${on ? C.HONEY : '#EFE9DD'}" stroke-width="${on ? 5 : 3.5}"/><text x="${x}" y="65" text-anchor="middle" font-family="Jua,sans-serif" font-size="36" fill="${C.INK}" stroke="none">${v}</text>`;
  const arrow = x => `<path transform="translate(${x} 52)" d="M-16 -7 H-2 V-15 L16 0 L-2 15 V7 H-16Z" fill="${C.BERRY}" stroke-width="3"/>`;
  return `<svg width="326" height="104" viewBox="0 0 326 104" fill="none" stroke="${C.INK}" stroke-linejoin="round">${stone(36, seq[0], true)}${arrow(88)}${stone(140, seq[1])}${arrow(192)}${stone(244, seq[2])}<g fill="${C.INK}" stroke="none"><circle cx="292" cy="52" r="4"/><circle cx="306" cy="52" r="4"/><circle cx="320" cy="52" r="4"/></g></svg>`;
}

export default {
  id: 'sequence', zone: 'num', name: '수 순서 잇기',
  iconArt: `<path d="M10 36 L24 14 L38 34" stroke="${C.PAPER}" stroke-width="5"/><circle cx="10" cy="36" r="8" fill="${C.HONEY}"/><circle cx="24" cy="14" r="8" fill="${C.HONEY}"/><circle cx="38" cy="34" r="8" fill="#fff"/><g stroke="none" fill="${C.INK}" font-size="11" text-anchor="middle"><text x="10" y="40">1</text><text x="24" y="18">2</text><text x="38" y="38">3</text></g>`,
  key: p => `${p.seq[0]}|${p.seq.length}|${p.back ? 'back' : 'fwd'}`,   // 돌 자리만 다른 같은 수열은 같은 문제로 본다
  generate(stage, rng) {
    let seq;
    if (stage === 1) seq = range(rng.int(1, 6), 5);
    else if (stage === 2) { const n = rng.int(6, 10); seq = range(rng.int(1, 11 - n), n); }
    else if (stage === 3) { const n = rng.int(7, 8); seq = range(rng.int(11, 14) - n + 1, n); }
    else if (stage === 4) { if (rng() < 1 / 17) seq = range(1, 15); else { const n = rng.int(9, 12); seq = range(rng.int(12, 15) - n + 1, n); } }
    else if (rng() < 0.5) seq = range(rng.int(8, 12), 8, -1);
    else seq = range(rng.int(9, 13), 8);
    const stones = layout(stage === 1 ? rng.shuffle(seq) : seq, stage, rng);
    return { seq, back: seq[0] > seq[1], stones };
  },
  mount(el, p, api) {
    const timers = []; let idx = 0, missV = null, missT = 0, glowT = 0;
    const pads = [[-250, 250, 1], [-120, 420, .8], [-290, 520, .7], [1130, 200, .9], [1250, 380, 1], [1100, 500, .7]]
      .map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="${C.INK}" stroke-width="3" stroke-linejoin="round"><path d="M0 0 L46 -14 A48 30 0 1 0 46 14 Z" fill="${C.LEAF}"/></g>`).join('');
    el.innerHTML = `${art.wide(art.band('#A6DCEF') + `<path d="M-300 150 q30 -12 60 0 M-160 330 q30 -12 60 0 M1080 330 q30 -12 60 0 M1210 250 q30 -12 60 0 M80 190 q30 -12 60 0 M880 470 q30 -12 60 0 M520 520 q30 -12 60 0" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>` + pads + art.hill('M0 556 Q300 536 600 552 T1024 544', '#8CC66B'))}
<svg aria-hidden="true" width="1024" height="768" viewBox="0 0 1024 768" style="position:absolute;left:0;top:0;pointer-events:none" fill="none" stroke-linecap="round"><g data-trail stroke="${C.PAPER}" stroke-width="16"></g></svg>`;
    const trail = el.querySelector('[data-trail]');
    const byV = new Map();
    p.stones.forEach((s, i) => {
      const b = h(`<button aria-label="${s.v}" style="position:absolute;left:${s.x - s.size / 2}px;top:${s.y - s.size / 2}px;width:${s.size}px;height:${s.size}px;border:4px solid ${C.INK};border-radius:${['50% 46% 52% 48%', '47% 53% 48% 52%', '52% 48% 46% 54%'][i % 3]};background:#EFE9DD;box-shadow:0 7px 0 rgba(59,42,32,.3);font-size:${s.size > 100 ? 56 : 46}px;line-height:1;padding:0">${s.v}</button>`);
      b.addEventListener('click', () => tap(s, b)); el.append(b); byV.set(s.v, { s, b });
    });
    const first = p.seq[0], last = p.seq[p.seq.length - 1];
    function tap(s, b) {
      if (api.solved || b.dataset.done) return;
      const want = p.seq[idx];
      byV.get(first).b.classList.remove('pulse');
      if (s.v !== want) {
        const now = Date.now(); if (s.v === missV && now - missT < 700) return;   // 같은 돌을 빠르게 두 번 누른 것은 오답 한 번으로
        missV = s.v; missT = now;
        b.classList.remove('wiggle'); void b.offsetWidth; b.classList.add('wiggle');
        api.wrong(idx === 0 ? `괜찮아! ${p.back ? '가장 큰' : '가장 작은'} 수 ${want}부터 눌러 볼까?`
          : p.back ? `괜찮아! ${p.seq[idx - 1]} 바로 앞의 수는 ${nj(want, '이야', '야')}. 찾아볼까?`
            : `괜찮아! ${p.seq[idx - 1]} 다음은 ${nj(want, '이야', '야')}. 찾아볼까?`);
        return;
      }
      b.dataset.done = '1'; b.style.background = C.HONEY; b.style.boxShadow = '0 3px 0 rgba(59,42,32,.3)'; b.style.animation = '';
      b.classList.remove('pop', 'wiggle'); void b.offsetWidth; b.classList.add('pop');
      if (idx > 0) { const q = byV.get(p.seq[idx - 1]).s; trail.insertAdjacentHTML('beforeend', `<path d="M${q.x} ${q.y} L${s.x} ${s.y}"/>`); }
      idx++;
      if (idx === p.seq.length) api.correct(p.back ? `맞아! ${first}부터 ${last}까지 거꾸로 세었어!` : `맞아! ${first}부터 ${last}까지 차례로 이었어!`);
      else api.say(`${COUNT_WORDS[s.v]}!`);
    }
    // 담이 힌트: 다음에 누를 돌을 반짝여 준다
    api.setHint(() => {
      const want = p.seq[idx], { b } = byV.get(want);
      clearTimeout(glowT); b.style.animation = ''; void b.offsetWidth;          // 힌트를 다시 눌러도 처음부터 반짝인다
      b.style.animation = 'pulse 1.2s 4'; b.style.background = '#fff';
      glowT = setTimeout(() => { if (!b.dataset.done) { b.style.animation = ''; b.style.background = '#EFE9DD'; } }, 5000);
      api.say(idx === 0 ? `${want}부터 시작해. 반짝이는 돌을 눌러 봐!` : `${p.seq[idx - 1]} ${p.back ? '바로 앞의 수는' : '다음은'} ${nj(want, '이야', '야')}. 반짝이는 돌을 눌러 봐!`);
    });
    api.say(p.back ? `거꾸로 세어 보자! ${first}부터 ${last}까지 차례로 눌러 봐!` : `${first}부터 ${last}까지 차례로 돌을 눌러 길을 이어 줘!`, { pic: askPic(p.seq) });
    byV.get(first).b.classList.add('pulse');   // 시작하는 돌
    return () => { timers.forEach(clearTimeout); clearTimeout(glowT); };
  },
};
