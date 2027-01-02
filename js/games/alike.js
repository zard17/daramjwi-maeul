// 닮은 글자 구별 (글자표 도서관) — 글자를 듣고 맞는 글자 카드를 고른다. 스피커 버튼으로 다시 듣는다.
// 단계: 1) 자음만 다른 2지(가·나)  2) 모음만 다른 2지, 생김새가 뚜렷이 다른 모음(아·이)
//       3) 닮은 모음 짝(오·우, TWINS) 2~3지  4) 같은 자음에 모음 4지(고·구·거·가)
//       5) 낱말 속에서: 그림과 소리에 맞는 낱말 고르기(진짜 낱말 + 낱자 하나만 바꾼 가짜 낱말 2개)
// 묶음 1: 글자 12개. 1·2·4단계는 12문제, 3단계는 닮은 짝이 ㅗ·ㅜ뿐이라 6문제(고·구·노·누·오·우),
//         5단계는 2~3글자 낱말 6개(아기 아이 오이 고기 누나 가구).
// ㅐ와 ㅔ는 소리가 같아 듣고 가릴 수 없으므로 한 문제의 보기에 함께 넣지 않는다.
// 낱자 소리는 말하지 않는다. 틀리면 누른 카드의 글자를 읽어 주고("그건 ‘나’야") 찾을 글자를 다시 들려준다.
// 소리를 못 낼 때(hasKorean이 false)는 1~4단계가 듣는 대신 말풍선의 그림 낱말(모기 그림 + ?기)을 보고 빈 글자를 고르는 문제가 된다.
//   그런 낱말이 있는 글자만 나온다. 묶음 1의 3단계는 글자가 4개뿐이라 한 판에 같은 글자가 다시 나올 수 있다.
// 힌트: 그 글자가 든 낱말을 그림과 함께 보여 준다(‘가구’ 할 때 ‘가’). 한 번 더 누르면 정답 카드가 반짝인다.
//       5단계는 가짜 하나를 치우고 다른 글자 자리에 색을 칠한 뒤 한 글자씩 끊어 읽어 준다.
import * as art from '../art.js';
import { h, josa } from '../ui.js';
import { split, join, vows, syllables, near, words, bundle, BUNDLES, TWINS, ALL, pic, sayWord, saySyl, rude, blankWord, blankPic } from '../hangul.js';
import { hasKorean } from '../speech.js';
const { C } = art;

// 화면에 실제로 나온 문제(mount에서 적는다): 찾을 글자·낱말, 정답 자리, 보기 수
const shown = [];
const note = p => { shown.push({ t: p.t, pos: p.options.indexOf(p.t), n: p.options.length }); if (shown.length > 12) shown.shift(); };

const sameSound = (a, b) => a !== b && 'ㅐㅔ'.includes(a) && 'ㅐㅔ'.includes(b);
const isTwin = (a, b) => TWINS.some(t => t.includes(a) && t.includes(b));
const twinsOf = v => vows().filter(x => x !== v && isTwin(v, x) && !sameSound(v, x));
const fresh = ch => { const s = split(ch), nw = BUNDLES[bundle()]; return nw.c.includes(s.c) || nw.v.includes(s.v); };
// 찾을 것 고르기: 바로 앞 네 문제와 겹치지 않게, 지금 묶음의 새 낱자가 든 것이 더 자주
function pickTarget(rng, pool, isNew) {
  const keep = Math.min(4, pool.length - 1), recent = keep > 0 ? shown.slice(-keep).map(s => s.t) : [];
  let p = pool.filter(x => !recent.includes(x)); if (!p.length) p = pool;
  const nw = p.filter(isNew);
  return rng.pick(nw.length && nw.length < p.length && rng() < 0.5 ? nw : p);
}
// 정답 자리를 먼저 뽑는다(같은 보기 수에서 최근에 덜 나온 자리)
function place(rng, ans, others) {
  const n = others.length + 1, rec = shown.filter(s => s.n === n).slice(-6), used = i => rec.filter(s => s.pos === i).length;
  const idx = Array.from({ length: n }, (_, i) => i), least = Math.min(...idx.map(used));
  const out = rng.shuffle(others); out.splice(rng.pick(idx.filter(i => used(i) === least)), 0, ans); return out;
}
const example = (rng, ch) => { const ws = words().filter(w => w.includes(ch)), long = ws.filter(w => w.length > 1); return (long.length ? rng.pick(long) : ws.length ? rng.pick(ws) : null); };

