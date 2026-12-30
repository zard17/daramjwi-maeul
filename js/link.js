// 보호자 로그인 화면(기기 간 진도 잇기). 보호자 화면에서만 들어온다. 화면 키보드에 가리지 않게 칸을 위쪽에 둔다.
import * as art from './art.js';
import * as sync from './sync.js';
export const WHY = { offline: '인터넷에 연결되어 있지 않아요.', login: '다시 로그인해 주세요.', denied: '이 계정은 진도를 저장할 수 없어요. Firebase 보안 규칙을 확인해 주세요.', version: '앱을 새 버전으로 바꿔 주세요.', server: '서버와 맞추지 못했어요. 잠시 뒤 다시 해 주세요.' };
const when = t => { const d = new Date(t); return `${d.getMonth() + 1}월 ${d.getDate()}일 ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`; };
// 보호자 화면 카드에 적는 한 줄
export const linkText = () => { const s = sync.status(); return !s.linked ? '연결 안 됨' : s.err ? WHY[s.err] : s.last ? `저절로 맞추는 중 · ${when(s.last)}에 맞춤` : '저절로 맞추는 중'; };

export function link(root, nav) {
  const s = sync.status(), box = 'height:64px;border-radius:18px;border:3px solid var(--ink);background:#fff;font:22px system-ui,sans-serif;padding:0 18px;box-sizing:border-box;-webkit-user-select:text;user-select:text';
  root.innerHTML = `<div class="scr parent" style="font-family:'Apple SD Gothic Neo','Malgun Gothic','Noto Sans KR',system-ui,sans-serif">
<div style="display:flex;align-items:center;justify-content:space-between"><h1>다른 기기와 진도 잇기</h1><button class="btn" data-el="back" style="height:64px;font-size:22px">${art.svgIcon(art.I.back, 26)} 보호자 화면</button></div>
<form class="card" data-el="form" style="display:flex;flex-direction:column;gap:10px">
${s.linked ? `<div data-el="state" style="font-size:22px">${linkText()}</div>
${s.err ? '' : '<div style="font-size:18px;color:#6B5546">따로 누를 것은 없어요. 앱을 열 때, 놀이를 마칠 때, 그리고 앱을 켜 둔 동안 30초마다 저절로 맞춰요.</div>'}
<div style="display:flex;gap:12px">${s.err && s.err !== 'login' ? '<button type="button" class="tog" data-el="now">다시 맞추기</button>' : ''}<button type="button" class="tog" data-el="out">연결 끊기</button></div>` : ''}
${!s.linked || s.err === 'login' ? `<div style="display:flex;gap:12px"><input data-el="email" type="email" autocomplete="username" autocapitalize="none" spellcheck="false" aria-label="이메일" placeholder="이메일" style="flex:1;min-width:0;${box}"><input data-el="pw" type="password" autocomplete="current-password" aria-label="비밀번호" placeholder="비밀번호" style="flex:1;min-width:0;${box}"><button class="tog" data-el="go" aria-pressed="true">로그인</button></div>` : ''}
<div data-el="msg" role="status" style="font-size:18px;color:#6B5546;min-height:26px"></div></form>
<div class="card" style="font-size:18px;line-height:1.6;color:#6B5546">같은 계정으로 로그인한 기기끼리 단계, 스티커, 놀이 기록을 이어요. 하루 놀이 시간은 모든 기기를 더해서 세요.<br>놀이 기록과 설정만 올리고, 아이 이름이나 사진은 올리지 않아요. 연결을 끊으면 더 올리지 않고, 이 기기의 기록은 그대로 남아요.</div></div>`;
  const $ = k => root.querySelector(`[data-el="${k}"]`), here = $('form'), say = t => { if (here.isConnected) $('msg').textContent = t; };
  $('back').addEventListener('click', () => nav('parent'));
  $('out')?.addEventListener('click', () => { sync.logout(); link(root, nav); });
  $('now')?.addEventListener('click', async () => { say('맞추고 있어요…'); await sync.sync(); if (here.isConnected) link(root, nav); });
  // 화면을 보고 있는 동안 저절로 맞춘 시각이 바뀌게. 로그인 칸에 적고 있으면 건드리지 않는다
  if (s.linked) { const t = setInterval(() => { if (!here.isConnected) clearInterval(t); else if (busy || $('email')?.value || $('pw')?.value || here.contains(document.activeElement)) return; else if (sync.status().err !== s.err) { clearInterval(t); link(root, nav); } else $('state').textContent = linkText(); }, 1000); }
  let busy = false;
  here.addEventListener('submit', async e => {
    e.preventDefault(); if (busy || !$('email')) return;
    const email = $('email').value.trim(), pw = $('pw').value; if (!email || !pw) { say('이메일과 비밀번호를 적어 주세요.'); return; }
    busy = true; say('연결하고 있어요…'); $('pw').blur(); $('email').blur();
    try { await sync.login(email, pw); if (here.isConnected) link(root, nav); }
    catch (err) { say(WHY[err.code] && !err.http ? WHY[err.code] : /TOO_MANY/.test(err.reason) ? '여러 번 틀려서 잠시 막혔어요. 조금 뒤에 다시 해 주세요.' : err.http === 400 ? '이메일이나 비밀번호가 맞지 않아요.' : WHY.server); }
    busy = false;
  });
}
