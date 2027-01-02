// 같은 글자 찾기 (쪼개기 방앗간) — 낱말 여러 개를 글자 카드로 늘어놓고, 같은 글자를 찾아 누른다.
// 단계: 1) 낱말 2개에 똑같이 들어 있는 글자 찾기(두 장 모두 누르기)  2) 낱말 3개(둘 또는 셋에 같은 글자, 나머지는 방해 낱말)
//       3) 들은 글자 찾기(낱말 3~4개 속, 한 번만 나옴)  4) 들은 글자 찾기 + 닮은 글자(낱자 하나만 다른 글자)가 섞임
//       5) 들은 글자가 여러 번 나옴(2~4번, 모두 찾기. 긴 낱말이 더 잘 나온다)
// 글자 카드는 답 버튼이라 누르면 바로 답으로 본다(틀린 카드는 흐려지고 다시 눌리지 않는다). 낱말 소리는 그림(스피커 표시)을 눌러 듣는다.
// 3~5단계는 오른쪽 아래 스피커로 찾을 글자를 다시 듣는다. 5단계는 그 옆 동그라미가 찾은 만큼 채워진다.
// 소리를 못 낼 때(hasKorean이 false)는 3~5단계가 듣는 대신 말풍선의 그림 낱말(모기 그림 + ?기)로 찾을 글자를 묻는다.
//   화면에 없는 낱말로 물을 수 있는 글자만 나오고, 그런 글자가 모자란 묶음 1(4개)에서는 5단계도 글자 하나 찾기가 되고, 3~5단계 모두 2단계 문제가 섞인다.
// 묶음 1: 낱말 8개(글자 9가지). 1단계는 같은 글자가 있는 낱말 짝이 6가지, 5단계는 두 번 넘게 나오는 글자가 4가지(아·기·이·나)뿐이라
//         같은 글자라도 낱말 묶음이 다르면 다른 문제로 보고, 방금 나온 글자는 피해서 뽑는다. 낱말은 3글자까지만 쓴다.
import * as art from '../art.js';
import { josa, COUNT_ADJ } from '../ui.js';
import { words, pic, near, sayWord, split, join, blankWord, blankPic } from '../hangul.js';
import { hasKorean } from '../speech.js';
const { C } = art;

const shown = [];                           // 화면에 실제로 나온 찾을 글자 (mount에서 적는다)
const shownKeys = [];                       // 화면에 실제로 나온 문제의 key
const note = p => { shown.push(p.t); if (shown.length > 6) shown.shift(); shownKeys.push(keyOf(p)); if (shownKeys.length > 6) shownKeys.shift(); };
// ㅐ와 ㅔ는 소리가 같다: 소리로 찾는 문제(3~5단계)에는 찾을 글자와 소리가 같은 글자(개·게)가 든 낱말을 함께 넣지 않는다
const homo = ch => { const x = split(ch); return x && !x.f && 'ㅐㅔ'.includes(x.v) ? join(x.c, x.v === 'ㅐ' ? 'ㅔ' : 'ㅐ') : ''; };
const clash = (w, t) => { const hm = homo(t); return !!hm && w.includes(hm); };
const cnt = (w, ch) => [...w].filter(c => c === ch).length;
const part = (w, a, b) => josa(w, a, b).slice(w.length);
// list에서 하나. wt(낱말) 무게대로
function pickW(rng, list, wt = () => 1) {
  const ws = list.map(wt), sum = ws.reduce((a, c) => a + c, 0);
  let r = rng() * sum, i = 0; while (i < list.length - 1 && (r -= ws[i]) > 0) i++;
  return list[i];
}
// 방금 나온 글자는 뒤로 미룬 글자 순서 (가끔은 그냥 섞는다: 글자가 몇 가지뿐일 때 같은 문제만 나오지 않게)
function order(rng, chars) { if (rng() < 0.3) return rng.shuffle(chars); const rec = shown.slice(-3); return [...rng.shuffle(chars.filter(c => !rec.includes(c))), ...rng.shuffle(chars.filter(c => rec.includes(c)))]; }

