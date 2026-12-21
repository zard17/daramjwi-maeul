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
// 기존 그림이 실제로 나타내는 상품의 코너. ‘배’ 그림은 돛단배라 과일로 분류하지 않는다.
export const marketAisle = Object.fromEntries(Object.entries({
  과일: '바나나 자두 포도 수박',
  채소: '오이 무 고구마 가지 고추 파 배추 당근',
  육류: '고기', 유제품: '우유 치즈', 베이커리: '케이크',
  놀이: '카드 공 풍선', 생활: '가구 비누 바구니 도마 다리미 휴지 포크 수건 우산',
  식품: '두부 주스 피자 밥 물 사탕 김밥', 문구: '지도 책 연필 가방',
}).flatMap(([aisle, list]) => list.split(' ').map(w => [w, aisle])));
// 모든 낱말: { w: 낱말, b: 묶음(1~6), n: 글자 수 }. 그림이 아직 없는 낱말은 빠진다.
export const ALL = LIST.flatMap((s, b) => s ? s.split(' ').map(w => ({ w, b, n: w.length })) : []);
export const hasPic = w => !!PICS[w];
export const WORDS = () => ALL.filter(x => hasPic(x.w));
// 낱말 그림 (100×100). 그림이 없으면 빈 칸.
export const pic = (w, size = 120) => `<svg role="img" aria-label="${w} 그림" width="${size}" height="${size}" viewBox="0 0 100 100" fill="none" stroke="#3B2A20" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${PICS[w] || `<rect x="6" y="6" width="88" height="88" rx="12" fill="#fff" stroke-dasharray="4 6"/><text x="50" y="60" text-anchor="middle" font-size="26" fill="#3B2A20" stroke="none">${w}</text>`}</svg>`;

// 지금 묶음. 한 묶음에서 8판을 끝내면 다음 묶음이 열린다(보호자 화면에서 바꿀 수 있다).
export const han = () => store.state.han;
export const bundle = () => Math.min(MAXB, Math.max(1, han().bundle || 1));
export const PER_BUNDLE = 8;
export function roundDone() { const h = han(); h.n = (h.n || 0) + 1; if (h.n >= PER_BUNDLE && bundle() < MAXB) { h.bundle = bundle() + 1; h.n = 0; } store.save(); }
// 지금 묶음까지의 낱말(받침 없는 것). opts: { min, max 묶음, len: 글자 수 또는 [최소, 최대], batchim: true면 받침 낱말도 }
export function words({ min = 1, max = bundle(), len, batchim = false, market = false } = {}) {
  const [l0, l1] = Array.isArray(len) ? len : len ? [len, len] : [1, 9];
  const letters = market && { c: cons(max), v: vows(max) };
  return WORDS().filter(x => ((x.b >= min && x.b <= max) || (batchim && x.b === 6)) && x.n >= l0 && x.n <= l1)
    .filter(x => !market || (marketAisle[x.w] && [...x.w].every(ch => {
      const { c, v } = split(ch); return letters.c.includes(c) && letters.v.includes(v);
    }))).map(x => x.w);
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
// 소리: 낱말, 글자 하나, 한 글자씩 끊어 읽기("나, 무")
export const sayWord = w => speak(w);
export const saySyl = ch => speak(ch);
export const saySlow = w => speak([...w].join(', '));
// 가짜 낱말(낱자 하나 바꾼 말)을 만들 때 걸러 낼 민망하거나 거친 말
const RUDE = ['보지', '자지', '고자', '유두', '시바', '씨바', '시부', '씨부', '새끼', '쌔끼', '새키', '개새', '지미', '니미', '애미', '에미', '조까', '자위', '구라', '호구', '호로', '후레', '뻐큐', '빠구리', '찌찌', '쭈쭈', '꼬추', '야사', '야스', '야해', '세스', '쎄스', '뒤져', '디져', '꺼져', '또라이', '쓰레기', '찐따', '바보', '머저리', '아가리', '대가리', '시키', '애자', '조지', '누드', '마구라', '부라', '미치', '주거', '주기자', '거지', '돼지', '추녀', '지저', '더러', '시체', '자해', '마비', '바퀴'];
export const rude = s => RUDE.some(b => s.includes(b));
