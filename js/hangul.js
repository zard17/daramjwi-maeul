// 글자뜰(한글) 공용: 낱자 묶음, 낱말 목록, 글자 쪼개기·모으기, 낱말 그림, 소리.
// 놀이는 여기 것만 쓰고 낱말·낱자를 따로 적어 두지 않는다. 계획과 근거는 docs/HANGUL_PLAN.md.
import * as store from './store.js';
import { speak } from './speech.js';
import { PICS } from './wordart.js';

export const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', JUNG = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
// 글자 하나 → { c: 첫소리, v: 가운뎃소리, f: 받침 있음 }. 한글 글자가 아니면 null
export function split(ch) { const n = ch.charCodeAt(0) - 0xAC00; if (n < 0 || n > 11171) return null; return { c: CHO[Math.floor(n / 588)], v: JUNG[Math.floor(n % 588 / 28)], f: n % 28 !== 0 }; }
export const join = (c, v) => String.fromCharCode(0xAC00 + CHO.indexOf(c) * 588 + JUNG.indexOf(v) * 28);
// 모음이 자음 오른쪽에 붙는지(ㅏㅓㅣ…) 아래에 붙는지(ㅗㅜㅡ…)
export const below = v => 'ㅗㅛㅜㅠㅡ'.includes(v);

// 낱자 묶음(도입 순서). 묶음 6은 받침 낱말(통낱말로만).
export const BUNDLES = [null,
  { c: 'ㅇㄱㄴ', v: 'ㅏㅣㅗㅜ' }, { c: 'ㅁㅂㅅ', v: 'ㅓ' }, { c: 'ㄹㄷㅈㅎ', v: 'ㅡ' }, { c: 'ㅋㅌㅍㅊ', v: 'ㅑㅕㅛㅠ' }, { c: 'ㄲㄸㅃㅆㅉ', v: 'ㅐㅔ' }];
export const MAXB = 5;
export const cons = (b = bundle()) => BUNDLES.slice(1, b + 1).map(x => x.c).join('').split('');
export const vows = (b = bundle()) => BUNDLES.slice(1, b + 1).map(x => x.v).join('').split('');
// 흔히 쓰는 글자(KS X 1001의 2350자)인지. 땨·쌰 같은 드문 글자는 Jua 서체에 없어 다른 글씨로 보이므로 문제에 내지 않는다.
const COMMON = (() => { try { const d = new TextDecoder('euc-kr'), set = new Set(); for (let a = 0xB0; a <= 0xC8; a++) for (let b = 0xA1; b <= 0xFE; b++) set.add(d.decode(new Uint8Array([a, b]))); return set.size > 2000 ? set : null; } catch (e) { return null; } })();
const RARE = '땨뚀뜌쌰쎠쓔쬬';
export const common = ch => COMMON ? COMMON.has(ch) : !RARE.includes(ch);
export const syllables = (b = bundle()) => cons(b).flatMap(c => vows(b).map(v => join(c, v))).filter(common);
// 낱자 하나만 다른 글자들 (같은 묶음 안에서). kind: 'c' 자음만 다름, 'v' 모음만 다름, 없으면 둘 다
export function near(ch, b = bundle(), kind) {
  const s = split(ch); if (!s) return [];
  const out = [];
  if (kind !== 'v') for (const c of cons(b)) if (c !== s.c) out.push(join(c, s.v));
  if (kind !== 'c') for (const v of vows(b)) if (v !== s.v) out.push(join(s.c, v));
  return out.filter(common);
}
// 생김새가 닮아 헷갈리는 모음 짝
export const TWINS = [['ㅏ', 'ㅓ'], ['ㅗ', 'ㅜ'], ['ㅑ', 'ㅕ'], ['ㅛ', 'ㅠ'], ['ㅐ', 'ㅔ'], ['ㅏ', 'ㅑ'], ['ㅓ', 'ㅕ'], ['ㅗ', 'ㅛ'], ['ㅜ', 'ㅠ'], ['ㅡ', 'ㅣ']];