const keyOf = p => p.mode === 'hear' ? `h:${p.t}` : `${p.mode[0]}:${p.t}:${p.words.filter(w => w.includes(p.t)).sort().join(',')}`;
// 후보들(찾을 글자 t와 그 글자가 든 낱말들 has)을 좋은 순서로: 최근 문제와 겹치지 않는 것 → 방금 나온 글자가 아닌 것 먼저
function ranked(rng, cands, mode) {
  const rk = shownKeys.slice(-5), rt = shown.slice(-3);
  const score = c => (rk.includes(keyOf({ mode, t: c.t, words: c.has })) ? 2 : 0) + (rt.includes(c.t) ? 1 : 0);
  return rng.shuffle(cands).sort((a, b) => score(a) - score(b));
}
function genCommon(stage, rng, all, idx) {
  const cands = [];
  for (const t of Object.keys(idx)) {
    const has = idx[t].filter(w => cnt(w, t) === 1);
    for (let a = 0; a < has.length; a++) for (let b = a + 1; b < has.length; b++) cands.push({ t, has: [has[a], has[b]], more: has });
  }
  // 두 번 넘게 나오는 글자는 찾을 글자 하나뿐이어야 한다
  const ok = (t, ws) => { const count = {}; for (const w of ws) for (const ch of w) count[ch] = (count[ch] || 0) + 1; return Object.keys(count).every(ch => ch === t || count[ch] === 1); };
  for (const c of ranked(rng, cands, 'common')) {
    const { t } = c; let ws = c.has;
    if (!ok(t, ws)) continue;
    if (stage === 2) {
      const third = c.more.filter(w => !ws.includes(w) && ok(t, [...ws, w])), rest = all.filter(w => !w.includes(t) && ok(t, [...ws, w]));
      if (third.length && (rng() < 0.25 || !rest.length)) ws = [...ws, rng.pick(third)];
      else if (rest.length) ws = [...ws, rng.pick(rest)];
      else continue;
    }
    return { mode: 'common', t, words: rng.shuffle(ws) };
  }
  return null;
}
function genHear(stage, rng, all, idx) {
  const k = rng.int(3, 4);
  for (const t of order(rng, Object.keys(idx).filter(c => idx[c].some(w => cnt(w, c) === 1)))) {
    const W = rng.pick(idx[t].filter(w => cnt(w, t) === 1)), nr = near(t), nearN = w => [...w].filter(ch => nr.includes(ch)).length;
    if (clash(W, t)) continue;
    const rest = all.filter(w => !w.includes(t) && !clash(w, t)); if (rest.length < k - 1) continue;
    const yes = rng.shuffle(rest.filter(w => nearN(w) > 0)), no = rng.shuffle(rest.filter(w => nearN(w) === 0));
    let others;
    if (stage === 4) {                      // 닮은 글자가 든 낱말을 둘 넘게(모자라면 하나)
      if (!yes.length) continue;
      const m = Math.min(yes.length, k - 1, rng.int(2, 3)); others = [...yes.slice(0, m), ...no, ...yes.slice(m)].slice(0, k - 1);
    } else others = [...no, ...yes].slice(0, k - 1);   // 3단계는 닮은 글자가 없는 낱말부터
    const pos = rng.int(0, k - 1), ws = rng.shuffle(others); ws.splice(pos, 0, W);   // 정답 낱말 자리를 먼저 뽑는다
    return { mode: 'hear', t, words: ws };
  }
  return null;
}
function genAll(rng, all, idx) {
  const total = (c, ws) => ws.reduce((a, w) => a + cnt(w, c), 0), cands = [];
  for (const t of Object.keys(idx)) {
    const L = idx[t]; if (total(t, L) < 2) continue;
    const sets = [];
    if (L.length <= 6) { for (let a = 0; a < L.length; a++) { sets.push([L[a]]); for (let b = a + 1; b < L.length; b++) { sets.push([L[a], L[b]]); for (let c = b + 1; c < L.length; c++) sets.push([L[a], L[b], L[c]]); } } }
    else for (let i = 0; i < 12; i++) sets.push(rng.shuffle(L).slice(0, rng.int(2, 3)));   // 낱말이 많은 글자는 몇 묶음만 뽑아 본다
    for (const has of sets) { const n = total(t, has); if (n >= 2 && n <= 4) cands.push({ t, has }); }
  }
  for (const c of ranked(rng, cands, 'all')) {
    const k = Math.max(rng.int(3, 4), c.has.length + (c.has.length < 3 ? 1 : 0)), rest = all.filter(w => !w.includes(c.t) && !clash(w, c.t)), others = [];
    if (c.has.some(w => clash(w, c.t))) continue;
    while (others.length < Math.min(4, k) - c.has.length && others.length < rest.length) others.push(pickW(rng, rest.filter(x => !others.includes(x)), x => x.length * x.length));   // 긴 낱말이 더 잘 나온다
    if (c.has.length + others.length < 3) continue;
    return { mode: 'all', t: c.t, words: rng.shuffle([...c.has, ...others]) };
  }
  return null;
}

