// 영어섬 문장: 틀, 낱말, 문장마다의 장면 보기. 장면 그림은 scenes.js, 낱말 목록은 words.js. 문장은 모두 이 앱을 위해 새로 쓴 것이다.
// 단계: 1) 물건 I see a cat.  2) 색 I see a red hat.  3) 동작 The dog can run.  4) 자리 The hat is in the box.  5) 색과 자리 The red hat is on the bed.
import { pickWord, pickOptions, targets, alike, ko } from './words.js';

// 장면 하나 = { obj 물건, color 색, act 동작, prep 자리말, place 장소 } 가운데 그 문장에 있는 것만
export const COLORS = { red: '빨간', blue: '파란', green: '초록', yellow: '노란' };
export const ACTS = { run: '달리는', nap: '낮잠 자는', hop: '깡충 뛰는', dig: '땅 파는' };
const PREPS = { in: '안의', on: '위의', under: '밑의' };
// 장소마다 그릴 수 있는 자리
export const PLACES = { box: ['in', 'on'], bed: ['on', 'under'], tub: ['in', 'under'], hut: ['in', 'on'] };
// 단계마다 나오는 물건. 색을 말하는 단계에는 색을 바꿔 그릴 수 있는 것만 쓴다(scenes.js의 TINT).
export const OBJS = {
  2: ['hat', 'bag', 'cap', 'pot', 'fan', 'top'],
  3: ['cat', 'dog', 'pig', 'fox', 'hen'],
  4: ['cat', 'dog', 'pig', 'fox', 'hen', 'hat', 'cap', 'mug', 'sock', 'jam'],
  5: ['hat', 'cap', 'bag', 'mug', 'cup', 'sock'],
};
const SKILL = [null, 'see', 'color', 'action', 'place', 'two'];

// 문장을 [글, 뜻하는 것] 조각으로. 힌트가 어느 낱말을 칠할지 이것으로 안다.
export function tokens(s) {
  if (s.act) return [['The'], [s.obj, 'obj'], ['can'], [s.act, 'act']];
  if (s.place) return [['The'], ...(s.color ? [[s.color, 'color']] : []), [s.obj, 'obj'], ['is'], [s.prep, 'prep'], ['the'], [s.place, 'place']];
  return [['I'], ['see'], ['a'], ...(s.color ? [[s.color, 'color']] : []), [s.obj, 'obj']];
}
export const text = s => tokens(s).map(t => t[0]).join(' ') + '.';
// 장면을 한국어로: '침대 위의 빨간 모자'
export const koOf = s => [s.place && `${ko(s.place)} ${PREPS[s.prep]}`, s.color && COLORS[s.color], s.act && ACTS[s.act], ko(s.obj)].filter(Boolean).join(' ');

const valid = s => !s.place || (PLACES[s.place].includes(s.prep) && s.obj !== s.place);
// 한 문제 안에서 바꿔 볼 값. 그림이 헷갈리는 물건, 가려내기 어려운 빨강·초록은 짝짓지 않는다.
const RG = ['red', 'green'];
function others(stage, dim, v) {
  if (dim === 'obj') return OBJS[stage].filter(x => x !== v && !alike(x, v));
  if (dim === 'color') return Object.keys(COLORS).filter(x => x !== v && !(RG.includes(x) && RG.includes(v)));
  if (dim === 'act') return Object.keys(ACTS).filter(x => x !== v);
  if (dim === 'prep') return Object.keys(PREPS).filter(x => x !== v);
  return Object.keys(PLACES).filter(x => x !== v);
}
const PAIRS = { 2: [['color', 'obj']], 3: [['obj', 'act']], 4: [['obj', 'prep'], ['obj', 'place'], ['prep', 'place']], 5: [['color', 'prep'], ['color', 'place'], ['color', 'obj'], ['obj', 'prep']] };

