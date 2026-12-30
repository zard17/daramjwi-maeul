// 보호자 대시보드: 기기들이 Firebase에 올린 진도를 주마다 보여 준다. 읽기만 하고, 서버와 이 기기의 놀이 기록은 바꾸지 않는다.
// 읽는 문서와 모양은 js/sync.js 머리 주석, 날짜별 기록의 칸(n, ok, h, w, r, sec, s, by)은 js/store.js의 log 주석에 있다.
import { FS, call, signIn, renew, until, WHY, loginWhy } from '../js/firebase.js';
import { byId, VILLAGES, villageOf, ready } from '../js/games/index.js';
import { report } from '../js/english/report.js';

const app = document.getElementById('app'), KEY = 'numberforest.dashboard', WEEKS = 12;   // 지금 주까지 12주를 받아 온다
const HARD = { n: 5, rate: .6 };   // 도움이 필요한 곳: 다섯 문제 이상 풀었고, 도움 없이 한 번에 맞힌 것이 60%보다 적은 놀이
const DOW = ['월', '화', '수', '목', '금', '토', '일'];

// ── 로그인과 읽기
let me = null, id = { token: '', until: 0 };
try { me = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* 다시 로그인 */ }
const remember = m => { me = m; try { m ? localStorage.setItem(KEY, JSON.stringify(m)) : localStorage.removeItem(KEY); } catch (e) { /* 메모리만 */ } };
async function token() {
  if (Date.now() < id.until) return id.token;
  let r;
  try { r = await renew(me.refresh); } catch (e) { if (e.http === 400) e.code = 'login'; throw e; }
  id = { token: r.id_token, until: until(r.expires_in) }; remember({ uid: me.uid, refresh: r.refresh_token });
  return id.token;
}
const api = async (path, opt = {}) => call(FS + '/users/' + me.uid + path, { ...opt, headers: { authorization: `Bearer ${await token()}`, 'content-type': 'application/json' } });
// { state: 합친 진도(없으면 null), log: { 날짜: { 놀이: 기록 } } }. 같은 날 여러 기기에서 논 것은 더한다
async function read() {
  let state = null;
  try { state = JSON.parse((await api('/sync/state')).fields.json.stringValue); } catch (e) { if (e.http !== 404) throw e; }
  if (state && state.v > 1) throw Object.assign(new Error(), { code: 'version' });
  const since = iso(addDays(monday(new Date()), -7 * (WEEKS - 1)));
  const rows = await api(':runQuery', { method: 'POST', body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'days' }], where: { fieldFilter: { field: { fieldPath: 'date' }, op: 'GREATER_THAN_OR_EQUAL', value: { stringValue: since } } } } }) });
  const log = {};
  for (const { document: d } of rows) {
    if (!d || +d.fields.epoch.stringValue < (state?.epoch || 0)) continue;   // 모두 지우기 전의 기록
    const day = log[d.fields.date.stringValue] ||= {};
    for (const [g, v] of Object.entries(JSON.parse(d.fields.json.stringValue))) {
      const o = day[g] ||= { n: 0, ok: 0, h: 0, w: 0, r: 0, sec: 0, s: 0, sn: 0, by: {} };
      if (v.s && v.n >= o.sn) { o.s = v.s; o.sn = v.n; }   // 마지막 단계는 그날 더 많이 푼 기기의 것
      for (const k of ['n', 'ok', 'h', 'w', 'r', 'sec']) o[k] += v[k] || 0;
      for (const [s, [n, ok]] of Object.entries(v.by || {})) { const b = o.by[s] ||= [0, 0]; b[0] += n; b[1] += ok; }
    }
  }
  return { state, log };
}

// ── 날짜 (기기의 시간대 그대로)
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const monday = d => addDays(d, -((d.getDay() + 6) % 7));
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const md = d => `${d.getMonth() + 1}월 ${d.getDate()}일`;
const mins = s => s && s < 60 ? '1분 미만' : `${Math.round(s / 60)}분`;
const time = w => !w.sec && w.r ? '기록 없음' : mins(w.sec);   // 놀이 시간을 남기기 전의 주는 스티커로 판 수만 안다
const sum = (list, f) => list.reduce((a, x) => a + f(x), 0);

