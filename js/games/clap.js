// 소리 박수 (쪼개기 방앗간) — 낱말을 듣고 글자 수만큼 북을 친 뒤 몇 글자인지 고른다.
// 단계: 1) 1~2글자 낱말  2) 1~3글자  3) 2~4글자  4) 소리 없이 그림만 보고(스피커 없음, 틀리면 들려줌)
//       5) 글자 수가 같은 낱말 고르기(그림 3개 중)
// 북은 세기 도구일 뿐이라 오답이 아니다. 칠 때마다 등불이 하나씩 켜지고, 잠깐 쉬었다 치면 하나부터 다시 센다.
// 글자 수 버튼은 수 차례대로 놓는다(1·2·3 또는 2·3·4). 정답이 한 자리에 몰리지 않게 요즘 덜 나온 글자 수를 먼저 낸다.
// 묶음 1: 낱말이 1글자 2개, 2글자 6개뿐이다(3·4글자 없음). 소리와 그림만 쓰는 놀이라서, 그 글자 수의 낱말이 3개 미만이면
//         뒤 묶음의 낱말을 빌려 온다. 빌린 낱말은 글자를 화면에 보여 주지 않는다(맞힌 뒤에도 등불만 켠다).
//         4글자 낱말은 전체에 하나(해바라기)뿐이라 3~4단계에서 가끔만 나온다.
import * as art from '../art.js';
import { h, choices, josa, COUNT_ADJ } from '../ui.js';
import { words, pic, sayWord, bundle, MAXB } from '../hangul.js';
const { C } = art;

const shown = [];                           // 화면에 실제로 나온 문제 { w, n } (mount에서 적는다)
const note = p => { shown.push({ w: p.w, n: p.n }, ...(p.items || []).map(x => ({ w: x.w, n: 0 }))); if (shown.length > 16) shown.splice(0, shown.length - 16); };
// 글자 수가 len인 낱말들: [{ w, own }]. 지금 묶음까지의 낱말이 3개 미만이면 뒤 묶음에서 빌린다(own: false)
function pool(len) {
  const own = words({ len });
  return own.length >= 3 ? own.map(w => ({ w, own: true })) : [...own.map(w => ({ w, own: true })), ...words({ max: MAXB, len }).filter(w => !own.includes(w)).map(w => ({ w, own: false }))];
}
// 방금 나온 낱말을 피해서 하나. 지금 묶음 낱말이 세 배 더 잘 나온다
function one(rng, list, avoid) {
  const fresh = list.filter(x => !avoid.includes(x.w)), from = fresh.length ? fresh : list;
  const wt = from.map(x => x.own ? 3 : 1), sum = wt.reduce((a, c) => a + c, 0);
  let r = rng() * sum, i = 0; while (i < from.length - 1 && (r -= wt[i]) > 0) i++;
  return from[i];
}
const slow = w => [...w].join(', ');
const part = (w, a, b) => josa(w, a, b).slice(w.length);
const dots = (n, s = 12) => `<span style="display:flex;gap:${Math.round(s / 2)}px">${`<i style="width:${s}px;height:${s}px;border-radius:50%;background:${C.INK}"></i>`.repeat(n)}</span>`;
const drumArt = w => `<svg aria-hidden="true" width="${w}" viewBox="0 0 200 180" fill="none" stroke="${C.INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M30 78 v58 a70 26 0 0 0 140 0 v-58" fill="${C.BERRY}"/><path d="M30 78 l35 76 l35 -50 l35 50 l35 -76" stroke="${C.HONEY}" stroke-width="5"/><path d="M30 78 v58 a70 26 0 0 0 140 0 v-58" /><ellipse cx="100" cy="78" rx="70" ry="26" fill="${C.PAPER}"/><path d="M48 18 l40 44 M152 18 l-40 44" stroke-width="8" stroke="${C.WOOD}"/><circle cx="46" cy="16" r="9" fill="${C.WOOD}"/><circle cx="154" cy="16" r="9" fill="${C.WOOD}"/></svg>`;
const speaker = (x, y, s, label) => `<button data-spk class="round abs" aria-label="${label}" style="position:absolute;left:${x}px;top:${y}px;width:${s}px;height:${s}px;background:${C.HONEY}">${art.svgIcon(art.I.sound, Math.round(s * 0.5))}</button>`;

