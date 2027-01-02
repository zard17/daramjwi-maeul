// 글자표 채우기 (글자표 도서관) — 세로 자음(살구색), 가로 모음(하늘색) 표. 자음 줄과 모음 줄이 만나는 칸에 글자가 들어간다.
// 단계: 1) 2×2 표, 빈칸 1(카드 2장)  2) 3×3, 빈칸 2(카드 3장)  3) 3×4, 빈칸 3(카드 4장)
//       4) 다 채워진 3×4 표에서 들은 글자 찾기  5) 빈칸이 6개인 3×4 표에서, 표 밖 글자 카드가 들어갈 칸 찾기
// 1~3단계: 반짝이는 빈칸 하나에 들어갈 글자 카드를 아래에서 고른다(한 번에 한 칸. 다른 빈칸을 눌러 먼저 채워도 된다).
//   채우면 그 글자를 읽어 준다. 채워진 칸을 누르면 그 글자를 읽어 준다(탐색, 오답 아님).
//   빈칸은 서로 다른 줄·다른 칸에 둬서, 빈칸마다 옆과 위에 본보기 글자가 남는다.
// 묶음 1: 자음 3 × 모음 4라 3×4 표는 한 가지(글자 12개 전부). 3단계는 남는 카드를 표 밖 글자로 만들 수 없어
//   이미 표에 있는 글자를 남는 카드로 쓴다. 4·5단계는 글자 12개가 한 번씩 문제로 나온다.
// 4단계는 소리로 찾으므로 소리가 같은 ㅐ·ㅔ를 한 표에 함께 넣지 않는다.
// 소리를 못 낼 때(hasKorean이 false) 4단계는 듣는 대신 말풍선의 그림 낱말(모기 그림 + ?기)로 찾을 글자를 묻는다. 그런 낱말이 있는 글자만 나온다.
// 낱자 소리는 말하지 않는다. 힌트: 그 칸의 자음 줄과 모음 줄에 색을 칠해 보여 준다(4·5단계는 줄 → 칸으로 좁혀 준다).
import * as art from '../art.js';
import { h, josa } from '../ui.js';
import { join, cons, vows, near, bundle, BUNDLES, saySyl, blankWord, blankPic } from '../hangul.js';
import { hasKorean } from '../speech.js';
const { C } = art;

const DIM = { 1: [2, 2, 1], 2: [3, 3, 2], 3: [3, 4, 3], 4: [3, 4, 0], 5: [3, 4, 6] };   // 줄(자음), 칸(모음), 빈칸 수
// 화면에 실제로 나온 문제(mount에서 적는다): 답 글자, 첫 빈칸의 정답 카드 자리, 카드 수
const shown = [];
const note = p => { shown.push({ t: p.ans, pos: p.cards ? p.cards.indexOf(p.ans) : -1, n: p.cards ? p.cards.length : 0 }); if (shown.length > 12) shown.shift(); };

// 표의 자음 줄·모음 줄을 뽑는다. 지금 묶음의 새 낱자가 하나는 들어가게 하고, 배운 순서대로 늘어놓는다
function axes(stage, rng) {
  const [nr, nc] = DIM[stage], Cs = cons(), Vs = vows(), nw = BUNDLES[bundle()];
  const take = (all, n, fresh, p) => {
    const out = rng.shuffle(all).slice(0, n);
    if (!out.some(x => fresh.includes(x)) && rng() < p) out[0] = rng.pick([...fresh]);
    return out;
  };
  const rows = take(Cs, nr, nw.c, 1); let cols = take(Vs, nc, nw.v, 0.6);
  if (stage === 4 && cols.includes('ㅐ') && cols.includes('ㅔ')) cols = cols.map(v => v === 'ㅔ' ? rng.pick(Vs.filter(x => !cols.includes(x))) : v);
  return { rows: rows.sort((a, b) => Cs.indexOf(a) - Cs.indexOf(b)), cols: cols.sort((a, b) => Vs.indexOf(a) - Vs.indexOf(b)) };
}
// 정답 자리를 먼저 뽑는다(같은 카드 수에서 최근에 덜 나온 자리)
function place(rng, ans, others) {
  const n = others.length + 1, rec = shown.filter(s => s.n === n).slice(-6), used = i => rec.filter(s => s.pos === i).length;
  const idx = Array.from({ length: n }, (_, i) => i), least = Math.min(...idx.map(used));
  const out = rng.shuffle(others); out.splice(rng.pick(idx.filter(i => used(i) === least)), 0, ans); return out;
}