// 문제 하나: { s 정답 장면, options 장면 셋, at 정답 자리, skill }
// 두 가지(예: 색과 물건)를 하나씩 바꾼 넷 가운데 정답과 다른 둘을 쓴다. 그래서 그림 셋만 견주어서는 정답을 알 수 없다.
export function makeSentence(stage, rng) {
  const at = rng.int(0, 2), done = (s, wrong) => { const o = rng.shuffle(wrong); o.splice(at, 0, s); return { s, options: o, at, skill: `sentence.${SKILL[stage]}` }; };
  if (stage === 1) { const w = pickWord(2, rng); return done({ obj: w }, pickOptions(w, 2, rng).filter(x => x !== w).map(obj => ({ obj }))); }
  for (;;) {
    const s = { obj: rng.pick(OBJS[stage]) };
    if (stage === 2 || stage === 5) s.color = rng.pick(Object.keys(COLORS));
    if (stage === 3) s.act = rng.pick(Object.keys(ACTS));
    if (stage >= 4) { s.place = rng.pick(Object.keys(PLACES)); s.prep = rng.pick(PLACES[s.place]); }
    const [d1, d2] = rng.pick(PAIRS[stage]), a = { [d1]: rng.pick(others(stage, d1, s[d1])) }, b = { [d2]: rng.pick(others(stage, d2, s[d2])) };
    const wrong = [{ ...s, ...a }, { ...s, ...b }, { ...s, ...a, ...b }];
    if (wrong.every(valid)) return done(s, rng.shuffle(wrong).slice(0, 2));
  }
}

// ── 문장의 빈칸 채우기 (낱말 다리) ──
// 자주 나오는 낱말. 그림으로는 알 수 없어서 문장을 듣고 찾는다. far 생김새가 다른 오답, near 첫 글자나 모양이 닮은 오답. 들은 문장에 있는 낱말은 오답에서 빼므로(makeGap), 빼고도 둘은 남게 적는다.
const SIGHT = {
  see: { far: ['is', 'my', 'the'], near: ['she', 'say'] }, can: { far: ['see', 'is', 'my'], near: ['ran', 'came'] },
  is: { far: ['can', 'see', 'my'], near: ['in', 'it', 'his'] }, the: { far: ['can', 'my', 'see'], near: ['they', 'then', 'he'] },
};
// 그 낱말이 든 문장의 단계. the는 문장 가운데의 것만 비운다(첫 낱말은 The라서 글자가 달라진다)
const FRAME = { see: [1, 2], can: [3], is: [4], the: [4] };
// 그림을 보고 채울 때 비우는 것
const GAPS = { 2: ['color'], 3: ['act'], 4: ['prep', 'place'], 5: ['color', 'obj', 'prep', 'place'] };
// 문제 하나: { s 장면, gap 비운 조각 번호, options 낱말 셋, at 정답 자리, heard 듣고 푸는 문제인지, skill, item }
// 단계: 1) 물건 I see a _.  2) 색 I see a _ hat.  3) 동작과 자리 The dog can _. / The hat is _ the box.  4) 듣고 자주 나오는 낱말  5) 듣고, 닮은 낱말 가운데서
// ears: 영어 소리를 들을 수 있는지. 들을 수 없으면 4·5단계도 그림을 보고 채운다(자리 문장, 색과 자리 문장).
// 그림이 뜻을 알려 주는 쉬운 읽기라서 gap.picture에 따로 적는다. 낱말 읽기(word.*)와 문장 읽기(sentence.*)의 기록을 덮지 않는다.
export function makeGap(stage, rng, ears) {
  const pack = (s, gap, wrong, more) => { const at = rng.int(0, 2), options = rng.shuffle(wrong).slice(0, 2); options.splice(at, 0, tokens(s)[gap][0]); return { s, gap, options, at, ...more }; };
  if (stage > 3 && ears) {
    const w = rng.pick(Object.keys(SIGHT)), { s } = makeSentence(rng.pick(FRAME[w]), rng), said = tokens(s).map(t => t[0].toLowerCase());
    return pack(s, tokens(s).findLastIndex(t => t[0] === w), SIGHT[w][stage === 4 ? 'far' : 'near'].filter(x => !said.includes(x)), { heard: true, skill: 'listen.sight', item: `${w}: ${text(s)}` });
  }
  if (stage === 1) {
    const w = pickWord(1, rng), all = targets(1).filter(x => x[0] !== w[0] && x.slice(1) !== w.slice(1) && !alike(x, w));
    return pack({ obj: w }, 3, all, { heard: false, skill: 'gap.picture', item: text({ obj: w }) });
  }
  const form = stage === 3 ? rng.pick([3, 4]) : stage, { s } = makeSentence(form, rng), dim = rng.pick(stage === 3 && form === 4 ? ['prep'] : GAPS[form]);
  let wrong = others(form, dim, s[dim]);
  if (dim === 'color') wrong = rng.shuffle(wrong).filter((c, i, a) => !(RG.includes(c) && a.slice(0, i).some(x => RG.includes(x))));   // 빨강과 초록은 한 문제에 함께 내지 않는다
  return pack(s, tokens(s).findIndex(t => t[1] === dim), wrong, { heard: false, skill: 'gap.picture', item: `${s[dim]}: ${text(s)}` });
}
