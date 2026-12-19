// 낱말 쪼개기 (쪼개기 방앗간) — 그림과 소리로 낱말을 듣고, 글자 카드를 첫 글자부터 차례로 눌러 빈 칸에 놓는다.
// 단계: 1) 2글자, 카드 2장  2) 2글자, 남는 카드 1장  3) 3글자, 남는 카드 1장
//       4) 3글자, 닮은 글자(낱자 하나만 다른 글자) 카드 2장이 섞임  5) 받침 낱말(2글자 이상) 또는 4글자, 남는 카드 2장
// 묶음 1에는 3글자 낱말이 없다 → 3단계는 2글자에 남는 카드 2장, 4단계는 2글자에 닮은 글자 카드 2장.
// 3글자 낱말이 8개보다 적은 묶음(묶음 2)은 3·4단계에 2글자 낱말(남는 카드 하나 더)을 섞어 한 판 안에서 겹치지 않게 한다.
// 카드를 누르면 그 글자를 읽어 준다. 차례가 아닌 카드는 오답(같은 칸에서 같은 카드를 다시 누르면 소리만 나고 오답으로 세지 않는다).
// 이미 놓은 카드를 누르는 것은 다시 듣기다. 받침 낱말은 글자 카드로만 쪼개고 낱자로는 나누지 않는다.
import * as art from '../art.js';
import { josa } from '../ui.js';
import { words, pickWords, syllables, near, split, join, pic, sayWord, saySyl } from '../hangul.js';
const { C } = art;

const q = (s, a, b) => `‘${s}’${josa(s, a, b).slice(s.length)}`;
const slow = w => [...w].join(', ');
// 화면에 실제로 나온 낱말(mount에서 적는다). 바로 앞 세 낱말은 다시 내지 않는다
const shown = [];
const note = p => { shown.push(p.word); if (shown.length > 3) shown.shift(); };

function make(stage, rng) {
  const w3 = words({ len: 3 });
  let word, spare = [0, 0, 1, 1, 2, 2][stage], alike = stage === 4, hard = false;
  if (stage <= 2) word = pickWords(rng, 1, { len: 2 })[0];
  else if (stage <= 4) {
    const three = w3.length >= 8 || (w3.length > 0 && rng() < .6);
    word = pickWords(rng, 1, { len: three ? 3 : 2 })[0];
    if (!three) spare = 2;
  } else {
    const w4 = words({ len: 4 });
    if (w4.length && rng() < .2) { word = rng.pick(w4); alike = true; }
    else { word = rng.pick(words({ min: 6, max: 6, batchim: true, len: [2, 9] })); hard = true; }
  }
  const inWord = new Set(word);
  // ㅐ와 ㅔ는 소리가 같다: 낱말 속 글자와 소리가 같은 글자(개·게)는 남는 카드로 내지 않는다
  for (const ch of word) { const s = split(ch); if (!s.f && 'ㅐㅔ'.includes(s.v)) inWord.add(join(s.c, s.v === 'ㅐ' ? 'ㅔ' : 'ㅐ')); }
  let pool;
  if (hard) pool = [...new Set(words({ min: 6, max: 6, batchim: true, len: [2, 9] }).join(''))];   // 다른 받침 낱말의 글자
  else if (alike) pool = [...new Set([...word].flatMap(ch => near(ch)))];
  else pool = syllables();
  const extra = rng.shuffle(pool.filter(ch => !inWord.has(ch))).slice(0, spare);
  return { word, cards: rng.shuffle([...word, ...extra]) };
}