function gen(stage, rng) {
  const [nr, nc, nb] = DIM[stage], { rows, cols } = axes(stage, rng), at = ([r, c]) => join(rows[r], cols[c]);
  const all = rows.flatMap((_, r) => cols.map((_, c) => [r, c])), inTable = all.map(at);
  if (stage === 4) { const t = rng.pick(all); return { stage, rows, cols, blanks: [], t, ans: at(t) }; }
  if (stage === 5) {
    const t = rng.pick(all), blanks = [t, ...rng.shuffle(all.filter(x => x !== t)).slice(0, nb - 1)].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    return { stage, rows, cols, blanks, t, ans: at(t) };
  }
  // 빈칸: 서로 다른 줄, 서로 다른 칸 (읽는 순서로)
  const rs = rng.shuffle(rows.map((_, i) => i)).slice(0, nb), cs = rng.shuffle(cols.map((_, i) => i)).slice(0, nb);
  const blanks = rs.map((r, i) => [r, cs[i]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]), answers = blanks.map(at);
  // 남는 카드 1장: 표의 자음 줄이나 모음 줄 하나만 같은 표 밖 글자. 없으면(묶음 1의 3×4) 이미 표에 있는 글자
  const out = cons().flatMap(c => vows().filter(v => rows.includes(c) !== cols.includes(v)).map(v => join(c, v)));
  const close = out.filter(s => answers.some(a => near(a).includes(s)));
  const extra = rng.pick(close.length ? close : out.length ? out : inTable.filter(s => !answers.includes(s)));
  return { stage, rows, cols, blanks, ans: answers[0], cards: place(rng, answers[0], [...answers.slice(1), extra]) };
}

const Q = w => `‘${w}’`;
const J = (w, a, b) => Q(w) + josa(w, a, b).slice(w.length);   // 따옴표 안 글자에 맞춘 조사
const GEO = { 4: { cw: 150, ch: 130, fs: 92, hd: 84 }, 9: { cw: 128, ch: 104, fs: 72, hd: 76 }, 12: { cw: 118, ch: 102, fs: 68, hd: 76 } }, GAP = 8;
const BOX = `position:absolute;display:flex;align-items:center;justify-content:center;padding:0;line-height:1;color:${C.INK}`;
const SHELF = [150, 300, 450].map(y => `<path d="M-338 ${y} H-20 M1044 ${y} H1362" stroke="${C.WOOD}" stroke-width="12"/>`).join('');
const T = (ch, x, y, fs) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Jua,sans-serif" font-size="${fs}" fill="${C.INK}" stroke="none">${ch}</text>`;

