// 놀이 밖 화면들: 홈(마을 지도), 단계 길, 칭찬, 스티커북, 보호자, 끝인사.
import * as art from './art.js';
import { h } from './ui.js';
import { makeRng, hashStr } from './rng.js';
import { speak } from './speech.js';
import * as store from './store.js';
import { GAMES, ZONES, byId, villageById, zoneById, ready, villageOf } from './games/index.js';
import { report } from './english/report.js';
import * as sync from './sync.js';
import { linkText } from './link.js';
import { WHY } from './firebase.js';
import { BUNDLES, PER_BUNDLE, PER_GAME, setBundle } from './hangul.js';
const { C } = art;
const zoneIcon = z => zoneById(z).icon;
// 놀이터별 스티커 그림
const sticker = (z, w) => z === 'num' ? art.apple(w) : z === 'op' ? art.acorn(w) : art.icon(zoneIcon(z), w);
const bubble = (x, y, w, text) => `<div class="bubble" style="left:${x}px;top:${y}px;width:${w}px">${text}</div>`;

// 오늘의 놀이: 날짜로 정해지는 서로 다른 놀이 4개 (만들어진 놀이가 4개보다 적으면 있는 만큼)
const village = () => villageById(store.state.village).id;
export function daily(v = village()) {
  const key = store.DAILY[v], t = store.today();
  if (store.state[key].date !== t) { store.state[key] = { date: t, ids: makeRng(hashStr(v === 'num' ? t : t + v)).shuffle(ready(v).map(g => g.id)).slice(0, 4), done: [] }; store.save(); }
  return store.state[key];
}

