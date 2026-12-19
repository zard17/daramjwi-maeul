// 조각 맞추기 — 점선 그림판의 반짝이는 빈칸에 꼭 맞는 조각을 쟁반에서 눌러 끼운다. 빈칸을 다 채우면 한 문제 끝.
// 단계: 1) 빈칸 2개, 동그라미·세모·네모 조각 3개  2) 빈칸 3~4개, 긴 네모·반원 추가  3) 크기만 다른 같은 모양 조각이 섞임
//       4) 쟁반 조각이 돌아가 있음 + 방해 조각  5) 조각 두 개(짝)를 붙여야 한 칸이 됨 (세모 둘 = 네모)
// 쟁반(오른쪽 기둥, 두 줄)의 조각과 그림판의 빈칸은 늘 같은 배율로 그린다: 조각이 눈에 보이는 크기 그대로 빈칸에 들어간다.
// 조각은 { t: circle|rect|tri|rtri|semi, w, h } 이고, 도형 한가운데가 원점이다. 그림은 겹치지 않는 조각들로 이루어진다.
import * as art from '../art.js';
import { h, josa } from '../ui.js';
const { C } = art;

// --- 조각 ---
const mk = (t, w, hh) => ({ t, w, h: t === 'semi' ? w / 2 : t === 'circle' || t === 'rtri' ? w : hh });
const at = (pc, x, y, c, r = 0, o) => ({ ...pc, x, y, c, r, ...o });
const ci = (d, x, y, c, o) => at(mk('circle', d), x, y, c, 0, o);
const re = (w, hh, x, y, c, o) => at(mk('rect', w, hh), x, y, c, 0, o);
const tr = (w, hh, x, y, c, r, o) => at(mk('tri', w, hh), x, y, c, r, o);       // 이등변 세모, 꼭짓점이 위
const rt = (a, x, y, c, r, o) => at(mk('rtri', a), x, y, c, r, o);             // 직각 세모, 직각이 왼쪽 아래
const se = (d, x, y, c, r, o) => at(mk('semi', d), x, y, c, r, o);             // 반원, 둥근 쪽이 위

const key = p => p.t === 'rect' ? `rect${Math.max(p.w, p.h)}x${Math.min(p.w, p.h)}` : p.t === 'tri' ? `tri${p.w}x${p.h}` : p.t + p.w;
const cls = p => p.t === 'rect' ? (p.w === p.h ? 'sq' : 'rect') : p.t === 'rtri' ? 'tri' : p.t;
const broad = p => (cls(p) === 'sq' || cls(p) === 'rect' ? 'quad' : cls(p));
const dims = p => p.t === 'rect' ? [Math.max(p.w, p.h), Math.min(p.w, p.h)] : p.t === 'tri' ? [p.w, p.h] : [p.w];
// 같은 모양인데 크기 차이가 작아 헷갈리는 사이 (똑같은 것도 포함)
const near = (a, b) => a.t === b.t && dims(a).every((v, i) => Math.max(v / dims(b)[i], dims(b)[i] / v) < 1.35);
const NAMES = { circle: '동그라미', semi: '반원', tri: '세모', sq: '네모', rect: '긴 네모' };
const period = p => p.t === 'circle' ? 0 : p.t === 'rect' ? (p.w === p.h ? 90 : 180) : 360;   // 몇 도 돌리면 같은 모습인가

