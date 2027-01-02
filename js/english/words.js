// 영어섬 낱말: 목록, 스킬, 그림, 문제에 쓸 낱말과 오답 고르기. 영어 놀이는 여기 것만 쓰고 영어를 따로 적지 않는다. 설계는 docs/ENGLISH_PLAN.md.
// 새 낱말: 아래 LIST에 넣고, 글자뜰에 뜻이 같은 그림이 없으면 pics.js에 그린다. 고친 뒤 tools/check-english.mjs를 돌린다.
import * as store from '../store.js';
import { PICS } from '../wordart.js';
import EN_PICS from './pics.js';

// 단계(묶음)마다 새 철자 한 가지씩: 1) 짧은 a  2) 짧은 i·o  3) 짧은 e·u  4) 두 글자가 한 소리(sh·ck·ll·ng)와 이어진 자음
// '영어:한국어 뜻'. 뜻은 정답을 맞힌 뒤의 말과 그림 버튼의 이름에 쓴다.
// 읽기 쉬운 낱말과 그 나이에 아는 낱말은 다를 수 있어, 철자 순서는 지키되 익숙한 낱말을 더 자주 낸다. 근거는 docs/ENGLISH_PLAN.md 9장.
// 뜻 뒤의 *: 어린이 영어 단어장에 있는 익숙한 낱말(세 배 자주). -: 아이에게 낯선 낱말(정답으로 내지 않고, 다른 짝이 없을 때만 오답으로).
const LIST = {
  1: { 'cvc.a': 'cat:고양이* hat:모자* bat:박쥐* can:통조림 cap:야구 모자* map:지도* man:아저씨* bag:가방* ham:햄 jam:잼* tag:이름표- fan:선풍기 pan:프라이팬 dad:아빠* mat:매트* van:승합차 pad:메모장' },
  2: { 'cvc.i': 'pig:돼지* wig:가발- fin:상어 지느러미- pin:핀 bin:쓰레기통 lip:입술 lid:뚜껑 zip:지퍼', 'cvc.o': 'dog:개* log:통나무- dot:점- pot:냄비 box:상자* fox:여우 mop:대걸레- top:팽이' },
  3: { 'cvc.a': 'rat:쥐-', 'cvc.e': 'hen:암탉 pen:펜* net:그물* jet:비행기 leg:다리*', 'cvc.u': 'bug:벌레 rug:깔개* mug:머그잔 sun:해* bun:빵- sub:잠수함- tub:욕조 nut:도토리 hut:오두막 cup:컵* bus:버스*' },
  4: { digraph: 'ship:배* fish:물고기* dish:접시 shell:조개껍데기* shop:가게* bell:종* duck:오리* sock:양말* rock:바위* lock:자물쇠 ring:반지* king:왕*', blend: 'truck:트럭* clock:시계* flag:깃발* frog:개구리* sled:썰매- drum:북* plum:자두- nest:둥지* hand:손* sand:모래* vest:조끼-', 'cvc.i': 'kid:아이', 'cvc.e': 'bed:침대*' },
};
// 뜻이 같아 글자뜰 그림을 그대로 쓰는 낱말
const SAME = { hat: '모자', bag: '가방', map: '지도', dog: '개', fox: '여우', sun: '해', bus: '버스', duck: '오리', plum: '자두', frog: '개구리', hand: '손', kid: '아이', dad: '아빠' };
// 그림만 보면 서로 바꿔 불러도 되는 낱말. 한 문제의 보기에 함께 넣지 않는다.
const ALIKE = ['hat cap', 'pan pot lid', 'kid man dad', 'mug cup', 'fin fish', 'ship sub', 'truck bus van', 'mat rug', 'bag box'].map(s => s.split(' '));

// 듣기 버튼이 조개 그림이라, 정답으로 내면 글 옆에 정답 그림이 있게 된다. 오답으로만 쓴다.
const EAR = 'shell';