// 어른만 열 수 있게: 3초 동안 꾹 눌러야 onOpen
function gate(btn, onOpen, onShort) {
  let t = null;
  const stop = () => { if (t) { clearTimeout(t); t = null; btn.classList.remove('holding'); onShort && onShort(); } };
  btn.addEventListener('pointerdown', e => { e.preventDefault(); btn.classList.add('holding'); t = setTimeout(() => { t = null; btn.classList.remove('holding'); onOpen(); }, 3000); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => btn.addEventListener(ev, stop));
  btn.addEventListener('contextmenu', e => e.preventDefault());
}
// 앱(안드로이드)에서는 설치된 버전을, 웹에서는 '웹'을 보여 준다 — 어떤 버전이 돌고 있는지 확인용
const appVer = () => { try { return window.NativeApp ? 'v' + window.NativeApp.version() : '웹'; } catch (e) { return ''; } };
const gateBtn = `<button class="round gate" data-el="gate" aria-label="보호자 화면. 3초 동안 꾹 누르세요"><svg class="ring" viewBox="0 0 84 84" aria-hidden="true"><circle cx="42" cy="42" r="38"/></svg>${art.svgIcon(art.I.lock, 34)}</button>`;

// 스테이지 너비(1024~1700)와 가로 배율. 홈·단계 길은 1024 기준 "지도 좌표"의 x에 k를 곱해 넓게 퍼뜨린다.
const stageW = root => root.clientWidth || 1024;
// 손가락(톡톡 누르는 손). 손끝이 (30, 6)에 온다.
const FINGER = `<svg aria-hidden="true" width="92" height="104" viewBox="0 0 92 104" fill="${C.PAPER}" stroke="${C.INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 60 V16 a10 10 0 0 1 20 0 V44 a9 9 0 0 1 17 2 a9 9 0 0 1 16 4 a8 8 0 0 1 14 5 V72 C87 92 74 100 56 100 H46 C34 100 28 94 22 84 L8 62 a9 9 0 0 1 12 -8 Z"/><path d="M40 44 V58 M57 48 V60 M73 52 V62" fill="none" stroke-width="3"/></svg>`;
// 스티커 붙일 자리 후보(지도 좌표, 1024 기준). 앞에서부터 빈 곳을 고른다.
const SPOTS = [[150, 440], [905, 405], [588, 392], [280, 392], [765, 372], [905, 540], [62, 470], [440, 342], [590, 480], [985, 330]];
const HOME_TREES = [[40, 330], [520, 300, .8], [980, 470], [270, 470, .9], [600, 700, 1.1], [260, 700, .8]];
const HOME_TREES_WIDE = [[745, 300, .7], [215, 255, .7], [505, 640, .9], [880, 640, .8], [445, 520, .7]];   // 넓은 화면에서 더 심는 나무

export function home(root, nav, p = {}) {
  const v = village(), { name: vName, sky, hills } = villageById(v);
  const d = daily(v); const st = store.state.stickers.filter(s => villageOf(s.zone) === v);   // 스티커는 받은 마을에 붙인다
  const W = stageW(root), k = W / 1024, X = x => Math.round(x * k);
  // 아직 마을에 안 붙인 스티커: 최근 4개까지만 아이가 직접 붙이고, 그보다 오래된 것은 풀밭에 알아서 붙여 둔다.
  // 스티커 자리 s.x, s.y 는 지도 좌표(1024 기준)로 저장한다. 그릴 때 x에 k를 곱하므로 화면 너비가 달라져도 집들과 같은 비율로 따라간다.
  const loose = st.filter(s => s.x == null);
  loose.slice(0, -4).forEach((s, i) => { s.x = 60 + (i * 137) % 900; s.y = 470 + (i * 71) % 60; });
  if (loose.length > 4) store.save();
  const todo = st.filter(s => s.x == null && sync.mine(s));
  const placedHtml = st.filter(s => s.x != null).slice(-60).map((s, i) => `<div class="placed" aria-hidden="true" style="left:${X(s.x)}px;top:${s.y}px;transform:rotate(${(i * 37) % 24 - 12}deg)">${sticker(s.zone, 34)}</div>`).join('');
  const hx = z => X(z.x + 85) - 85;   // 집은 가운데(x+85)를 기준으로 퍼뜨린다
  const houses = ZONES.filter(z => (z.v || 'num') === v).map(z => {
    const n = st.filter(s => s.zone === z.id).length;
    return `<button class="house dim" data-zone="${z.id}" style="left:${hx(z)}px;top:${z.y}px" aria-label="${z.place}. ${z.name} 놀이터${n ? `. 스티커 ${n}개` : ''}">${art.house(z.roof, z.icon)}<span class="lab">${z.label}</span></button>` +
      (n ? `<div class="stk dim" aria-hidden="true" style="left:${hx(z) + 126}px;top:${z.y + 46}px;transform:rotate(12deg)">${sticker(z.id, 32)}<b>${n}</b></div>` : '');
  }).join('');
  const left = d.ids.filter(id => !d.done.includes(id)).length;
  const treeList = (k > 1.25 ? HOME_TREES.concat(HOME_TREES_WIDE) : HOME_TREES).map(([x, y, sc = 1]) => [X(x), y, sc]);
  const road = art.stretch('M155 345 Q270 250 385 285 T625 345 Q760 335 875 295 Q990 430 730 615 Q580 690 450 595', k);
  root.innerHTML = `<div class="scr" style="background:${sky}">
<svg aria-hidden="true" width="${W}" height="768" viewBox="0 0 ${W} 768" style="position:absolute;left:0;top:0" stroke-linecap="round" stroke-linejoin="round">
<circle cx="${X(560)}" cy="70" r="46" fill="${C.HONEY}" stroke="${C.INK}" stroke-width="3"/>
${art.cloud(X(442) - 42, 74)}${k > 1.25 ? art.cloud(X(700), 60, .8) + art.cloud(X(250), 96, .7) : ''}
<path d="${art.stretch('M0 250 Q180 140 400 220 T760 180 Q900 150 1024 220 V768 H0Z', k)}" fill="${hills[0]}"/>
<path d="${art.stretch('M0 470 Q260 360 520 440 T1024 400 V768 H0Z', k)}" fill="${hills[1]}"/>
<path d="${road}" fill="none" stroke="#FFE3B8" stroke-width="30"/>
<path d="${road}" fill="none" stroke="#D9A566" stroke-width="4" stroke-dasharray="2 18"/>
${art.trees(treeList)}
</svg>
<div class="abs dim" style="left:24px;top:20px;display:flex;gap:14px;align-items:center"><button class="round" data-el="town" aria-label="다른 마을로 가기">${art.svgIcon('M12 21V4M12 5h7l2 2.5-2 2.5h-7M12 11H5l-2 2.5L5 16h7')}</button><div class="pill">${vName}</div></div><div class="abs" aria-hidden="true" style="left:34px;top:102px;font:13px system-ui,sans-serif;opacity:.45;pointer-events:none">${appVer()}</div>
<div class="abs dim" style="right:24px;top:20px;display:flex;gap:14px">
<button class="round" data-el="full" hidden aria-label="전체 화면으로 보기">${art.svgIcon('M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5')}</button>
<button class="round" data-el="book" aria-label="스티커북 열기. 스티커 ${store.state.stickers.length}개">${art.svgIcon(art.I.book)}</button>${gateBtn}</div>
${houses}
<div data-el="placed">${placedHtml}</div>
<div class="abs" data-el="bori" style="left:36px;top:556px;pointer-events:none">${art.bori(160)}</div>
<div data-el="say">${bubble(196, 640, 250, '오늘은 어디로<br>놀러 갈까?')}</div>
<div class="daily dim"><div style="display:flex;align-items:baseline;justify-content:space-between"><span style="font-size:22px;color:${C.FOREST}">오늘의 놀이</span><span style="font-size:16px">${left ? `놀이 ${left}개 남았어요` : '오늘 놀이를 다 했어요!'}</span></div>
<div class="row">${d.ids.map(id => { const g = byId(id), done = d.done.includes(id); return `<button data-game="${id}" class="${done ? 'done' : ''}" aria-label="${g.name}${done ? '. 끝냈어요' : ''}">${art.gameIcon(g, 46)}${done ? `<span class="abs" style="right:6px;top:4px;color:${C.FOREST}">${art.svgIcon(art.I.check, 26)}</span>` : ''}</button>`; }).join('')}</div></div>
</div>`;
  // 스티커가 집과 이름표를 가리지 않게: 집 위에 놓인 스티커는 가장 가까운 집 바깥 풀밭으로 밀어낸다(붙일 때도, 예전에 붙인 것을 그릴 때도).
  const homes = [...root.querySelectorAll('.house,.stk')].map(e => ({ l: e.offsetLeft - 30, t: e.offsetTop - 30, r: e.offsetLeft + e.offsetWidth + 30, b: e.offsetTop + e.offsetHeight + 30 }));
  const offHouse = (x, y) => {
    for (let n = 0; n < 4; n++) {
      const o = homes.find(o => x > o.l && x < o.r && y > o.t && y < o.b); if (!o) break;
      const c = [[o.l, y, x - o.l], [o.r, y, o.r - x], [x, o.b, o.b - y]].concat(o.t >= 124 ? [[x, o.t, y - o.t]] : []).filter(q => q[0] >= 34 && q[0] <= W - 34).sort((a, b) => a[2] - b[2])[0];
      if (!c) break; [x, y] = c;
    }
    return [Math.round(x), Math.round(y)];
  };
  root.querySelectorAll('.placed').forEach(e => { const [x, y] = offHouse(parseFloat(e.style.left), parseFloat(e.style.top)); e.style.left = x + 'px'; e.style.top = y + 'px'; });
  if (todo.length) {
    // 스티커 붙이기: 풀밭의 반짝이는 동그라미(붙일 자리)를 누르면 들고 있던 스티커가 날아가 붙는다. 손가락이 가까운 자리를 톡톡 눌러 보여 준다.
    // 그동안 집·오늘의 놀이·위쪽 버튼(.dim)은 흐려지고 눌리지 않는다. 자리 밖 풀밭을 눌러도 그 위치에 붙는다.
    const scr = root.firstElementChild, sayEl = root.querySelector('[data-el="say"]'), placedEl = root.querySelector('[data-el="placed"]');
    const dims = [...scr.querySelectorAll('.dim')];
    scr.classList.add('placing'); dims.forEach(e => { e.inert = true; });
    const placer = document.createElement('button'); placer.className = 'placer'; placer.tabIndex = -1; placer.setAttribute('aria-label', '풀밭을 눌러도 스티커가 붙어요');
    const carry = document.createElement('div'); carry.className = 'carry'; carry.setAttribute('aria-hidden', 'true'); carry.style.cssText = 'left:470px;top:596px';
    const finger = document.createElement('div'); finger.className = 'finger'; finger.setAttribute('aria-hidden', 'true'); finger.innerHTML = FINGER;
    scr.append(placer, carry, finger);
    const CX = 518, CY = 644;   // 들고 있는 스티커의 가운데
    const box = e => ({ l: e.offsetLeft, t: e.offsetTop, r: e.offsetLeft + e.offsetWidth, b: e.offsetTop + e.offsetHeight });
    const solid = [...scr.querySelectorAll('.house,.stk,.daily,[data-el="bori"],.bubble')].map(box).concat([{ l: 450, t: 580, r: 590, b: 716 }, { l: 0, t: 0, r: W, b: 112 }]);
    const hits = (x, y, r, list) => list.some(o => x + r > o.l && x - r < o.r && y + r > o.t && y - r < o.b);
    const blocked = [box(root.querySelector('.daily')), { l: 0, t: 540, r: 590, b: 768 }, { l: 0, t: 0, r: W, b: 112 }];   // 여기를 누르면 붙지 않는다(패널·보리·위쪽 버튼 자리)
    let spots = [];
    function layout() {   // 지금 빈 자리 가운데 5~6곳을 골라 다시 그린다
      spots.forEach(b => b.remove()); spots = [];
      const taken = st.filter(s => s.x != null).map(s => [X(s.x), s.y]).concat(treeList.map(([x, y]) => [x, y + 10]));
      const free = SPOTS.map(([x, y]) => [X(x), y]).filter(([x, y]) => !hits(x, y, 52, solid) && !taken.some(([tx, ty]) => Math.hypot(tx - x, ty - y) < 78));
      const pick = []; for (const q of free) { if (pick.length < 6 && !pick.some(o => Math.hypot(o[0] - q[0], o[1] - q[1]) < 120)) pick.push(q); }
      pick.forEach(([x, y], i) => {
        const b = document.createElement('button'); b.className = 'spot'; b.style.cssText = `left:${x}px;top:${y}px`; b.setAttribute('aria-label', `스티커 붙일 자리 ${i + 1}`);
        b.innerHTML = sticker(todo[0].zone, 52);
        b.addEventListener('click', () => put(x, y)); scr.insertBefore(b, carry); spots.push(b);
      });
      const near = pick.slice().sort((a, b) => Math.hypot(a[0] - CX, a[1] - CY) - Math.hypot(b[0] - CX, b[1] - CY))[0];
      finger.hidden = !near; if (near) finger.style.cssText = `left:${near[0]}px;top:${near[1]}px`;
      carry.innerHTML = sticker(todo[0].zone, 60);
      sayEl.innerHTML = bubble(196, 640, 250, '<span style="font-size:24px">동그라미를 눌러서<br>스티커를 붙여 봐!</span>');
    }
    function put(x, y) {   // (x, y) = 스테이지 좌표
      const s = todo.shift();
      [x, y] = offHouse(x, y);
      s.x = Math.round(Math.min(990, Math.max(34, x / k))); s.y = Math.round(Math.min(734, Math.max(120, y)));
      store.save();
      const el = document.createElement('div'); el.className = 'placed'; el.setAttribute('aria-hidden', 'true'); el.style.cssText = `left:${X(s.x)}px;top:${s.y}px;z-index:7`; el.innerHTML = sticker(s.zone, 34);
      placedEl.appendChild(el);
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!calm && el.animate) el.animate([{ transform: `translate(${CX - X(s.x)}px, ${CY - s.y}px) scale(1.8)` }, { transform: 'scale(1.25)', offset: .8 }, { transform: 'scale(1)' }], { duration: 520, easing: 'ease-in-out' }).onfinish = () => { el.style.zIndex = ''; };
      else { el.classList.add('pop'); el.style.zIndex = ''; }
      if (todo.length) { layout(); return; }
      spots.forEach(b => b.remove()); placer.remove(); carry.remove(); finger.remove();
      scr.classList.remove('placing'); dims.forEach(e => { e.inert = false; });
      sayEl.innerHTML = bubble(196, 640, 250, '예쁘게 붙였네!<br>또 어디로 갈까?'); speak('예쁘게 붙였네!');
    }
    placer.addEventListener('click', ev => {
      if (!(ev.clientX || ev.clientY)) return;
      const r = placer.getBoundingClientRect();
      const x = (ev.clientX - r.left) / r.width * W, y = (ev.clientY - r.top) / r.height * 768;
      if (hits(x, y, 0, blocked)) return;   // 패널·보리 위는 붙일 수 없는 곳: 손가락이 계속 자리를 알려 준다
      put(x, y);
    });
    layout(); if (!p.resized) speak('반짝이는 동그라미를 눌러서 스티커를 붙여 봐!');
  }
  root.querySelectorAll('[data-zone]').forEach(b => b.addEventListener('click', () => nav('stages', { zone: b.dataset.zone })));
  root.querySelectorAll('[data-game]').forEach(b => b.addEventListener('click', () => nav('game', { id: b.dataset.game, daily: true })));
  root.querySelector('[data-el="book"]').addEventListener('click', () => nav('stickers'));
  root.querySelector('[data-el="town"]').addEventListener('click', () => nav('town'));
  const de = document.documentElement, full = root.querySelector('[data-el="full"]');
  const reqFs = de.requestFullscreen || de.webkitRequestFullscreen, exitFs = document.exitFullscreen || document.webkitExitFullscreen;
  if (reqFs && (document.fullscreenEnabled || document.webkitFullscreenEnabled)) {
    full.hidden = false;
    full.addEventListener('click', () => {
      try {
        const on = document.fullscreenElement || document.webkitFullscreenElement;
        const r = on ? exitFs.call(document) : reqFs.call(de);
        if (r && r.catch) r.catch(() => {});
      } catch (e) {}
    });
  }
  gate(root.querySelector('[data-el="gate"]'), () => nav('parent'), () => { root.querySelector('[data-el="say"]').innerHTML = bubble(196, 640, 250, '여기는 어른이<br>꾹 누르는 곳이야!'); });
}

