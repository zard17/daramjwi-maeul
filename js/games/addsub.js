// 그림 덧셈·뺄셈 — 돗자리 위 이야기 그림. 사물이 더 오거나(더하기) 사라지는(빼기) 모습을 보고 답 숫자를 고른다.
// 단계: 1) 더하기, 합 5 이하  2) 빼기, 5 이하  3) 더하기·빼기가 섞임, 10 이하 (이때부터 그림 아래에 식 3 + 2 = ? 를 작게 보여 줌)
//       4) 빈칸이 가운데: 3 + ? = 5 를 그림으로(빈자리 몇 개를 채워야 할까), 10 이하  5) 더하기, 합 11~18 (10을 넘어감)
// 탐색: 사물(4단계는 빈자리)을 누르면 번호가 붙어 셀 수 있다. 오답으로 세지 않는다.
// 담이 힌트: 1~4단계는 하나씩 번호를 붙여 세어 주고, 5단계는 열 칸 틀 두 개에 "10을 먼저 만들고 남은 것 더하기"를 보여 준다.
import * as art from '../art.js';
import { h, choices, josa, COUNT_WORDS, COUNT_ADJ } from '../ui.js';
const { C } = art;

const nj = (n, a, b) => n + ([0, 1, 3, 6, 7, 8].includes(n % 10) ? a : b);   // 숫자를 한자어로 읽을 때의 조사
const SIZE = 80, PITCH = 92, ROWP = 96;
// 정답 n과 가까운 오답 2개를 작은 수부터 돌려준다. ui.numberOptions는 정답이 가운데에 오는 일이 2/3라서,
// 여기서는 "정답보다 작은 보기가 몇 개인지"(= 정답 자리)를 먼저 고른다. 범위 끝에 가까운 수는 반대쪽 자리를 더 자주 준다.
function nearOptions(n, rng, min, max) {
  const lo = Math.min(2, n - min), hi = Math.min(2, max - n);
  const ok = [0, 1, 2].filter(k => k <= lo && 2 - k <= hi);
  const w = ok.map(k => n - min < 4 ? k + 1 : max - n < 4 ? 3 - k : 1);
  let r = rng() * w.reduce((a, b) => a + b, 0), k = ok[ok.length - 1];
  for (let i = 0; i < ok.length; i++) { r -= w[i]; if (r < 0) { k = ok[i]; break; } }
  const below = k === 2 ? [n - 2, n - 1] : k === 1 ? [n - (lo >= 2 ? rng.int(1, 2) : 1)] : [];
  const above = k === 0 ? [n + 1, n + 2] : k === 1 ? [n + (hi >= 2 ? rng.int(1, 2) : 1)] : [];
  return [...below, n, ...above];
}
const GONE = { apple: '개를 먹었어', acorn: '개를 다람쥐가 가져갔어', flower: '개가 바람에 날아갔어' };

