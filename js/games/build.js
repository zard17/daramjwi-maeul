// 마음대로 쌓기 — 자유 놀이(정답 없음). 4×4 바닥판의 칸이나 블록을 누르면 그 기둥 위에 블록이 하나 쌓인다.
// 단계 없음 (free). 규칙: 기둥은 4층까지, 블록은 모두 20개까지(수는 20 이하), 색 4가지,
//   지우개를 켜고 누르면 그 기둥의 맨 위 블록이 빠진다, 돌리기 버튼으로 판을 돌려 뒤쪽 칸을 앞으로 가져온다,
//   블록 수는 삐요 옆 숫자판과 보리 말("모두 일곱 개!")로 알려 준다. "다 했어"를 누르면 끝.
// 누르는 곳은 기둥마다 <button> 하나 (기둥 실루엣 모양으로 clip-path). 뒤→앞 순서로 놓아서 그림과 똑같이 앞 기둥이 뒤 기둥을 가린다.
import * as art from '../art.js';
import { h, COUNT_ADJ } from '../ui.js';
const { C } = art;

const N = 4, MAXH = 4, CAP = 20, A = 56, B = 28, H = 44, OX = 512, OY = 330;
const PALS = [['#FFE0A0', C.HONEY, '#D98A32'], ['#D6EEF9', C.SKY, '#4E9CC4'], ['#FFD0C8', C.BERRY, '#B8402F'], ['#CFEBC4', '#8CC66B', C.LEAF]];
const PAL_NAMES = ['노랑', '파랑', '빨강', '초록'];
const BTN = 'position:absolute;border:4px solid #3B2A20;box-shadow:0 6px 0 rgba(59,42,32,.25);padding:0;display:flex;align-items:center;justify-content:center;';
const cube = (pal, w) => `<svg aria-hidden="true" width="${w}" height="${w}" viewBox="-26 -28 52 56" stroke="${C.INK}" stroke-width="3" stroke-linejoin="round">${art.isoCube(0, -10, 22, 11, 24, ...pal)}</svg>`;