export function stages(root, nav, { zone }) {
  const W = stageW(root), k = W / 1024;
  const z = zoneById(zone), games = GAMES.filter(g => g.zone === zone);
  // 놀이마다 동그라미 하나. 아래 점 5개가 지금 단계를 보여 준다. 누르면 지금 단계로 논다.
  const per = games.length > 3 ? Math.ceil(games.length / 2) : games.length;
  const pos = games.map((_, i) => { const r = Math.floor(i / per), c = i % per, gap = per > 1 ? 700 / (per - 1) : 0; return { x: Math.round((per > 1 ? 162 + (r % 2 ? (per - 1 - c) : c) * gap : 512) * k), y: games.length > 3 ? 215 + r * 225 : 320 }; });
  let firstNow = true;
  const html = games.map((g, i) => {
    const cur = store.game(g.id).stage, soon = g.comingSoon, played = store.game(g.id).rounds > 0;
    const pulse = !soon && !played && firstNow ? (firstNow = false, ' pulse') : '';
    const dots = soon || g.free ? '' : `<span class="st" aria-hidden="true">${[1, 2, 3, 4, 5].map(n => `<i class="${n <= cur ? 'on' : ''}"></i>`).join('')}</span>`;
    return `<button class="node big ${soon ? 'lock' : played ? 'done' : 'now'}${pulse}" ${soon ? 'disabled' : ''} data-game="${g.id}" style="left:${pos[i].x - 62}px;top:${pos[i].y - 62}px" aria-label="${g.name}${soon ? '. 곧 열려요' : g.free ? '. 자유 놀이' : `. 지금 ${cur}단계`}">${art.gameIcon(g, 72)}${dots}<span class="s">${g.name}</span></button>`;
  }).join('');
  root.innerHTML = `<div class="scr" style="background:#FFE9A8">
<svg aria-hidden="true" width="${W}" height="768" viewBox="0 0 ${W} 768" style="position:absolute;left:0;top:0"><path d="${art.stretch('M0 600 Q300 540 600 590 T1024 570 V768 H0Z', k)}" fill="#8CC66B"/>
<polyline points="${pos.map(p => `${p.x},${p.y}`).join(' ')}" fill="none" stroke="#fff" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/>
<polyline points="${pos.map(p => `${p.x},${p.y}`).join(' ')}" fill="none" stroke="#D9A566" stroke-width="4" stroke-dasharray="2 18" stroke-linecap="round"/></svg>
<div class="abs" style="left:24px;top:20px;display:flex;gap:16px;align-items:center"><button class="round" data-el="home" aria-label="마을로 돌아가기">${art.svgIcon(art.I.home)}</button><div class="pill">${z.place}</div></div>
${html}
<div class="abs" style="left:36px;top:590px;pointer-events:none">${art.bori(130)}</div>
${bubble(176, 640, 330, games.some(g => !g.comingSoon) ? '반짝이는 동그라미를 눌러 봐!' : '여기는 지금 만들고 있어. 곧 열려요!')}
<div class="abs" style="right:40px;top:612px" aria-hidden="true">${art.bird(110)}</div>
</div>`;
  root.querySelector('[data-el="home"]').addEventListener('click', () => nav('home'));
  root.querySelectorAll('.node:not([disabled])').forEach(b => b.addEventListener('click', () => {
    nav('game', { id: b.dataset.game, zone });
  }));
}