export default {
  id: 'addsub', zone: 'op', name: '그림 덧셈·뺄셈',
  iconArt: `<circle cx="10" cy="15" r="6" fill="${C.BERRY}"/><circle cx="38" cy="15" r="6" fill="${C.BERRY}"/><path d="M24 10 v10 M19 15 h10"/><path d="M14 30 h20 M14 37 h20"/>`,
  key: p => `${p.type}|${p.a}|${p.b}`,
  generate(stage, rng) {
    let type = 'add', a, b;
    // 1·2단계는 답을 먼저 고르게 뽑는다 (a부터 뽑으면 1단계는 답 5, 2단계는 답 1이 절반을 넘는다)
    if (stage === 1) { const s = rng.int(2, 5); a = rng.int(1, s - 1); b = s - a; }
    else if (stage === 2) { type = 'sub'; const r = rng.int(1, 4); a = rng.int(r + 1, 5); b = a - r; }
    else if (stage === 3) {
      type = rng.pick(['add', 'sub']);
      if (type === 'add') { const s = rng.int(6, 10); a = rng.int(1, s - 1); b = s - a; } else { a = rng.int(6, 10); b = rng.int(1, a - 1); }
    } else if (stage === 4) { type = 'miss'; const c = rng.int(4, 10); a = rng.int(1, c - 1); b = c - a; }
    else { a = rng.int(5, 9); b = rng.int(Math.max(2, 11 - a), 9); }
    const answer = type === 'add' ? a + b : type === 'sub' ? a - b : b;
    return { type, a, b, answer, kind: rng.pick(['apple', 'acorn', 'flower']), sym: stage >= 3, frames: stage === 5, options: nearOptions(answer, rng, 1, stage <= 2 ? 6 : stage <= 4 ? 10 : 20) };
  },
  mount(el, p, api) {
    const timers = [], still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));
    const { type, a, b } = p, name = art.THING_NAMES[p.kind], c = a + b;
    const pic = art.THINGS[p.kind](Math.round(SIZE * 0.82));
    // --- 자리 잡기 ---
    const two = type === 'add', nA = two ? a : type === 'sub' ? a : c;      // 왼쪽(또는 하나뿐인) 무리의 자리 수
    const wA = Math.min(nA, 5) * PITCH, wB = two ? Math.min(b, 5) * PITCH : 0, gap = two ? 64 : 0;
    const rows = Math.ceil(Math.max(nA, two ? b : 0) / 5);
    const y0 = (p.frames ? 150 : p.sym ? 196 : 250) + (rows === 1 ? 48 : 0), eqY = p.frames ? 352 : 426;
    const xA = 512 - (wA + gap + wB) / 2, xB = xA + wA + gap;
    const at = (x0, i) => ({ x: x0 + (i % 5) * PITCH + (PITCH - SIZE) / 2, y: y0 + Math.floor(i / 5) * ROWP });
    const label = type === 'add' ? `${name} ${COUNT_ADJ[a]} 개가 있고 ${COUNT_ADJ[b]} 개가 더 온다` : type === 'sub' ? `${name} ${COUNT_ADJ[a]} 개 가운데 ${COUNT_ADJ[b]} 개가 사라진다` : `자리 ${COUNT_ADJ[c]} 개 가운데 ${COUNT_ADJ[a]} 개에 ${josa(name, '이', '가')} 놓여 있다`;
    const eq = type === 'add' ? [a, '+', b, '=', '?'] : type === 'sub' ? [a, '−', b, '=', '?'] : [a, '+', '?', '=', c];
    const eqLabel = type === 'add' ? `${a} 더하기 ${b}는 빈칸` : type === 'sub' ? `${a} 빼기 ${b}는 빈칸` : `${a} 더하기 빈칸은 ${c}`;
    el.innerHTML = `${art.meadow()}
<div role="img" aria-label="${label}" style="position:absolute;left:14px;top:128px;width:996px;height:412px;box-sizing:border-box;border:4px solid ${C.INK};border-radius:36px;background:${C.PAPER};box-shadow:0 7px 0 rgba(59,42,32,.16)"></div>
${two ? `<div aria-hidden="true" style="position:absolute;left:${xA + wA + gap / 2 - 2}px;top:${y0 - 6}px;width:0;height:${rows * ROWP - 4}px;border-left:4px dashed rgba(59,42,32,.35)"></div>` : ''}
${p.sym ? `<div role="img" aria-label="${eqLabel}" style="position:absolute;left:312px;top:${eqY}px;width:400px;height:70px;box-sizing:border-box;border:3px solid ${C.INK};border-radius:35px;background:#fff;display:flex;align-items:center;justify-content:center;gap:18px;font-size:46px;line-height:1">${eq.map(t => t === '?' ? `<span data-q style="display:inline-flex;align-items:center;justify-content:center;min-width:58px;height:54px;border:3px dashed ${C.INK};border-radius:14px;background:${C.HONEY}">?</span>` : `<span>${t}</span>`).join('')}</div>` : ''}
<svg data-frames aria-hidden="true" width="1024" height="768" viewBox="0 0 1024 768" style="position:absolute;left:0;top:0;pointer-events:none" fill="none" stroke="${C.INK}" stroke-width="3" stroke-linejoin="round"></svg>`;
    const base = `position:absolute;width:${SIZE}px;height:${SIZE}px;display:flex;align-items:center;justify-content:center;padding:0;border-radius:50%;background:transparent;border:4px solid transparent;`;
    // --- 사물 ---
    const countable = []; let counted = 0;
    const mk = (q, tag, extra = '', inner = pic, lab = '') => { const n = h(`<${tag} ${lab ? `aria-label="${lab}"` : ''} style="${base}left:${q.x}px;top:${q.y}px;${extra}">${inner}</${tag}>`); el.append(n); return n; };
    const ghost = `<span style="opacity:.28;display:flex">${pic}</span>`;
    const comers = [], goers = [], holes = [];
    const settle = () => {                                 // 움직임이 끝난 모습: 온 것은 제자리, 사라진 것은 흐린 점선
      comers.forEach(n => { n.style.transform = ''; n.style.opacity = '1'; });
      goers.forEach(n => { n.style.opacity = '.3'; n.style.transform = 'scale(.74)'; n.style.borderColor = C.INK; n.style.borderStyle = 'dashed'; });
    };
    if (type === 'add') {
      for (let i = 0; i < a; i++) countable.push(mk(at(xA, i), 'button', '', pic, name));
      for (let i = 0; i < b; i++) { const n = mk(at(xB, i), 'button', still ? '' : 'transform:translateX(420px);opacity:0;', pic, name); comers.push(n); countable.push(n); }
      if (!still) later(() => comers.forEach((n, i) => { n.style.transition = `transform .8s ${i * 0.08}s cubic-bezier(.2,.9,.3,1.1),opacity .4s ${i * 0.08}s`; n.style.transform = ''; n.style.opacity = '1'; }), 700);
    } else if (type === 'sub') {
      for (let i = 0; i < a; i++) {
        if (i < a - b) countable.push(mk(at(xA, i), 'button', '', pic, name));
        else goers.push(mk(at(xA, i), 'span', still ? '' : 'transition:opacity .7s,transform .7s;'));
      }
      if (still) settle(); else later(settle, 1100);
    } else {
      for (let i = 0; i < c; i++) {
        if (i < a) mk(at(xA, i), 'span', `border-color:${C.INK};background:#fff;`);
        else { const n = mk(at(xA, i), 'button', `border:4px dashed ${C.INK};background:#fff;`, '', '빈자리'); holes.push(n); countable.push(n); }
      }
    }
    const tag = (n, i) => {
      if (n.querySelector('[data-badge]')) return false;
      if (type === 'miss' && !n.firstChild) n.innerHTML = ghost;
      n.append(h(`<b data-badge class="pop" style="position:absolute;right:-7px;top:-7px;min-width:34px;height:34px;box-sizing:border-box;border-radius:17px;background:${C.HONEY};border:3px solid ${C.INK};font-size:21px;line-height:28px;text-align:center;font-weight:normal;color:${C.INK}">${i}</b>`));
      return true;
    };
    const clearCount = () => { counted = 0; countable.forEach(n => { n.querySelector('[data-badge]')?.remove(); if (type === 'miss') n.innerHTML = ''; }); };
    countable.forEach(n => n.addEventListener('click', () => { if (api.solved) return; if (tag(n, counted + 1)) { counted++; api.say(`${COUNT_WORDS[counted]}!`); } }));

    const ctl = choices(el, p.options.map(v => ({ value: v, html: String(v), label: `${v}` })), (v) => {
      if (v !== p.answer) {
        ctl.mark(v, 'no');
        api.wrong(type === 'add' ? `괜찮아! ${josa(name, '을', '를')} 모두 하나씩 눌러 세어 볼까?` : type === 'sub' ? `괜찮아! 남아 있는 ${name}만 하나씩 눌러 세어 볼까?` : '괜찮아! 빈자리를 하나씩 눌러 세어 볼까?');
        return;
      }
      ctl.mark(v, 'ok'); ctl.lock(); timers.splice(0).forEach(clearTimeout);
      settle();
      holes.forEach(n => { n.querySelector('[data-badge]')?.remove(); n.innerHTML = pic; n.style.borderStyle = 'solid'; n.style.borderColor = C.HONEY; n.classList.add('pop'); });
      const q = el.querySelector('[data-q]'); if (q) { q.textContent = p.answer; q.style.borderStyle = 'solid'; q.classList.add('pop'); }
      api.correct(type === 'add' ? `맞아! ${a}에 ${nj(b, '을', '를')} 더하면 ${nj(c, '이야', '야')}!` : type === 'sub' ? `맞아! ${a}에서 ${nj(b, '을', '를')} 빼면 ${nj(a - b, '이야', '야')}!` : `맞아! ${a}에 ${nj(b, '을', '를')} 더하면 ${nj(c, '이야', '야')}!`);
    });

    // --- 담이 힌트 ---
    const frames = el.querySelector('[data-frames]');
    api.setHint(() => {
      timers.splice(0).forEach(clearTimeout); clearCount();
      settle();
      if (!p.frames) {
        api.say(type === 'add' ? '모두 모아서 같이 세어 보자. 하나, 둘…' : type === 'sub' ? '남은 것만 같이 세어 보자. 하나, 둘…' : `${COUNT_ADJ[a]} 개는 벌써 있어. 빈자리를 같이 세어 보자. 하나, 둘…`);
        countable.forEach((n, i) => later(() => { tag(n, i + 1); counted = i + 1; }, 700 + i * 450));
        return;
      }
      // 열 칸 틀 두 개: 먼저 a개(동그라미), 이어서 b개(네모)를 놓으며 10을 먼저 채운다
      const CELLW = 40, FY = 444, fx = [292, 532], need = 10 - a, rest = b - need;
      const cell = i => ({ x: fx[Math.floor(i / 10)] + (i % 5) * CELLW + CELLW / 2, y: FY + Math.floor((i % 10) / 5) * CELLW + CELLW / 2 });
      frames.innerHTML = fx.map(x => `<rect x="${x}" y="${FY}" width="${CELLW * 5}" height="${CELLW * 2}" rx="6" fill="#fff"/><path d="M${x} ${FY + CELLW} h${CELLW * 5} ${[1, 2, 3, 4].map(i => `M${x + i * CELLW} ${FY} v${CELLW * 2}`).join(' ')}" stroke-width="2.5"/>`).join('') + '<g data-dots></g>';
      const dots = frames.querySelector('[data-dots]');
      const dotA = q => `<circle cx="${q.x}" cy="${q.y}" r="13" fill="${C.BERRY}" stroke-width="2.5"/>`, dotB = q => `<rect x="${q.x - 12}" y="${q.y - 12}" width="24" height="24" rx="5" fill="${C.SKY}" stroke-width="2.5"/>`;
      api.say(`열 칸 틀에 담아 보자. 먼저 ${COUNT_ADJ[a]} 개!`);
      let t = 500;
      for (let i = 0; i < a; i++, t += 140) { const q = cell(i); later(() => dots.insertAdjacentHTML('beforeend', dotA(q)), t); }
      t += 900; later(() => api.say(`${a}에 ${nj(need, '을', '를')} 먼저 주면 10!`), t); t += 300;
      for (let i = 0; i < need; i++, t += 380) { const q = cell(a + i); later(() => dots.insertAdjacentHTML('beforeend', dotB(q)), t); }
      t += 1300; later(() => api.say(`10하고 ${nj(rest, '이', '가')} 더 있어. 모두 몇일까?`), t); t += 300;
      for (let i = 0; i < rest; i++, t += 380) { const q = cell(10 + i); later(() => dots.insertAdjacentHTML('beforeend', dotB(q)), t); }
    });

    api.say(type === 'add' ? `${name} ${COUNT_ADJ[a]} 개에 ${COUNT_ADJ[b]} 개가 더 왔어. 모두 몇 개일까?`
      : type === 'sub' ? `${name} ${COUNT_ADJ[a]} 개 중에 ${COUNT_ADJ[b]} ${GONE[p.kind]}. 몇 개 남았을까?`
        : `${name} ${COUNT_ADJ[a]} 개가 있어. ${COUNT_ADJ[c]} 개가 되려면 몇 개가 더 와야 할까?`);
    return () => timers.forEach(clearTimeout);
  },
};
