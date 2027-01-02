// 영어섬 낱말 검사. 낱말이나 그림을 고친 뒤 돌린다: node --experimental-default-type=module tools/check-english.mjs
import { WORDS, inner, parts, targets, optionSets, pickWord, pickOptions, alike, skillOf } from '../js/english/words.js';
import { makeSentence, makeGap, text, tokens, koOf, OBJS, PLACES } from '../js/english/sentences.js';
import { scene, canTint } from '../js/english/scenes.js';
import { makeRng } from '../js/rng.js';
const bad = [], need = (ok, msg) => { if (!ok) bad.push(msg); };
const lvOf = Object.fromEntries(WORDS.map(x => [x.w, x.lv])), knowOf = Object.fromEntries(WORDS.map(x => [x.w, x.know])), end = w => parts(w).slice(1).join('');
need(new Set(WORDS.map(x => x.w)).size === WORDS.length, '같은 낱말이 두 번 있음');
need(new Set(WORDS.map(x => x.ko)).size === WORDS.length, '뜻이 같은 낱말이 있음');
for (const { w, ko } of WORDS) {
  need(/^[a-z]+$/.test(w) && /^[가-힣 ]+$/.test(ko), `${w}: 적은 모양`);
  need(inner(w), `${w}: 그림 없음`); need(!/<text/.test(inner(w) || ''), `${w}: 그림에 글자`);
}
for (let stage = 1; stage <= 5; stage++) {
  const pool = targets(stage), fresh = pool.filter(w => stage === 5 || lvOf[w] === stage), slots = {}, count = {}, rng = makeRng(stage * 97);
  need(fresh.length >= 6, `${stage}단계: 새 정답 낱말 ${fresh.length}개`);
  need(pool.every(w => knowOf[w]), `${stage}단계: 낯선 낱말이 정답`);
  need(!pool.includes('shell'), `${stage}단계: 듣기 버튼과 같은 조개가 정답`);
  for (const w of pool) for (const s of optionSets(w, stage)) {
    const all = [w, ...s];
    need(new Set(all).size === (stage === 5 ? 4 : 3), `${stage}단계 ${all}: 보기 수`);
    need(all.every(x => stage === 5 || lvOf[x] <= stage), `${stage}단계 ${all}: 아직 안 배운 철자`);
    need(s[0][0] === w[0] && end(s[0]) !== end(w), `${stage}단계 ${all}: 첫 글자 짝`);
    need(end(s[1]) === end(w), `${stage}단계 ${all}: 끝소리 짝`);
    if (stage === 5) { const [a, b] = [parts(w), parts(s[2])]; need(a[0] === b[0] && a[1] !== b[1] && a[2] === b[2], `${stage}단계 ${all}: 모음만 다른 짝`); }
    need(!all.some((a, i) => all.some((b, j) => i < j && alike(a, b))), `${stage}단계 ${all}: 헷갈리는 그림`);
  }
  const N = 3000;
  for (let i = 0; i < N; i++) { const w = pickWord(stage, rng), o = pickOptions(w, stage, rng), k = o.indexOf(w); need(k >= 0, `${stage}단계 ${w}: 정답 없음`); slots[k] = (slots[k] || 0) + 1; count[w] = (count[w] || 0) + 1; }
  const known = pool.reduce((n, w) => n + (knowOf[w] === 3 ? count[w] || 0 : 0), 0) / N; need(known > .5, `${stage}단계: 익숙한 낱말이 ${known}`);
  const top = Math.max(...Object.values(slots)) / N; need(top < (stage === 5 ? .32 : .4), `${stage}단계: 정답 자리 쏠림 ${top}`);
  console.log(`${stage}단계 정답 ${pool.length}개(새 낱말 ${fresh.length}개): ${fresh.join(' ')} | 자리 ${Object.values(slots)} | 익숙한 낱말 ${(known * 100).toFixed(0)}% | 가장 잦은 낱말 ${(Math.max(...Object.values(count)) / N * 100).toFixed(0)}%`);
}
// 스킬을 '익힘'으로 보려면 서로 다른 문항이 다섯 개 있어야 한다(store.js의 skillState)
const bySkill = {}; for (let s = 1; s <= 5; s++) for (const w of targets(s)) (bySkill[skillOf(w)] ||= new Set()).add(w);
for (const k of new Set(WORDS.map(x => x.skill))) need(bySkill[k]?.size >= 5, `${k}: 정답이 되는 낱말 ${bySkill[k]?.size || 0}개`);
console.log(Object.entries(bySkill).map(([k, v]) => `${k} ${v.size}개`).join(', '));
// 문장
for (const s of [2, 5]) for (const w of OBJS[s]) need(canTint(w), `${w}: 색을 바꿔 그릴 수 없음`);
for (const w of [...Object.values(OBJS).flat(), ...Object.keys(PLACES)]) { need(lvOf[w], `${w}: 낱말 목록에 없음`); need(knowOf[w], `${w}: 낯선 낱말이 문장에 나옴`); }
for (let stage = 1; stage <= 5; stage++) {
  const rng = makeRng(stage * 31), seen = {}, slots = [0, 0, 0], N = 3000; let mid = 0;
  for (let i = 0; i < N; i++) {
    const p = makeSentence(stage, rng), all = p.options.map(text), t = text(p.s);
    seen[t] = (seen[t] || 0) + 1; slots[p.at]++;
    need(all.length === 3 && new Set(all).size === 3 && all[p.at] === t, `${stage}단계 ${all}: 보기`);
    need(new Set(p.options.map(o => scene(o, 100))).size === 3, `${stage}단계 ${all}: 같은 그림`);
    need(!p.options.some((a, i) => p.options.some((b, j) => i < j && a.obj !== b.obj && alike(a.obj, b.obj))), `${stage}단계 ${all}: 헷갈리는 그림`);
    need(!/ a [aeiou]/.test(t), `${t}: a 뒤에 모음`);
    need(!/undefined/.test(koOf(p.s) + t) && tokens(p.s).length <= 7, `${t}: 문장`);
    // 그림 셋만 보고 '가장 비슷한 것끼리의 가운데'를 고르는 요령으로 맞지 않는지
    const far = (a, b) => ['obj', 'color', 'act', 'prep', 'place'].filter(k => a[k] !== b[k]).length, sum = p.options.map(o => p.options.reduce((n, q) => n + far(o, q), 0)), low = Math.min(...sum);
    if (stage > 1 && sum[p.at] === low) mid += 1 / sum.filter(x => x === low).length;
  }
  need(Object.keys(seen).length >= 6, `${stage}단계: 문장 ${Object.keys(seen).length}개`); need(Math.max(...slots) / N < .4, `${stage}단계 문장: 정답 자리 쏠림`); need(mid / N < .4, `${stage}단계 문장: 그림만 보고 맞힘 ${mid / N}`);
  console.log(`${stage}단계 문장 ${Object.keys(seen).length}개, 예: ${Object.keys(seen)[0]} | 자리 ${slots} | 요령으로 맞힐 확률 ${stage > 1 ? (mid / N * 100).toFixed(0) + '%' : '-'}`);
}
// 빈칸 채우기 (낱말 다리)
for (const ears of [true, false]) for (let stage = 1; stage <= 5; stage++) {
  const rng = makeRng(stage * 53 + ears), seen = {}, slots = [0, 0, 0], N = 2000;
  for (let i = 0; i < N; i++) {
    const p = makeGap(stage, rng, ears), all = tokens(p.s), want = all[p.gap]?.[0], t = `${p.gap}:${text(p.s)}`; seen[t] = (seen[t] || 0) + 1; slots[p.at]++;
    need(p.options.length === 3 && new Set(p.options).size === 3 && p.options[p.at] === want, `${stage}단계 빈칸 ${t} ${p.options}: 보기`);
    need(p.heard === (ears && stage > 3), `${stage}단계 빈칸: 듣기 여부`);
    need(!p.heard || p.options.every(x => x === want || !all.some(a => a[0].toLowerCase() === x)), `${t} ${p.options}: 오답이 들은 문장에 있음`);
    need(!(p.options.includes('red') && p.options.includes('green')), `${t}: 빨강과 초록`);
    need(!p.options.some(x => x !== want && alike(x, want)), `${t} ${p.options}: 정답과 헷갈리는 낱말`);
  }
  need(Object.keys(seen).length >= 6, `${stage}단계 빈칸: ${Object.keys(seen).length}개`); need(Math.max(...slots) / N < .4, `${stage}단계 빈칸: 정답 자리 쏠림`);
  console.log(`${stage}단계 빈칸(${ears ? '소리 있음' : '소리 없음'}) ${Object.keys(seen).length}개, 예: ${Object.keys(seen)[0]} | 자리 ${slots}`);
}
console.log(`낱말 ${WORDS.length}개.`, bad.length ? `문제 ${bad.length}개:\n${[...new Set(bad)].join('\n')}` : '문제 없음');
process.exit(bad.length ? 1 : 0);