function shapeEl(p, attr = '') {
  const { t, w, h: hh } = p;
  if (t === 'circle') return `<circle r="${w / 2}" ${attr}/>`;
  if (t === 'rect') return `<rect x="${-w / 2}" y="${-hh / 2}" width="${w}" height="${hh}" rx="3" ${attr}/>`;
  if (t === 'tri') return `<path d="M0 ${-hh / 2} L${w / 2} ${hh / 2} L${-w / 2} ${hh / 2}Z" ${attr}/>`;
  if (t === 'rtri') return `<path d="M${-w / 2} ${-w / 2} L${w / 2} ${w / 2} L${-w / 2} ${w / 2}Z" ${attr}/>`;
  return `<path d="M${-w / 2} ${w / 4} A${w / 2} ${w / 2} 0 0 1 ${w / 2} ${w / 4}Z" ${attr}/>`;
}
function outline(p) {
  const { t, w, h: hh } = p, arc = (a0, a1, cy) => Array.from({ length: 13 }, (_, i) => { const a = (a0 + (a1 - a0) * i / 12) * Math.PI / 180; return [Math.cos(a) * w / 2, cy + Math.sin(a) * w / 2]; });
  if (t === 'circle') return arc(0, 330, 0);
  if (t === 'semi') return arc(180, 360, w / 4);
  if (t === 'rect') return [[-w / 2, -hh / 2], [w / 2, -hh / 2], [w / 2, hh / 2], [-w / 2, hh / 2]];
  if (t === 'tri') return [[0, -hh / 2], [w / 2, hh / 2], [-w / 2, hh / 2]];
  return [[-w / 2, -w / 2], [w / 2, w / 2], [-w / 2, w / 2]];
}
const turn = ([x, y], deg) => { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c]; };
function extent(p, rot = 0) {   // 돌린 조각을 담는 (가운데 맞춘) 상자의 너비·높이
  const pts = outline(p).map(q => turn(q, rot));
  return [2 * Math.max(...pts.map(q => Math.abs(q[0]))), 2 * Math.max(...pts.map(q => Math.abs(q[1])))];
}

// --- 조각 짝 (5단계) ---
function splitOf(p, rng) {   // 한 칸을 똑같은 두 조각으로 가르기. 못 가르면 null
  let ps = null;
  if (p.t === 'circle') ps = [mk('semi', p.w), mk('semi', p.w)];
  else if (p.t === 'tri' && p.w === 2 * p.h) ps = [mk('rtri', p.h), mk('rtri', p.h)];
  else if (p.t === 'rect' && p.w === p.h) ps = rng() < 0.6 ? [mk('rtri', p.w), mk('rtri', p.w)] : [mk('rect', p.w, p.h / 2), mk('rect', p.w, p.h / 2)];
  else if (p.t === 'rect') ps = p.w >= p.h ? [mk('rect', p.w / 2, p.h), mk('rect', p.w / 2, p.h)] : [mk('rect', p.w, p.h / 2), mk('rect', p.w, p.h / 2)];
  return ps && ps.every(q => Math.min(q.w, q.h) >= 30 && Number.isInteger(q.w) && Number.isInteger(q.h * 2)) ? ps : null;
}
function makes(ps) {   // 이 조각(들)으로 딱 채울 수 있는 칸의 key 목록
  if (ps.length === 1) return [key(ps[0])];
  const [a, b] = ps; if (key(a) !== key(b)) return [];
  if (a.t === 'semi') return ['circle' + a.w];
  if (a.t === 'rtri') return [key(mk('rect', a.w, a.w)), `tri${2 * a.w}x${a.w}`];
  if (a.t === 'rect') return [...new Set([key(mk('rect', 2 * a.w, a.h)), key(mk('rect', a.w, 2 * a.h))])];
  return [];
}
function layout(part, ps) {   // 칸 안에서 각 조각이 놓일 자리 (칸 좌표계: dx, dy, 회전)
  const a = ps[0];
  if (ps.length === 1) return [{ dx: 0, dy: 0, r: a.t === 'rect' && a.w !== part.w ? 90 : 0 }];
  if (a.t === 'semi') return [{ dx: 0, dy: -part.w / 4, r: 0 }, { dx: 0, dy: part.w / 4, r: 180 }];
  if (a.t === 'rtri') return part.t === 'rect' ? [{ dx: 0, dy: 0, r: 0 }, { dx: 0, dy: 0, r: 180 }] : [{ dx: -part.w / 4, dy: 0, r: 270 }, { dx: part.w / 4, dy: 0, r: 0 }];
  if (a.w === part.w && 2 * a.h === part.h) return [{ dx: 0, dy: -part.h / 4, r: 0 }, { dx: 0, dy: part.h / 4, r: 0 }];
  if (2 * a.w === part.w && a.h === part.h) return [{ dx: -part.w / 4, dy: 0, r: 0 }, { dx: part.w / 4, dy: 0, r: 0 }];
  if (a.h === part.w && 2 * a.w === part.h) return [{ dx: 0, dy: -part.h / 4, r: 90 }, { dx: 0, dy: part.h / 4, r: 90 }];
  return [{ dx: -part.w / 4, dy: 0, r: 90 }, { dx: part.w / 4, dy: 0, r: 90 }];
}

