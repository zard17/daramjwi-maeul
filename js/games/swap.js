// 글자 바꾸기 (글자 공장) — 글자를 자음 조각(살구색)과 모음 조각(하늘색)으로 나눠 보여 주고, 조각 하나를 바꿔 들은 글자로 만든다.
// 단계: 1) ㅇ 글자의 모음 바꾸기(아→오), 보기 2개, 만들 글자를 흐리게 보여 줌  2) 모음 바꾸기(가→고), 보기 3개
//       3) 자음 바꾸기(가→나), 보기 3개  4) 낱말 속 한 글자를 고쳐 낱말 만들기(가기→고기, 바지→가지), 보기 3개
//       5) 두 번 바꾸기(가→노): 자음 보기 2개 + 모음 보기 2개
// 묶음 1은 자음이 셋뿐이라 자음 보기가 2개다(3·4단계).
// 4단계: 계획은 "낱자 하나만 다른 낱말 짝(바지↔가지)"이지만 그런 짝이 묶음마다 몇 개뿐이라, 낱자 하나가 틀린 글자(가기)에서
//        시작해 그림의 낱말(고기)을 만들게 했다. 진짜 낱말 짝이 있으면 그것을 더 자주 낸다. 민망한 말이 되는 조합은 BAD로 뺀다.
// 낱자의 이름·소리는 말하지 않는다. 틀린 조각을 고르면 그 조각으로 되는 글자를 잠깐 보여 주고 읽어 준 뒤 되돌린다.
import * as art from '../art.js';
import { josa } from '../ui.js';
import { split, join, below, cons, vows, words, pickWords, BUNDLES, bundle, JUNG, TWINS, pic, sayWord, rude } from '../hangul.js';
const { C } = art;

// ── 낱자 타일 (글자 바꾸기·글자 공장 공통. 두 파일의 이 부분은 똑같이 둔다) ──────────────────
// 자음 = 살구색 둥근 네모, 모음 = 하늘색 알약 모양. 글자 칸(block)에서는 실제 글자처럼 자음 왼쪽·모음 오른쪽 또는 자음 위·모음 아래.
const CON = '#FFB088', VOW = '#7CC4E8';
const isVow = j => JUNG.includes(j);
const tileCss = (j, w, h) => `box-sizing:border-box;width:${w}px;height:${h}px;display:flex;align-items:center;justify-content:center;flex:none;background:${isVow(j) ? VOW : CON};border:4px solid ${C.INK};border-radius:${isVow(j) ? Math.round(Math.min(w, h) * .42) : 18}px;font-size:${Math.round(Math.min(w, h, 118) * .76)}px;line-height:1;padding:0;color:${C.INK}`;
const tile = (j, w, h) => `<span data-tile="${j}" style="${tileCss(j, w, h)}">${j}</span>`;
const hole = (kind, w, h) => `<span data-hole="${kind}" style="display:block;box-sizing:border-box;width:${w}px;height:${h}px;flex:none;background:${kind === 'v' ? '#E2F2FB' : '#FFE9DC'};border:4px dashed ${C.INK};border-radius:${kind === 'v' ? Math.round(Math.min(w, h) * .42) : 18}px"></span>`;
const cardCss = S => `box-sizing:border-box;width:${S}px;height:${S}px;background:#fff;border:4px solid ${C.INK};border-radius:28px;box-shadow:0 6px 0 rgba(59,42,32,.18)`;
function block(c, v, S = 220) {
  const I = S - 32, g = 8, a = (I - g) / 2, col = below(v);
  return `<span data-block="${join(c, v)}" style="${cardCss(S)};padding:12px;display:flex;flex-direction:${col ? 'column' : 'row'};gap:${g}px">${col ? tile(c, I, a) + tile(v, I, a) : tile(c, a, I) + tile(v, a, I)}</span>`;
}
const jamoBtn = (j, x, y, w, h) => `<button class="abs pulse" data-j="${j}" aria-label="${isVow(j) ? '모음' : '자음'} 조각 ${j}" style="left:${x}px;top:${y}px;${tileCss(j, w, h)};box-shadow:0 7px 0 rgba(59,42,32,.25)">${j}</button>`;
// ────────────────────────────────────────────────────────────────────────────

