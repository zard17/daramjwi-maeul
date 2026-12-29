// 소리: 보리의 한국어(ko-KR)와 영어 원어민 음성. 음성이 없거나 막혀 있으면 조용히 자막만 남는다.
// 웹은 Web Speech API, 안드로이드 앱은 MainActivity의 NativeTTS를 쓴다. 영어를 한국어 음성으로 대신 읽지 않는다.
import { state } from './store.js';
const plain = t => String(t).replace(/<[^>]+>/g, ' ');
const native = () => window.NativeTTS || null;
const web = () => (window.speechSynthesis && window.SpeechSynthesisUtterance) ? window.speechSynthesis : null;

// 영어권 음성을 고르는 순서(MainActivity.java의 EN과 같게 둔다)
const EN = ['en-US', 'en-CA', 'en-GB', 'en-AU', 'en-NZ', 'en-IE'];
// 애플 기기에 함께 들어 있는 장난 음성은 쓰지 않고, 기계음이 심한 음성은 같은 나라에 다른 것이 없을 때만 쓴다
const JOKE = /^(Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Good News|Jester|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox)\b/;
const ROBOT = /^(Eddy|Flo|Fred|Grandma|Grandpa|Jacques|Junior|Kathy|Ralph|Reed|Rocko|Sandy|Shelley)\b/;
// 음성 목록은 앱을 열고 조금 뒤에 오거나 신호 없이 바뀌기도 해서, 쓸 때마다 다시 본다
const tag = v => String(v.lang).replace('_', '-');   // 안드로이드 크롬은 en_US로 적는다
function enVoice() {
  const ss = web(); if (!ss) return null;
  let best = null, low = Infinity;
  for (const v of ss.getVoices()) {
    const c = EN.indexOf(tag(v));
    if (c < 0 || JOKE.test(v.name) || (!v.localService && navigator.onLine === false)) continue;
    const score = c * 10 + (ROBOT.test(v.name) ? 4 : 0) + (v.localService ? 0 : 2) - (/enhanced|premium/i.test(v.name) ? 1 : 0);
    if (score < low) { low = score; best = v; }
  }
  return best;
}
// 지금 한국어를 소리 낼 수 있는지. 목소리를 껐거나, 음성 목록에 한국어가 없으면 false. 목록이 비어 있으면(아직 모름) true로 본다. 기기 음소거는 알 수 없다.
export function hasKorean() {
  if (!state.settings.voice) return false;
  try {
    const n = native(); if (n) return !!n.ready() || performance.now() < 5000;   // 앱을 켠 직후에는 음성 엔진이 아직 켜지는 중일 수 있다(아직 모름)
    const ss = web(); if (!ss) return false;
    const vs = ss.getVoices(); return !vs.length || vs.some(v => /^ko\b/i.test(tag(v)));
  } catch (e) { return true; }
}
// 지금 영어를 소리 낼 수 있는지. 목소리를 껐거나 음성 목록을 아직 모르면 false. 듣기 버튼·듣기 놀이를 보일지 이것으로 정한다.
export function hasEnglish() {
  if (!state.settings.voice) return false;
  try { const n = native(); return n ? !!n.hasEnglish() : !!enVoice(); } catch (e) { return false; }
}
// 음성 목록이 늦게 왔을 때 부를 일을 건다(hasEnglish의 답이 바뀔 수 있다). 안드로이드 앱은 'nf-voices'를 보낸다. 그만 듣는 함수를 돌려준다.
export function onVoices(fn) {
  const ss = web();
  addEventListener('nf-voices', fn); try { ss?.addEventListener?.('voiceschanged', fn); } catch (e) {}
  return () => { removeEventListener('nf-voices', fn); try { ss?.removeEventListener?.('voiceschanged', fn); } catch (e) {} };
}

let live = [];   // 말하는 중인 문장을 붙들어 둔다(일부 브라우저는 놓치면 중간에 끊긴다)
function utter(ss, text, voice) {
  const u = new SpeechSynthesisUtterance(plain(text));
  if (voice) { u.voice = voice; u.lang = tag(voice); u.rate = 0.85; u.pitch = 1; } else { u.lang = 'ko-KR'; u.rate = 0.9; u.pitch = 1.2; }
  live.push(u); ss.speak(u);
}
// 한국어로 말한다. first를 주면 영어를 먼저, en을 주면 한국어가 끝난 뒤 이어서 영어로 말한다. 하던 말은 끊는다.
export function speak(text, { en, first } = {}) {
  if (!state.settings.voice) return;
  try {
    const n = native(); if (n) {
      if (first && hasEnglish()) { n.speakEn(plain(first), false); n.speakAfter(plain(text)); } else n.speak(plain(text));
      if (en && hasEnglish()) n.speakEn(plain(en), true); return;
    }
    const ss = web(); if (!ss) return;
    ss.cancel(); live = [];
    const v = (en || first) && enVoice(); if (v && first) utter(ss, first, v);
    utter(ss, text); if (v && en) utter(ss, en, v);
  } catch (e) { /* 자막만 */ }
}
// 영어만 말한다(듣기 버튼). 하던 말은 끊는다. 영어 음성이 없으면 아무 소리도 내지 않는다.
export function speakEn(text) {
  if (!hasEnglish()) return;
  try {
    const n = native(); if (n) { n.speakEn(plain(text), false); return; }
    const ss = web(), v = enVoice(); ss.cancel(); live = []; utter(ss, text, v);
  } catch (e) { /* 소리 없이 */ }
}
export function hush() { try { const n = native(); if (n) { n.stop(); return; } live = []; window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) {} }