// ── 한 주 모으기
function weekOf(data, start) {
  const dates = DOW.map((_, i) => addDays(start, i)), first = iso(dates[0]), last = iso(dates[6]);
  const days = dates.map(d => {
    const key = iso(d), log = data.log[key] || {}, st = (data.state?.stickers || []).filter(s => s.date === key);
    const v = VILLAGES.map(({ id: vid }) => {
      const gs = Object.entries(log).filter(([g]) => byId(g) && villageOf(byId(g).zone) === vid);
      // 놀이 기록을 남기기 전의 날은 스티커로 판 수만 안다
      return { sec: sum(gs, ([, o]) => o.sec), r: Math.max(sum(gs, ([, o]) => o.r), st.filter(s => byId(s.game) && villageOf(byId(s.game).zone) === vid).length) };
    });
    return { d, v, sec: sum(v, x => x.sec), r: sum(v, x => x.r) };
  });
  const games = {};   // 이 주의 놀이별 합계
  for (const [date, log] of Object.entries(data.log)) if (date >= first && date <= last) for (const [g, o] of Object.entries(log)) {
    const t = games[g] ||= { n: 0, ok: 0, h: 0, w: 0, r: 0, by: {} };
    for (const k of ['n', 'ok', 'h', 'w', 'r']) t[k] += o[k];
    for (const [s, [n, ok]] of Object.entries(o.by)) { const b = t.by[s] ||= [0, 0]; b[0] += n; b[1] += ok; }
  }
  return { first, last, days, games, played: days.filter(x => x.sec || x.r).length, sec: sum(days, x => x.sec), r: sum(days, x => x.r) };
}
// 그 날짜까지의 기록에서 마지막으로 푼 단계. 기록이 없으면 0
function stageBy(log, g, date) { const d = Object.keys(log).filter(k => k <= date && log[k][g]?.s).sort().pop(); return d ? log[d][g].s : 0; }

// ── 화면
const dots = s => `<span class="nb"><span class="st" aria-hidden="true">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= s ? 'on' : ''}"></i>`).join('')}</span>${s}단계</span>`;
const color = v => `<span class="dot" style="background:var(--${v})"></span>`;

function login(msg = '') {
  app.innerHTML = `<header><h1>다람쥐 마을 진도</h1></header><section><p style="margin-bottom:12px">앱의 "기기 잇기"에서 쓴 보호자 계정으로 로그인해 주세요.</p>
<form><input name="email" type="email" autocomplete="username" autocapitalize="none" spellcheck="false" aria-label="이메일" placeholder="이메일" required><input name="pw" type="password" autocomplete="current-password" aria-label="비밀번호" placeholder="비밀번호" required><button class="main">로그인</button><p class="sub" role="status"></p></form></section>`;
  const form = app.querySelector('form'), say = form.querySelector('[role=status]'); say.textContent = msg;
  form.addEventListener('submit', async e => {
    e.preventDefault(); const btn = form.querySelector('button'); btn.disabled = true; say.textContent = '로그인하고 있어요…';
    try { const r = await signIn(form.email.value.trim(), form.pw.value); id = { token: r.idToken, until: until(r.expiresIn) }; remember({ uid: r.localId, refresh: r.refreshToken }); }
    catch (err) { btn.disabled = false; say.textContent = loginWhy(err); return; }
    open();
  });
}
function out(msg) { remember(null); id = { token: '', until: 0 }; login(msg); }

let data = null, back = 0, day = -1, at = 0;   // back 몇 주 전, day 누른 요일, at 받아 온 시각
async function open() {
  const btn = app.querySelector('[data-el=again]'); if (btn) btn.disabled = true; else app.innerHTML = '<p>불러오고 있어요…</p>';
  const who = me;
  try { const got = await read(); if (me?.uid !== who.uid) return; data = got; at = new Date(); draw(); }   // 받는 동안 로그아웃했으면 그리지 않는다
  catch (e) {
    if (me?.uid !== who.uid) return;
    if (e.code === 'login') { out(WHY.login); return; }
    const why = e.code === 'denied' ? '이 계정은 진도를 볼 수 없어요. 앱에서 쓰는 보호자 계정인지 확인해 주세요.' : e.code === 'offline' ? WHY.offline : e.code === 'version' ? '새로 고침해 주세요. 진도가 더 새로운 앱에서 저장됐어요.' : '진도를 불러오지 못했어요. 잠시 뒤 다시 해 주세요.';
    if (e.code !== 'denied' && data && btn) { btn.disabled = false; app.querySelector('[data-el=at]').textContent = why; return; }
    app.innerHTML = `<header><h1>다람쥐 마을 진도</h1></header><section><p role="alert">${why}</p><p style="margin-top:12px;display:flex;gap:8px"><button class="main" data-el="retry">다시 불러오기</button><button data-el="out">로그아웃</button></p></section>`;
    app.querySelector('[data-el=retry]').addEventListener('click', () => { app.innerHTML = ''; open(); });
    app.querySelector('[data-el=out]').addEventListener('click', () => { data = null; out(''); });
  }
}

function chart(w) {
  const top = Math.max(...w.days.map(x => x.sec)) / 60, step = [5, 10, 20, 30, 60, 120, 240].find(s => top <= s * 3) || 480, max = step * Math.max(1, Math.ceil(top / step));
  const lines = Array.from({ length: max / step + 1 }, (_, i) => `<div class="grid" aria-hidden="true" style="top:calc(20px + (100% - 20px) * ${1 - i * step / max})"><span>${i * step}분</span></div>`).join('');
  const say = x => x.sec ? `${mins(x.sec)}, ${x.r}판` : x.r ? `${x.r}판, 시간 기록 없음` : '놀지 않음';
  return `<div class="legend">${VILLAGES.map(v => `<span>${color(v.id)}${v.name}</span>`).join('')}</div>
