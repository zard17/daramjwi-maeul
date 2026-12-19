// 수 막대 친구 — 자유 놀이(정답 없음). 1~10 길이의 색 막대를 눌러 판의 줄에 놓고, 놓인 막대를 누르면 치운다.
// 한 줄(열 칸)에 막대를 이어 붙이면 길이의 합이 줄 끝에 숫자로 보이고, 보리가 "셋이랑 둘을 붙이니 다섯!" 하고 말해 준다.
// 단계 없음: 줄 네 개, 줄마다 열 칸. 왼쪽 화살표 단추로 막대를 놓을 줄을 고른다(막대가 그 줄에 안 들어가면 들어가는 다음 줄로 넘어간다).
// 막대는 길이마다 색·칸 수·숫자가 모두 다르다. "다 했어"를 누르면 끝난다.
import * as art from '../art.js';
import { h, josa, COUNT_WORDS } from '../ui.js';
const { C } = art;

const COLORS = [null, '#FFFFFF', C.BERRY, '#A9D58A', '#C9A2E8', C.HONEY, C.FOREST, '#6B5546', '#3F7FB5', C.SKY, C.APRI];
const LIGHT = n => n === 6 || n === 7 || n === 8;         // 어두운 막대에는 흰 글씨
const CELL = 64, TX = 190, TY = 212, TP = 80, ROWS = 4, CAP = 10;
const ORD = ['첫째', '둘째', '셋째', '넷째'];
const GRID = (w) => `background-image:repeating-linear-gradient(90deg,transparent 0,transparent ${w - 2}px,rgba(59,42,32,.5) ${w - 2}px,rgba(59,42,32,.5) ${w}px);background-origin:border-box`;