const LIST = [null,
  '아기 아이 오이 고기 누나 가구 이 나',
  '나무 나비 바나나 소 비 무 비누 모기 어머니 거미 바구니 고구마 소나무 이마',
  '다리 머리 모자 바지 하마 오리 지도 구두 두부 가지 자두 아버지 라디오 버스 다리미 사자 바다 사다리 주머니 두더지 도마 주스 주사기',
  '포도 토마토 치마 기차 고추 피아노 우유 여우 야구 휴지 코 타조 파 도토리 초 차 카드 파도 치즈 혀 피자 포크 티셔츠',
  '새 개 배 게 해 고래 노래 매미 세모 네모 가게 토끼 아빠 오빠 뽀뽀 까치 코끼리 뿌리 찌개 메뚜기 베개 무지개 지우개 새우 배추 그네 개구리 개미 조개 해바라기 케이크',
  '악어 곰 문 별 달 산 강 공 집 책 눈 손 발 밥 물 꽃 수박 사탕 연필 가방 우산 기린 수건 풍선 김밥 당근'];
// 모든 낱말: { w: 낱말, b: 묶음(1~6), n: 글자 수 }. 그림이 아직 없는 낱말은 빠진다.
export const ALL = LIST.flatMap((s, b) => s ? s.split(' ').map(w => ({ w, b, n: w.length })) : []);
export const hasPic = w => !!PICS[w];
export const WORDS = () => ALL.filter(x => hasPic(x.w));
// 낱말 그림 (100×100). 그림이 없으면 빈 칸.
export const pic = (w, size = 120) => `<svg role="img" aria-label="${w} 그림" width="${size}" height="${size}" viewBox="0 0 100 100" fill="none" stroke="#3B2A20" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${PICS[w] || `<rect x="6" y="6" width="88" height="88" rx="12" fill="#fff" stroke-dasharray="4 6"/><text x="50" y="60" text-anchor="middle" font-size="26" fill="#3B2A20" stroke="none">${w}</text>`}</svg>`;