const q = (s, a, b) => `‘${s}’${josa(s, a, b).slice(s.length)}`;
// 낱자 하나를 바꿔 만든 가짜 낱말이 민망한 말이 되지 않게 거른다
const bad = rude;
// 흔히 쓰는 글자(KS X 1001의 2350자)만 문제로 낸다. 뜌·쟈 같은 글자는 Jua 서체에 없어 다른 서체로 보인다
const COMMON = (() => { try { const d = new TextDecoder('euc-kr'), s = new Set(); for (let a = 0xB0; a <= 0xC8; a++) for (let b = 0xA1; b <= 0xFE; b++) s.add(d.decode(new Uint8Array([a, b]))); return s.size > 2000 ? s : null; } catch (e) { return null; } })();
const common = ch => !COMMON || COMMON.has(ch);
// ㅐ와 ㅔ는 소리가 같다. 소리로 가려야 하는 문제에서 둘이 함께 나오면 안 된다
const same = v => v === 'ㅐ' ? 'ㅔ' : v === 'ㅔ' ? 'ㅐ' : '';
const fresh = () => { const b = BUNDLES[bundle()]; return b.c + b.v; };
// 지금 묶음에서 새로 나온 낱자가 세 배 더 잘 나온다
function wpick(rng, arr) { const f = fresh(), wt = arr.map(x => f.includes(x) ? 3 : 1); let r = rng() * wt.reduce((a, c) => a + c, 0), i = 0; while (i < arr.length - 1 && (r -= wt[i]) > 0) i++; return arr[i]; }
const twin = v => TWINS.filter(t => t.includes(v)).map(t => t[0] === v ? t[1] : t[0]);
// 정답 낱자 + 오답 n-1개. 정답 자리를 먼저 뽑는다. 모음은 닮은 짝(ㅗ·ㅜ)이 있으면 먼저 넣는다.
function pickOpts(rng, right, all, n, ok = () => true, good = () => true) {
  let rest = rng.shuffle(all.filter(x => x !== right && x !== same(right) && ok(x))); const tw = twin(right), pref = rest.filter(good);
  if (pref.length >= n - 1) rest = pref;   // 되도록 흔히 쓰는 글자가 되는 조각만
  rest.sort((x, y) => tw.includes(y) - tw.includes(x));
  rest = rest.filter((x, i) => !same(x) || !rest.slice(0, i).includes(same(x)));   // 오답끼리도 ㅐ·ㅔ가 함께 나오지 않게
  const out = rest.slice(0, n - 1); out.splice(rng.int(0, out.length), 0, right); return out;
}
const sub = (w, i, ch) => w.slice(0, i) + ch + w.slice(i + 1);

// 화면에 실제로 나온 문제의 "만들 글자·낱말"(mount에서 적는다). 바로 앞 두 문제의 것은 다시 내지 않는다
const shown = [];
const note = p => { shown.push(p.to); if (shown.length > 2) shown.shift(); };

function make(stage, rng) {
  const cs = cons(), vs = vows();
  if (stage === 4) {
    const word = pickWords(rng, 1, { len: [2, 3] })[0], real = new Set(words());
    const cand = [];
    [...word].forEach((ch, i) => { const s = split(ch); for (const c of cs) if (c !== s.c) cand.push({ i, c, v: s.v }); for (const v of vs) if (v !== s.v && v !== same(s.v)) cand.push({ i, c: s.c, v }); });
    const okc = cand.filter(x => common(join(x.c, x.v)) && !bad(sub(word, x.i, join(x.c, x.v)))), pairs = okc.filter(x => real.has(sub(word, x.i, join(x.c, x.v))));
    const f = pairs.length && rng() < .6 ? rng.pick(pairs) : rng.pick(okc), t = split(word[f.i]), isV = f.v !== t.v;
    const safe = j => !bad(sub(word, f.i, isV ? join(t.c, j) : join(j, t.v)));
    return { word, idx: f.i, from: sub(word, f.i, join(f.c, f.v)), to: word, c0: f.c, v0: f.v, c1: t.c, v1: t.v,
      options: isV ? pickOpts(rng, t.v, vs.filter(v => v !== f.v), 3, safe, j => common(join(t.c, j))) : pickOpts(rng, t.c, cs.filter(c => c !== f.c), 3, safe, j => common(join(j, t.v))) };
  }
  let c0, v0, c1, v1, t = 0;
  do if (stage <= 2) { c0 = c1 = stage === 1 ? 'ㅇ' : wpick(rng, cs.filter(c => c !== 'ㅇ')); v1 = wpick(rng, vs); v0 = rng.pick(vs.filter(v => v !== v1)); }
  else if (stage === 3) { v0 = v1 = wpick(rng, vs); c1 = wpick(rng, cs); c0 = rng.pick(cs.filter(c => c !== c1)); }
  else { c1 = wpick(rng, cs); v1 = wpick(rng, vs); c0 = rng.pick(cs.filter(c => c !== c1)); v0 = rng.pick(vs.filter(v => v !== v1)); }
  while (!(common(join(c0, v0)) && common(join(c1, v1)) && v0 !== same(v1)) && t++ < 60);
  const yes = () => true;
  const co = c0 === c1 ? [] : pickOpts(rng, c1, cs.filter(c => c !== c0), stage === 5 ? 2 : 3, yes, j => common(join(j, v0)) && common(join(j, v1)));
  const vo = v0 === v1 ? [] : pickOpts(rng, v1, vs.filter(v => v !== v0), stage === 1 || stage === 5 ? 2 : 3, yes, j => common(join(c0, j)) && common(join(c1, j)));
  return { from: join(c0, v0), to: join(c1, v1), c0, v0, c1, v1, dim: stage === 1, options: [...co, ...vo] };   // 보기는 자음이 왼쪽, 모음이 오른쪽
}

