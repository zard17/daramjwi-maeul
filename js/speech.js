import { state } from './store.js';
// 보리 목소리. Web Speech API(ko-KR)가 없거나 막혀 있으면 조용히 자막만 남는다.
export function speak(text) {
  if (!state.settings.voice) return;
  try {
    if (window.NativeTTS) { window.NativeTTS.speak(text.replace(/<[^>]+>/g, ' ')); return; }
    const ss = window.speechSynthesis; if (!ss || !window.SpeechSynthesisUtterance) return;
    ss.cancel(); const u = new SpeechSynthesisUtterance(text.replace(/<[^>]+>/g, ' ')); u.lang = 'ko-KR'; u.rate = 0.9; u.pitch = 1.2; ss.speak(u);
  } catch (e) { /* 자막만 */ }
}
export function hush() { try { if (window.NativeTTS) { window.NativeTTS.stop(); return; } window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) {} }
