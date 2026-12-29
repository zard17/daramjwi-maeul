// 영어 읽기 놀이가 함께 쓰는 것: 조개 듣기 버튼, 힌트로 칠하기, 바닷가 배경.
import * as art from '../art.js';
import { h } from '../ui.js';
import { speakEn, hasEnglish, onVoices } from '../speech.js';
const { C } = art;

export const SHELL = `<path d="M38 76 L34 91 H66 L62 76Z" fill="#F28FA6"/><path d="M50 83 Q36 83 10 54 Q6 38 20 34 Q22 18 36 20 Q50 6 64 20 Q78 18 80 34 Q94 38 90 54 Q64 83 50 83Z" fill="#F7AFC0"/><path d="M50 81 V26 M46 81 L33 31 M54 81 L67 31" stroke-width="2.5"/>`;
export const svg = (inner, w, hh = w, vb = '0 0 100 100') => `<svg aria-hidden="true" width="${w}" height="${hh}" viewBox="${vb}" fill="none" stroke="${C.INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
// 조개 듣기 버튼(116×116). 누르면 영어를 들려주고 도움 받은 문제로 기록한다. 영어 음성이 없으면 숨는다.
// 돌려주는 off는 놀이의 정리 함수로 쓴다.
export function earButton(text, api, x, y) {
  const btn = h(`<button class="round" aria-label="영어로 들어 보기" style="position:absolute;left:${x}px;top:${y}px;width:116px;height:116px;background:${C.PAPER}"><span style="position:relative;display:block;width:88px;height:88px">${svg(SHELL, 88)}<span style="position:absolute;right:-14px;bottom:-10px;width:44px;height:44px;border-radius:22px;background:${C.HONEY};border:3px solid ${C.INK};display:flex;align-items:center;justify-content:center">${art.svgIcon(art.I.sound, 28)}</span></span></button>`);
  const show = () => { btn.hidden = !hasEnglish(); btn.style.display = btn.hidden ? 'none' : ''; };
  show(); btn.addEventListener('click', () => { api.helped(); speakEn(text); });
  return { btn, off: onVoices(show) };
}
// 힌트로 눈여겨볼 글자에 색과 밑줄. LETTER는 칠할 수 있는 조각의 모양.
export const LETTER = 'padding:4px 2px 0;border-radius:12px;border-bottom:8px solid transparent';
export function paint(el, on) { el.style.background = on ? C.HONEY : ''; el.style.borderBottomColor = on ? C.BERRY : 'transparent'; }
// 하늘, 바다, 모래
const waves = 'q19 -12 38 0 t38 0 '.repeat(22);
export const BEACH = art.band('#D6EFF8', 0, 250) + art.band('#8FD0E6', 236, 90) + `<path d="M-338 250 ${waves}" stroke="#fff" stroke-width="5" fill="none"/>` + art.band('#F3DDAE', 310, 460) + art.cloud(-190, 150, 1) + art.cloud(1130, 140, 1);