// 낱말을 첫소리 · 모음 · 끝소리로 나눈다: ship → ['sh', 'i', 'p']
export const parts = w => w.match(/^([^aeiou]*)([aeiou])(.*)$/).slice(1);
const rime = w => parts(w).slice(1).join('');
// 모든 낱말: { w: 영어, ko: 뜻, lv: 묶음(1~4), skill, know: 익숙한 정도(3 익숙함, 1 보통, 0 낯섦) }
export const WORDS = Object.entries(LIST).flatMap(([lv, sk]) => Object.entries(sk).flatMap(([skill, s]) =>
  s.split(/ (?=[a-z])/).map(x => { const [, w, ko, m] = x.match(/^(\w+):(.+?)([*-]?)$/); return { w, ko, lv: +lv, skill: `word.${skill}`, know: { '*': 3, '-': 0 }[m] ?? 1 }; })));
const BY = Object.fromEntries(WORDS.map(x => [x.w, x]));
export const ko = w => BY[w].ko;
export const skillOf = w => BY[w].skill;
export const inner = w => EN_PICS[w] || PICS[SAME[w]];
export const pic = (w, size = 120) => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 100 100" fill="none" stroke="#3B2A20" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${inner(w)}</svg>`;

export const alike = (a, b) => ALIKE.some(g => g.includes(a) && g.includes(b));
const upto = lv => WORDS.filter(x => x.lv <= lv).map(x => x.w);
// 오답 후보: first 첫 글자가 같고 끝소리는 다름(hat · ham), rime 끝소리가 같음(hat · cat), vowel 모음만 다름(hat · hut)
export function rivals(w, lv = 4) {
  const [on, v, end] = parts(w), all = upto(lv).filter(x => x !== w && !alike(x, w));
  const vowel = all.filter(x => { const p = parts(x); return p[0] === on && p[2] === end && p[1] !== v; });
  return { first: all.filter(x => x[0] === w[0] && rime(x) !== rime(w) && !vowel.includes(x)), rime: all.filter(x => rime(x) === rime(w)), vowel };
}
// 보기 하나를 만드는 오답 묶음들. 보기끼리도 서로 헷갈리는 그림이 없어야 한다. 5단계는 모음만 다른 낱말이 하나 더 붙는다.
export function optionSets(w, stage) {
  const r = rivals(w, Math.min(stage, 4)), out = [];
  for (const a of r.first) for (const b of r.rime) if (!alike(a, b)) {
    if (stage < 5) out.push([a, b]); else for (const c of r.vowel) if (!alike(a, c) && !alike(b, c)) out.push([a, b, c]);
  }
  const strange = o => o.filter(x => !BY[x].know).length, low = Math.min(...out.map(strange));
  return out.filter(o => strange(o) === low);   // 낯선 낱말이 가장 적은 묶음만
}
// 그 단계에서 정답이 될 수 있는 낱말(낯설지 않고, 첫 글자 짝과 끝소리 짝이 모두 있는 것만)
const pools = {};
export const targets = stage => pools[stage] ||= WORDS.filter(x => x.w !== EAR && x.know && (stage === 5 || x.lv <= stage) && optionSets(x.w, stage).length).map(x => x.w);

// 정답 낱말 하나. 그 단계의 새 낱말과 익숙한 낱말이 세 배, 아직 익히지 못한 스킬이 최대 세 배 더 잘 나온다.
const NEED = { unseen: 3, learning: 3, practicing: 2, secure: 1 };
export function pickWord(stage, rng) {
  const pool = targets(stage), wt = pool.map(w => (stage < 5 && BY[w].lv === stage ? 3 : 1) * BY[w].know * NEED[store.skillState(skillOf(w))]);
  let r = rng() * wt.reduce((a, b) => a + b, 0), i = 0; while (i < pool.length - 1 && (r -= wt[i]) >= 0) i++;
  return pool[i];
}
// 읽고 고르기의 보기. 정답 자리를 먼저 뽑는다.
export function pickOptions(w, stage, rng) {
  const out = rng.shuffle(rng.pick(optionSets(w, stage)));
  out.splice(rng.int(0, out.length), 0, w); return out;
}
