// 조개 단어 찾기 (영어섬 · 조개 가게) — 간판에 적힌 영어 낱말을 읽고 맞는 물건을 바구니에 담는다.
// 단계: 1) 짧은 a 낱말(cat hat ham)  2) + 짧은 i·o(pig fox)  3) + 짧은 e·u(hen bug)
//       4) + 두 글자가 한 소리와 이어진 자음(ship duck flag)  5) 모음만 다른 낱말까지 보기 4개(hat hut)
// 보기: 하나는 정답과 첫 글자가 같고 하나는 끝소리가 같다. 첫 글자만, 끝만 보고는 고를 수 없다(js/english/words.js).
// 물건을 누르면 영어 이름을 들려준다. 답은 바구니를 눌러야 정해지므로, 셋을 다 들어 보고 간판 글자와 맞는 소리를 고를 수 있다. 들어 보기는 오답도 도움도 아니다.
// 간판의 낱말은 저절로 읽어 주지 않는다. 조개 버튼을 눌렀을 때만 들려주고 도움 받은 문제로 기록한다. 영어 음성이 없으면 버튼을 숨긴다.
// 맞히면 영어 낱말을 먼저, 뜻을 이어서 들려준다("bat! 박쥐를 찾았어!").
// 힌트: 누를 때마다 오답을 하나씩 치우고, 남은 보기와 다른 글자에 색과 밑줄을 넣는다. 오답이 없으면 정답이 반짝인다.
import * as art from '../art.js';
import { h, josa } from '../ui.js';
import { speakEn, hasEnglish } from '../speech.js';
import { earButton, paint, svg, SHELL, LETTER, BEACH } from '../english/read.js';
import { pickWord, pickOptions, parts, ko, skillOf, pic } from '../english/words.js';
const { C } = art;

// 바닷가 가게: 물건을 올려놓는 나무 선반
const SCENE = BEACH + `<rect x="-338" y="520" width="1700" height="26" fill="${C.WOOD}" stroke="${C.INK}" stroke-width="4"/>` + art.cloud(120, 160, .7);
const BASKET = `<path d="M30 60 Q30 6 100 6 Q170 6 170 60" stroke-width="12"/><path d="M30 60 Q30 6 100 6 Q170 6 170 60" stroke="${C.WOOD}" stroke-width="6"/><path d="M12 60 H188 L170 128 Q168 136 158 136 H42 Q32 136 30 128Z" fill="#E2B27C"/><path d="M18 82 H182 M24 106 H176 M56 62 L64 134 M100 62 V134 M144 62 L136 134" stroke="${C.WOOD}" stroke-width="4"/><rect x="6" y="52" width="188" height="18" rx="9" fill="${C.WOOD}"/>`;