function genSyl(stage, rng) {
  const b = bundle(), V = vows(), quiet = !hasKorean();
  let pool = syllables();
  if (quiet) pool = pool.filter(ch => blankWord(rng, ch));
  if (stage === 3) pool = pool.filter(ch => twinsOf(split(ch).v).length);
  const t = pickTarget(rng, pool, fresh), s = split(t);
  let others;
  if (stage === 1) others = [rng.pick(near(t, b, 'c'))];
  else if (stage === 2) {
    const far = V.filter(v => v !== s.v && !sameSound(v, s.v) && !isTwin(v, s.v)), any = V.filter(v => v !== s.v && !sameSound(v, s.v));
    others = [join(s.c, rng.pick(far.length ? far : any))];
  } else {
    // 닮은 모음을 먼저 넣고, 소리가 같은 모음(ㅐ·ㅔ)은 함께 넣지 않는다
    const want = stage === 3 ? rng.int(1, 2) : 3, vs = [];
    const add = v => { if (vs.length < want && v !== s.v && !vs.includes(v) && ![s.v, ...vs].some(x => sameSound(x, v))) vs.push(v); };
    const tw = rng.shuffle(twinsOf(s.v));
    if (stage === 3) add(tw[0]); else tw.forEach(add);
    rng.shuffle(V).forEach(add);
    others = vs.map(v => join(s.c, v));
  }
  const ex = quiet ? blankWord(rng, t) : example(rng, t);
  return { stage, kind: 'syl', t, options: place(rng, t, others), ex, ...(quiet && { quiet }) };
}

const REAL = new Set(ALL.map(x => x.w));
const ALSO_REAL = ['아가'];   // 가짜로 만들었는데 같은 그림에 맞는 진짜 말이 되는 것(아기 → 아가)은 뺀다
function genWord(stage, rng) {
  const b = bundle(), bOf = Object.fromEntries(ALL.map(x => [x.w, x.b]));
  const pool = words({ len: [2, 3] });
  for (let tries = 0; tries < 40; tries++) {
    const t = pickTarget(rng, pool, w => bOf[w] === b), chs = [...t];
    // 가짜 낱말: 한 글자의 낱자 하나만 바꾼 것. 진짜 낱말이 되거나 소리가 같아지는 것은 뺀다
    const fakes = [];
    chs.forEach((ch, i) => { const s = split(ch); for (const alt of near(ch, b)) { const a = split(alt), w = chs.map((x, j) => j === i ? alt : x).join(''); if (!REAL.has(w) && !ALSO_REAL.includes(w) && !rude(w) && !sameSound(s.v, a.v)) fakes.push({ w, i, twin: a.c === s.c && isTwin(a.v, s.v), vow: a.c === s.c }); } });
    if (fakes.length < 2) continue;
    // 첫 가짜는 닮은 모음으로(없으면 모음, 그것도 없으면 아무 것), 둘째는 되도록 다른 글자를 바꾼 것
    const f1 = rng.pick([fakes.filter(f => f.twin), fakes.filter(f => f.vow), fakes].find(a => a.length));
    const rest = fakes.filter(f => f.w !== f1.w), f2 = rng.pick([rest.filter(f => f.i !== f1.i), rest].find(a => a.length));
    return { stage, kind: 'word', t, options: place(rng, t, [f1.w, f2.w]) };
  }
  return genSyl(4, rng);
}

const Q = w => `‘${w}’`;
const J = (w, a, b) => Q(w) + josa(w, a, b).slice(w.length);   // 따옴표 안 낱말에 맞춘 조사
const CARD = `position:absolute;border-radius:30px;border:4px solid ${C.INK};background:#fff;box-shadow:0 7px 0 rgba(59,42,32,.25);display:flex;align-items:center;justify-content:center;padding:0;line-height:1;color:${C.INK}`;
const SHELF = [150, 300, 450].map(y => `<path d="M-338 ${y} H-20 M1044 ${y} H1362" stroke="${C.WOOD}" stroke-width="12"/>`).join('');