// --- 그림들. 좌표는 그림 한가운데 기준(그림판에 자동으로 가운데 맞춤). deco는 빈칸이 되지 않는 조각, top은 조각 위에 얹는 장식 ---
const D = { deco: 1 };
const star = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" stroke-width="${3 / s}">${art.shapeInner('star', C.HONEY)}</g>`;
const PICS = [
  { id: 'house', name: '집', under: `<path d="M-265 120 H285"/>`, parts: [
    ci(70, -205, -95, C.HONEY), re(120, 120, 0, 60, C.APRI, { top: `<path d="M-18 60 V24 a18 18 0 0 1 36 0 V60Z" fill="${C.WOOD}"/><circle cx="8" cy="34" r="3" fill="${C.INK}" stroke="none"/>` }),
    tr(150, 75, 0, -37.5, C.BERRY), re(50, 90, 205, 75, C.WOOD), ci(110, 205, -25, C.LEAF)] },
  { id: 'boat', name: '배', under: `<path d="M-270 134 ${'q15 -12 30 0 t30 0 '.repeat(9)}" stroke="${C.SKY}" stroke-width="6"/>`, parts: [
    ci(70, -215, -95, C.HONEY), re(12, 150, 0, 0, C.WOOD, D), rt(110, 61, 10, C.BERRY, 0), rt(75, -43.5, 27.5, C.APRI, 270),
    re(150, 50, 0, 100, C.WOOD), rt(50, -100, 100, C.WOOD, 180), rt(50, 100, 100, C.WOOD, 90)] },
  { id: 'fish', name: '물고기', under: '', parts: [
    ci(56, -195, -60, C.SKY), ci(34, -228, -118, C.SKY, D), se(100, -30, -100, C.BERRY), tr(60, 50, -30, 100, C.BERRY, 180),
    ci(150, -30, 0, C.HONEY, { top: `<circle cx="-42" cy="-18" r="10" fill="#fff"/><circle cx="-44" cy="-18" r="4.5" fill="${C.INK}" stroke="none"/><path d="M-66 16 q10 10 22 2"/>` }),
    tr(120, 60, 75, 0, C.BERRY, 270)] },
  { id: 'rocket', name: '로켓', under: star(150, -150, 0.4) + star(190, 20, 0.3) + star(-150, 70, 0.3), parts: [
    ci(84, -200, -95, C.HONEY), tr(100, 80, 0, -130, C.BERRY), re(100, 150, 0, -15, C.SKY, { top: `<circle cx="0" cy="-25" r="24" fill="#fff"/>` }),
    rt(56, -78, 32, C.BERRY, 270), rt(56, 78, 32, C.BERRY, 0), se(100, 0, 85, C.HONEY, 180)] },
  { id: 'tree', name: '나무', under: `<path d="M-250 155 H270"/>`, parts: [
    ci(70, -190, -105, C.HONEY), tr(80, 56, 0, -137, C.FOREST), tr(110, 78, 0, -70, C.LEAF), tr(150, 106, 0, 22, C.FOREST),
    re(50, 80, 0, 115, C.WOOD), se(110, 185, 127.5, C.LEAF), ci(50, -165, 130, C.BERRY)] },
  { id: 'train', name: '기차', under: `<path d="M-290 117 H190 M10 44 H40"/>`, parts: [
    ci(80, -190, -112, '#fff'), re(30, 44, -190, -32, C.BERRY, D), rt(50, -245, 35, C.HONEY, 270), re(130, 70, -155, 25, C.LEAF),
    re(100, 100, -40, 10, C.BERRY, { top: `<rect x="-26" y="-34" width="44" height="36" rx="6" fill="#fff"/>` }), re(130, 70, 105, 25, C.SKY), se(110, 105, -37.5, C.WOOD),
    ...[-185, -125, -40, 70, 140].map(x => ci(56, x, 88, '#8A6A52'))] },
  { id: 'castle', name: '성', under: `<path d="M-185 120 H185"/>${[-55, -11, 33].map(x => `<rect x="${x}" y="-6" width="22" height="16" fill="${C.APRI}"/>`).join('')}${[-100, 100].map(x => `<path d="M${x} -110 V-142 l24 9 l-24 9" fill="${C.HONEY}"/>`).join('')}`, parts: [
    ci(70, 0, -90, C.HONEY), ...[-100, 100].map(x => re(90, 150, x, 45, C.SKY, { top: `<rect x="-11" y="-42" width="22" height="34" rx="11" fill="#fff"/>` })),
    re(110, 110, 0, 65, C.APRI, { top: `<path d="M-22 55 V23 a22 22 0 0 1 44 0 V55Z" fill="${C.WOOD}"/>` }), tr(110, 80, -100, -70, C.BERRY), tr(110, 80, 100, -70, C.BERRY)] },
];
const canBlank = p => !p.deco && Math.min(p.w, p.h) >= 50 && Math.max(p.w, p.h) <= 150;
const even = v => 2 * Math.round(v / 2);
function generic(c, m) {   // 방해 조각: 모양 종류 c, 기준 크기 m
  return c === 'circle' ? mk('circle', m) : c === 'semi' ? mk('semi', m + 10) : c === 'tri' ? mk('tri', m, even(m * 0.8)) : c === 'sq' ? mk('rect', m - 10, m - 10) : mk('rect', m + 30, even((m + 30) * 0.44));
}
function pickBlanks(parts, rng, k, ok) {
  const out = [];
  for (const i of rng.shuffle(parts.map((_, j) => j))) { if (out.length < k && out.every(j => ok(parts[j], parts[i])) && ok(parts[i], parts[i], true)) out.push(i); }
  return out;
}
function variants(src, pieces, rng) {   // 모양은 같고 크기만 다른 조각 (다른 쟁반 조각과 헷갈리지 않는 것만)
  return rng.shuffle([0.6, 1.55]).map(f => ({ ...mk(src.t, even(src.w * f), even(src.h * f)), r: src.r, c: src.c }))
    .filter(v => Math.max(v.w, v.h) <= 150 && Math.min(v.w, v.h) >= 28 && !pieces.some(q => near(q, v)));
}

