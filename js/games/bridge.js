// 낱말 다리 (영어섬 · 조개 가게) — 그림을 보고 영어 문장의 빠진 낱말을 골라 다리를 잇는다.
// 단계: 1) 물건 I see a _.  2) 색 I see a _ hat.  3) 동작이나 자리 The dog can _. / The hat is _ the box.
//       4) 문장을 듣고 자주 나오는 낱말(see can is the) 찾기, 생김새가 다른 보기  5) 듣고 찾기, 닮은 보기(is · in · it)
// 1~3단계는 읽기: 그림이 빠진 낱말의 뜻을 알려 주고, 문장과 보기는 저절로 읽어 주지 않는다. 조개 버튼을 누르면 문장을 들려주고 도움 받은 문제로 기록한다.
// 4·5단계는 듣기: see나 is는 그림으로 알 수 없어 문장을 저절로 들려준다. 조개 버튼으로 다시 들어도 도움이 아니다.
// 영어 소리를 낼 수 없으면 4·5단계도 그림을 보고 채우는 문제가 된다: 4) 자리  5) 색과 자리가 모두 든 문장.
// 보기 가운데 그림과 맞는(들은 문장에 있는) 낱말은 하나뿐이다(js/english/sentences.js의 makeGap).
// 힌트: 누를 때마다 틀린 낱말을 하나씩 치우고, 마지막에는 정답이 반짝인다.
import * as art from '../art.js';
import { h } from '../ui.js';
import { hasEnglish } from '../speech.js';
import { earButton, BEACH } from '../english/read.js';
import { makeGap, tokens, text, koOf } from '../english/sentences.js';
import { scene } from '../english/scenes.js';
const { C } = art;

const WATER = 'q19 -12 38 0 t38 0 '.repeat(22);
// 강 위의 다리: 양쪽 밧줄 기둥과 물
const SCENE = BEACH + art.band('#8FD0E6', 430, 112) + `<path d="M-338 474 ${WATER}M-320 512 ${WATER}" stroke="#fff" stroke-width="5" fill="none"/>` + art.hline(430, '#D9BE82', 6) + art.hline(542, '#D9BE82', 6);
const WOOD = `border:4px solid ${C.INK};border-radius:16px;background:#F0CF9C;color:${C.INK};line-height:1;display:flex;align-items:center;justify-content:center;box-sizing:border-box`;

export default {
  id: 'bridge', zone: 'shell', name: '낱말 다리',
  iconArt: `<path d="M3 36 Q9 32 15 36 T27 36 T39 36 T45 35" stroke="${C.SKY}" stroke-width="4"/><path d="M4 16 Q24 28 44 16" stroke-width="2"/><rect x="3" y="20" width="12" height="11" rx="3" fill="#F0CF9C"/><rect x="33" y="20" width="12" height="11" rx="3" fill="#F0CF9C"/><rect x="18" y="8" width="12" height="11" rx="3" fill="${C.HONEY}"/>`,
  key: p => `${p.gap}:${text(p.s)}`,
  generate(stage, rng) { const p = makeGap(stage, rng, hasEnglish()); return { stage, ...p, mode: p.heard ? 'listen' : 'read' }; },
  mount(el, p, api) {
    const words = tokens(p.s), full = text(p.s), want = p.options[p.at], fs = full.length > 24 ? 40 : full.length > 16 ? 50 : 60;
    el.innerHTML = art.wide(SCENE);
    const card = h(`<div data-scene role="img" aria-label="${koOf(p.s)}" style="position:absolute;left:390px;top:114px;width:244px;height:244px;border-radius:34px;border:4px solid ${C.INK};background:#fff;box-shadow:0 7px 0 rgba(59,42,32,.25);display:flex;align-items:center;justify-content:center;box-sizing:border-box">${scene(p.s, 218)}</div>`);
    const ear = earButton(full, api, 664, 178, { help: !p.heard });
    // 다리: 낱말 널빤지. 빠진 자리는 물이 보이는 빈칸
    const deck = h(`<div lang="en" data-deck style="position:absolute;left:12px;top:388px;width:1000px;height:96px;display:flex;justify-content:center;gap:8px;font-size:${fs}px"></div>`);
    const planks = words.map(([t], i) => i === p.gap
      ? h(`<span data-gap class="pulse" style="${WOOD};min-width:${fs * 2.6}px;padding:0 16px;background:rgba(255,255,255,.55);border-style:dashed">?</span>`)
      : h(`<span style="${WOOD};padding:0 ${fs > 40 ? 20 : 14}px;box-shadow:0 7px 0 rgba(59,42,32,.25)">${t}${i === words.length - 1 ? '.' : ''}</span>`));
    deck.append(...planks); el.append(card, ear.btn, deck);
    const hole = planks[p.gap];
    const tiles = p.options.map((t, i) => {
      const b = h(`<button lang="en" data-i="${i}" aria-label="${t}" style="${WOOD};position:absolute;left:${530 + i * 162}px;top:596px;width:150px;height:116px;padding:0;font-size:46px;font-family:inherit;background:#fff;box-shadow:0 7px 0 rgba(59,42,32,.25)">${t}</button>`);
      b.addEventListener('click', () => pick(b, t)); el.append(b); return b;
    });
    const right = tiles[p.at], dim = b => { b.disabled = true; b.style.background = '#EFE6D8'; b.style.opacity = '.45'; };
    function pick(b, t) {
      if (api.solved || b.disabled) return;
      if (b !== right) { dim(b); b.classList.add('wiggle'); api.wrong(p.heard ? '괜찮아! 한 번 더 들어 봐.' : '괜찮아! 그림을 보고 낱말을 다시 읽어 볼까?'); return; }
      tiles.forEach(dim); right.classList.remove('pulse'); right.style.visibility = 'hidden';
      hole.textContent = want + (p.gap === words.length - 1 ? '.' : ''); hole.classList.remove('pulse'); hole.classList.add('pop');
      Object.assign(hole.style, { borderStyle: 'solid', borderColor: C.FOREST, background: '#DDF0C8', boxShadow: '0 7px 0 rgba(59,42,32,.25)' });
      api.correct(`${koOf(p.s)}! 다리를 이었어!`, { first: full });
    }
    api.setHint(() => {
      if (api.solved) return;
      const x = tiles.filter(b => !b.disabled && b !== right);
      if (x.length) dim(api.rng.pick(x));
      if (x.length > 1) api.say(p.heard ? '하나를 치웠어. 잘 들어 봐!' : '하나를 치웠어. 그림을 잘 봐!', p.heard ? { en: full } : {});
      else { right.classList.add('pulse'); api.say('반짝이는 낱말을 놓아 봐!'); }
    });
    if (p.heard) api.say('잘 듣고, 빠진 낱말을 찾아 다리를 이어 줘!', { en: full });
    else api.say('그림을 보고, 빠진 낱말을 찾아 다리를 이어 줘!');
    return ear.off;
  },
};
