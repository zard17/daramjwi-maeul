// 글자 공장 (글자 공장) — 들은 글자를 자음 조각(살구색)과 모음 조각(하늘색)으로 만든다. 조각 둘이 기계에 들어가면 글자가 나온다.
// 단계: 1) 자음은 들어 있고 모음 고르기(2개 중), 만들 글자를 흐리게 보여 줌  2) 모음은 들어 있고 자음 고르기(3개 중), 흐리게 보여 줌
//       3) 자음·모음 둘 다 고르기(3개씩)  4) 낱말의 빈 글자 하나 만들기(그림 + 낱말 카드)  5) 2글자 낱말을 첫 글자부터 차례로 만들기
// 묶음 1은 자음이 셋(ㅇㄱㄴ)이라 자음 보기는 늘 그 셋이다. 모든 단계가 묶음 1의 글자 12개·낱말 6개로 문제를 만들 수 있다.
// 조각을 다시 고르는 것(기계에 넣기 전)은 오답이 아니다. 조각 둘이 차서 다른 글자가 나오면 그때 오답 한 번이고,
// 틀린 조각은 흐려져 다시 고를 수 없다(같은 오답이 되풀이되지 않는다). 낱자의 이름·소리는 말하지 않고 나온 글자만 읽어 준다.
import * as art from '../art.js';
import { josa } from '../ui.js';
import { split, join, below, cons, vows, syllables, pickWords, BUNDLES, bundle, JUNG, TWINS, pic, sayWord } from '../hangul.js';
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
// 흔히 쓰는 글자(KS X 1001의 2350자)만 문제로 낸다. 뜌·쟈 같은 글자는 Jua 서체에 없어 다른 서체로 보인다
const COMMON = (() => { try { const d = new TextDecoder('euc-kr'), s = new Set(); for (let a = 0xB0; a <= 0xC8; a++) for (let b = 0xA1; b <= 0xFE; b++) s.add(d.decode(new Uint8Array([a, b]))); return s.size > 2000 ? s : null; } catch (e) { return null; } })();
const common = ch => !COMMON || COMMON.has(ch);
// ㅐ와 ㅔ는 소리가 같다. 소리로 가려야 하는 문제에서 둘이 함께 나오면 안 된다
const same = v => v === 'ㅐ' ? 'ㅔ' : v === 'ㅔ' ? 'ㅐ' : '';
const fresh = () => { const b = BUNDLES[bundle()]; return b.c + b.v; };
// 지금 묶음에서 새로 나온 낱자가 든 글자가 세 배 더 잘 나온다
function wpick(rng, arr) { const f = fresh(), wt = arr.map(ch => { const s = split(ch); return f.includes(s.c) || f.includes(s.v) ? 3 : 1; }); let r = rng() * wt.reduce((a, c) => a + c, 0), i = 0; while (i < arr.length - 1 && (r -= wt[i]) > 0) i++; return arr[i]; }
const twin = v => TWINS.filter(t => t.includes(v)).map(t => t[0] === v ? t[1] : t[0]);
// 정답 낱자(들) + 오답으로 n개를 채워 섞는다. 모음은 닮은 짝(ㅗ·ㅜ)이 있으면 먼저 넣는다.
function pickOpts(rng, right, all, n, good = () => true) {
  let rest = rng.shuffle(all.filter(x => !right.includes(x) && !right.some(r => x === same(r)))); const tw = right.flatMap(twin), pref = rest.filter(good);
  if (pref.length >= n - right.length) rest = pref;   // 되도록 흔히 쓰는 글자가 되는 조각만
  rest.sort((x, y) => tw.includes(y) - tw.includes(x));
  rest = rest.filter((x, i) => !same(x) || !rest.slice(0, i).includes(same(x)));   // 오답끼리도 ㅐ·ㅔ가 함께 나오지 않게
  return rng.shuffle([...right, ...rest.slice(0, Math.max(0, n - right.length))]);
}

// 화면에 실제로 나온 문제의 글자·낱말(mount에서 적는다). 바로 앞 두 문제의 것은 다시 내지 않는다
const shown = [];
const tag = p => p.word || p.targets[0];
const note = p => { shown.push(tag(p)); if (shown.length > 2) shown.shift(); };