// 지금 묶음. 한 묶음에서 8판을 끝내면 다음 묶음이 열린다(보호자 화면에서 바꿀 수 있다).
// 같은 놀이는 묶음마다 2판까지만 센다: 한 놀이만 되풀이해서 새 낱자가 열리지 않게, 적어도 네 가지 놀이를 하게.
export const han = () => store.state.han;
export const bundle = () => Math.min(MAXB, Math.max(1, han().bundle || 1));
export const PER_BUNDLE = 8;
export const PER_GAME = 2;
// han.n = 이 묶음에서 센 판 수, han.by = 놀이별로 센 판 수
export function setBundle(b) { Object.assign(han(), { bundle: Math.min(MAXB, Math.max(1, b)), n: 0, by: {} }); store.save(); }
export function roundDone(id) {
  const h = han(), by = h.by || (h.by = {}); if ((by[id] || 0) >= PER_GAME) return;
  by[id] = (by[id] || 0) + 1; h.n = (h.n || 0) + 1;
  if (h.n >= PER_BUNDLE && bundle() < MAXB) setBundle(bundle() + 1); else store.save();
}
// 지금 묶음까지의 낱말(받침 없는 것). opts: { min, max 묶음, len: 글자 수 또는 [최소, 최대], batchim: true면 받침 낱말도 }
export function words({ min = 1, max = bundle(), len, batchim = false } = {}) {
  const [l0, l1] = Array.isArray(len) ? len : len ? [len, len] : [1, 9];
  return WORDS().filter(x => ((x.b >= min && x.b <= max) || (batchim && x.b === 6)) && x.n >= l0 && x.n <= l1).map(x => x.w);
}
// 낱말 n개를 겹치지 않게 뽑는다. 지금 묶음의 낱말이 세 배 더 잘 나온다.
export function pickWords(rng, n, opts = {}) {
  const b = opts.max ?? bundle(), pool = words(opts), bOf = Object.fromEntries(ALL.map(x => [x.w, x.b]));
  const out = [];
  while (out.length < n && out.length < pool.length) {
    const rest = pool.filter(w => !out.includes(w)), wt = rest.map(w => bOf[w] === b ? 3 : 1), sum = wt.reduce((a, c) => a + c, 0);
    let r = rng() * sum, i = 0; while (i < rest.length - 1 && (r -= wt[i]) > 0) i++;
    out.push(rest[i]);
  }
  return out;
}
// 그림만 보면 서로 바꿔 불러도 되거나 소리가 같은 낱말(개·게). 그림을 고르는 한 문제의 보기에 함께 넣지 않는다.
const ALIKE = ['나 아이 오빠 이마 머리 코', '아이 누나', '아버지 아빠 오빠', '나무 소나무', '바다 파도', '새 오리 까치 타조', '차 버스', '개 게'].map(s => s.split(' '));
export const alike = (a, b) => ALIKE.some(g => g.includes(a) && g.includes(b));
// "오리 모자"처럼 두 낱말을 이어 읽는 말의 앞말(누구)과 뒷말(무엇). 모두 WORDS에 있는 낱말이다.
const WHO = '아기 아이 누나 나비 소 모기 어머니 거미 하마 오리 아버지 사자 두더지 여우 타조 개 고래 토끼 아빠 오빠 까치 코끼리 메뚜기 개구리 개미'.split(' ');
const THING = '비누 바구니 모자 바지 지도 구두 라디오 버스 다리미 사다리 주머니 도마 주스 치마 기차 피아노 우유 휴지 카드 포크 티셔츠 피자 치즈 베개 지우개 그네 케이크'.split(' ');
export const isWho = w => WHO.includes(w);
export const isThing = w => THING.includes(w);
// 소리 없이 글자를 묻는 그림: 낱말 그림 옆에 그 글자만 비운 낱말(모기 그림 + ?기). api.say의 pic으로 쓴다.
// blankWord는 글자 t가 든 두 글자 넘는 낱말을 고른다. not에 든 낱말(화면에 이미 나온 것)은 피하고, 없으면 null. 아기는 "아가"로도 읽을 수 있어 ‘기’를 묻는 데 쓰지 않는다.
export function blankWord(rng, t, not = []) { const ws = words({ len: [2, 3] }).filter(w => w.includes(t) && !not.includes(w) && !(w === '아기' && t === '기')); return ws.length ? rng.pick(ws) : null; }
export function blankPic(w, t) {
  const s = w.length > 2 ? 66 : 84, cell = (ch, q) => `<span style="flex:none;box-sizing:border-box;width:${s}px;height:${s}px;border-radius:18px;border:4px ${q ? 'dashed' : 'solid'} #3B2A20;background:${q ? '#FFC857' : '#fff'};display:flex;align-items:center;justify-content:center;font-size:${Math.round(s * .64)}px;line-height:1">${q ? '?' : ch}</span>`;
  return pic(w, 98) + [...w].map(ch => cell(ch, ch === t)).join('');
}
// 소리: 낱말, 글자 하나, 한 글자씩 끊어 읽기("나, 무")
export const sayWord = w => speak(w);
export const saySyl = ch => speak(ch);
export const saySlow = w => speak([...w].join(', '));
// 가짜 낱말(낱자 하나 바꾼 말)을 만들 때 걸러 낼 민망하거나 거친 말
const RUDE = ['보지', '자지', '고자', '유두', '시바', '씨바', '시부', '씨부', '새끼', '쌔끼', '새키', '개새', '지미', '니미', '애미', '에미', '조까', '자위', '구라', '호구', '호로', '후레', '뻐큐', '빠구리', '찌찌', '쭈쭈', '꼬추', '야사', '야스', '야해', '세스', '쎄스', '뒤져', '디져', '꺼져', '또라이', '쓰레기', '찐따', '바보', '머저리', '아가리', '대가리', '시키', '애자', '조지', '누드', '마구라', '부라', '미치', '주거', '주기자', '거지', '돼지', '추녀', '지저', '더러', '시체', '자해', '마비', '바퀴'];
export const rude = s => RUDE.some(b => s.includes(b));
