// 씨앗으로 재현되는 난수. rng() → [0,1), rng.int(a,b) → a..b 정수, rng.pick(arr), rng.shuffle(arr) → 새 배열
export function makeRng(seed = (Date.now() ^ (Math.random() * 2 ** 32)) >>> 0) {
  let s = seed >>> 0;
  const rng = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  rng.int = (a, b) => a + Math.floor(rng() * (b - a + 1));
  rng.pick = arr => arr[Math.floor(rng() * arr.length)];
  rng.shuffle = arr => { const r = [...arr]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
  return rng;
}
export const hashStr = s => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
