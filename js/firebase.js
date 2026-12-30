// Firebase REST 호출. 진도 잇기(sync.js)와 보호자 대시보드(dashboard/)만 쓴다. 놀이 파일은 부르지 않는다(PRD 원칙 7).
const API_KEY = 'AIzaSyDionQdrzxxgdpZFvTiC_RM3MbIT1BaoaM', PROJECT = 'daramjwi-maeul-e8d53';   // 비밀이 아니다. 지키는 것은 보안 규칙이다
export const DB = `projects/${PROJECT}/databases/(default)/documents`, FS = 'https://firestore.googleapis.com/v1/' + DB;

// 오류 code: 'offline' | 'denied' 허락되지 않은 계정 | 'server'
export const fail = code => Object.assign(new Error(code), { code });
export async function call(url, opt = {}) {
  const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 20000);   // 응답이 끝내 안 오면 인터넷이 없는 것으로 본다
  let res, body;
  try { res = await fetch(url, { ...opt, signal: stop.signal }); body = await res.json().catch(e => { if (res.ok) throw e; return {}; }); }
  catch (e) { throw fail('offline'); } finally { clearTimeout(timer); }
  if (res.ok) return body;
  const err = Array.isArray(body) ? body[0]?.error : body.error;
  throw Object.assign(fail(res.status === 403 ? 'denied' : 'server'), { http: res.status, status: err?.status, reason: String(err?.message || '') });
}
// 보호자 이메일 로그인: { localId, idToken, refreshToken, expiresIn }
export const signIn = (email, password) => call(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${API_KEY}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, password, returnSecureToken: true }) });
// 로그인 이어 가기: { user_id, id_token, refresh_token, expires_in }. 비밀번호가 바뀌었거나 계정이 없어졌으면 http 400
export const renew = refresh => call(`https://securetoken.googleapis.com/v1/token?key=${API_KEY}`, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: `grant_type=refresh_token&refresh_token=${encodeURIComponent(refresh)}` });
export const until = sec => Date.now() + (sec - 120) * 1000;   // 토큰을 다시 받을 시각

export const WHY = { offline: '인터넷에 연결되어 있지 않아요.', login: '다시 로그인해 주세요.', denied: '이 계정은 진도를 저장할 수 없어요. Firebase 보안 규칙을 확인해 주세요.', version: '앱을 새 버전으로 바꿔 주세요.', server: '서버와 맞추지 못했어요. 잠시 뒤 다시 해 주세요.' };
export const loginWhy = err => WHY[err.code] && !err.http ? WHY[err.code] : /TOO_MANY/.test(err.reason) ? '여러 번 틀려서 잠시 막혔어요. 조금 뒤에 다시 해 주세요.' : err.http === 400 ? '이메일이나 비밀번호가 맞지 않아요.' : WHY.server;
