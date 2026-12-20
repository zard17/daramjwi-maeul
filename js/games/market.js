// 한 코너의 상품 셋을 양방향으로 한 번씩 찾아 장바구니를 채운다.
import { I, svgIcon } from '../art.js';
import { makeRng } from '../rng.js';
import { overLimit, finishRound } from '../store.js';
import { hush } from '../speech.js';
import { picture, friendArt } from '../market/art.js';

const aisles = [
  ['과일', '#f7c2ab', ['사과','배','귤']],
  ['유제품', '#bddbe5', ['우유','치즈','요거트']],
  ['베이커리', '#f3d09c', ['팥빵','도넛','베이글','롤케이크']],
  ['채소', '#c6db9f', ['당근','오이','브로콜리']],
  ['육류', '#eac2bc', ['닭다리','소시지','스테이크']],
  ['장난감', '#d3c8e4', ['자동차','공','로봇']],
];
const praise = ['깡충! 함께 찾았어!', '야옹! 멋지게 골랐어!', '짝짝! 장바구니에 쏙!', '폴짝! 딱 맞았어!', '삐약! 잘 찾았어!'];
const cheer = ['천천히 다시 볼까?', '괜찮아. 같이 찾아보자!', '한 번 더 해 볼까?', '잘 보고 있어. 힘내!', '할 수 있어. 다시 골라 봐!'];
const basket = '<path d="M6 21h36l-5 19H11Z" fill="#ffcb72"/><path d="m13 21 8-13m14 13-8-13m-9 20 1 7m10-7-1 7" fill="none"/>';
const icon = (body,size) => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

function playRound(root, game, opts) {
  hush();
  const rng = makeRng(opts.seed);
  let department, deck, turn, pals;
  const layout = content => {
    root.innerHTML = `<div class="scr mart"><div class="mart-awning"></div><div class="col">${content}</div></div>`;
  };
  const home = `<button class="round mart-home" aria-label="마트 놀이 나가기">${svgIcon(I.home,40)}</button>`;
  const bindHome = () => { root.querySelector('.mart-home').onclick = opts.onHome; };
  function browse() {
    layout(`${home}<header class="mart-title"><h1>보리네 마트</h1><p>어느 코너에서 장을 볼까?</p></header>
      <div class="mart-aisles">${aisles.map(([name,tint,words],i) => `<button style="--tint:${tint}" data-aisle="${i}"><span>${picture(words[0])}</span>${name}</button>`).join('')}</div>`);
    bindHome();
    root.querySelectorAll('[data-aisle]').forEach(btn => btn.onclick = () => {
      if (overLimit()) return opts.onLimit();
      department = aisles[Number(btn.dataset.aisle)];
      const items = rng.shuffle(department[2]).slice(0,3);
      // 같은 낱말을 반대 방향으로 다시 만나기 전, 다른 상품도 살펴본다.
      deck = [...items,...items].map((word,i) => ({word, read:i%2===0}));
      pals = rng.shuffle([0,1,2,3,4]);
      turn = 0;
      question();
    });
  }
  function question() {
    const [name,tint,words] = department;
    const {word,read} = deck[turn];
    const options = rng.shuffle([word,...rng.shuffle(words.filter(w=>w!==word)).slice(0,2)]);
    const pal = pals[turn % pals.length];
    const prompt = read ? '어떤 그림일까?' : '어떤 낱말일까?';
    layout(`${home}<button class="mart-change" aria-label="코너 다시 고르기">${name} 코너 ↺</button>
      <div class="mart-progress" aria-label="장바구니 ${turn}개, 목표 6개">${icon(basket,38)} <b>${turn} / 6</b></div>
      <section class="mart-order" style="--tint:${tint}"><h1>${prompt}</h1><div class="mart-target">${read?word:picture(word)}</div></section>
      <div class="mart-options">${options.map(w=>`<button data-word="${w}" aria-label="${w}${read?' 그림':''}">${read?picture(w):w}</button>`).join('')}</div>
      <footer class="mart-foot"><div class="mart-pal">${friendArt(pal,'ready')}</div><p aria-live="polite">함께 장을 보자!</p>
      <button class="btn paper" data-help>같이 보기</button><button class="btn" data-next hidden>${turn===5?'다 담았어':'다음'} ${svgIcon(I.arrow,26)}</button></footer>`);
    bindHome();
    root.querySelector('.mart-change').onclick = browse;
    const find = sel => root.querySelector(sel);
    const buttons = [...root.querySelectorAll('[data-word]')];
    let solved = false, misses = 0;
    function hint() {
      find('.mart-target').innerHTML = `${picture(word)}<span>${word}</span>`;
      find('.mart-foot p').textContent = '그림과 글자를 같이 봐!';
    }
    find('[data-help]').onclick = hint;
    for (const btn of buttons) btn.onclick = () => {
      if (solved) return;
      if (btn.dataset.word !== word) {
        btn.disabled = true;
        btn.classList.add('mart-retry');
        find('.mart-pal').innerHTML = friendArt(pal,'cheer');
        if (++misses >= 2) hint();
        else find('.mart-foot p').textContent = cheer[pal];
        return;
      }
      solved = true;
      btn.classList.add('mart-picked');
      buttons.forEach(b=>b.disabled=true);
      find('.mart-target').innerHTML = `${picture(word)}<span>${word}</span>`;
      find('.mart-pal').innerHTML = friendArt(pal,'dance');
      find('.mart-foot p').textContent = praise[pal];
      find('.mart-progress b').textContent = `${turn+1} / 6`;
      find('.mart-progress').setAttribute('aria-label',`장바구니 ${turn+1}개, 목표 6개`);
      find('[data-help]').hidden = true;
      const next = find('[data-next]'); next.hidden = false; next.focus({preventScroll:true});
    };
    find('[data-next]').onclick = () => {
      if (!solved) return;
      if (++turn === deck.length) { finishRound(game.id,game.zone); opts.onDone(); }
      else if (overLimit()) opts.onLimit();
      else question();
    };
  }
  browse();
  return hush;
}
export default { id:'market', zone:'word', name:'보리네 마트', iconArt:basket, ungraded:true, silent:true, playRound };
