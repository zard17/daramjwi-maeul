// 보리의 보물 지도 (영어섬 · 보물 해변) — 짧은 영어 문장을 읽고 문장에 맞는 그림 지도를 보물 상자에 넣는다. 맞히면 상자가 열린다.
// 단계: 1) 물건 하나 I see a cat.  2) + 색 I see a red hat.  3) 동작 The dog can run.
//       4) 자리 The hat is in the box.  5) 색과 자리 The red hat is on the bed.
// 보기: 정답에서 한두 가지(물건·색·동작·자리)만 바꾼 장면이라 문장을 읽어야 고를 수 있다(js/english/sentences.js).
// 그림을 누르면 그 장면을 말하는 영어 문장을 들려준다. 답은 보물 상자를 눌러야 정해진다. 들어 보기는 오답도 도움도 아니다(js/english/read.js의 listenAndPut).
// 판에 적힌 문장은 저절로 읽어 주지 않는다. 조개 버튼을 눌렀을 때만 들려주고 도움 받은 문제로 기록한다. 맞히면 영어 문장을 먼저, 뜻을 이어서 들려준다.
// 힌트: 누를 때마다 다른 장면을 하나씩 치우고, 남은 장면과 달라지는 낱말에 색과 밑줄을 넣는다. 하나만 남으면 정답이 반짝인다.
import * as art from '../art.js';
import { h } from '../ui.js';
import { hasEnglish } from '../speech.js';
import { earButton, listenAndPut, paint, svg, LETTER, BEACH } from '../english/read.js';
import { makeSentence, tokens, text, koOf } from '../english/sentences.js';
import { scene } from '../english/scenes.js';
const { C } = art;