function build(pic, stage, rng) {
  const parts = pic.parts.map(p => ({ ...p })), free = parts.filter(canBlank);
  const single = i => ({ ps: [{ t: parts[i].t, w: parts[i].w, h: parts[i].h, r: parts[i].r, c: parts[i].c }] });
  const pal = [...new Set(parts.filter(p => !p.deco && p.c !== '#fff').map(p => p.c))];   // 방해 조각도 그림에 쓰인 색으로 (색만 보고 고르지 못하게)
  const extra = pc => ({ ps: [{ r: 0, c: rng.pick(pal), ...pc }] });
  let blanks, tray;
  if (stage === 5) {
    const cand = rng.shuffle(parts.map((p, i) => i).filter(i => !parts[i].deco && Math.max(parts[i].w, parts[i].h) <= 150 && splitOf(parts[i], rng)));
    if (cand.length < 2) return null;
    blanks = cand.slice(0, 2);
    tray = blanks.map(i => ({ ps: splitOf(parts[i], rng).map(q => ({ ...q, r: 0, c: parts[i].c })) }));
    const keys = blanks.map(i => key(parts[i])), sig = ps => ps.map(q => q.t).sort().join();
    const nearPair = (a, b) => sig(a) === sig(b) && [0, 1].every(j => near([...a].sort((x, y) => x.t < y.t ? -1 : 1)[j], [...b].sort((x, y) => x.t < y.t ? -1 : 1)[j]));
    const pool = [];
    for (const i of blanks) {
      const m = Math.min(parts[i].w, parts[i].h), s = even(m * 0.6);
      const R = v => mk('rtri', v), S = v => mk('semi', v), H = v => mk('rect', v, v / 2);
      pool.push([R(m), R(m)], [S(m), S(m)], [H(m), H(m)], [R(s), R(s)], [S(s), S(s)], [R(m), S(m)], [H(m), R(m)], [S(m), H(m)]);
    }
    for (const ps of rng.shuffle(pool)) {
      if (tray.length >= 4) break;
      if (ps.some(q => Math.min(q.w, q.h) < 28 || Math.max(q.w, q.h) > 150)) continue;
      if (makes(ps).some(k => keys.includes(k)) || tray.some(it => nearPair(it.ps, ps))) continue;
      const c = rng.pick(pal); tray.push({ ps: ps.map(q => ({ ...q, r: 0, c })) });
    }
    if (tray.length < 4) return null;
  } else {
    if (stage === 1) blanks = pickBlanks(parts, rng, 2, (a, b, self) => canBlank(b) && cls(b) !== 'semi' && (self || broad(a) !== broad(b)));
    else if (stage === 2) blanks = pickBlanks(parts, rng, rng.int(3, 4), (a, b, self) => canBlank(b) && (self || key(a) === key(b) || cls(a) !== cls(b)));
    else blanks = pickBlanks(parts, rng, 3, (a, b, self) => canBlank(b) && (self || key(a) === key(b) || !near(a, b)));
    if (blanks.length < (stage === 1 ? 2 : 3)) return null;
    tray = blanks.map(single);
    const bp = blanks.map(i => parts[i]), pieces = () => tray.map(it => it.ps[0]);
    const m = Math.min(110, Math.max(70, 10 * Math.round(bp.reduce((s, p) => s + Math.max(p.w, p.h), 0) / bp.length / 10)));
    const other = list => { for (const c of rng.shuffle(list)) { const g = generic(c, m); if (!pieces().some(q => near(q, g))) { tray.push(extra(g)); return true; } } return false; };
    const unused = ['circle', 'semi', 'tri', 'sq', 'rect'].filter(c => !bp.some(p => cls(p) === c));
    if (stage === 1) { if (!other(['circle', 'tri', 'sq'].filter(c => !bp.some(p => broad(p) === (c === 'sq' ? 'quad' : c))))) return null; }
    else if (stage === 2) { if (!other(unused)) return null; }
    else {
      const want = stage === 3 ? 2 : 1; let got = 0;
      for (const src of rng.shuffle(bp)) { if (got >= want) break; const v = variants(src, pieces(), rng)[0]; if (v) { tray.push({ ps: [v] }); got++; } }
      if (!got) return null;
      if (stage === 4) {
        other(unused);
        for (const it of tray) {   // 쟁반에서는 돌려 놓는다. 같은 모양 빈칸 어느 것과도 방향이 같지 않게
          const q = it.ps[0], per = period(q); if (!per) continue;
          const turns = (q.t === 'rect' ? (q.w === q.h ? [45] : [90, 45, 135]) : [90, 180, 270]).filter(d => !bp.some(b => key(b) === key(q) && (q.r + d - b.r) % per === 0));
          q.r += rng.pick(turns.length ? turns : [per === 90 ? 45 : 90]);
        }
      }
    }
  }
  tray.forEach(it => { it.makes = makes(it.ps); });
  if (!blanks.every(i => tray.some(it => it.makes.includes(key(parts[i]))))) return null;
  blanks.forEach(i => { parts[i].blank = 1; });
  return { pic: pic.id, name: pic.name, stage, under: pic.under, parts, blanks, tray: rng.shuffle(tray) };
}

