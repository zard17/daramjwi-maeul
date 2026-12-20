// 다람쥐 마을 — 화면 전환과 스테이지 크기 맞춤.
import * as store from './store.js';
import * as screens from './screens.js';
import { playRound } from './engine.js';
import { byId, villageOf } from './games/index.js';
import * as town from './town.js';
import { roundDone } from './hangul.js';

const fit = document.getElementById('fit'), root = document.getElementById('stage');
let current = 'home', lastP = {}, stopGame = null, W = 0;
export function nav(name, p = {}) {
  if (stopGame) { stopGame(); stopGame = null; }
  if (name === 'game' && store.overLimit()) name = 'bye';
  current = name; lastP = p;
  if (name === 'game') {
    let game = byId(p.id);
    if (game.chooseAisle && !p.aisle) {
      game.chooseAisle(root, aisle => nav('game', { ...p, aisle }), () => nav(p.zone ? 'stages' : 'home', { zone: p.zone }));
      return;
    }
    if (p.aisle && game.forAisle) game = game.forAisle(p.aisle);
    stopGame = playRound(root, game, {
      fixedStage: p.fixedStage,
      onHome: () => { stopGame = null; nav(p.zone ? 'stages' : 'home', { zone: p.zone }); },
      onDone: () => { stopGame = null; if (villageOf(game.zone) === 'han' && game.countsForBundle !== false) roundDone(); nav('reward', { game, dailyRun: !!p.daily }); },
      onLimit: () => { stopGame = null; nav('bye'); },
    });
  } else (screens[name] || town[name])(root, nav, p);
}
// 스테이지: 높이 768 고정, 너비 W = 화면 비율에 맞춰 1024~1700. 가로로 긴 화면을 옆까지 꽉 채운다.
// W는 CSS 변수 --W 와 root.clientWidth(= window.__nf.W)로 읽는다. 놀이·칭찬 화면 등은 CSS만으로 따라오고,
// 좌표를 W로 계산하는 홈·단계 길만 W가 바뀔 때 다시 그린다(놀이 중인 문제는 건드리지 않는다).
function resize() {
  const iw = innerWidth, ih = innerHeight; if (!iw || !ih) return;
  const ideal = 768 * iw / ih;
  const w = ideal <= 1024 ? 1024 : ideal >= 1700 ? 1700 : Math.ceil(ideal - .01);
  const s = ideal <= 1024 ? iw / 1024 : ih / 768;   // 세로·4:3보다 좁으면 너비에 맞춰 위아래 여백, 아니면 높이에 맞춤
  fit.style.transform = `translate(${(iw - w * s) / 2}px, ${(ih - 768 * s) / 2}px) scale(${s})`;
  if (w === W) return;
  const first = !W; W = w; document.documentElement.style.setProperty('--W', w + 'px');
  if (!first && (current === 'home' || current === 'stages')) screens[current](root, nav, { ...lastP, resized: true });
}
addEventListener('resize', resize); resize();
if (!W) { W = 1024; document.documentElement.style.setProperty('--W', '1024px'); }
// 놀이 화면에 있는 동안만 놀이 시간을 센다
setInterval(() => { if (current === 'game' && !document.hidden) store.addPlay(1); }, 1000);
window.__nf = { nav, store, get W() { return W; } };   // 점검용
nav('town');
