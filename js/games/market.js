// 보리네 마트 — 지금 낱자 묶음에서 살 수 있는 물건이 문제의 코너를 정한다.
// 1) 그림→낱말 두 보기  2) 그림→낱말 세 보기  3) 낱말→그림 세 보기
// 4) 양방향, 같은 첫 글자 오답 우선  5) 양방향, 배운 자모로 된 받침 통낱말 우선
import { I, svgIcon, bird, room } from '../art.js';
import { marketAisle, pickWords, words, pic, sayWord, split } from '../hangul.js';
import { choices } from '../ui.js';

const basket = '<path d="M6 21h36l-5 19H11Z" fill="#ffcb72"/><path d="m13 21 8-13m14 13-8-13m-9 20 1 7m10-7-1 7" fill="none"/>';
const hasFinal = w => [...w].some(ch => split(ch).f);
let lastWord = '';  // 엔진이 다시 뽑은 후보는 제외하고 실제로 보여 준 상품만 기록한다.
export default {
  id: 'market', zone: 'word', name: '보리네 마트', iconArt: basket,
  key: p => p.word + p.read,
  generate(stage, rng) {
    const opts = { market: true, batchim: stage === 5 };
    const pool = words(opts);
    const read = stage === 3 || (stage >= 4 && rng() < .5);
    const weighted = pickWords(rng, 2, opts).find(w => w !== lastWord);
    // 비슷한 첫 글자와 받침이 실제로 있는 묶음에서만 해당 난도를 적용한다.
    let candidates = [];
    if (stage === 4) candidates = pool.filter(w => pool.some(v => v !== w && v[0] === w[0]));
    if (stage === 5) candidates = pool.filter(hasFinal);
    const fresh = candidates.filter(w => w !== lastWord);
    const word = fresh.length ? rng.pick(fresh) : weighted;
    const others = rng.shuffle(pool.filter(w => w !== word));
    if (stage >= 4) others.sort((a, b) => Number(b[0] === word[0]) - Number(a[0] === word[0]));
    return { word, read, options: rng.shuffle([word, ...others.slice(0, stage === 1 ? 1 : 2)]) };
  },
  mount(el, { word, read, options }, api) {
    lastWord = word;
    const pair = () => pic(word, 115) + '<span>' + word + '</span>';
    el.innerHTML = room('#FFF1D4', '#DBB388', 540, 4) + `
      <div class="abs" style="left:240px;top:122px;width:544px;text-align:center">
        <div class="pill" style="display:inline-block;font-size:28px">보리네 마트 · ${marketAisle[word]} 코너</div>
        <div data-product style="height:150px;margin-top:10px;background:#fffcf5;border:4px solid #674b36;border-radius:28px;display:flex;align-items:center;justify-content:center;gap:15px;font-size:60px">
          ${read ? word : pic(word, 126)}
          ${read ? '' : `<button class="round" aria-label="상품 이름 듣기">${svgIcon(I.sound, 38)}</button>`}
        </div></div>
      <div data-pal class="abs" style="left:800px;top:565px">${bird(110)}</div>`;
    const target = el.querySelector('[data-product]');
    const drawPair = () => { target.innerHTML = pair(); };
    target.querySelector('button')?.addEventListener('click', () => sayWord(word));
    const ctl = choices(el, options.map(w => ({value:w, label:w, html:read ? pic(w, 100) : w})), v => {
      if (v !== word) {
        ctl.mark(v, 'no'); api.wrong('괜찮아! 담이랑 함께 찾아볼까?'); return;
      }
      ctl.mark(v, 'ok'); ctl.lock(); drawPair();
      el.querySelector('[data-pal]').classList.add('pop');
      api.correct(`맞아! ${word}! 장바구니에 쏙!`);
    });
    Object.assign(ctl.box.style, { left:'0', width:'100%', top:'355px', justifyContent:'center' });
    ctl.box.querySelectorAll('button').forEach(b => Object.assign(b.style, { width:'234px', height:'150px', fontSize:'46px' }));
    api.setHint(() => { drawPair(); api.say(`${word}! 그림과 글자를 같이 봐!`); });
    // speak는 직전 발화를 취소하므로 안내와 상품명을 한 번에 읽는다.
    // 그림의 스피커는 상품명만 다시 들려준다.
    api.say(read ? '글자를 보고 맞는 그림을 골라 봐!' : `‘${word}’! 그림에 맞는 낱말을 골라 봐!`);
  },
};