export default {
  id: 'rods', zone: 'num', name: '수 막대 친구',
  iconArt: `<rect x="5" y="8" width="38" height="9" rx="2" fill="${C.HONEY}"/><rect x="5" y="20" width="23" height="9" rx="2" fill="${C.BERRY}"/><rect x="28" y="20" width="15" height="9" rx="2" fill="#A9D58A"/><rect x="5" y="32" width="15" height="9" rx="2" fill="${C.SKY}"/><path d="M12.6 8 v9 M20.2 8 v9 M27.8 8 v9 M35.4 8 v9 M12.6 20 v9 M20.2 20 v9 M35.6 20 v9 M12.6 32 v9" stroke-width="1.5"/>`,
  free: true, rounds: 1,
  generate(stage, rng) { return {}; },
  mount(el, p, api) {
    const timers = [], tracks = Array.from({ length: ROWS }, () => []);
    let active = 0, placedAny = false, removedAt = 0;
    const sum = t => tracks[t].reduce((a, b) => a + b, 0);
    const W = n => COUNT_WORDS[n];
    el.innerHTML = `${art.wide(art.room('#FBE9C8', '#E7BE8C', 548, 4))}
<div style="position:absolute;left:78px;top:198px;width:884px;height:340px;box-sizing:border-box;border:4px solid ${C.INK};border-radius:30px;background:${C.PAPER};box-shadow:0 7px 0 rgba(59,42,32,.18)"></div>
<div data-pal role="group" aria-label="막대 고르기"></div><div data-board role="group" aria-label="막대 판"></div>`;
    const pal = el.querySelector('[data-pal]'), board = el.querySelector('[data-board]');
    const palBtns = [];
    for (let n = 1; n <= 10; n++) {
      const b = h(`<button aria-label="길이 ${n} 막대 놓기" style="position:absolute;left:${12 + (n - 1) * 101}px;top:116px;width:90px;height:74px;border:3px solid ${C.INK};border-radius:20px;background:#fff;padding:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;box-shadow:0 5px 0 rgba(59,42,32,.22);font-size:27px;line-height:1"><span>${n}</span><span aria-hidden="true" style="display:block;box-sizing:border-box;width:${n * 8}px;height:20px;border:2px solid ${C.INK};border-radius:4px;background-color:${COLORS[n]};${GRID(8)}"></span></button>`);
      b.addEventListener('click', () => place(n)); pal.append(b); palBtns.push(b);
    }
    function render(popAt) {
      board.innerHTML = '';
      for (let t = 0; t < ROWS; t++) {
        const y = TY + t * TP, s = sum(t), on = t === active;
        const sel = h(`<button aria-label="${ORD[t]} 줄 고르기" aria-pressed="${on}" style="position:absolute;left:100px;top:${y}px;width:78px;height:68px;border:3px solid ${C.INK};border-radius:22px;background:${on ? C.HONEY : '#fff'};padding:0;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 0 rgba(59,42,32,.2)"><svg aria-hidden="true" width="44" viewBox="0 0 24 24" fill="${on ? C.BERRY : 'none'}" stroke="${C.INK}" stroke-width="2" stroke-linejoin="round" opacity="${on ? 1 : .4}"><path d="M3 9h9V4l9 8-9 8v-5H3z"/></svg></button>`);
        sel.addEventListener('click', () => { active = t; render(); api.say(`${ORD[t]} 줄에 놓을게!`); });
        board.append(sel);
        board.append(h(`<div aria-hidden="true" data-track="${t}" style="position:absolute;left:${TX}px;top:${y}px;width:${CELL * CAP}px;height:68px;box-sizing:border-box;border:3px ${on ? 'solid' : 'dashed'} ${C.INK};border-radius:10px;background-color:${on ? '#fff' : '#F7EEDC'};${GRID(CELL)}"></div>`));
        let at = 0;
        tracks[t].forEach((n, i) => {
          const r = h(`<button aria-label="${ORD[t]} 줄의 길이 ${n} 막대 치우기" style="position:absolute;left:${TX + at * CELL}px;top:${y + 2}px;width:${n * CELL}px;height:64px;box-sizing:border-box;border:3px solid ${C.INK};border-radius:10px;background-color:${COLORS[n]};${GRID(CELL)};color:${LIGHT(n) ? '#fff' : C.INK};padding:0;font-size:38px;line-height:1;box-shadow:0 3px 0 rgba(59,42,32,.25)">${n}</button>`);
          if (popAt && popAt[0] === t && popAt[1] === i) r.classList.add('pop');
          r.addEventListener('click', () => remove(t, i)); board.append(r); at += n;
        });
        board.append(h(`<div role="img" aria-label="${ORD[t]} 줄: ${s ? `모두 ${s}칸` : '비어 있음'}" style="position:absolute;left:846px;top:${y}px;width:94px;height:68px;box-sizing:border-box;border:3px solid ${C.INK};border-radius:22px;background:${s === CAP ? C.HONEY : '#fff'};display:flex;align-items:center;justify-content:center;font-size:46px;line-height:1;${s ? '' : 'opacity:.45'}">${s || ''}</div>`));
      }
    }
    function place(n) {
      if (api.solved) return;
      if (n > CAP - sum(active)) {                         // 고른 줄에 안 들어가면 들어가는 다음 줄로 넘어간다 (글을 못 읽어도 막히지 않게)
        const fit = [1, 2, 3].map(i => (active + i) % ROWS).find(t => CAP - sum(t) >= n);
        if (fit === undefined) {
          const full = tracks.every((_, t) => sum(t) >= CAP);
          render(); if (!full) board.querySelector(`[data-track="${active}"]`).classList.add('wiggle');
          api.say(full ? '판이 꽉 찼어! 놓인 막대를 누르면 치울 수 있어.' : '자리가 모자라! 더 짧은 막대를 골라 볼까?'); return;
        }
        active = fit;
      }
      const row = tracks[active], before = sum(active); row.push(n); placedAny = true;
      const s = before + n;
      let text = row.length === 1 ? `${W(n)}!` : row.length === 2 ? `${josa(W(row[0]), '이랑', '랑')} ${josa(W(n), '을', '를')} 붙이니 ${W(s)}!` : `${W(before)}에 ${josa(W(n), '을', '를')} 더 붙이니 ${W(s)}!`;
      if (s === CAP) text += ' 열 칸을 꽉 채웠어!';
      const at = [active, row.length - 1];
      if (s === CAP) { const next = tracks.findIndex((_, t) => sum(t) < CAP); if (next >= 0) active = next; }
      render(at); api.say(text);
    }
    function remove(t, i) {
      if (api.solved || Date.now() - removedAt < 450) return;   // 두 번 탭이 옆으로 당겨진 막대까지 치우지 않게
      removedAt = Date.now();
      tracks[t].splice(i, 1); active = t; render();
      const s = sum(t); api.say(s ? `막대를 치웠어. 이제 ${W(s)}!` : '줄이 비었어. 새 막대를 놓아 봐!');
    }
    render();
    const done = h(`<button class="btn honey abs" style="left:774px;top:616px;height:84px;font-size:34px">다 했어 ${art.svgIcon(art.I.check, 34)}</button>`);
    done.addEventListener('click', () => {
      if (!placedAny) { api.say('먼저 위에 있는 막대를 눌러서 놓아 볼까?'); return; }
      done.disabled = true; api.correct('멋진 막대 놀이였어!');
    });
    el.append(done);
    api.setHint(() => {
      palBtns.forEach((b, i) => timers.push(setTimeout(() => { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }, i * 90)));
      api.say('위에 있는 막대를 눌러 봐. 이어 붙이면 몇 칸인지 알려 줄게!');
    });
    api.say('막대를 눌러 판에 놓아 봐! 이어 붙이면 몇인지 알려 줄게.');
    return () => timers.forEach(clearTimeout);
  },
};