export function reward(root, nav, { game, dailyRun }) {
  const z = zoneById(game.zone), st = store.state.stickers, recent = st.slice(-5);
  const d = daily(villageOf(game.zone)), nextId = dailyRun ? d.ids.find(id => !d.done.includes(id)) : null;
  const slots = Array.from({ length: 5 }, (_, i) => { const s = recent[i], last = s && i === recent.length - 1; return `<div style="width:84px;height:84px;border-radius:50%;border:4px ${s ? 'solid' : 'dashed'} ${last ? C.HONEY : C.PAPER};background:${s ? '#fff' : 'transparent'};display:flex;align-items:center;justify-content:center">${s ? sticker(s.zone, 52) : ''}</div>`; }).join('');
  const conf = [[90, 110, C.HONEY], [930, 150, C.HONEY], [250, 60, C.HONEY], [180, 250, C.SKY], [880, 300, C.SKY], [700, 130, C.SKY], [60, 380, C.SKY], [330, 150, C.APRI], [760, 250, C.APRI], [950, 400, C.APRI], [640, 60, C.APRI], [800, 60, C.HONEY],
    [-60, 200, C.APRI], [-150, 90, C.SKY], [-250, 300, C.HONEY], [-110, 440, C.HONEY], [-290, 150, C.APRI], [-220, 500, C.SKY], [1090, 220, C.HONEY], [1180, 80, C.APRI], [1270, 320, C.SKY], [1130, 460, C.SKY], [1310, 170, C.HONEY], [1240, 520, C.APRI]];
  let d0 = 'M640 300'; for (let i = 1; i <= 16; i++) { const a0 = 2 * Math.PI * (i - .5) / 16, a1 = 2 * Math.PI * i / 16; d0 += ` Q${512 + 144 * Math.cos(a0)} ${300 + 144 * Math.sin(a0)} ${512 + 128 * Math.cos(a1)} ${300 + 128 * Math.sin(a1)}`; }
  root.innerHTML = `<div class="scr" style="background:${C.FOREST};color:${C.PAPER}"><div class="col">
<svg aria-hidden="true" class="wide" width="1700" height="768" viewBox="-338 0 1700 768">
${conf.map(([x, y, c], i) => i % 3 === 0 ? `<rect x="${x}" y="${y}" width="24" height="24" rx="4" fill="${c}" transform="rotate(${i * 17} ${x + 12} ${y + 12})"/>` : i % 3 === 1 ? `<circle cx="${x}" cy="${y}" r="12" fill="${c}"/>` : `<path d="M${x} ${y} l16 28 h-32Z" fill="${c}"/>`).join('')}
${art.hill('M0 640 Q300 580 600 630 T1024 610', '#256B4C')}
<path d="${d0}Z" fill="#fff" stroke="${C.INK}" stroke-width="4"/><circle cx="512" cy="300" r="104" fill="#FFE9A8" stroke="${C.INK}" stroke-width="3" stroke-dasharray="2 10" stroke-linecap="round"/></svg>
<div class="abs pop" style="left:432px;top:220px">${sticker(z.id, 160)}</div>
<h1 class="abs" style="left:0;top:28px;width:1024px;margin:0;text-align:center;font-size:76px;font-weight:400;line-height:1.1">참 잘했어!</h1>
<p class="abs" style="left:0;top:456px;width:1024px;margin:0;text-align:center;font-size:32px;color:#FFE9A8">${z.place} 스티커를 받았어. 우리 마을에 붙이러 가자!</p>
<div class="abs" style="left:0;top:514px;width:1024px;display:flex;justify-content:center;gap:16px" role="img" aria-label="모은 스티커 ${st.length}개">${slots}</div>
<div class="abs" style="left:16px;top:520px;pointer-events:none">${art.bori(190)}</div><div class="abs" style="right:40px;top:560px" aria-hidden="true">${art.bird(120)}</div>
<div class="abs" style="left:0;top:644px;width:1024px;display:flex;justify-content:center;gap:20px">
${nextId ? `<button class="btn honey go" style="height:84px;font-size:32px" data-el="next">다음 놀이 ${art.svgIcon(art.I.arrow, 30)}</button>` : `<button class="btn honey go" style="height:84px;font-size:32px" data-el="home">마을에 붙이러 가기 ${art.svgIcon(art.I.arrow, 30)}</button>`}
<button class="btn paper" style="height:84px;font-size:32px" data-el="again">한 번 더</button></div>
</div></div>`;
  speak('참 잘했어! 스티커를 받았어.');
  const on = (k, f) => root.querySelector(`[data-el="${k}"]`)?.addEventListener('click', f);
  on('home', () => nav('home')); on('again', () => nav('game', { id: game.id, daily: dailyRun }));
  on('next', () => nav('game', { id: nextId, daily: true }));
}