const BOARD = { x: 14, y: 118, w: 584, h: 414 }, BX = BOARD.x + BOARD.w / 2, BY = 325;   // 그림판(왼쪽)과 그 한가운데
const TRAY = { x: 612, y: 118, w: 400, h: 628, pad: 14, gap: 16 };                       // 쟁반(오른쪽 기둥): 조각 버튼을 두 줄로 놓는다

export default {
  id: 'shape', zone: 'shape', name: '조각 맞추기', icon: 'tangram',
  key: p => p.pic,   // 한 판(문제 5개)에 같은 그림이 두 번 나오지 않게 (그림은 7가지)
  generate(stage, rng) {
    for (let t = 0; t < 6; t++) for (const pic of rng.shuffle(PICS)) { const p = build(pic, stage, rng); if (p) return p; }
    return build(PICS[0], 1, rng);
  },
  mount(el, p, api) {
    const timers = []; let dead = false, cur = 0, busy = false, glow = [], tried = new Set();
    const later = (fn, ms) => timers.push(setTimeout(() => { if (!dead) fn(); }, ms));
    const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const anim = (node, frames, opt) => (calm || !node.animate ? null : node.animate(frames, opt));
    // 그림을 그림판 가운데로
    const box = p.parts.reduce((b, q) => { const [w, hh] = extent(q, q.r); return [Math.min(b[0], q.x - w / 2), Math.min(b[1], q.y - hh / 2), Math.max(b[2], q.x + w / 2), Math.max(b[3], q.y + hh / 2)]; }, [1e9, 1e9, -1e9, -1e9]);
    // 쟁반: 두 줄. 버튼 크기를 먼저 정하고, 모든 조각과 그림이 들어가는 하나의 배율 K를 구한다
    const n = p.tray.length, rows = Math.ceil(n / 2), GAP = 12, PADIN = 12;
    const bw = (TRAY.w - 2 * TRAY.pad - TRAY.gap) / 2, bh = Math.min(p.tray.some(it => it.ps.length > 1) ? 300 : 200, (TRAY.h - 2 * TRAY.pad - (rows - 1) * TRAY.gap) / rows);
    const ty0 = TRAY.y + (TRAY.h - (rows * bh + (rows - 1) * TRAY.gap)) / 2;
    const exts = p.tray.map(it => it.ps.map(q => extent(q, q.r)));
    const DASH = `fill="#fff" fill-opacity=".75" stroke-dasharray="7 9"`;
    const partG = (q, i) => `<g data-part="${i}" transform="translate(${q.x} ${q.y}) rotate(${q.r})"><g>${q.blank ? shapeEl(q, DASH) : shapeEl(q, `fill="${q.c}"`) + (q.top || '')}</g></g>`;
    const label = `${p.name} 그림판. 빈칸 ${p.blanks.length}개`;
    el.innerHTML = `<svg aria-hidden="true" class="wide" width="1700" height="768" viewBox="-338 0 1700 768" stroke="${C.INK}" stroke-width="4" stroke-linejoin="round">
${art.room()}
<rect x="${BOARD.x}" y="${BOARD.y}" width="${BOARD.w}" height="${BOARD.h}" rx="28" fill="${C.PAPER}"/><circle cx="${BOARD.x + 28}" cy="${BOARD.y + 28}" r="6" fill="${C.HONEY}" stroke-width="3"/><circle cx="${BOARD.x + BOARD.w - 28}" cy="${BOARD.y + 28}" r="6" fill="${C.HONEY}" stroke-width="3"/>
<rect x="${TRAY.x - 6}" y="${TRAY.y - 6}" width="${TRAY.w + 12}" height="${TRAY.h + 12}" rx="30" fill="${C.WOOD}"/><rect x="${TRAY.x + 4}" y="${TRAY.y + 4}" width="${TRAY.w - 8}" height="${TRAY.h - 8}" rx="22" fill="#D9A566" stroke-width="3"/></svg>
<svg role="img" aria-label="${label}" data-el="board" width="1024" height="768" viewBox="0 0 1024 768" style="position:absolute;left:0;top:0;pointer-events:none" fill="none" stroke="${C.INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
<g data-el="pic">${p.under}${p.parts.map(partG).join('')}</g></svg>`;
    const slotEl = i => el.querySelector(`[data-part="${i}"] > g`);
    // K: 그림판과 쟁반이 함께 쓰는 배율. 그림(밑줄·장식 포함)의 실제 크기를 재서 그림판에 맞추고, 쟁반 버튼에 조각이 다 들어가게 한다
    const pic = el.querySelector('[data-el="pic"]');
    try { const bb = pic.getBBox(); if (bb.width > 0) box.splice(0, 4, bb.x, bb.y, bb.x + bb.width, bb.y + bb.height); } catch (e) { /* 화면에 붙기 전이면 조각 상자로 */ }
    const K = Math.min(1, (BOARD.w - 36) / (box[2] - box[0]), (BOARD.h - 36) / (box[3] - box[1]),
      ...exts.map(e => Math.min((bw - 8 - 2 * PADIN) / Math.max(...e.map(v => v[0])), (bh - 8 - 2 * PADIN - (e.length - 1) * GAP) / e.reduce((s, v) => s + v[1], 0))));
    const ox = BX - K * (box[0] + box[2]) / 2, oy = BY - K * (box[1] + box[3]) / 2;   // 그림 좌표 (x, y) → 화면 (ox + K·x, oy + K·y)
    pic.setAttribute('transform', `translate(${ox} ${oy}) scale(${K})`);

    const spot = k => { const r = Math.floor(k / 2), inRow = r === rows - 1 && n % 2 ? 1 : 2; return { x: TRAY.x + (TRAY.w - (inRow * bw + (inRow - 1) * TRAY.gap)) / 2 + (k % 2) * (bw + TRAY.gap), y: ty0 + r * (bh + TRAY.gap) }; };
    const btns = p.tray.map((it, k) => {
      const e = exts[k], total = e.reduce((s, v) => s + v[1] * K, 0) + (e.length - 1) * GAP; let y = -total / 2;
      it.at = it.ps.map((q, j) => { const cy = y + e[j][1] * K / 2; y += e[j][1] * K + GAP; return cy; });   // 버튼 가운데에서 조각까지의 세로 거리
      const names = it.ps.map(q => NAMES[cls(q)]), at = spot(k);
      const b = h(`<button aria-label="${k + 1}번 조각: ${names.length > 1 ? `${josa(names[0], '과', '와')} ${names[1]} 짝` : names[0]}" style="position:absolute;left:${at.x}px;top:${at.y}px;width:${bw}px;height:${bh}px;border-radius:24px;border:4px solid ${C.INK};background:#fff;box-shadow:0 6px 0 rgba(59,42,32,.25);padding:0;display:flex;align-items:center;justify-content:center">
<svg aria-hidden="true" width="${bw - 8}" height="${bh - 8}" viewBox="${-(bw - 8) / 2} ${-(bh - 8) / 2} ${bw - 8} ${bh - 8}" fill="none" stroke="${C.INK}" stroke-width="4" stroke-linejoin="round">${it.ps.map((q, j) => `<g data-piece transform="translate(0 ${it.at[j]}) rotate(${q.r}) scale(${K})">${shapeEl(q, `fill="${q.c}"`)}</g>`).join('')}</svg></button>`);
      b.addEventListener('click', () => pick(k)); el.append(b); return b;
    });
    const fits = k => !p.tray[k].used && p.tray[k].makes.includes(key(p.parts[p.blanks[cur]]));

    function clearGlow() {
      glow.forEach(a => a && a.cancel()); glow = [];
      btns.forEach((b, k) => { if (!p.tray[k].used) { b.style.borderColor = C.INK; b.style.background = '#fff'; } });
    }
    function focusSlot() {   // 지금 채울 빈칸을 반짝이게
      const s = slotEl(p.blanks[cur]).firstElementChild;
      s.setAttribute('fill', '#FFE08A'); s.setAttribute('fill-opacity', '1'); s.setAttribute('stroke-width', '5');
      glow.push(anim(s, [{ opacity: 1 }, { opacity: 0.35 }, { opacity: 1 }], { duration: 1200, iterations: Infinity }));
    }
    function pick(k) {
      const it = p.tray[k];
      if (busy || api.solved || it.used) return;
      const i = p.blanks[cur], part = p.parts[i];
      if (!fits(k)) {
        const b = btns[k]; b.classList.remove('wiggle'); void b.offsetWidth; b.classList.add('wiggle');
        const sizeOnly = it.ps.length === 1 && it.ps[0].t === part.t;
        // 같은 조각을 또 누른 것(두 번 탭·연타)은 오답으로 다시 세지 않는다
        const again = tried.has(k); tried.add(k);
        (again ? api.say : api.wrong)(p.stage === 5 ? '괜찮아! 두 조각을 붙이면 어떤 모양이 될까?' : sizeOnly ? '괜찮아! 모양은 같은데 크기가 달라. 다시 골라 볼까?' : p.stage === 4 ? '괜찮아! 조각을 머릿속으로 빙글 돌려 볼까?' : '괜찮아! 빈칸 모양을 잘 보고 다시 골라 볼까?');
        return;
      }
      busy = true; it.used = true; clearGlow();
      const b = btns[k], cx = spot(k).x + bw / 2, cy = spot(k).y + bh / 2, lay = layout(part, it.ps);
      b.disabled = true; b.innerHTML = ''; b.style.background = 'rgba(255,255,255,.3)'; b.style.boxShadow = 'none'; b.style.borderStyle = 'dashed'; b.style.borderColor = 'rgba(59,42,32,.45)';
      // 조각이 쟁반에서 빈칸으로 날아가며 돌아 맞춰진다
      const flyers = it.ps.map((q, j) => {
        const [dx, dy] = turn([lay[j].dx, lay[j].dy], part.r), tx = ox + K * (part.x + dx), ty = oy + K * (part.y + dy), per = period(q);
        let d = per ? (((part.r + lay[j].r - q.r) % per) + per) % per : 0; if (d > per / 2) d -= per;
        const end = `translate(${tx}px,${ty}px) rotate(${q.r + d}deg) scale(${K})`;
        const f = h(`<div style="position:absolute;left:0;top:0;width:0;height:0;pointer-events:none;transform:${end}"><svg aria-hidden="true" width="340" height="340" viewBox="-170 -170 340 340" style="position:absolute;left:-170px;top:-170px" fill="none" stroke="${C.INK}" stroke-width="4" stroke-linejoin="round">${shapeEl(q, `fill="${q.c}"`)}</svg></div>`);
        el.append(f);
        anim(f, [{ transform: `translate(${cx}px,${cy + it.at[j]}px) rotate(${q.r}deg) scale(${K})` }, { transform: end }], { duration: 520, easing: 'ease-in-out' });
        return f;
      });
      later(() => {
        flyers.forEach(f => f.remove());
        const g = slotEl(i), c = it.ps[0].c;
        g.innerHTML = (it.ps.length === 1 ? shapeEl(part, `fill="${c}"`) : it.ps.map((q, j) => `<g transform="translate(${lay[j].dx} ${lay[j].dy}) rotate(${lay[j].r})">${shapeEl(q, `fill="${q.c}"`)}</g>`).join('')) + (part.top || '');
        anim(g, [{ transform: 'scale(.86)' }, { transform: 'scale(1.08)' }, { transform: 'scale(1)' }], { duration: 320 });
        cur++; busy = false; tried = new Set();
        if (cur >= p.blanks.length) { api.correct(`맞아! ${josa(p.name, '이', '가')} 다 됐어!`); return; }
        focusSlot(); api.say('딱 맞아! 다음 빈칸은?');
      }, calm ? 60 : 540);
    }
    // 담이 힌트: 빈칸 윤곽과 맞는 조각을 같은 빨간색으로 반짝이게
    api.setHint(() => {
      if (busy || api.solved) return;
      clearGlow(); focusSlot();
      const s = slotEl(p.blanks[cur]).firstElementChild;
      s.setAttribute('stroke', C.BERRY); s.setAttribute('stroke-width', '8'); s.setAttribute('fill', '#FBD3CB');
      btns.forEach((b, k) => {
        if (!fits(k)) return;
        b.style.borderColor = C.BERRY; b.style.background = '#FBD3CB';
        glow.push(anim(b, [{ transform: 'scale(1)' }, { transform: 'scale(1.09)' }, { transform: 'scale(1)' }], { duration: 900, iterations: Infinity }));
      });
      api.say(p.stage === 5 ? '빨갛게 반짝이는 짝을 붙이면 빈칸이랑 꼭 맞아!' : '빨갛게 반짝이는 조각이 빈칸이랑 꼭 맞아!');
    });
    focusSlot();
    api.say(p.stage === 5 ? '조각 두 개를 붙여 빈칸을 채워 봐! 어느 짝일까?' : p.stage === 4 ? '조각이 돌아가 있어! 반짝이는 빈칸에 맞는 조각은?' : '반짝이는 빈칸에 꼭 맞는 조각은 뭘까?');
    return () => { dead = true; timers.forEach(clearTimeout); glow.forEach(a => a && a.cancel()); };
  },
};