export default {
  id: 'swap', zone: 'fab', name: '글자 바꾸기', icon: 'fab',
  iconArt: `<rect x="3" y="14" width="17" height="20" rx="5" fill="${VOW}"/><rect x="28" y="14" width="17" height="20" rx="5" fill="${VOW}"/><path d="M10 19 V29 M10 24 H14 M32 27 H41 M36.5 27 V21" stroke-width="2.6"/><path d="M14 9 Q24 2 34 9 M34 9 l-5 -1 M34 9 l-1 -5" stroke-width="2.6"/><path d="M34 39 Q24 46 14 39 M14 39 l5 1 M14 39 l1 5" stroke-width="2.6"/>`,
  key: p => `${p.from}>${p.to}`,
  _note: note,
  generate(stage, rng) {
    let p = make(stage, rng);
    for (let t = 0; t < 20 && shown.includes(p.to); t++) p = make(stage, rng);
    return p;
  },
  mount(el, p, api) {
    note(p);
    const isWord = !!p.word, n = isWord ? p.word.length : 1, k = isWord ? p.idx : 0;
    const PW = 140, BW = 220, G = 14, total = (n - 1) * (PW + G) + BW, X0 = Math.max(24, Math.round(300 - total / 2));
    const bx = X0 + k * (PW + G), BY = 226;
    let c = p.c0, v = p.v0, back = null, revealed = false;
    const needC = p.c0 !== p.c1, needV = p.v0 !== p.v1;
    const text = (cc, vv) => isWord ? sub(p.word, k, join(cc, vv)) : join(cc, vv);
    const glyph = (ch, S, fs, extra = '') => `<span style="${cardCss(S)};display:flex;align-items:center;justify-content:center;font-size:${fs}px;line-height:1;${extra}">${ch}</span>`;

    const m = p.options.length, OW = m === 4 ? 108 : 148, OG = m === 4 ? 16 : 18, OX0 = Math.round(770 - (m * OW + (m - 1) * OG) / 2);
    el.innerHTML = art.wide(art.room('#E4EEF2', '#C9B79C', 548, 4,
      `<rect x="${X0 - 28}" y="458" width="${total + 56}" height="26" rx="10" fill="${C.WOOD}" stroke="${C.INK}" stroke-width="4"/><path d="M${X0 + 6} 484 V548 M${X0 + total - 6} 484 V548" stroke="${C.INK}" stroke-width="4"/>` +
      `<rect x="636" y="458" width="336" height="26" rx="10" fill="${C.WOOD}" stroke="${C.INK}" stroke-width="4"/><path d="M670 484 V548 M938 484 V548" stroke="${C.INK}" stroke-width="4"/>` +
      `<path d="M${X0 + total + 22} 336 H640 M616 314 L642 336 L616 358" fill="none" stroke="${C.INK}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`)) +
      (isWord ? [...p.word].map((ch, i) => i === k ? '' : `<div class="abs" style="left:${X0 + (i < k ? i * (PW + G) : BW + G + (i - 1) * (PW + G))}px;top:${BY + 40}px">${glyph(ch, PW, 96)}</div>`).join('') : '') +
      `<div class="abs" data-el="now" style="left:${bx + 62}px;top:120px"></div>
<div class="abs" data-el="blk" data-from="${p.from}" style="left:${bx}px;top:${BY}px"></div>
<div class="abs" data-el="goal" data-to="${p.to}" style="left:664px;top:246px">${isWord ? `<span style="${cardCss(190)};display:flex;align-items:center;justify-content:center">${pic(p.word, 166)}</span>` : glyph(p.dim ? `<span style="opacity:.3">${p.to}</span>` : '?', 190, p.dim ? 130 : 120, p.dim ? '' : 'color:#B9A48E')}</div>
<div class="abs" data-el="cap" style="left:${759 - 110}px;top:${isWord ? 122 : 0}px;width:220px;height:92px;display:${isWord ? 'flex' : 'none'};justify-content:center;visibility:hidden"><span style="box-sizing:border-box;height:92px;padding:0 22px;background:#fff;border:4px solid ${C.INK};border-radius:24px;font-size:68px;line-height:84px;white-space:nowrap">${p.word || ''}</span></div>
<button class="round abs" data-el="spk" aria-label="만들 ${isWord ? '낱말' : '글자'} 듣기" style="left:866px;top:297px;width:88px;height:88px">${art.svgIcon(art.I.sound, 44)}</button>` +
      p.options.map((j, i) => jamoBtn(j, OX0 + i * (OW + OG), 594, OW, 120)).join('');
    const $ = s => el.querySelector(`[data-el="${s}"]`), btns = [...el.querySelectorAll('[data-j]')];
    const redo = (e, cls) => { e.classList.remove('pop', 'wiggle'); void e.offsetWidth; e.classList.add(cls); };

    // 글자 칸을 다시 그린다. 아직 바꿔야 하는 조각에는 꿀색 테두리를 둘러 준다
    function draw(cc, vv, anim) {
      $('blk').innerHTML = block(cc, vv, BW);
      $('now').innerHTML = glyph(join(cc, vv), 96, 68);
      $('blk').setAttribute('role', 'img'); $('blk').setAttribute('aria-label', `지금 글자 ${text(cc, vv)}`);
      for (const [need, j, done] of [[needC, cc, cc === p.c1], [needV, vv, vv === p.v1]]) if (need && !done && !api.solved) el.querySelector(`[data-tile="${j}"]`).style.boxShadow = `0 0 0 6px ${C.HONEY}`;
      if (anim) redo($('blk').firstElementChild, anim);
    }
    function reveal() {                       // 만들 글자·낱말을 또렷하게 보여 준다
      revealed = true;
      if (isWord) $('cap').style.visibility = 'visible'; else $('goal').innerHTML = glyph(p.to, 190, 130);
    }
    function pick(j, b) {
      if (api.solved || b.disabled) return;
      btns.forEach(x => x.classList.remove('pulse'));
      clearTimeout(back); back = null;
      const isV = isVow(j), right = j === (isV ? p.v1 : p.c1);
      if (!right) {                           // 그 조각으로 되는 글자를 잠깐 보여 주고 되돌린다
        b.disabled = true; b.style.opacity = '.4'; b.style.outline = ''; redo(b, 'wiggle');
        const wc = isV ? c : j, wv = isV ? j : v;
        draw(wc, wv, 'wiggle'); back = setTimeout(() => { back = null; draw(c, v); }, 1300);
        api.wrong(`그건 ${q(text(wc, wv), '이야', '야')}. ${q(p.to, '을', '를')} 만들어 볼까?`);
        return;
      }
      if (isV) v = j; else c = j;
      btns.forEach(x => { if (isVow(x.dataset.j) === isV) { x.disabled = true; if (x !== b) x.style.opacity = '.4'; } });
      b.style.outline = `6px solid ${C.HONEY}`; redo(b, 'pop');
      if (c === p.c1 && v === p.v1) {
        api.correct(isWord ? `맞아! ${q(p.to, '이', '가')} 됐어!` : `맞아! ${q(p.from, '이', '가')} ${q(p.to, '으로', '로')} 바뀌었어!`);
        draw(c, v, 'pop'); reveal();
      } else { draw(c, v, 'pop'); api.say(`${q(join(c, v), '이', '가')} 됐어! 하나 더 바꿔서 ${q(p.to, '을', '를')} 만들자.`); }
    }
    btns.forEach(b => b.addEventListener('click', () => pick(b.dataset.j, b)));
    $('spk').addEventListener('click', () => sayWord(p.to));
    // 담이 힌트: 만들 글자를 또렷하게 보여 준다(모양을 견주어 고를 수 있다). 이미 보이면 눌러야 할 조각도 반짝여 준다
    api.setHint(() => {
      const again = revealed || p.dim; reveal();
      if (again) btns.forEach(b => { if (!b.disabled && b.dataset.j === (isVow(b.dataset.j) ? p.v1 : p.c1)) { b.classList.add('pulse'); b.style.outline = `6px solid ${C.HONEY}`; } });
      api.say(again ? `${q(p.to, '을', '를')} 만들 거야. 반짝이는 조각을 눌러 봐!` : `${q(p.to, '은', '는')} 이렇게 생겼어. 같은 모양 조각을 골라 봐!`);
    });
    draw(c, v);
    api.say(needC && needV ? `${q(p.from, '을', '를')} ${q(p.to, '으로', '로')} 바꿔 볼까? 두 번 바꿔야 해!` : isWord ? `${q(p.from, '을', '를')} 고쳐서 ${q(p.to, '을', '를')} 만들어 볼까?` : `${q(p.from, '을', '를')} ${q(p.to, '으로', '로')} 바꿔 볼까?`);
    return () => clearTimeout(back);
  },
};
