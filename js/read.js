// 읽기 놀이가 함께 쓰는 것(한글·영어): 듣기 버튼, 그림을 눌러 듣고 담기, 힌트로 칠하기. 영어섬은 js/english/read.js를 거쳐 쓴다.
// 읽기 놀이는 문제 글을 저절로 읽어 주지 않는다. 막힐 때 누르는 듣기 버튼이 글에 붙어 있고, 누르면 도움 받은 문제로 기록한다.
import * as art from './art.js';
import { h } from './ui.js';
import { speak, hasKorean, onVoices } from './speech.js';
const { C } = art;

export const svg = (inner, w, hh = w, vb = '0 0 100 100') => `<svg aria-hidden="true" width="${w}" height="${hh}" viewBox="${vb}" fill="none" stroke="${C.INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
// 한글 쪽지 듣기 버튼의 그림: 접힌 쪽지. 위쪽의 노란 다시 듣기(안내)와 다르게 보이게 한다.
const NOTE = `<path d="M16 12 H66 L84 30 V88 H16Z" fill="#fff"/><path d="M66 12 V30 H84" fill="${C.HONEY}"/><path d="M30 44 H70 M30 58 H70 M30 72 H52" stroke="${C.APRI}" stroke-width="6"/>`;
// 듣기 버튼(116×116). 누르면 글을 들려주고 도움 받은 문제로 기록한다(help: false면 세지 않는다). 그 말의 음성이 없으면 숨는다.
// icon 그림(100×100), say 말하는 함수, can 소리 낼 수 있는지. 따로 주지 않으면 한국어. 돌려주는 off는 놀이의 정리 함수로 쓴다.
export function earButton(text, api, x, y, { icon = NOTE, label = '쪽지 들어 보기', say = speak, can = hasKorean, help = true } = {}) {
  const btn = h(`<button class="round" aria-label="${label}" style="position:absolute;left:${x}px;top:${y}px;width:116px;height:116px;background:${C.PAPER}"><span style="position:relative;display:block;width:88px;height:88px">${svg(icon, 88)}<span style="position:absolute;right:-14px;bottom:-10px;width:44px;height:44px;border-radius:22px;background:${C.HONEY};border:3px solid ${C.INK};display:flex;align-items:center;justify-content:center">${art.svgIcon(art.I.sound, 28)}</span></span></button>`);
  const show = () => { btn.hidden = !can(); btn.style.display = btn.hidden ? 'none' : ''; };
  show(); btn.addEventListener('click', () => { if (help) api.helped(); say(text); });
  return { btn, off: onVoices(show) };
}
// 듣고 담기: 보기 그림을 누르면 그 그림의 말을 들려주고(tell, 기본 한국어) 살짝 띄운다. 담을 곳(box)을 눌러야 answer(고른 그림)로 답이 된다. 들어 보기는 오답도 도움도 아니다.
// 돌려주는 pick(b, 말)은 보기를 눌렀을 때, drop(b)는 보기를 치울 때 부른다.
export function listenAndPut(box, api, answer, tell = speak) {
  let picked = null, last = 0;
  function choose(b) {
    if (picked) { picked.style.background = '#fff'; picked.style.transform = ''; picked.removeAttribute('aria-pressed'); }
    picked = b; box.classList.toggle('pulse', !!b);
    if (b) { b.style.background = '#FFE9B0'; b.style.transform = 'translateY(-12px)'; b.setAttribute('aria-pressed', 'true'); }
  }
  box.addEventListener('click', () => {
    const now = Date.now(); if (api.solved || now - last < 500) return;   // 빠른 두 번 탭은 한 번으로
    if (!picked) { api.say('먼저 그림을 하나 골라 봐!'); return; }
    const b = picked; last = now; choose(null); answer(b);
  });
  return { pick(b, words) { if (api.solved || b.disabled) return; choose(b); tell(words); }, drop(b) { if (b === picked) choose(null); } };
}
// 담을 바구니 그림 (200×140)
export const BASKET = `<path d="M30 60 Q30 6 100 6 Q170 6 170 60" stroke-width="12"/><path d="M30 60 Q30 6 100 6 Q170 6 170 60" stroke="${C.WOOD}" stroke-width="6"/><path d="M12 60 H188 L170 128 Q168 136 158 136 H42 Q32 136 30 128Z" fill="#E2B27C"/><path d="M18 82 H182 M24 106 H176 M56 62 L64 134 M100 62 V134 M144 62 L136 134" stroke="${C.WOOD}" stroke-width="4"/><rect x="6" y="52" width="188" height="18" rx="9" fill="${C.WOOD}"/>`;
// 힌트로 눈여겨볼 글자에 색과 밑줄. LETTER는 칠할 수 있는 조각의 모양.
export const LETTER = 'padding:4px 2px 0;border-radius:12px;border-bottom:8px solid transparent';
export function paint(el, on) { el.style.background = on ? C.HONEY : ''; el.style.borderBottomColor = on ? C.BERRY : 'transparent'; }