<div class="plot">${lines}${w.days.map((x, i) => `<button class="day" data-day="${i}" aria-pressed="${i === day}" aria-label="${md(x.d)} ${DOW[i]}요일. ${say(x)}"><span class="bar" style="height:${x.sec / 60 / max * 100}%">${VILLAGES.map((v, j) => x.v[j].sec ? `<i style="flex:${x.v[j].sec} 0 0;background:var(--${v.id})"></i>` : '').reverse().join('')}</span></button>`).join('')}</div>
<div class="days" aria-hidden="true">${DOW.map(d => `<span>${d}</span>`).join('')}</div>
<div class="pick" role="status" data-el="pick"></div>
<details><summary>표로 보기</summary><div class="scroll"><table><thead><tr><th>날짜</th>${VILLAGES.map(v => `<th class="n">${v.name}</th>`).join('')}<th class="n">끝낸 판</th></tr></thead><tbody>${w.days.map((x, i) => `<tr><td class="nb">${md(x.d)} (${DOW[i]})</td>${x.v.map(v => `<td class="n">${v.sec ? mins(v.sec) : '–'}</td>`).join('')}<td class="n">${x.r}판</td></tr>`).join('')}</tbody></table></div></details>`;
}
function hard(w) {
  const list = Object.entries(w.games).filter(([g, t]) => byId(g) && t.n >= HARD.n && t.ok / t.n < HARD.rate).sort((a, b) => a[1].ok / a[1].n - b[1].ok / b[1].n).slice(0, 5);
  if (!list.length) return `<p class="sub">${w.sec ? '이번에는 자주 어려워한 놀이가 없어요.' : '이 주에는 놀이 기록이 없어요.'}</p>`;
  return `<ul>${list.map(([g, t]) => {
    const [s, [n, ok]] = Object.entries(t.by).sort((a, b) => a[1][1] / a[1][0] - b[1][1] / b[1][0] || b[1][0] - a[1][0])[0];
    return `<li><b>${byId(g).name}</b><br>${t.n}문제 중 ${t.ok}문제를 스스로 맞혔어요. <span class="sub">도움 ${t.h}문제, 다시 고른 횟수 ${t.w}번${Object.keys(t.by).length > 1 ? `. ${s}단계를 가장 어려워했어요(${n}문제 중 ${ok}문제)` : `. ${s}단계`}</span></li>`;
  }).join('')}</ul>`;
}
function stages(w, now) {
  return VILLAGES.map(v => {
    const all = ready(v.id).filter(g => !g.free), rows = all.map(g => {
      const s = now ? (data.state.games[g.id] && sum(Object.values(data.state.games[g.id].rd || {}), x => x) + stageBy(data.log, g.id, w.last) ? data.state.games[g.id].stage : 0) : stageBy(data.log, g.id, w.last);
      const was = stageBy(data.log, g.id, iso(addDays(w.days[0].d, -1)));
      return { g, s, was, r: Math.max(w.games[g.id]?.r || 0, data.state.stickers.filter(x => x.game === g.id && x.date >= w.first && x.date <= w.last).length) };
    }), seen = rows.filter(x => x.s), rest = rows.filter(x => !x.s);
    return `<h3>${v.name}${v.id === 'han' && now && data.state.han ? ` <span class="sub">낱자 묶음 ${data.state.han.bundle || 1}</span>` : ''}</h3>