export default {
  id: 'build', zone: 'blk', name: '마음대로 쌓기',
  iconArt: `<path d="M4 31 L15 25 L26 31 V41 L15 46 L4 41 Z" fill="${C.HONEY}"/><path d="M4 31 L15 36 L26 31 M15 36 V46"/><path d="M22 31 L33 25 L44 31 V41 L33 46 L22 41 Z" fill="${C.SKY}"/><path d="M22 31 L33 36 L44 31 M33 36 V46"/><path d="M13 16 L24 10 L35 16 V26 L24 31 L13 26 Z" fill="${C.BERRY}"/><path d="M13 16 L24 21 L35 16 M24 21 V31"/>`,
  free: true, rounds: 1,
  generate(stage, rng) { return {}; },
  mount(el, p, api) {
    let cols = Array.from({ length: N }, () => Array.from({ length: N }, () => []));   // cols[i][j] = 아래부터 색 번호
    let color = 0, erase = false, fresh = null;
    const total = () => cols.flat().reduce((s, c) => s + c.length, 0);
    const tx = (i, j) => OX + (i - j) * A, ty = (i, j) => OY + (i + j) * B;   // 바닥 칸 한가운데
    const cellsBF = []; for (let s = 0; s <= 2 * (N - 1); s++) for (let i = 0; i < N; i++) { const j = s - i; if (j >= 0 && j < N) cellsBF.push([i, j]); }   // 뒤 → 앞

    el.innerHTML = `${art.wide(art.band('#CFEAF5') + art.cloud(-290, 130) + art.cloud(1150, 150, .9) + art.cloud(770, 124, .7) + art.hill('M0 300 Q512 200 1024 300', '#A9D58A', 380, 380) + art.hill('M0 560 Q300 520 600 550 T1024 535', '#8CC66B') + art.trees([[-80, 430, 1], [-230, 420, 1.4], [1110, 420, 1.1], [1260, 430, 1.4]]))}
<svg role="img" data-el="pic" aria-label="쌓기나무 판" width="1024" height="768" viewBox="0 0 1024 768" style="position:absolute;left:0;top:0;pointer-events:none" stroke="${C.INK}" stroke-width="4" stroke-linejoin="round"></svg>
<div class="abs" style="left:44px;top:150px;pointer-events:none">${art.bird(84)}</div>
<div class="abs pill" data-el="count" role="status" aria-live="polite" style="left:136px;top:160px;min-width:44px;text-align:center">0</div>`;
    const pic = el.querySelector('[data-el="pic"]'), count = el.querySelector('[data-el="count"]');

    // 기둥마다 누르는 버튼 (뒤 → 앞 순서)
    const taps = new Map();
    for (const [i, j] of cellsBF) {
      const b = h('<button style="position:absolute;background:transparent;border:0;padding:0;outline:none"></button>');
      b.addEventListener('click', () => tap(i, j)); el.append(b); taps.set(`${i},${j}`, b);
    }
    function draw() {
      const rh = (x, y, g = 0) => `${x},${y - B - g / 2} ${x + A + g},${y} ${x},${y + B + g / 2} ${x - A - g},${y}`;
      let svg = `<polygon points="${OX},${OY - B - 12} ${OX + N * A + 24},${OY + (N - 1) * B} ${OX},${OY + (2 * N - 1) * B + 12} ${OX - N * A - 24},${OY + (N - 1) * B}" fill="#B9794A"/>`;
      for (const [i, j] of cellsBF) svg += `<polygon points="${rh(tx(i, j), ty(i, j))}" fill="${(i + j) % 2 ? '#F6E7C3' : C.PAPER}" stroke-width="2.5"/>`;
      for (const [i, j] of cellsBF) cols[i][j].forEach((c, k) => {
        const isNew = fresh && fresh[0] === i && fresh[1] === j && k === cols[i][j].length - 1;
        svg += `<g ${isNew ? 'class="pop" style="transform-box:fill-box;transform-origin:50% 100%"' : ''}>${art.isoCube(tx(i, j), ty(i, j) - (k + 1) * H, A, B, H, ...PALS[c])}</g>`;
      });
      pic.innerHTML = svg;
      for (const [i, j] of cellsBF) {
        const n = cols[i][j].length, x = tx(i, j), y = ty(i, j), top = y - n * H - B, hh = n * H + 2 * B, b = taps.get(`${i},${j}`);
        b.style.left = `${x - A}px`; b.style.top = `${top}px`; b.style.width = `${2 * A}px`; b.style.height = `${hh}px`;
        b.style.clipPath = `polygon(${A}px 0, ${2 * A}px ${B}px, ${2 * A}px ${hh - B}px, ${A}px ${hh}px, 0 ${hh - B}px, 0 ${B}px)`;
        b.setAttribute('aria-label', `${j + 1}째 줄 ${i + 1}째 칸, 블록 ${n}개`);
      }
      const t = total(); count.textContent = t; count.setAttribute('aria-label', `블록 ${t}개`);
      fresh = null;
    }
    const tell = () => { const t = total(); api.say(t ? `모두 ${COUNT_ADJ[t]} 개!` : '판이 비었어. 칸을 눌러 쌓아 봐!'); };
    function tap(i, j) {
      if (api.solved) return;
      const col = cols[i][j];
      if (erase) {
        if (!col.length) { api.say('여긴 블록이 없어. 블록이 있는 곳을 눌러 봐!'); return; }
        col.pop(); draw(); tell(); return;
      }
      if (col.length >= MAXH) { api.say('여긴 네 층까지 다 쌓았어. 다른 칸에 쌓아 볼까?'); return; }
      if (total() >= CAP) { api.say('블록 스무 개를 다 썼어! 지우개로 빼도 돼.'); return; }
      col.push(color); fresh = [i, j]; draw(); tell();
    }

    // 아래 버튼들 (모두 84px): 색 넷, 지우개 / 돌리기, 다 했어, 모두 지우기
    const tools = [];
    const add = (html, label, style, fn) => { const b = h(`<button aria-label="${label}" style="${BTN}${style}">${html}</button>`); b.addEventListener('click', () => { if (!api.solved) fn(); }); el.append(b); return b; };
    const mode = () => tools.forEach((b, n) => { const on = n < 4 ? !erase && color === n : erase; b.setAttribute('aria-pressed', on); b.style.background = on ? C.HONEY : '#fff'; b.style.transform = on ? 'translateY(-6px)' : ''; b.style.borderWidth = on ? '6px' : '4px'; });
    PALS.forEach((pal, n) => tools.push(add(cube(pal, 60), `${PAL_NAMES[n]} 블록`, `left:${536 + n * 92}px;top:552px;width:84px;height:84px;border-radius:26px;`, () => { color = n; erase = false; mode(); })));
    tools.push(add(`<svg aria-hidden="true" width="46" height="46" viewBox="0 0 48 48" fill="none" stroke="${C.INK}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M17 40 L5 28 L26 7 L43 24 L27 40 Z" fill="${C.APRI}"/><path d="M5 28 L17 40 H27 L15 18 Z" fill="#fff"/><path d="M12 43 H44"/></svg>`, '지우개', 'left:916px;top:552px;width:84px;height:84px;border-radius:26px;', () => { erase = !erase; mode(); api.say(erase ? '지우개야. 누른 곳의 맨 위 블록이 빠져!' : '다시 쌓아 보자!'); }));
    add(`<svg aria-hidden="true" width="46" height="46" viewBox="0 0 48 48" fill="none" stroke="${C.INK}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"><path d="M40 24 A16 16 0 1 1 33 11"/><path d="M26 6 L35 11 L29 20"/></svg>`, '판 돌리기', `left:536px;top:650px;width:84px;height:84px;border-radius:26px;background:${C.PAPER};`, () => {
      const next = Array.from({ length: N }, () => Array.from({ length: N }, () => []));
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) next[N - 1 - j][i] = cols[i][j];
      cols = next; draw(); api.say('빙글! 판을 돌렸어.');
    });
    add(`<svg aria-hidden="true" width="46" height="46" viewBox="0 0 48 48" fill="none" stroke="${C.INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M10 14 H38 L35 43 H13 Z" fill="#fff"/><path d="M6 14 H42 M19 14 V7 H29 V14 M20 22 V35 M28 22 V35"/></svg>`, '모두 지우기', `left:916px;top:650px;width:84px;height:84px;border-radius:26px;background:${C.PAPER};`, () => {
      cols = cols.map(r => r.map(() => [])); draw(); api.say('모두 치웠어! 다시 쌓아 볼까?');
    });
    const done = add(`${art.svgIcon(art.I.check, 34)}<span style="margin-left:8px">다 했어</span>`, '다 했어', `left:640px;top:650px;width:252px;height:84px;border-radius:42px;background:${C.FOREST};color:#fff;font-size:34px;`, () => {
      if (!total()) { api.say('아직 아무것도 없어. 블록을 하나라도 쌓아 볼까?'); return; }
      erase = false; mode(); tools.forEach(b => { b.disabled = true; }); done.disabled = true;
      api.correct('멋진 걸 만들었네!');
    });

    mode(); draw();
    api.say('마음대로 쌓아 보자! 칸을 누르면 블록이 쌓여.');
  },
};