export default {
  id: 'clap', zone: 'chop', name: '소리 박수',
  iconArt: `<path d="M9 22 v12 a15 6 0 0 0 30 0 v-12" fill="${C.BERRY}"/><ellipse cx="24" cy="22" rx="15" ry="6" fill="${C.PAPER}"/><path d="M12 6 l9 11 M36 6 l-9 11" stroke="${C.WOOD}" stroke-width="4"/><path d="M12 6 l9 11 M36 6 l-9 11" stroke-width="1.5"/>`,
  key: p => p.mode === 'same' ? `=${p.w}:${p.items[p.ans].w}` : p.w,
  _note: note,
  generate(stage, rng) {
    const recent = shown.slice(-6).map(s => s.w);
    if (stage === 5) {
      // 글자 수가 같은 낱말 고르기: 정답 자리를 먼저 뽑고, 나머지 두 자리는 글자 수가 다른 낱말로
      const ps = { 1: pool(1), 2: pool(2), 3: pool(3) };
      const lastN = shown.filter(s => s.n).slice(-1)[0]?.n;
      const Ls = [1, 2, 3].filter(L => ps[L].filter(x => x.own).length >= 1 && ps[L].length >= 2);
      const L = rng.pick(Ls.filter(x => x !== lastN).length ? Ls.filter(x => x !== lastN) : Ls);
      const own = ps[L].filter(x => x.own), tgt = one(rng, own, recent);
      const ans = one(rng, ps[L].filter(x => x.w !== tgt.w), recent);
      const others = rng.shuffle([1, 2, 3].filter(x => x !== L));
      const d = others.map(len => ({ ...one(rng, ps[len], recent), n: len }));
      const pos = rng.int(0, 2), items = [d[0], d[1]]; items.splice(pos, 0, { ...ans, n: L });
      return { mode: 'same', w: tgt.w, n: L, show: true, items: items.map(x => ({ w: x.w, n: x.n })), ans: pos };
    }
    const lens = stage === 1 ? [1, 2] : stage === 2 ? [1, 2, 3] : [2, 3, 4], ps = {};
    for (const len of lens) ps[len] = pool(len);
    let cand = lens.filter(len => ps[len].some(x => !recent.includes(x.w)));
    if (cand.length > 1 && cand.includes(4) && rng() > 0.3) cand = cand.filter(x => x !== 4);   // 4글자 낱말은 하나뿐이라 가끔만
    if (!cand.length) cand = lens.filter(len => ps[len].length);
    const used = len => shown.filter(s => s.n).slice(-4).filter(s => s.n === len).length, least = Math.min(...cand.map(used));
    const n = rng.pick(cand.filter(len => used(len) === least)), x = one(rng, ps[n], recent);
    return { mode: 'count', w: x.w, n, show: x.own, sound: stage !== 4, options: stage <= 2 ? [1, 2, 3] : [2, 3, 4] };
  },
  mount(el, p, api) {
    note(p);
    const timers = [];
    const same = p.mode === 'same', NC = 4, CS = same ? 66 : 88;
    let hits = 0, last = 0, done = false;
    const bg = art.wide(art.room('#FDEFC9', '#D9B07A', 560));
    const card = (x, y, s, inner) => `<div class="abs" style="left:${x}px;top:${y}px;width:${s}px;height:${s}px;box-sizing:border-box;background:#fff;border:4px solid ${C.INK};border-radius:30px;box-shadow:0 6px 0 rgba(59,42,32,.2);display:flex;align-items:center;justify-content:center">${inner}</div>`;
    const lamps = (x, y) => `<div class="abs" role="img" data-lamps aria-label="북을 친 수" style="left:${x}px;top:${y}px;display:flex;gap:${same ? 10 : 14}px">${`<span data-lamp style="width:${CS}px;height:${CS}px;box-sizing:border-box;border-radius:50%;border:4px dashed ${C.INK};background:rgba(255,255,255,.55);display:flex;align-items:center;justify-content:center;font-size:${Math.round(CS * 0.66)}px;line-height:1"></span>`.repeat(NC)}</div>`;
    const drum = (x, y, w, hgt) => `<button data-drum class="abs" aria-label="북 치기" style="left:${x}px;top:${y}px;width:${w}px;height:${hgt}px;padding:0;border:0;background:transparent;border-radius:${Math.round(hgt / 2)}px;display:flex;align-items:center;justify-content:center">${drumArt(Math.round(Math.min(w, hgt * 1.1) * 0.92))}</button>`;

    if (same) {
      el.innerHTML = bg + card(60, 176, 230, pic(p.w, 190)) + speaker(218, 334, 88, `${p.w} 듣기`).replace('data-spk', 'data-spk="t"')
        + `<svg aria-hidden="true" class="abs" style="left:306px;top:256px" width="52" height="70" viewBox="0 0 52 70" fill="none" stroke="${C.INK}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 35 h36 M28 18 l16 17 l-16 17"/></svg>`
        + p.items.map((it, i) => `<button data-item="${i}" class="abs" aria-label="${i + 1}번 그림 고르기" style="left:${372 + i * 214}px;top:160px;width:196px;height:196px;padding:0;background:#fff;border:4px solid ${C.INK};border-radius:30px;box-shadow:0 6px 0 rgba(59,42,32,.2);display:flex;align-items:center;justify-content:center">${pic(it.w, 160)}</button>`
          + speaker(372 + i * 214 + 54, 380, 88, `${i + 1}번 그림 낱말 듣기`).replace('data-spk', `data-spk="${i}"`)
          + `<div class="abs" data-dots="${i}" style="left:${372 + i * 214}px;top:124px;width:196px;height:28px;display:flex;justify-content:center;align-items:center"></div>`).join('')
        + `<div class="abs" data-dots="t" style="left:60px;top:140px;width:230px;height:28px;display:flex;justify-content:center;align-items:center"></div>`
        + drum(536, 584, 150, 140) + lamps(704, 622);
    } else {
      el.innerHTML = bg + card(96, 150, 270, pic(p.w, 226)) + (p.sound ? speaker(300, 356, 96, '낱말 다시 듣기') : '')
        + lamps(540, 140) + drum(600, 258, 280, 270);
    }
    const $drum = el.querySelector('[data-drum]'), lampEls = [...el.querySelectorAll('[data-lamp]')];
    const unpulse = () => el.querySelectorAll('.pulse').forEach(b => b.classList.remove('pulse'));
    function light(k, text) {               // 등불을 k개 켠다 (text가 있으면 글자를 넣는다)
      lampEls.forEach((s, i) => { const on = i < k; s.style.background = on ? C.HONEY : 'rgba(255,255,255,.55)'; s.style.borderStyle = on ? 'solid' : 'dashed'; s.textContent = on && text ? text[i] : ''; });
      el.querySelector('[data-lamps]').setAttribute('aria-label', `북을 친 수 ${k}`);
    }
    const bump = node => { node.classList.remove('pop'); void node.offsetWidth; node.classList.add('pop'); };
    function hit(auto) {
      if (done && !auto) return;
      const now = Date.now(); if (!auto && (now - last > 2200 || hits >= NC)) hits = 0;
      last = now; hits++; light(hits); bump($drum); bump(lampEls[hits - 1]);
    }
    let auto = [], after = null;            // 힌트가 대신 치는 중의 타이머와 끝난 뒤 할 일
    const stopAuto = () => { auto.forEach(clearTimeout); auto = []; const f = after; after = null; if (f) f(); };
    $drum.addEventListener('click', () => { unpulse(); stopAuto(); hit(false); });
    // 담이 힌트: 낱말을 천천히 읽으며 북을 대신 쳐 준다
    function count(w, then) {
      stopAuto(); hits = 0; light(0); after = then || null;
      const push = (fn, ms) => { const t = setTimeout(fn, ms); auto.push(t); timers.push(t); };
      [...w].forEach((_, i) => push(() => hit(true), 900 + i * 650));
      push(() => { last = 0; auto = []; const f = after; after = null; if (f) f(); }, 900 + w.length * 650);
    }

    if (same) {
      const tried = new Set();
      const showDots = (k, n) => { el.querySelector(`[data-dots="${k}"]`).innerHTML = dots(n, 20); };
      el.querySelectorAll('[data-spk]').forEach(b => b.addEventListener('click', () => { unpulse(); sayWord(b.dataset.spk === 't' ? p.w : p.items[+b.dataset.spk].w); }));
      el.querySelectorAll('[data-item]').forEach(b => b.addEventListener('click', () => {
        const i = +b.dataset.item, it = p.items[i]; if (done || tried.has(i)) return;
        unpulse();
        if (i === p.ans) {
          done = true; after = null; stopAuto();
          b.style.background = '#DDF1D5'; b.style.boxShadow = `0 0 0 6px ${C.FOREST}`; bump(b); showDots('t', p.n); showDots(i, it.n);
          api.correct(`맞아! ‘${p.w}’도 ‘${it.w}’도 ${COUNT_ADJ[p.n]} 글자야!`);
        } else {
          tried.add(i); b.disabled = true; b.style.opacity = '.5'; b.classList.add('wiggle'); showDots(i, it.n);
          api.wrong(`괜찮아! ‘${slow(it.w)}’${part(it.w, '은', '는')} ${COUNT_ADJ[it.n]} 글자야. 다시 찾아볼까?`);
        }
      }));
      api.setHint(() => {
        if (done) return; unpulse(); showDots('t', p.n);
        api.say(`같이 세어 보자. ${slow(p.w)}! ${COUNT_ADJ[p.n]} 글자야. 점이 같은 그림을 찾아봐.`);
        count(p.w, () => p.items.forEach((it, i) => showDots(i, it.n)));
      });
      el.querySelectorAll('[data-item]').forEach(b => b.classList.add('pulse'));
      api.say(`‘${p.w}’${part(p.w, '이랑', '랑')} 글자 수가 같은 낱말을 찾아봐!`);
    } else {
      el.querySelector('[data-spk]')?.addEventListener('click', () => { sayWord(p.w); });
      const ctl = choices(el, p.options.map(v => ({ value: v, label: `${v}글자`, html: `<span style="display:flex;flex-direction:column;align-items:center;gap:8px"><span style="font-size:68px;line-height:1">${v}</span>${dots(v)}</span>` })), v => {
        if (done) return;
        if (v === p.n) {
          done = true; ctl.mark(v, 'ok'); ctl.lock(); unpulse(); stopAuto();
          hits = p.n; light(p.n, p.show ? p.w : ''); lampEls.forEach((s, i) => { if (i >= p.n) s.style.opacity = '.3'; });
          api.correct(`맞아! ${slow(p.w)}. ${COUNT_ADJ[p.n]} 글자야!`);
        } else { ctl.mark(v, 'no'); api.wrong(`괜찮아! ‘${slow(p.w)}’ 북을 치면서 다시 세어 볼까?`); }
      });
      api.setHint(() => { if (done) return; unpulse(); api.say(`같이 쳐 보자. ${slow(p.w)}! 불이 몇 개 켜졌을까?`); count(p.w); });
      $drum.classList.add('pulse');
      api.say(p.sound ? `‘${p.w}’! 북을 치면서 말해 봐. 몇 글자일까?` : '그림을 보고 북을 치면서 말해 봐. 몇 글자일까?');
    }
    return () => timers.forEach(clearTimeout);
  },
};