function make(stage, rng) {
  let word = null, idx = 0, targets;
  if (stage === 4) { word = pickWords(rng, 1, { len: [2, 3] })[0]; idx = rng.int(0, word.length - 1); targets = [word[idx]]; }
  else if (stage === 5) { do word = pickWords(rng, 1, { len: 2 })[0]; while (/[ㅐ]/.test([...word].map(ch => split(ch).v).join('')) && /[ㅔ]/.test([...word].map(ch => split(ch).v).join('')));   // 베개처럼 ㅐ·ㅔ가 다 든 낱말은 뺀다
    targets = [...word]; }
  else targets = [wpick(rng, syllables().filter(common))];
  const ps = targets.map(split), uniq = a => [...new Set(a)];
  const given = stage === 1 ? 'c' : stage === 2 ? 'v' : null;
  return { word, idx, targets, given, dim: stage <= 2,
    cOpts: given === 'c' ? [] : pickOpts(rng, uniq(ps.map(s => s.c)), cons(), 3, j => ps.every(s => common(join(j, s.v)))),
    vOpts: given === 'v' ? [] : pickOpts(rng, uniq(ps.map(s => s.v)), vows(), stage === 1 ? 2 : 3, j => ps.every(s => common(join(s.c, j)))) };
}

export default {
  id: 'make', zone: 'fab', name: '글자 공장', icon: 'fab',
  iconArt: `<rect x="4" y="16" width="26" height="26" rx="5" fill="${C.HONEY}"/><path d="M9 16 V9 h7 v7 M19 16 v-5 h6 v5"/><circle cx="17" cy="29" r="6.5" fill="#fff"/><path d="M17 20.5 v3 M17 34.5 v3 M8.5 29 h3 M22.5 29 h3" stroke-width="2.6"/><circle cx="17" cy="29" r="1.5" fill="${C.INK}"/><path d="M30 31 h5"/><rect x="35" y="22" width="5" height="16" rx="2" fill="${CON}" stroke-width="2.4"/><rect x="41" y="22" width="4.5" height="16" rx="2.2" fill="${VOW}" stroke-width="2.4"/>`,
  key: p => (p.word ? `${p.word}:${p.targets.length > 1 ? '*' : p.idx}` : p.targets[0]),
  _note: note,
  generate(stage, rng) {
    let p = make(stage, rng);
    for (let t = 0; t < 20 && shown.includes(tag(p)); t++) p = make(stage, rng);
    return p;
  },
  mount(el, p, api) {
    note(p);
    const timers = [], later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
    const T = p.targets, whole = T.length > 1;
    let si = 0, selC = null, selV = null, busy = false, revealed = false;
    const tgt = () => split(T[si]);
    const glyph = (ch, S, fs, extra = '') => `<span style="${cardCss(S)};display:flex;align-items:center;justify-content:center;font-size:${fs}px;line-height:1;${extra}">${ch}</span>`;
    const SX = [378, 512], SY = 214, SS = 120;   // 기계의 자음 칸, 모음 칸
    // 컨베이어 위 조각: 자음 묶음이 왼쪽, 모음 묶음이 오른쪽
    const TW = 120, TH = 104, TG = 16, GAP = p.cOpts.length && p.vOpts.length ? 64 : 0, opts = [...p.cOpts, ...p.vOpts];
    const totalW = opts.length * TW + (opts.length - (GAP ? 2 : 1)) * TG + GAP, TX0 = Math.round(512 - totalW / 2);
    const tx = i => TX0 + i * (TW + TG) + (GAP && i >= p.cOpts.length ? GAP - TG : 0);

    const gear = (x, y, r) => `<g data-gear transform="translate(${x} ${y})"><g>${[0, 45, 90, 135].map(a => `<rect x="-7" y="${-r - 8}" width="14" height="${2 * r + 16}" rx="4" fill="#fff" stroke="${C.INK}" stroke-width="4" transform="rotate(${a})"/>`).join('')}<circle r="${r}" fill="#fff" stroke="${C.INK}" stroke-width="4"/><circle r="${r * .34}" fill="${C.HONEY}" stroke="${C.INK}" stroke-width="4"/></g></g>`;
    const board = p.word
      ? `<div class="abs" style="left:40px;top:122px">${`<span style="${cardCss(136)};display:flex;align-items:center;justify-content:center">${pic(p.word, 116)}</span>`}</div>
<div class="abs" data-el="word" role="img" style="left:${Math.round(176 - (p.word.length * 96 + (p.word.length - 1) * 8) / 2)}px;top:272px;display:flex;gap:8px"></div>`
      : `<div class="abs" data-el="goal" style="left:40px;top:150px"></div>`;
    el.innerHTML = art.wide(art.room('#E4EEF2', '#C9B79C', 548, 4,
      `<path d="M430 140 V96 h60 V140 M452 96 V74 M468 96 V80" fill="#8FA3AD" stroke="${C.INK}" stroke-width="4" stroke-linejoin="round"/>` +
      `<rect x="352" y="136" width="652" height="272" rx="30" fill="#F6D98B" stroke="${C.INK}" stroke-width="4"/><rect x="364" y="200" width="282" height="148" rx="24" fill="#FFF6E5" stroke="${C.INK}" stroke-width="4"/>` +
      `<rect x="742" y="146" width="250" height="250" rx="30" fill="#FFF6E5" stroke="${C.INK}" stroke-width="4"/><path d="M646 272 H742" stroke="${C.INK}" stroke-width="22"/><path d="M646 272 H742" stroke="#8FA3AD" stroke-width="14"/>` +
      `<circle cx="384" cy="160" r="8" fill="${C.BERRY}" stroke="${C.INK}" stroke-width="3"/><circle cx="410" cy="160" r="8" fill="${C.LEAF}" stroke="${C.INK}" stroke-width="3"/><path d="M380 376 h240" stroke="#D9B55A" stroke-width="6" stroke-linecap="round"/>` +
      gear(694, 272, 30) +
      art.band('#8C7B6B', 424, 120) + art.hline(424, C.INK, 4) + art.hline(544, C.INK, 4) + `<path d="${Array.from({ length: 35 }, (_, i) => `M${-330 + i * 50} 434 v100`).join(' ')}" stroke="#7A6A5B" stroke-width="5" fill="none"/>`)) +
      board +
      `<button class="round abs" data-el="spk" aria-label="만들 글자 듣기" style="left:${p.word ? 196 : 232}px;top:${p.word ? 146 : 191}px;width:88px;height:88px">${art.svgIcon(art.I.sound, 44)}</button>
<div class="abs" data-el="sc" style="left:${SX[0]}px;top:${SY}px"></div><div class="abs" data-el="sv" style="left:${SX[1]}px;top:${SY}px"></div>
<div class="abs" data-el="out" role="img" aria-label="아직 글자가 안 나왔어" style="left:757px;top:161px;width:220px;height:220px;display:flex;align-items:center;justify-content:center;font-size:120px;color:#D9C7A8">?</div>` +
      opts.map((j, i) => jamoBtn(j, tx(i), 432, TW, TH)).join('');
    const $ = s => el.querySelector(`[data-el="${s}"]`), btns = [...el.querySelectorAll('[data-j]')];
    const redo = (e, cls) => { e.classList.remove('pop', 'wiggle'); void e.offsetWidth; e.classList.add(cls); };
    const spin = () => { const g = el.querySelector('[data-gear] > g'); if (g && g.animate) g.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { duration: 520, easing: 'ease-in-out' }); };

    function drawSlots() {
      $('sc').innerHTML = selC ? tile(selC, SS, SS) : hole('c', SS, SS);
      $('sv').innerHTML = selV ? tile(selV, SS, SS) : hole('v', SS, SS);
    }
    function drawBoard() {                    // 만들 글자 판: 글자 하나(1~3단계) 또는 낱말 카드(4~5단계)
      if (!p.word) { $('goal').innerHTML = api.solved || revealed ? glyph(T[0], 176, 120) : glyph(p.dim ? `<span style="opacity:.3">${T[0]}</span>` : '?', 176, 120, p.dim ? '' : 'color:#B9A48E'); return; }
      const cur = whole ? si : p.idx, known = i => api.solved || (whole ? i < si : i !== p.idx);
      $('word').innerHTML = [...p.word].map((ch, i) => known(i) ? glyph(ch, 96, 66) : glyph(i === cur && revealed ? `<span style="opacity:.4">${ch}</span>` : '?', 96, 66, `color:#B9A48E;${i === cur ? `border-color:#E0A020;background:#FFF0B8;` : ''}`)).join('');
      $('word').setAttribute('aria-label', `낱말 카드 ${[...p.word].map((ch, i) => known(i) ? ch : '빈칸').join(' ')}`);
    }
    function reset() {                        // 새 글자를 만들 준비: 주어진 조각만 남긴다
      const t = tgt(); selC = p.given === 'c' ? t.c : null; selV = p.given === 'v' ? t.v : null; revealed = false;
      btns.forEach(b => { b.disabled = false; b.style.opacity = ''; b.style.outline = ''; });
      $('out').dataset.want = T[si]; drawSlots(); drawBoard();
    }
    function pick(j, b) {
      if (api.solved || busy || b.disabled) return;
      btns.forEach(x => { x.classList.remove('pulse'); x.style.outline = ''; });
      if (isVow(j)) selV = j; else selC = j;
      drawSlots(); redo($(isVow(j) ? 'sv' : 'sc').firstElementChild, 'pop');
      if (selC && selV) produce();
    }
    function produce() {
      busy = true; spin();
      const t = tgt(), made = join(selC, selV), okC = selC === t.c, okV = selV === t.v;
      later(() => {
        const out = $('out'); out.innerHTML = block(selC, selV, 220); out.style.opacity = ''; out.setAttribute('aria-label', `나온 글자 ${made}`); redo(out.firstElementChild, okC && okV ? 'pop' : 'wiggle');
        if (okC && okV) {
          if (si === T.length - 1) { api.correct(p.word ? `맞아! ‘${[...p.word].join(', ')}’. ${p.word}!` : `맞아! ${q(made, '이', '가')} 나왔어!`); drawBoard(); busy = false; return; }
          si++; api.say(`${q(made, '이', '가')} 나왔어! 이제 ${q(T[si], '을', '를')} 만들자.`);
          later(() => { reset(); out.style.opacity = '.35'; busy = false; }, 900);
          return;
        }
        api.wrong(`${q(made, '이', '가')} 나왔어. ${q(T[si], '을', '를')} 만들어 볼까?`);
        later(() => {                         // 틀린 조각만 빼고 흐리게 한다
          for (const b of btns) { const j = b.dataset.j; if ((j === selC && !okC) || (j === selV && !okV)) { b.disabled = true; b.style.opacity = '.4'; } }
          if (!okC) selC = null; if (!okV) selV = null;
          drawSlots(); out.style.opacity = '.35'; busy = false;
        }, 900);
      }, 480);
    }
    btns.forEach(b => b.addEventListener('click', () => pick(b.dataset.j, b)));
    $('spk').addEventListener('click', () => sayWord(p.word ? `${p.word}. ${T[si]}` : T[si]));
    // 담이 힌트: 만들 글자를 보여 준다(모양을 견주어 고를 수 있다). 이미 보이면 눌러야 할 조각도 반짝여 준다
    api.setHint(() => {
      if (busy) return;
      const again = revealed || p.dim, t = tgt(); revealed = true; drawBoard();
      if (again) btns.forEach(b => { if (!b.disabled && (b.dataset.j === t.c || b.dataset.j === t.v) && b.dataset.j !== selC && b.dataset.j !== selV) { b.classList.add('pulse'); b.style.outline = `6px solid ${C.HONEY}`; } });
      api.say(again ? `${q(T[si], '을', '를')} 만들 거야. 반짝이는 조각을 눌러 봐!` : `${q(T[si], '은', '는')} 이렇게 생겼어. 같은 모양 조각을 찾아봐!`);
    });
    reset();
    api.say(whole ? `${q(p.word, '을', '를')} 만들자! 먼저 ${q(T[0], '을', '를')} 만들어 봐.` : p.word ? `‘${p.word}’의 빈 글자, ${q(T[0], '을', '를')} 만들어 볼까?` : `${q(T[0], '을', '를')} 만들어 볼까? 조각을 골라 봐.`);
    return () => timers.forEach(clearTimeout);
  },
};