export function stickers(root, nav) {
  const st = store.state.stickers;
  root.innerHTML = `<div class="scr" style="background:${C.PAPER}">
<div class="abs" style="left:24px;top:20px;display:flex;gap:16px;align-items:center"><button class="round" data-el="home" aria-label="마을로 돌아가기">${art.svgIcon(art.I.home)}</button><div class="pill">스티커북 · ${st.length}개</div></div>
<div class="abs sgrid" style="left:0;right:0;top:110px;max-height:640px;overflow:auto">${st.length ? st.slice(-40).map(s => `<div class="stk" style="position:relative;width:88px;height:88px" title="${zoneById(s.zone).place}">${sticker(s.zone, 56)}</div>`).join('') : ''}</div>
${st.length ? '' : `<div class="col" style="pointer-events:none"><div class="abs" style="left:412px;top:250px">${art.bird(200)}</div>${bubble(312, 480, 400, '놀이를 한 판 끝내면 삐요가 스티커를 물어다 줘!')}</div>`}
</div>`;
  root.querySelector('[data-el="home"]').addEventListener('click', () => nav('home'));
}

export function bye(root, nav) {
  root.innerHTML = `<div class="scr" style="background:#3A4B7A;color:${C.PAPER}">
<div class="col">${art.wide(`<circle cx="800" cy="150" r="70" fill="#FFE9A8"/><circle cx="770" cy="135" r="62" fill="#3A4B7A"/><g fill="#FFE9A8"><circle cx="150" cy="120" r="5"/><circle cx="320" cy="210" r="4"/><circle cx="560" cy="90" r="5"/><circle cx="930" cy="330" r="4"/><circle cx="80" cy="300" r="4"/><circle cx="-70" cy="150" r="5"/><circle cx="-180" cy="380" r="4"/><circle cx="-270" cy="210" r="5"/><circle cx="-120" cy="480" r="4"/><circle cx="1100" cy="180" r="4"/><circle cx="1210" cy="400" r="5"/><circle cx="1300" cy="250" r="4"/><circle cx="1150" cy="500" r="4"/></g>${art.hill('M0 600 Q300 540 600 590 T1024 570', '#256B4C')}`)}
<h1 class="abs" style="left:0;top:150px;width:1024px;margin:0;text-align:center;font-size:72px;font-weight:400">오늘은 여기까지!</h1>
<p class="abs" style="left:0;top:260px;width:1024px;margin:0;text-align:center;font-size:34px;color:#FFE9A8">많이 놀았으니 눈도 쉬어야 해.<br>내일 또 만나자!</p>
<div class="abs" style="left:422px;top:400px">${art.bori(180)}</div></div>
<div class="abs" style="right:24px;top:20px;color:${C.INK}">${gateBtn}</div>
<p class="abs" style="right:110px;top:40px;margin:0;font-size:18px;font-family:system-ui,sans-serif">보호자: 자물쇠를 3초 동안 꾹 누르세요</p></div>`;
  speak('오늘은 여기까지! 내일 또 만나자.');
  gate(root.querySelector('[data-el="gate"]'), () => nav('parent'));
}

