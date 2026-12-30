// 다람쥐 마을 — 화면 전환과 스테이지 크기 맞춤.
import * as store from './store.js';
import * as screens from './screens.js';
import { playRound } from './engine.js';
import { byId, villageOf, villageById } from './games/index.js';
import * as town from './town.js';
import { link } from './link.js';
import * as sync from './sync.js';

const fit = document.getElementById('fit'), root = document.getElementById('stage');
let current = 'home', lastP = {}, stopGame = null, W = 0;
export function nav(name, p = {}) {
  if (stopGame) { stopGame(); stopGame = null; }
  if (current === 'game' || current === 'parent') sync.soon();   // 놀이나 보호자 화면에서 나올 때 다른 기기와 맞춘다(로그인했을 때만)
  if (name === 'game' && store.overLimit()) name = 'bye';
  current = name; lastP = p;
  if (name === 'game') {
    const game = byId(p.id);
    stopGame = playRound(root, game, {
      fixedStage: p.fixedStage,
      onHome: () => { stopGame = null; nav(p.zone ? 'stages' : 'home', { zone: p.zone }); },
      onDone: () => { stopGame = null; const { onRound } = villageById(villageOf(game.zone)); if (onRound) onRound(game.id); nav('reward', { game, dailyRun: !!p.daily }); },
      onLimit: () => { stopGame = null; nav('bye'); },
    });
  } else (name === 'link' ? link : screens[name] || town[name])(root, nav, p);
}
// 스테이지: 높이 768 고정, 너비 W = 화면 비율에 맞춰 1024~1700. 가로로 긴 화면을 옆까지 꽉 채운다.
// W는 CSS 변수 --W 와 root.clientWidth(= window.__nf.W)로 읽는다. 놀이·칭찬 화면 등은 CSS만으로 따라오고,
// 좌표를 W로 계산하는 홈·단계 길만 W가 바뀔 때 다시 그린다(놀이 중인 문제는 건드리지 않는다).
function resize() {
  if (document.activeElement?.tagName === 'INPUT') return;   // 로그인 칸에 쓰는 동안 화면 키보드 때문에 작아지지 않게. 다 쓰면 다시 맞춘다
  const iw = innerWidth, ih = innerHeight; if (!iw || !ih) return;
  const ideal = 768 * iw / ih;
  const w = ideal <= 1024 ? 1024 : ideal >= 1700 ? 1700 : Math.ceil(ideal - .01);
  const s = ideal <= 1024 ? iw / 1024 : ih / 768;   // 세로·4:3보다 좁으면 너비에 맞춰 위아래 여백, 아니면 높이에 맞춤
  fit.style.transform = `translate(${(iw - w * s) / 2}px, ${(ih - 768 * s) / 2}px) scale(${s})`;
  if (w === W) return;
  const first = !W; W = w; document.documentElement.style.setProperty('--W', w + 'px');
  if (!first && (current === 'home' || current === 'stages')) screens[current](root, nav, { ...lastP, resized: true });
}
addEventListener('resize', resize); root.addEventListener('focusout', () => setTimeout(resize, 300)); resize();
if (!W) { W = 1024; document.documentElement.style.setProperty('--W', '1024px'); }
// 놀이 화면에 있는 동안만 놀이 시간을 센다
setInterval(() => { if (current === 'game' && !document.hidden) store.addPlay(1, lastP.id); }, 1000);
// 다른 기기의 진도를 저절로 받는다. 놀이 중에는 하지 않고, 놀이를 마치고 나올 때 맞춘다(nav)
setInterval(() => { if (current !== 'game' && !document.hidden) sync.poll(); }, sync.POLL * 1000);
// 다른 기기의 진도가 들어오면 지도와 단계 길을 다시 그린다. 스티커를 붙이는 중이면 건드리지 않는다
sync.onChange(() => { if ((current === 'home' || current === 'stages') && !root.querySelector('.placing')) screens[current](root, nav, { ...lastP, resized: true }); });
window.__nf = { nav, store, sync, get W() { return W; } };   // 점검용
nav('town'); sync.sync();