${seen.length ? `<table class="games"><thead><tr><th>놀이</th><th>단계</th><th class="n">이 주에 끝낸 판</th></tr></thead><tbody>${seen.map(({ g, s, was, r }) => `<tr><td>${g.name}</td><td>${dots(s)}${was && was !== s && w.games[g.id]?.n ? ` <span class="sub nb">${was}단계에서 ${s > was ? '올라감 ▲' : '내려감 ▼'}</span>` : ''}</td><td class="n">${r ? r + '판' : '–'}</td></tr>`).join('')}</tbody></table>` : ''}
${now && rest.length ? (seen.length ? `<details><summary>아직 안 해 본 놀이 ${rest.length}개</summary><p class="sub">${rest.map(x => x.g.name).join(', ')}</p></details>` : '<p class="sub">아직 해 보지 않았어요.</p>') : seen.length ? '' : '<p class="sub">남은 기록이 없어요.</p>'}`;
  }).join('');
}

function draw() {
  const start = addDays(monday(new Date()), -7 * back), w = weekOf(data, start), p = weekOf(data, addDays(start, -7)), now = back === 0;
  const tile = (name, v, was) => `<div><span class="sub">${name}</span><b${/^\d/.test(v) ? "" : ' class="none"'}>${v}</b><span class="sub">${back < WEEKS - 1 ? (now ? '지난주 ' : '앞 주 ') + was : ''}</span></div>`;
  const y = scrollY;
  app.innerHTML = `<header><h1>다람쥐 마을 진도</h1><div style="display:flex;gap:8px"><button data-el="again">새로 고침</button><button data-el="out">로그아웃</button></div></header>
${data.state ? `<div class="week"><button data-go="1" ${back >= WEEKS - 1 ? 'disabled' : ''} aria-label="앞 주 보기">‹ 앞 주</button><b>${now ? '이번 주<br>' : ''}<span class="nb">${md(w.days[0].d)}~${md(w.days[6].d)}</span></b><button data-go="-1" ${now ? 'disabled' : ''} aria-label="다음 주 보기">다음 주 ›</button></div>
<section><div class="tiles">${tile('논 날', w.played + '일', p.played + '일')}${tile('놀이 시간', time(w), time(p))}${tile('끝낸 판', w.r + '판', p.r + '판')}</div></section>
<section><h2>날마다 논 시간</h2>${chart(w)}</section>
<section><h2>도움이 필요한 곳</h2>${hard(w)}</section>
<section><h2>놀이별 단계</h2><p class="sub">${now ? '지금 단계예요.' : '이 주에 마지막으로 푼 단계예요.'} 단계는 1에서 5까지 저절로 오르내려요.</p>${stages(w, now)}</section>
${now ? `<section class="scroll">${report(data.state.eng?.skills || {}) || '<h2>영어 읽기 기록</h2><p class="sub">아직 영어 읽기 기록이 없어요.</p>'}</section>` : ''}` : '<section><h2>아직 올라온 진도가 없어요</h2><p>앱의 보호자 화면에서 "기기 잇기"를 누르고 같은 계정으로 로그인하면 여기에 진도가 보여요.</p></section>'}
<p class="sub" data-el="at" role="status">${at.getHours()}:${String(at.getMinutes()).padStart(2, '0')}에 받아 온 진도예요. 기기가 인터넷에 연결된 뒤 놀이를 마치면 올라와요.</p>`;
  scrollTo(0, y);
  const on = (q, f) => app.querySelectorAll(q).forEach(b => b.addEventListener('click', () => f(b)));
  on('[data-el=again]', open); on('[data-el=out]', () => { data = null; back = 0; day = -1; out(''); });
  on('[data-go]', b => { back += +b.dataset.go; day = -1; draw(); app.querySelector(`[data-go="${b.dataset.go}"]:not(:disabled)`)?.focus({ preventScroll: true }); });
  // 막대를 가리키거나 누르면 그날의 내용을 아래 줄에 보여 준다
  const pick = app.querySelector('[data-el=pick]'), show = i => {
    if (!pick) return; const x = w.days[i];
    pick.innerHTML = !x ? '<span class="sub">막대를 누르면 그날 한 것을 볼 수 있어요.</span>' : `<b>${md(x.d)} ${DOW[i]}요일</b> ${x.sec || x.r ? `${x.sec ? mins(x.sec) + ', ' : ''}${x.r}판<br><span class="sub">${VILLAGES.map((v, j) => x.v[j].sec || x.v[j].r ? `${v.name} ${x.v[j].sec ? mins(x.v[j].sec) + ' ' : ''}${x.v[j].r}판` : '').filter(Boolean).join(' · ')}${x.sec ? '' : ' (놀이 시간을 남기기 전이에요)'}</span>` : '<span class="sub">놀지 않았어요</span>'}`;
  };
  show(day);
  app.querySelectorAll('[data-day]').forEach(b => {
    const i = +b.dataset.day;
    b.addEventListener('click', () => { day = day === i ? -1 : i; app.querySelectorAll('[data-day]').forEach(q => q.setAttribute('aria-pressed', +q.dataset.day === day)); show(day); });
    b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') show(i); }); b.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') show(day); });
    b.addEventListener('focus', () => show(i)); b.addEventListener('blur', () => show(day));
  });
}

// 다른 일을 하다 돌아오면 저절로 새로 받는다
document.addEventListener('visibilitychange', () => { if (!document.hidden && me && data && Date.now() - at > 60000) open(); });
me?.refresh ? open() : login();
