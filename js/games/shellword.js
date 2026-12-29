// 조개 단어 찾기 (영어섬 · 조개 가게) — 간판에 적힌 영어 낱말을 읽고 맞는 물건을 고른다. 맞히면 물건이 바구니에 담긴다.
// 단계: 1) 짧은 a 낱말(cat hat ham)  2) + 짧은 i·o(pig fox)  3) + 짧은 e·u(hen bug)
//       4) + 두 글자가 한 소리와 이어진 자음(ship duck flag)  5) 모음만 다른 낱말까지 보기 4개(hat hut)
// 보기: 하나는 정답과 첫 글자가 같고 하나는 끝소리가 같다. 첫 글자만, 끝만 보고는 고를 수 없다(js/english/words.js).
// 영어는 저절로 읽어 주지 않는다. 조개 버튼을 눌렀을 때만 들려주고 도움 받은 문제로 기록한다. 영어 음성이 없으면 버튼을 숨긴다.
// 힌트: 누를 때마다 오답을 하나씩 치우고, 남은 보기와 다른 글자에 색과 밑줄을 넣는다. 오답이 없으면 정답이 반짝인다.
import * as art from '../art.js';
import { h, josa } from '../ui.js';
import { speakEn, hasEnglish, onVoices } from '../speech.js';
import { pickWord, pickOptions, parts, ko, skillOf, pic } from '../english/words.js';
const { C } = art;

const SAND = '#F3DDAE', SEA = '#8FD0E6';
const SHELL = `<path d="M38 76 L34 91 H66 L62 76Z" fill="#F28FA6"/><path d="M50 83 Q36 83 10 54 Q6 38 20 34 Q22 18 36 20 Q50 6 64 20 Q78 18 80 34 Q94 38 90 54 Q64 83 50 83Z" fill="#F7AFC0"/><path d="M50 81 V26 M46 81 L33 31 M54 81 L67 31" stroke-width="2.5"/>`;
const svg = (inner, w, hh = w, vb = '0 0 100 100') => `<svg aria-hidden="true" width="${w}" height="${hh}" viewBox="${vb}" fill="none" stroke="${C.INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
// 바닷가 가게: 하늘, 바다, 모래, 물건을 올려놓는 나무 선반
const waves = Array.from({ length: 22 }, (_, i) => `q19 -12 38 0 t38 0`).join(' ');
const SCENE = art.band('#D6EFF8', 0, 250) + art.band(SEA, 236, 90) + `<path d="M-338 250 ${waves}" stroke="#fff" stroke-width="5" fill="none"/>` + art.band(SAND, 310, 460)
  + `<rect x="-338" y="520" width="1700" height="26" fill="${C.WOOD}" stroke="${C.INK}" stroke-width="4"/>`
  + art.cloud(-190, 150, 1) + art.cloud(1130, 140, 1) + art.cloud(120, 160, .7);
const BASKET = `<path d="M30 60 Q30 6 100 6 Q170 6 170 60" stroke-width="12"/><path d="M30 60 Q30 6 100 6 Q170 6 170 60" stroke="${C.WOOD}" stroke-width="6"/><path d="M12 60 H188 L170 128 Q168 136 158 136 H42 Q32 136 30 128Z" fill="#E2B27C"/><path d="M18 82 H182 M24 106 H176 M56 62 L64 134 M100 62 V134 M144 62 L136 134" stroke="${C.WOOD}" stroke-width="4"/><rect x="6" y="52" width="188" height="18" rx="9" fill="${C.WOOD}"/>`;

export default {
  id: 'shellword', zone: 'shell', name: '조개 단어 찾기', comingSoon: true,   // 영어섬을 여는 PR에서 이 표시를 지운다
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
    const letters = [...p.w].map(c => h(`<span style="padding:4px 2px 0;border-radius:12px;border-bottom:8px solid transparent">${c}</span>`));
    sign.append(...letters);
    const ear = h(`<button class="round" aria-label="영어로 들어 보기" style="position:absolute;left:760px;top:132px;width:116px;height:116px;background:${C.PAPER}"><span style="position:relative;display:block;width:88px;height:88px">${svg(SHELL, 88)}<span style="position:absolute;right:-14px;bottom:-10px;width:44px;height:44px;border-radius:22px;background:${C.HONEY};border:3px solid ${C.INK};display:flex;align-items:center;justify-content:center">${art.svgIcon(art.I.sound, 28)}</span></span></button>`);
    const showEar = () => { ear.hidden = !hasEnglish(); ear.style.display = ear.hidden ? 'none' : ''; };
    showEar(); const off = onVoices(showEar);
    ear.addEventListener('click', () => { api.helped(); speakEn(p.w); });
    const basket = h(`<div aria-hidden="true" style="position:absolute;left:662px;top:592px;width:220px;height:156px;pointer-events:none"><div data-in style="position:absolute;left:55px;top:-34px;width:110px;height:110px"></div><div style="position:absolute;left:0;top:0">${svg(BASKET, 220, 154, '0 0 200 140')}</div></div>`);
    el.append(sign, ear, basket);
    // 물건 카드
    let last = 0, marked = false;
    const cards = p.options.map((w, i) => {
      const b = h(`<button aria-label="${ko(w)}" data-w="${w}" style="position:absolute;left:${x0 + i * (size + gap)}px;top:${526 - size}px;width:${size}px;height:${size}px;border-radius:34px;border:4px solid ${C.INK};background:#fff;box-shadow:0 7px 0 rgba(59,42,32,.25);display:flex;align-items:center;justify-content:center;padding:0">${pic(w, size - 44)}</button>`);
      b.addEventListener('click', () => tap(w, b)); el.append(b); return b;
    });
    const right = cards[p.options.indexOf(p.w)], live = () => cards.filter(b => !b.disabled && b !== right);
    const dim = b => { b.disabled = true; b.style.background = '#EFE6D8'; b.style.opacity = '.45'; };
    // 남은 오답과 다른 글자에 색과 밑줄. 첫소리는 글자마다, 모음과 끝소리는 통째로 견준다
    function mark() {
      const a = parts(p.w), other = live()[0], o = other && parts(other.dataset.w); let i = 0;
      a.forEach((s, k) => { for (let j = 0; j < s.length; j++, i++) { const on = !!o && (k ? s !== o[k] : s[j] !== o[0][j]); letters[i].style.background = on ? C.HONEY : ''; letters[i].style.borderBottomColor = on ? C.BERRY : 'transparent'; } });
      marked = !!o;
    }
    function tap(w, b) {
      const now = Date.now();
      if (api.solved || b.disabled || now - last < 350) return;   // 빠른 두 번 탭은 한 번으로
      last = now;
      if (w === p.w) {
        right.classList.remove('pulse'); cards.forEach(c => { if (c !== b) dim(c); });
        b.style.background = '#DDF0C8'; b.style.borderColor = C.FOREST; b.classList.add('pop');
        const got = basket.querySelector('[data-in]'); got.innerHTML = pic(w, 110); got.classList.add('pop');
        api.correct(`맞아! ${josa(ko(w), '을', '를')} 찾았어!`);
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
      if (marked) api.say('노란 글자를 잘 봐! 어떤 물건일까?');
      else { right.classList.add('pulse'); api.say('반짝이는 물건을 눌러 봐!'); }
    });
    api.say('글자를 읽고 맞는 물건을 찾아봐!');
    return off;
  },
};