export default {
  id: 'table', zone: 'lib', name: '글자표 채우기', icon: 'lib',
  iconArt: `<rect x="4" y="4" width="40" height="40" rx="6" fill="#fff"/><rect x="4" y="17" width="13" height="27" fill="${C.APRI}" stroke="none"/><rect x="17" y="4" width="27" height="13" fill="${C.SKY}" stroke="none"/><rect x="30.5" y="30.5" width="13.5" height="13.5" fill="${C.HONEY}" stroke="none"/><rect x="4" y="4" width="40" height="40" rx="6"/><path d="M4 17 H44 M4 30.5 H44 M17 4 V44 M30.5 4 V44"/>${T('가', 23.7, 28.5, 11)}`,
  key: p => p.stage >= 4 ? `${p.stage}|${p.ans}` : `${p.stage}|${p.rows.join('')}|${p.cols.join('')}|${p.blanks.map(([r, c]) => join(p.rows[r], p.cols[c])).join('')}`,
  _note: note,
  generate(stage, rng) {
    // 바로 앞 문제들과 답 글자가 같지 않게 다시 뽑는다
    const recent = shown.slice(-(stage >= 4 ? 4 : 2)).map(s => s.t);
    let p = gen(stage, rng); for (let t = 0; t < 20 && recent.includes(p.ans); t++) p = gen(stage, rng);
    if (stage === 4 && !hasKorean()) {
      for (let t = 0; t < 200 && (recent.includes(p.ans) || !blankWord(rng, p.ans)); t++) p = gen(stage, rng);
      const ex = blankWord(rng, p.ans); return ex ? { ...p, ex } : gen(5, rng);
    }
    return p;
  },
  mount(el, p, api) {
    note(p);
    const { rows, cols, stage } = p, nr = rows.length, nc = cols.length, g = GEO[nr * nc], fill = stage <= 3;
    const at = (r, c) => join(rows[r], cols[c]), bi = (r, c) => p.blanks.findIndex(b => b[0] === r && b[1] === c);
    const Wd = g.hd + nc * (g.cw + GAP), Ht = g.hd + nr * (g.ch + GAP), x0 = fill ? Math.round(512 - Wd / 2) + 4 : 104, y0 = Math.round(330 - Ht / 2);
    const cx = c => x0 + g.hd + GAP + c * (g.cw + GAP), cy = r => y0 + g.hd + GAP + r * (g.ch + GAP);
    let last = 0, hints = 0, active = 0, firstTap = false;
    const done = p.blanks.map(() => false), tried = p.blanks.map(() => new Set());
    el.innerHTML = art.wide(art.room('#F6E7D2', '#DDB888', 548, 4, SHELF)) +
      `<div style="position:absolute;left:${x0 - 14}px;top:${y0 - 14}px;width:${Wd - GAP + 28}px;height:${Ht - GAP + 28}px;border-radius:26px;background:${C.PAPER};border:4px solid ${C.INK};box-shadow:0 7px 0 rgba(59,42,32,.2)"></div>`;
    // 머리 타일: 세로 자음(살구색), 가로 모음(하늘색)
    const head = (ch, x, y, w, hh, bg, name) => { const d = h(`<div role="img" aria-label="${name}" style="${BOX};left:${x}px;top:${y}px;width:${w}px;height:${hh}px;border-radius:18px;border:3px solid ${C.INK};background:${bg};font-size:${Math.round(g.fs * 0.8)}px">${ch}</div>`); el.append(d); return d; };
    const rowH = rows.map((ch, r) => head(ch, x0, cy(r), g.hd, g.ch, C.APRI, `자음 ${r + 1}째 줄`));
    const colH = cols.map((ch, c) => head(ch, cx(c), y0, g.cw, g.hd, C.SKY, `모음 ${c + 1}째 줄`));
    // 칸
    const cells = rows.map((_, r) => cols.map((_, c) => {
      const b = h(`<button style="${BOX};left:${cx(c)}px;top:${cy(r)}px;width:${g.cw}px;height:${g.ch}px;border-radius:18px;font-size:${g.fs}px"></button>`);
      b.addEventListener('click', () => tapCell(r, c, b)); el.append(b); return b;
    }));
    const pop = b => { b.classList.remove('pop', 'wiggle'); void b.offsetWidth; b.classList.add('pop'); };
    function paintCell(r, c) {
      const b = cells[r][c], i = bi(r, c), blank = i >= 0 && !done[i], on = fill && blank && i === active && !api.solved;
      b.textContent = blank ? '' : at(r, c);
      b.setAttribute('aria-label', blank ? `빈칸 ${i + 1}` : at(r, c));
      b.style.border = on ? `5px solid ${C.INK}` : blank ? `4px dashed ${C.INK}` : `3px solid ${C.INK}`;
      b.style.background = on ? C.HONEY : blank ? '#FFFDF7' : b.dataset.bg || '#fff';
      b.classList.toggle('pulse', on || (stage === 5 && blank && !firstTap) || (!fill && hints > 1 && !api.solved && r === p.t[0] && c === p.t[1]));
    }
    const paint = () => { rows.forEach((_, r) => cols.forEach((_, c) => paintCell(r, c))); cards.forEach(k => { const no = fill && tried[active]?.has(k.dataset.v); k.disabled = no || api.solved; k.style.background = no ? '#EFE6D8' : '#fff'; k.style.opacity = no ? '.6' : '1'; }); };
    const clearHint = () => { hints = 0; [...rowH, ...colH].forEach(d => { d.classList.remove('pulse'); d.style.outline = ''; }); cells.flat().forEach(b => { delete b.dataset.bg; }); cards.forEach(k => k.classList.remove('pulse')); };
    const first = () => { if (!firstTap) { firstTap = true; cards.forEach(k => k.classList.remove('pulse')); side?.classList.remove('pulse'); } };
    const guard = () => { const now = Date.now(); if (api.solved || now - last < 350) return true; last = now; return false; };   // 빠른 두 번 탭은 한 번으로

    // 옆 자리: 4단계 듣기 버튼, 5단계 표 밖 글자 카드(누르면 읽어 준다)
    let side = null;
    if (stage === 4 && !p.ex) side = h(`<button class="round pulse" aria-label="다시 듣기" style="position:absolute;left:800px;top:260px;width:124px;height:124px;background:${C.HONEY}">${art.svgIcon(art.I.sound, 68)}</button>`);
    if (stage === 5) side = h(`<button aria-label="${p.ans} 글자 카드" style="${BOX};left:776px;top:226px;width:172px;height:196px;border-radius:30px;border:4px solid ${C.INK};background:#fff;box-shadow:0 7px 0 rgba(59,42,32,.25);font-size:116px">${p.ans}</button>`);
    if (side) { side.addEventListener('click', () => { saySyl(p.ans); if (stage === 5) pop(side); }); el.append(side); }

    // 1~3단계: 글자 카드 (답 버튼 자리)
    const n = fill ? p.cards.length : 0, kw = n === 4 ? 108 : 132, kx = 770 - (n * kw + (n - 1) * 14) / 2;
    const cards = (p.cards || []).map((v, i) => {
      const k = h(`<button class="pulse" data-v="${v}" aria-label="${v} 카드" style="${BOX};left:${kx + i * (kw + 14)}px;top:592px;width:${kw}px;height:124px;border-radius:28px;border:4px solid ${C.INK};background:#fff;box-shadow:0 7px 0 rgba(59,42,32,.25);font-size:72px">${v}</button>`);
      k.addEventListener('click', () => tapCard(v, k)); el.append(k); return k;
    });

    function tapCard(v, k) {
      if (k.disabled || k.hidden || guard()) return;
      first();
      const [r, c] = p.blanks[active];
      if (v !== at(r, c)) { tried[active].add(v); paint(); k.classList.remove('wiggle'); void k.offsetWidth; k.classList.add('wiggle'); api.wrong(`그건 ${J(v, '이야', '야')}. 빈칸의 옆이랑 위를 봐!`); return; }
      done[active] = true; k.hidden = true; k.style.display = 'none'; clearHint();
      const next = done.findIndex(d => !d);
      if (next < 0) { paint(); pop(cells[r][c]); api.correct(`${Q(v)}! 글자표를 다 채웠어!`); paint(); return; }
      active = next; paint(); pop(cells[r][c]); api.say(`${Q(v)}! 다음 빈칸도 채워 봐.`);
    }
    function tapCell(r, c, b) {
      const i = bi(r, c), blank = i >= 0 && !done[i];
      if (!blank) {
        if (stage !== 4 || api.solved) { saySyl(at(r, c)); pop(b); return; }   // 채워진 칸: 읽어 주기(탐색)
        if (b.disabled || guard()) return;                                       // 4단계: 칸이 답 버튼
        first();
        if (r === p.t[0] && c === p.t[1]) { b.dataset.bg = C.FOREST; b.style.color = '#fff'; api.correct(`맞아! ${Q(p.ans)} 글자야!`); paint(); pop(b); }
        else { b.disabled = true; b.dataset.bg = '#EFE6D8'; b.style.opacity = '.55'; paint(); b.classList.add('wiggle'); api.wrong(`그건 ${J(at(r, c), '이야', '야')}. ${J(p.ans, '을', '를')} 찾아봐!`); }
        return;
      }
      if (api.solved) return;
      if (fill) { if (i !== active) { active = i; clearHint(); paint(); } return; }   // 1~3단계: 채울 빈칸 고르기(탐색)
      if (b.disabled || guard()) return;                                              // 5단계: 빈칸이 답 버튼
      first();
      if (r === p.t[0] && c === p.t[1]) { done[i] = true; b.dataset.bg = C.FOREST; b.style.color = '#fff'; api.correct(`맞아! 여기가 ${Q(p.ans)} 자리야!`); paint(); pop(b); }
      else { b.disabled = true; b.style.opacity = '.45'; paint(); b.classList.add('wiggle'); api.wrong(`거긴 ${Q(at(r, c))} 자리야. ${Q(p.ans)} 자리를 찾아봐!`); }
    }
    const ring = d => { d.style.outline = `6px solid ${C.HONEY}`; d.classList.add('pulse'); };
    api.setHint(() => {
      if (api.solved) return;
      hints++; first();
      if (fill) {
        // 빈칸의 자음 줄(살구색)과 모음 줄(하늘색)을 칠해 보여 준다. 한 번 더 누르면 맞는 카드가 반짝인다
        const [r, c] = p.blanks[active];
        ring(rowH[r]); ring(colH[c]);
        cols.forEach((_, j) => { cells[r][j].dataset.bg = '#FFD9C2'; }); rows.forEach((_, j) => { cells[j][c].dataset.bg = '#C9E8F7'; });
        paint();
        if (hints > 1) cards.find(k => k.dataset.v === at(r, c))?.classList.add('pulse');
        api.say(hints > 1 ? '반짝이는 카드를 눌러 봐!' : '색칠한 줄을 봐. 닮은 모양이 보이지?');
      } else {
        // 답이 있는 줄만 남기고, 한 번 더 누르면 칸 하나만 남긴다
        const [tr, tc] = p.t;
        ring(rowH[tr]); if (hints > 1) ring(colH[tc]);
        cells.forEach((row, r) => row.forEach((b, c) => { if (r !== tr || (hints > 1 && c !== tc)) { b.disabled = true; b.style.opacity = '.3'; b.classList.remove('pulse'); } }));
        if (hints > 1) cells[tr][tc].classList.add('pulse');
        api.say(hints > 1 ? '여기야! 눌러 봐.' : '색 테두리가 있는 줄에 있어!');
      }
    });
    paint();
    api.say(stage === 4 ? `잘 들어 봐. ${Q(p.ans)} 글자는 어디 있을까?` : stage === 5 ? `${J(p.ans, '은', '는')} 어느 칸에 들어갈까?` : p.blanks.length > 1 ? '빈칸에 들어갈 글자를 골라 봐!' : '빈칸에 들어갈 글자는 뭘까?', p.ex ? { pic: blankPic(p.ex, p.ans) } : {});
    return () => {};
  },
};