const PALM = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="${C.INK}" stroke-width="4" stroke-linejoin="round"><path d="M-8 0 Q4 -70 14 -128 L28 -124 Q22 -60 16 0Z" fill="${C.WOOD}"/><path d="M20 -126 Q-20 -160 -62 -118 Q-18 -128 20 -126 Q-24 -120 -44 -72 Q-6 -108 20 -126 Q64 -116 78 -70 Q38 -100 20 -126 Q60 -162 100 -122 Q58 -130 20 -126 Q10 -170 52 -186 Q24 -160 20 -126Z" fill="${C.LEAF}"/></g>`;
const SCENE = BEACH + PALM(-190, 560, 1.7) + PALM(1200, 560, 1.7);
// 보물 상자 (200×150)
const LID = `<path d="M22 66 V52 Q22 18 56 18 H144 Q178 18 178 52 V66Z" fill="${C.WOOD}"/><path d="M52 19 V66 M148 19 V66" stroke-width="4"/>`;
const chest = open => (open
  ? `<path d="M30 70 L16 34 Q14 10 40 10 H160 Q186 10 184 34 L170 70Z" fill="#8A5A34"/><g stroke-width="2.5"><circle cx="58" cy="62" r="13" fill="${C.HONEY}"/><circle cx="142" cy="62" r="13" fill="${C.HONEY}"/><circle cx="82" cy="50" r="13" fill="${C.HONEY}"/><path d="M100 36 L118 36 L127 47 L109 66 L91 47Z" fill="${C.SKY}"/></g><path d="M100 4 V-8 M40 4 L32 -6 M160 4 L168 -6" stroke="${C.HONEY}" stroke-width="5"/>`
  : LID) + `<path d="M22 66 H178 V132 Q178 140 170 140 H30 Q22 140 22 132Z" fill="${C.WOOD}"/><path d="M52 66 V140 M148 66 V140" stroke-width="4"/><path d="M18 66 H182" stroke-width="7"/><rect x="86" y="${open ? 72 : 56}" width="28" height="30" rx="6" fill="${C.HONEY}"/><circle cx="100" cy="${open ? 86 : 70}" r="4" fill="${C.INK}" stroke="none"/>`;

export default {
  id: 'treasure', zone: 'beach', name: '보리의 보물 지도',
  iconArt: `<path d="M5 12 L17 7 L31 12 L43 7 V37 L31 42 L17 37 L5 42Z" fill="${C.PAPER}"/><path d="M17 7 V37 M31 12 V42" stroke-width="2"/><path d="M11 31 Q18 20 25 27 T37 18" stroke="${C.BERRY}" stroke-dasharray="1 5"/><circle cx="37" cy="17" r="3.5" fill="${C.HONEY}" stroke-width="2"/>`,
  key: p => text(p.s),
  generate(stage, rng) { const p = makeSentence(stage, rng); return { stage, ...p, item: text(p.s), mode: 'read' }; },
  mount(el, p, api) {
    const size = 258, gap = 50, x0 = 512 - (3 * size + 2 * gap) / 2, words = tokens(p.s);
    el.innerHTML = art.wide(SCENE);
    // 문장 판 + 조개 듣기 버튼
    const long = text(p.s).length > 22;
    const sign = h(`<div lang="en" data-sentence style="position:absolute;left:${x0}px;top:118px;width:762px;height:104px;border-radius:28px;background:#fff;border:5px solid ${C.INK};box-shadow:0 7px 0 rgba(59,42,32,.25);display:flex;align-items:center;justify-content:center;gap:${long ? 8 : 12}px;font-size:${long ? 47 : 60}px;line-height:1;white-space:nowrap;color:${C.INK}"></div>`);
    const spans = words.map(([t], i) => h(`<span style="${LETTER};border-bottom-width:6px">${t}${i === words.length - 1 ? '.' : ''}</span>`));
    sign.append(...spans);
    const ear = earButton(text(p.s), api, x0 + 784, 118);
    const CHEST = open => `<span style="position:absolute;left:10px;top:2px">${svg(chest(open), 220, 176, '0 -12 200 160')}</span>`;
    const box = h(`<button data-chest aria-label="보물 상자에 넣기" style="position:absolute;left:652px;top:574px;width:240px;height:180px;padding:0;border:0;border-radius:40px;background:none">${CHEST(false)}</button>`);
    el.append(sign, ear.btn, box);
    // 그림 지도 셋
    let marked = false;
    const cards = p.options.map((s, i) => {
      const b = h(`<button data-i="${i}" aria-label="${koOf(s)}" style="position:absolute;left:${x0 + i * (size + gap)}px;top:252px;width:${size}px;height:${size}px;border-radius:34px;border:4px solid ${C.INK};background:#fff;box-shadow:0 7px 0 rgba(59,42,32,.25);display:flex;align-items:center;justify-content:center;padding:0">${scene(s, size - 36)}</button>`);
      b.addEventListener('click', () => put.pick(b, text(s))); el.append(b); return b;
    });
    const right = cards[p.at], live = () => cards.map((b, i) => i).filter(i => !cards[i].disabled && i !== p.at);
    const dim = b => { put.drop(b); b.disabled = true; b.style.background = '#EFE6D8'; b.style.opacity = '.45'; };
    // 남은 장면과 다른 낱말에 색과 밑줄
    function mark() { const o = p.options[live()[0]]; words.forEach(([, k], i) => paint(spans[i], !!o && !!k && o[k] !== p.s[k])); marked = !!o; }
    const put = listenAndPut(box, api, b => {
      if (b === right) {
        right.classList.remove('pulse'); cards.forEach(c => { if (c !== b) dim(c); });
        b.style.background = '#DDF0C8'; b.style.borderColor = C.FOREST; b.classList.add('pop');
        box.innerHTML = CHEST(true); box.classList.add('pop');
        api.correct(`${koOf(p.s)}! 보물이다!`, { first: text(p.s) });
      } else {
        dim(b); b.classList.add('wiggle'); if (marked) mark();
        api.wrong('괜찮아! 낱말을 하나씩 천천히 읽어 볼까?');
      }
    });
    api.setHint(() => {
      if (api.solved) return;
      api.helped();
      const x = live();
      if (x.length > 1 || (x.length && marked)) dim(cards[api.rng.pick(x)]);
      mark();
      if (marked) api.say('색칠한 낱말을 잘 봐! 어떤 그림일까?');
      else { right.classList.add('pulse'); api.say('반짝이는 그림을 보물 상자에 넣어 봐!'); }
    });
    api.say(hasEnglish() ? '그림을 눌러서 들어 보고, 글과 맞는 걸 보물 상자에 넣어!' : '글을 읽고 맞는 그림을 보물 상자에 넣어 봐!');
    return ear.off;
  },
};