export default {
  id: 'shellword', zone: 'shell', name: '조개 단어 찾기',
  iconArt: `<g transform="scale(.48)" stroke-width="6">${SHELL}</g>`,
  key: p => p.w,
  generate(stage, rng) {
    const w = pickWord(stage, rng);
    return { stage, w, options: pickOptions(w, stage, rng), skill: skillOf(w), item: w, mode: 'read' };
  },
  mount(el, p, api) {
    const n = p.options.length, size = n === 4 ? 204 : 226, gap = n === 4 ? 32 : 46, x0 = 512 - (n * size + (n - 1) * gap) / 2;
    el.innerHTML = art.wide(SCENE);
    // 간판: 영어 낱말 + 조개 듣기 버튼
    const sign = h(`<div style="position:absolute;left:292px;top:116px;width:440px;height:150px;border-radius:30px;background:#fff;border:5px solid ${C.INK};box-shadow:0 7px 0 rgba(59,42,32,.25);display:flex;align-items:center;justify-content:center;font-size:104px;line-height:1;letter-spacing:6px;color:${C.INK}" lang="en"></div>`);
    const letters = [...p.w].map(c => h(`<span style="${LETTER}">${c}</span>`));
    sign.append(...letters);
    const ear = earButton(p.w, api, 760, 132);
    const basket = h(`<button data-basket aria-label="바구니에 담기" style="position:absolute;left:652px;top:576px;width:240px;height:176px;padding:0;border:0;border-radius:40px;background:none"><span data-in style="position:absolute;left:65px;top:-18px;width:110px;height:110px"></span><span style="position:absolute;left:10px;top:16px">${svg(BASKET, 220, 154, '0 0 200 140')}</span></button>`);
    basket.addEventListener('click', put);
    el.append(sign, ear.btn, basket);
    // 물건 카드
    let picked = null, last = 0, marked = false;
    const cards = p.options.map((w, i) => {
      const b = h(`<button aria-label="${ko(w)}" data-w="${w}" style="position:absolute;left:${x0 + i * (size + gap)}px;top:${526 - size}px;width:${size}px;height:${size}px;border-radius:34px;border:4px solid ${C.INK};background:#fff;box-shadow:0 7px 0 rgba(59,42,32,.25);display:flex;align-items:center;justify-content:center;padding:0">${pic(w, size - 44)}</button>`);
      b.addEventListener('click', () => pick(b)); el.append(b); return b;
    });
    const right = cards[p.options.indexOf(p.w)], live = () => cards.filter(b => !b.disabled && b !== right);
    const dim = b => { if (b === picked) choose(null); b.disabled = true; b.style.background = '#EFE6D8'; b.style.opacity = '.45'; };
    // 남은 오답과 다른 글자에 색과 밑줄. 첫소리는 글자마다, 모음과 끝소리는 통째로 견준다
    function mark() {
      const a = parts(p.w), other = live()[0], o = other && parts(other.dataset.w); let i = 0;
      a.forEach((s, k) => { for (let j = 0; j < s.length; j++, i++) { const on = !!o && (k ? s !== o[k] : s[j] !== o[0][j]); paint(letters[i], on); } });
      marked = !!o;
    }
    // 고른 물건은 살짝 떠오르고, 담을 바구니가 반짝인다
    function choose(b) {
      if (picked) { picked.style.background = '#fff'; picked.style.transform = ''; picked.removeAttribute('aria-pressed'); }
      picked = b; basket.classList.toggle('pulse', !!b);
      if (b) { b.style.background = '#FFE9B0'; b.style.transform = 'translateY(-12px)'; b.setAttribute('aria-pressed', 'true'); }
    }
    function pick(b) { if (api.solved || b.disabled) return; choose(b); speakEn(b.dataset.w); }
    function put() {
      const now = Date.now(); if (api.solved || now - last < 500) return;   // 빠른 두 번 탭은 한 번으로
      if (!picked) { api.say('먼저 물건을 하나 골라 봐!'); return; }
      const b = picked, w = b.dataset.w; last = now; choose(null);
      if (w === p.w) {
        right.classList.remove('pulse'); cards.forEach(c => { if (c !== b) dim(c); });
        b.style.background = '#DDF0C8'; b.style.borderColor = C.FOREST; b.classList.add('pop');
        const got = basket.querySelector('[data-in]'); got.innerHTML = pic(w, 110); got.classList.add('pop');
        api.correct(`${josa(ko(w), '을', '를')} 찾았어!`, { first: w });
      } else {
        dim(b); b.classList.add('wiggle'); if (marked) mark();
        api.wrong('괜찮아! 글자를 처음부터 끝까지 읽어 볼까?');
      }
    }
    api.setHint(() => {
      if (api.solved) return;
      api.helped();
      const x = live();
      if (x.length > 1 || (x.length && marked)) dim(api.rng.pick(x));
      mark();
      if (marked) api.say('색칠한 글자를 잘 봐! 어떤 물건일까?');
      else { right.classList.add('pulse'); api.say('반짝이는 물건을 바구니에 담아 봐!'); }
    });
    api.say(hasEnglish() ? '물건을 눌러서 들어 보고, 글자와 맞는 걸 바구니에 담아!' : '글자를 읽고 맞는 물건을 바구니에 담아 봐!');
    return ear.off;
  },
};