export default {
  id: 'wsplit', zone: 'chop', name: '낱말 쪼개기', icon: 'chop',
  iconArt: `<rect x="8" y="4" width="32" height="15" rx="5" fill="#fff"/><circle cx="18" cy="11.5" r="3" fill="${C.BERRY}" stroke-width="2"/><circle cx="30" cy="11.5" r="3" fill="${C.LEAF}" stroke-width="2"/><path d="M24 21 v4 M17 22 l-3 3 M31 22 l3 3" stroke-width="2.5"/><rect x="3" y="27" width="19" height="18" rx="5" fill="${C.HONEY}"/><rect x="26" y="27" width="19" height="18" rx="5" fill="${C.APRI}"/><circle cx="12.5" cy="36" r="3" fill="${C.BERRY}" stroke-width="2"/><circle cx="35.5" cy="36" r="3" fill="${C.LEAF}" stroke-width="2"/>`,
  key: p => p.word,
  _note: note,
  generate(stage, rng) {
    let p = make(stage, rng);
    for (let t = 0; t < 20 && shown.includes(p.word); t++) p = make(stage, rng);
    return p;
  },
  mount(el, p, api) {
    note(p);
    const w = p.word, n = w.length, m = p.cards.length;
    const SW = 132, SG = 14, SX0 = Math.round(657 - (n * SW + (n - 1) * SG) / 2), SY = 176;
    const CW = 120, CG = 18, CX0 = Math.round(512 - (m * CW + (m - 1) * CG) / 2), CY = 406;
    const placed = Array(m).fill(null), tried = new Set(); let next = 0;

    el.innerHTML = art.wide(art.room('#FBE9C8', '#E7BE8C', 548, 4,
      `<rect x="340" y="150" width="634" height="186" rx="26" fill="${C.WOOD}" stroke="${C.INK}" stroke-width="4"/><path d="M366 182 h80 M860 304 h84 M380 312 h40" stroke="#9C6238" stroke-width="4" stroke-linecap="round" fill="none"/>` +
      art.band('#F2D3A0', 384, 164) + art.hline(384, C.INK, 4))) +
      `<div class="abs" data-word="${w}" style="left:40px;top:142px;width:204px;height:204px;box-sizing:border-box;background:#fff;border:4px solid ${C.INK};border-radius:28px;display:flex;align-items:center;justify-content:center;box-shadow:0 6px 0 rgba(59,42,32,.18)">${pic(w, 176)}</div>
<button class="round abs" data-el="spk" aria-label="낱말 다시 듣기" style="left:252px;top:254px;width:88px;height:88px">${art.svgIcon(art.I.sound, 44)}</button>` +
      Array.from({ length: n }, (_, i) => `<div class="abs" data-slot="${i}" style="left:${SX0 + i * (SW + SG)}px;top:${SY}px;width:${SW}px;height:${SW}px;box-sizing:border-box;border:4px dashed ${C.INK};border-radius:28px;background:rgba(255,246,229,.85)"></div>`).join('') +
      p.cards.map((ch, i) => `<button class="abs pulse" data-card="${i}" data-ch="${ch}" aria-label="글자 카드 ${ch}" style="left:${CX0 + i * (CW + CG)}px;top:${CY}px;width:${CW}px;height:${CW}px;padding:0;background:#fff;border:4px solid ${C.INK};border-radius:24px;font-size:84px;line-height:1;box-shadow:0 6px 0 rgba(59,42,32,.22);transition:left .28s ease-out,top .28s ease-out">${ch}</button>`).join('');
    const cards = [...el.querySelectorAll('[data-card]')], slots = [...el.querySelectorAll('[data-slot]')];
    const redo = (e, cls) => { e.classList.remove('pop', 'wiggle'); void e.offsetWidth; e.classList.add(cls); };
    const calm = () => cards.forEach(c => { c.classList.remove('pulse'); c.style.outline = ''; });
    function markSlot() {                    // 지금 채울 칸을 꿀색으로 알려 준다
      slots.forEach((s, i) => { const on = i === next; s.style.borderStyle = on ? 'solid' : 'dashed'; s.style.borderColor = on ? '#E0A020' : C.INK; s.style.background = on ? '#FFF0B8' : 'rgba(255,246,229,.85)'; });
    }
    function tap(i) {
      const ch = p.cards[i], card = cards[i];
      calm();
      if (placed[i] !== null || api.solved) { saySyl(ch); return; }   // 놓은 카드는 다시 듣기
      if (ch === w[next]) {
        placed[i] = next;
        card.style.left = `${SX0 + next * (SW + SG) + (SW - CW) / 2}px`; card.style.top = `${SY + (SW - CW) / 2}px`; card.style.boxShadow = 'none';
        card.setAttribute('aria-label', `${next + 1}번째 칸에 놓은 글자 ${ch}`);
        next++; markSlot();
        if (next === n) { cards.forEach((c, k) => { if (placed[k] !== null) redo(c, 'pop'); }); api.correct(`맞아! ‘${slow(w)}’. ${w}!`); }
        else saySyl(ch);
        return;
      }
      redo(card, 'wiggle');
      const k = `${next}:${ch}`;
      if (tried.has(k)) { saySyl(ch); return; }   // 같은 오답을 다시 누르면 소리만
      tried.add(k);
      api.wrong(w.slice(next).includes(ch) ? `${q(ch, '은', '는')} 아직이야. ‘${slow(w)}’. 앞 글자부터!` : `${q(ch, '은', '는')} ‘${w}’에 없어. 다른 카드를 눌러 봐!`);
    }
    cards.forEach((c, i) => c.addEventListener('click', () => tap(i)));
    el.querySelector('[data-el="spk"]').addEventListener('click', () => sayWord(w));
    // 담이 힌트: 낱말을 한 글자씩 끊어 읽어 주고, 지금 누를 카드를 반짝여 준다
    api.setHint(() => {
      const i = p.cards.findIndex((ch, k) => placed[k] === null && ch === w[next]); if (i < 0) return;
      calm(); cards[i].classList.add('pulse'); cards[i].style.outline = `6px solid ${C.HONEY}`;
      api.say(`‘${slow(w)}’. 반짝이는 카드를 눌러 봐!`);
    });
    markSlot();
    api.say(`${q(w, '을', '를')} 쪼개 보자! 첫 글자부터 눌러 봐.`);
  },
};