export function parent(root, nav) {
  const s = store.state.settings, rdy = ready().filter(g => villageOf(g.zone) !== 'eng');   // 레벨은 숫자숲·글자뜰로만 센다. 영어섬은 읽기 기록이 따로 보여 준다
  const rows = GAMES.map(g => { const d = store.game(g.id); return `<tr><td>${zoneById(g.zone).name}</td><td>${g.name}</td><td>${g.comingSoon ? '준비 중' : g.free ? '자유 놀이 (단계 없음)' : `<div class="seg" role="group" aria-label="${g.name} 단계">${[1, 2, 3, 4, 5].map(i => `<button data-stage="${i}" data-game="${g.id}" aria-label="${i}단계" aria-pressed="${i === d.stage}" style="height:52px">${i}</button>`).join('')}</div>`}</td><td>${g.comingSoon ? '–' : d.rounds + '판'}</td></tr>`; }).join('');
  const min = Math.floor(store.playedSec() / 60);
  root.innerHTML = `<div class="scr parent" style="font-family:'Apple SD Gothic Neo','Malgun Gothic','Noto Sans KR',system-ui,sans-serif">
<div style="display:flex;align-items:center;justify-content:space-between"><h1>보호자 화면 <small style="font-size:16px;opacity:.6;font-family:system-ui,sans-serif">${appVer()}</small></h1><button class="btn" data-el="home" style="height:64px;font-size:22px">${art.svgIcon(art.I.back, 26)} 마을로 돌아가기</button></div>
<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px">
<div class="card"><h2>지금 레벨</h2><div style="font-size:28px" data-el="level">${store.level(rdy.map(g => g.id))}</div><div style="font-size:16px;color:#6B5546">씨앗 → 새싹 → 나무 → 숲</div></div>
<div class="card"><h2>오늘 놀이 시간</h2><div style="font-size:28px">${min}분 <span style="font-size:20px;color:#6B5546">/ ${s.limit}분</span></div></div>
<div class="card"><h2>모은 스티커</h2><div style="font-size:28px">${store.state.stickers.length}개</div></div></div>
<div class="card" style="flex:1;min-height:0;overflow:auto">${report()}<h2>놀이별 단계 <span style="font-size:15px;color:#6B5546">숫자를 누르면 그 단계부터 시작하고, 그 뒤에는 저절로 오르내려요</span></h2><table><thead><tr><th>놀이터</th><th>놀이</th><th>지금 단계</th><th>끝낸 판</th></tr></thead><tbody>${rows}</tbody></table></div>
<div class="card" style="display:flex;align-items:center;gap:18px;padding-top:10px;padding-bottom:10px"><h2 style="margin:0;white-space:nowrap">글자뜰 낱자 묶음</h2><div class="seg" role="group" aria-label="글자뜰 낱자 묶음">${[1, 2, 3, 4, 5].map(b => `<button data-bundle="${b}" aria-pressed="${(store.state.han.bundle || 1) === b}" style="height:52px">${b}</button>`).join('')}</div><div style="font-size:15px;color:#6B5546;line-height:1.35">지금 묶음까지의 낱자: ${BUNDLES.slice(1, (store.state.han.bundle || 1) + 1).map(x => x.c + x.v).join(' ')}<br>${PER_BUNDLE}판을 끝내면 다음 묶음이 열려요. 같은 놀이는 ${PER_GAME}판까지만 세요 (지금 ${store.state.han.n || 0}판)</div></div>
<div style="display:grid;grid-template-columns:1.5fr .7fr 1.1fr 1.1fr;gap:16px">
<div class="card"><h2>하루 놀이 시간</h2><div class="seg" role="group" aria-label="하루 놀이 시간">${[10, 15, 20, 30].map(m => `<button data-limit="${m}" aria-pressed="${s.limit === m}">${m}분</button>`).join('')}</div></div>
<div class="card"><h2>이 기기 목소리</h2><button class="tog" data-el="voice" aria-pressed="${s.voice}">${s.voice ? '켜짐' : '꺼짐'}</button></div>
<div class="card"><h2>기기 잇기</h2><button class="tog" data-el="link">${sync.linked() ? '연결 보기' : '연결하기'}</button><div style="font-size:14px;color:#6B5546;line-height:1.3;margin-top:4px">${linkText()}</div></div>
<div class="card"><h2>기록</h2><button class="tog" data-el="reset">${parent.armed ? '정말 지울까요?' : '모두 지우기'}</button>${parent.armed ? `<div style="font-size:14px;color:#6B5546;line-height:1.3;margin-top:4px">${sync.linked() ? '연결된 모든 기기의 기록이 지워져요. ' : ''}지우려면 한 번 더 누르세요</div>` : parent.note ? `<div role="status" style="font-size:14px;color:#6B5546;line-height:1.3;margin-top:4px">${parent.note}</div>` : ''}</div></div>
</div>`;
  const re = () => parent(root, nav);
  root.querySelector('[data-el="home"]').addEventListener('click', () => { parent.armed = false; if (!parent.busy) parent.note = ''; nav('home'); });
  root.querySelectorAll('[data-limit]').forEach(b => b.addEventListener('click', () => { s.limit = +b.dataset.limit; store.save(); re(); }));
  root.querySelectorAll('[data-bundle]').forEach(b => b.addEventListener('click', () => { store.state.han.probed = true; setBundle(+b.dataset.bundle); re(); }));
  root.querySelector('[data-el="voice"]').addEventListener('click', () => { s.voice = !s.voice; store.save(); re(); });
  // 단계 고르기: 표를 내려 둔 자리가 처음으로 돌아가지 않게 화면을 다시 그리지 않고 바뀐 것만 고친다
  root.querySelectorAll('[data-stage]').forEach(b => b.addEventListener('click', () => {
    store.setStage(b.dataset.game, +b.dataset.stage);
    b.parentElement.querySelectorAll('[data-stage]').forEach(x => x.setAttribute('aria-pressed', x === b));
    root.querySelector('[data-el="level"]').textContent = store.level(rdy.map(g => g.id));
  }));
  root.querySelector('[data-el="link"]').addEventListener('click', () => { parent.armed = false; nav('link'); });
  root.querySelector('[data-el="reset"]').addEventListener('click', () => { 
    if (parent.busy) return;
    if (!parent.armed) { parent.armed = true; parent.note = ''; re(); return; }
    // 연결돼 있으면 서버에서 지워진 것을 확인한 뒤에 이 기기도 지운다
    parent.armed = false; parent.busy = true; parent.note = '지우고 있어요…'; re(); const here = root.firstElementChild;
    sync.reset().then(err => { parent.busy = false; parent.note = err ? `지우지 못했어요. ${WHY[err] || WHY.server}` : '모두 지웠어요.'; if (here.isConnected) re(); });
  });
}