export default {
  id: 'alike', zone: 'lib', name: '닮은 글자 구별', icon: 'lib',
  iconArt: `<rect x="3" y="9" width="19" height="30" rx="5" fill="#fff"/><rect x="26" y="9" width="19" height="30" rx="5" fill="${C.HONEY}"/><text x="12.5" y="31" text-anchor="middle" font-family="Jua,sans-serif" font-size="17" fill="${C.INK}" stroke="none">오</text><text x="35.5" y="31" text-anchor="middle" font-family="Jua,sans-serif" font-size="17" fill="${C.INK}" stroke="none">우</text>`,
  key: p => `${p.stage}:${p.t}`,            // 보기만 다른 같은 글자는 같은 문제로 본다
  _note: note,
  generate(stage, rng) { return stage === 5 ? genWord(stage, rng) : genSyl(stage, rng); },
  mount(el, p, api) {
    note(p);
    const word = p.kind === 'word', n = p.options.length; let last = 0, hints = 0;
    el.innerHTML = art.wide(art.room('#F6E7D2', '#DDB888', 548, 4, SHELF));
    // 듣기 버튼 (낱말 문제는 그림 옆)
    const spk = h(`<button class="round" aria-label="다시 듣기" style="position:absolute;width:108px;height:108px;left:${word ? 560 : 458}px;top:${word ? 150 : 136}px;background:${C.HONEY}">${art.svgIcon(art.I.sound, 60)}</button>`);
    spk.addEventListener('click', () => (word ? sayWord : saySyl)(p.t));
    if (word) el.append(h(`<div style="position:absolute;left:372px;top:118px;width:172px;height:172px;border-radius:28px;background:#fff;border:4px solid ${C.INK};display:flex;align-items:center;justify-content:center">${pic(p.t, 150)}</div>`));
    if (hasKorean()) el.append(spk);
    // 글자 카드
    const len = word ? Math.max(...p.options.map(o => o.length)) : 1;
    const cw = word ? 76 * len + 56 : 172, ch = word ? 170 : 196, fs = word ? 76 : 116, gap = word ? 30 : n === 4 ? 30 : 56;
    const x0 = 512 - (n * cw + (n - 1) * gap) / 2, y = word ? 330 : 296;
    const cards = p.options.map((v, i) => {
      const b = h(`<button class="pulse" aria-label="${v}" data-v="${v}" style="${CARD};left:${x0 + i * (cw + gap)}px;top:${y}px;width:${cw}px;height:${ch}px;font-size:${fs}px">${[...v].map(c => `<span style="border-radius:12px;padding:6px 2px">${c}</span>`).join('')}</button>`);
      b.addEventListener('click', () => tap(v, b)); el.append(b); return b;
    });
    const right = cards[p.options.indexOf(p.t)];
    const unpulse = () => cards.forEach(b => b.classList.remove('pulse'));
    function tap(v, b) {
      const now = Date.now();
      if (api.solved || b.disabled || now - last < 350) return;   // 빠른 두 번 탭은 한 번으로
      last = now; unpulse();
      if (v === p.t) {
        cards.forEach(c => { if (c !== b) c.disabled = true; });
        b.style.background = C.FOREST; b.style.color = '#fff'; b.classList.add('pop');
        api.correct(word ? `맞아! ${Q(v)}!` : `맞아! ${Q(v)} 글자야!`);
      } else {
        b.disabled = true; b.style.background = '#EFE6D8'; b.style.opacity = '.6'; b.classList.add('wiggle');
        api.wrong(`그건 ${J(v, '이야', '야')}. ${J(p.t, '을', '를')} 찾아봐!`);
      }
    }
    api.setHint(() => {
      if (api.solved) return;
      hints++; unpulse();
      el.querySelector('[data-hint]')?.remove();
      if (word) {
        // 낱말: 가짜 하나를 치우고, 남은 보기끼리 서로 다른 글자 자리에 색을 칠하고 천천히 읽어 준다
        const live = () => cards.filter(b => !b.disabled);
        if (live().length > 2) { const x = live().filter(b => b !== right).pop(); x.disabled = true; x.style.background = '#EFE6D8'; x.style.opacity = '.6'; }
        const opts = live().map(b => b.dataset.v), diff = [...p.t].map((_, i) => opts.some(o => o[i] !== p.t[i]));
        cards.forEach(b => [...b.children].forEach((s, i) => { s.style.background = diff[i] && !b.disabled ? C.HONEY : ''; }));
        api.say(`천천히 들어 봐. ${Q([...p.t].join(', '))}`);
      } else if (p.ex) {
        el.append(h(`<div data-hint class="pop" style="position:absolute;left:612px;top:122px;height:136px;padding:0 22px 0 12px;border-radius:26px;background:${C.PAPER};border:4px solid ${C.INK};display:flex;align-items:center;gap:12px;font-size:64px;line-height:1">${pic(p.ex, 108)}<span>${[...p.ex].map((c, i) => i === p.ex.indexOf(p.t) ? `<span style="background:${C.HONEY};border-radius:10px;padding:4px 2px">${c}</span>` : c).join('')}</span></div>`));
        api.say(`${Q(p.ex)} 할 때 ${J(p.t, '이야', '야')}!`);
      } else api.say(`잘 들어 봐. ${Q(p.t)}!`);
      if (hints > 1 || (!word && !p.ex)) right.classList.add('pulse');
    });
    api.say(word ? `그림을 봐. ${J(p.t, '은', '는')} 어느 쪽일까?` : `잘 들어 봐. ${Q(p.t)} 글자는 어느 쪽일까?`, p.quiet ? { pic: blankPic(p.ex, p.t) } : {});
    return () => {};
  },
};