export default {
  id: 'samech', zone: 'chop', name: '같은 글자 찾기',
  iconArt: `<rect x="4" y="6" width="18" height="18" rx="5" fill="${C.HONEY}"/><rect x="26" y="6" width="18" height="18" rx="5" fill="#fff"/><rect x="4" y="27" width="18" height="18" rx="5" fill="#fff"/><rect x="26" y="27" width="18" height="18" rx="5" fill="${C.HONEY}"/><path d="M9 12 h6 v7 M32 12 v8 h7 M9 33 v8 h7 M31 33 h6 v7" stroke-width="2.5"/>`,
  key: keyOf,
  _note: note,
  generate(stage, rng) {
    const all = words({ len: [1, 3] }), idx = {};
    for (const w of all) for (const ch of new Set(w)) (idx[ch] ||= []).push(w);
    const make = () => stage <= 2 ? genCommon(stage, rng, all, idx) : stage <= 4 ? (genHear(stage, rng, all, idx) || genHear(3, rng, all, idx)) : genAll(rng, all, idx);
    let p = make();
    if (stage > 2 && !hasKorean()) {
      for (let i = 0; i < 60; i++) {
        p = (i < 30 && make()) || genHear(3, rng, all, idx); if (!p) continue;   // 5단계가 안 되면 글자 하나 찾기(3단계)로
        const ex = !shown.slice(-4).includes(p.t) && blankWord(rng, p.t, p.words); if (ex) return { ...p, ex };
      }
      p = genCommon(2, rng, all, idx);
    }
    if (!p) throw new Error('samech: 문제를 만들 수 없어');
    return p;
  },
  mount(el, p, api) {
    note(p);
    const k = p.words.length, grid = k === 4, t = p.t, timers = [];
    const S = k === 2 ? 128 : 108, F = k === 2 ? 92 : 78, PS = k === 2 ? 128 : 104, G = 12;
    const maxLen = Math.max(...p.words.map(w => w.length)), BW = PS + 22 + maxLen * S + (maxLen - 1) * G;
    const at = i => grid ? { x: (i % 2 ? 524 : 12) + Math.round((488 - BW) / 2), y: i < 2 ? 142 : 332 }
      : { x: Math.round(512 - BW / 2), y: k === 2 ? 150 + i * 190 : 118 + i * 140 };
    const total = p.words.reduce((a, w) => a + cnt(w, t), 0); let found = 0, done = false, hints = 0;
    const hear = p.mode !== 'common';

    el.innerHTML = art.wide(art.room('#E8F3E4', '#D9B07A', 560)) + p.words.map((w, i) => {
      const o = at(i);
      return `<button data-pic="${i}" class="abs" aria-label="${w} 듣기" style="left:${o.x}px;top:${o.y + (S - PS) / 2}px;width:${PS}px;height:${PS}px;padding:0;border:0;background:transparent;border-radius:24px">${pic(w, PS - 8)}<span style="position:absolute;right:-6px;bottom:-6px;width:38px;height:38px;border-radius:50%;background:${C.HONEY};border:3px solid ${C.INK};display:flex;align-items:center;justify-content:center">${art.svgIcon(art.I.sound, 22)}</span></button>`
        + [...w].map((ch, j) => `<button data-ch="${ch}" data-w="${i}" class="abs" aria-label="${w}의 ${j + 1}번째 글자 ${ch}" style="left:${o.x + PS + 22 + j * (S + G)}px;top:${o.y}px;width:${S}px;height:${S}px;padding:0;background:#fff;border:4px solid ${C.INK};border-radius:24px;box-shadow:0 6px 0 rgba(59,42,32,.2);font-size:${F}px;line-height:1;display:flex;align-items:center;justify-content:center">${ch}</button>`).join('');
    }).join('')
      + (hear && !p.ex ? `<button data-spk class="round abs" aria-label="찾을 글자 다시 듣기" style="position:absolute;left:880px;top:594px;width:120px;height:120px;background:${C.HONEY}">${art.svgIcon(art.I.sound, 62)}</button>` : '')
      + (p.mode === 'all' ? `<div class="abs" role="img" data-slots aria-label="찾은 글자 0개, 모두 ${total}개" style="left:${860 - total * 70}px;top:624px;display:flex;gap:10px">${`<span style="width:60px;height:60px;box-sizing:border-box;border-radius:50%;border:4px dashed ${C.INK};background:rgba(255,255,255,.6);display:flex;align-items:center;justify-content:center;font-size:40px;line-height:1"></span>`.repeat(total)}</div>` : '');
    const cards = [...el.querySelectorAll('[data-ch]')];
    const unpulse = () => el.querySelectorAll('.pulse').forEach(b => b.classList.remove('pulse'));
    const ring = b => { b.style.boxShadow = `0 0 0 7px ${C.HONEY}`; b.classList.add('pulse'); };
    const quiet = b => { b.disabled = true; b.style.opacity = '.4'; b.style.boxShadow = 'none'; };
    const ask = p.mode === 'common' ? (k === 2 ? '두 낱말에 똑같은 글자가 있어. 찾아서 눌러 봐!' : '똑같은 글자가 숨어 있어. 모두 찾아서 눌러 봐!')
      : p.mode === 'hear' ? `‘${t}’! ‘${t}’ 글자는 어디 있을까?` : `‘${t}’${part(t, '을', '를')} 모두 찾아봐! ${COUNT_ADJ[total]} 개 있어.`;

    el.querySelectorAll('[data-pic]').forEach(b => b.addEventListener('click', () => { unpulse(); sayWord(p.words[+b.dataset.pic]); }));
    el.querySelector('[data-spk]')?.addEventListener('click', () => { unpulse(); api.say(ask); });
    cards.forEach(b => b.addEventListener('click', () => {
      if (done || b.disabled || b.dataset.ok) return;
      unpulse();
      const ch = b.dataset.ch;
      if (ch !== t) {
        quiet(b); b.classList.add('wiggle');
        api.wrong(p.mode === 'common' ? `괜찮아! ‘${ch}’${part(ch, '은', '는')} 하나뿐이야. 두 번 나오는 글자를 찾아봐!` : `괜찮아! 그건 ‘${ch}’야. ‘${t}’${part(t, '을', '를')} 찾아볼까?`);
        return;
      }
      b.dataset.ok = '1'; b.style.background = '#DDF1D5'; b.style.boxShadow = `0 0 0 6px ${C.FOREST}`; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); found++;
      const slots = el.querySelector('[data-slots]');
      if (slots) { const s = slots.children[found - 1]; s.style.background = C.HONEY; s.style.borderStyle = 'solid'; s.textContent = t; slots.setAttribute('aria-label', `찾은 글자 ${found}개, 모두 ${total}개`); }
      if (found < total) { api.say(p.mode === 'common' ? `‘${t}’! 똑같은 글자가 또 있어. 찾아봐!` : `‘${t}’! 또 있어. 더 찾아봐!`); return; }
      done = true;
      const ws = p.words.filter(w => w.includes(t));
      api.correct(p.mode === 'hear' ? `맞아! ‘${ws[0]}’의 ‘${t}’야!` : p.mode === 'all' ? `맞아! ‘${t}’${part(t, '을', '를')} 모두 찾았어!`
        : ws.length === 2 ? `맞아! ‘${ws[0]}’에도 ‘${ws[1]}’에도 ‘${t}’${part(t, '이', '가')} 있어!` : `맞아! 세 낱말에 모두 ‘${t}’${part(t, '이', '가')} 있어!`);
    }));
    // 담이 힌트: 들은 글자 찾기는 먼저 낱말을 줄여 주고, 그다음(과 나머지 놀이)은 찾을 글자 한 장을 노랗게 알려 준다
    api.setHint(() => {
      if (done) return; unpulse(); hints++;
      const left = cards.filter(b => b.dataset.ch === t && !b.dataset.ok);
      if (p.mode === 'hear' && hints === 1 && k > 2) {
        const wi = +left[0].dataset.w, other = p.words.findIndex((w, i) => i !== wi && cards.some(b => +b.dataset.w === i && !b.disabled));
        cards.forEach(b => { const i = +b.dataset.w; if (i !== wi && i !== other) quiet(b); });
        el.querySelectorAll('[data-pic]').forEach(b => { const i = +b.dataset.pic; if (i !== wi && i !== other) b.style.opacity = '.4'; });
        api.say(`‘${t}’${part(t, '은', '는')} 남은 낱말 속에 있어. 잘 찾아봐!`); return;
      }
      ring(left[0]);
      api.say(p.mode === 'hear' ? `이 글자가 ‘${t}’야. 눌러 봐!` : found ? '노란 글자를 눌러 봐. 똑같은 글자야!' : '노란 글자를 잘 봐! 똑같이 생긴 글자를 모두 찾아봐.');
    });
    cards.forEach(b => b.classList.add('pulse'));
    api.say(ask, p.ex ? { pic: blankPic(p.ex, t) } : {});
    return () => timers.forEach(clearTimeout);
  },
};
