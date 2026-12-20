// 1단계: 그림·낱말 짝을 보며 두 보기에서 찾기. 2단계: 짝을 가리고 두 보기.
// 3단계: 다른 코너 상품을 포함해 세 보기. 4단계: 같은 코너에서 세 보기.
// 5단계: 받침 있는 상품을 우선 출제하고 길이와 첫 글자가 비슷한 보기를 고른다.
// 한 판 다섯 문제에서 글자→그림과 그림→글자를 번갈아 만난다.
import { I, svgIcon } from '../art.js';
import { words as learnedWords } from '../hangul.js';
import { hush } from '../speech.js';
import { picture, friendArt } from '../market/art.js';

const aisles = [
  ['과일', '#f7c2ab', ['사과','배','귤','포도','바나나']],
  ['유제품', '#bddbe5', ['우유','치즈','요거트']],
  ['베이커리', '#f3d09c', ['팥빵','도넛','베이글','롤케이크']],
  ['채소', '#c6db9f', ['당근','오이','브로콜리','가지','배추']],
  ['육류', '#eac2bc', ['닭다리','소시지','스테이크']],
  ['장난감', '#d3c8e4', ['자동차','공','로봇']],
];
const praise = ['깡충! 함께 찾았어!', '야옹! 멋지게 골랐어!', '짝짝! 장바구니에 쏙!', '폴짝! 딱 맞았어!', '삐요! 잘 찾았어!'];
const cheer = ['천천히 다시 볼까?', '괜찮아. 같이 찾아보자!', '한 번 더 해 볼까?', '잘 보고 있어. 힘내!', '할 수 있어. 다시 골라 봐!'];
const basket = '<path d="M6 21h36l-5 19H11Z" fill="#ffcb72"/><path d="m13 21 8-13m14 13-8-13m-9 20 1 7m10-7-1 7" fill="none"/>';

const styles = `<style>
.mart{background:linear-gradient(to bottom,#fff5df 0 72%,#efcf9d 72% 73%,#e1b784 73%);color:#49372b}
.mart-awning{position:absolute;inset:0 0 auto;height:39px;border-bottom:4px solid #805747;background:repeating-linear-gradient(90deg,#df806b 0 52px,#ffe8c8 52px 104px)}
.mart-home{position:absolute;left:28px;top:55px}
.mart-title,.mart-order{position:absolute;text-align:center}
.mart-title{top:66px;width:100% ;pointer-events:none}
.mart h1,.mart p{margin:0;font-weight:400}
.mart-title h1{font-size:58px}.mart-title p{font-size:27px}
.mart-aisles{position:absolute;top:205px;left:90px;right:90px;display:grid;grid-template-columns:repeat(3,1fr);gap:24px}
.mart-aisles button,.mart-options button,.mart-order{border:3px solid #654938;border-radius:25px;background:#fffdf5;box-shadow:0 6px 0 #b38964}
.mart-aisles button{padding:0 0 12px;overflow:hidden;font-size:34px}
.mart-aisles span{display:grid;place-items:center;background:var(--tint);margin-bottom:8px;border-bottom:2px solid #91715a}
.mart-aisles svg{height:116px}
.mart-order{top:145px;left:278px;width:468px;height:185px;border-top:12px solid var(--tint);padding:10px;background:#fffdf7}
.mart-order h1{margin:0;font-weight:400;font-size:29px;color:#6b5041}.mart-target{height:118px;display:flex;align-items:center;justify-content:center;gap:10px;font-size:60px}.mart-target svg{width:114px;height:114px}
.mart-options{position:absolute;left:80px;right:80px;top:365px;display:grid;grid-template-columns:repeat(3,1fr);gap:24px}
.mart-options button{height:168px;font-size:46px;display:grid;place-items:center}.mart-options svg{width:147px;height:147px}
.mart-options button:disabled{color:inherit}.mart-options .mart-picked{background:#daedbe;border:5px solid #477a4c}.mart-options .mart-retry{opacity:.52}

.mart-friend{width:100%;height:100%;transform-origin:50% 90%}
.mart-friend.dance{animation:mart-dance .55s ease-in-out 3}.mart-friend.cheer{animation:mart-nod .45s ease-in-out 2}
@keyframes mart-dance{25%{transform:translateY(-14px) rotate(-9deg)}75%{transform:translateY(-8px) rotate(9deg)}}
@keyframes mart-nod{50%{transform:rotate(7deg) scale(.98)}}
@media(prefers-reduced-motion:reduce){.mart-friend.dance,.mart-friend.cheer{animation:none}}
.mart-back{position:absolute;inset:0 -338px}
.mart-back .mart-awning{height:14px}
.mart-pal{position:absolute;left:696px;top:559px;width:128px;height:128px;display:grid;place-items:center}
.mart-friend{display:grid;place-items:center}
.mart-options button svg{max-width:100%}
</style>`;

function chooseAisle(root, select, back) {
  hush();
  root.innerHTML = `${styles}<div class="scr mart"><div class="mart-awning"></div><div class="col">
    <button class="round mart-home" aria-label="마트 놀이 나가기">${svgIcon(I.home,40)}</button>
    <header class="mart-title"><h1>보리네 마트</h1><p>어느 코너에서 장을 볼까?</p></header>
    <div class="mart-aisles">${aisles.map(([name,tint,items],i) =>
      `<button style="--tint:${tint}" data-aisle="${i}"><span>${picture(items[0])}</span>${name}</button>`).join('')}</div>
    </div></div>`;
  root.querySelector('.mart-home').onclick = back;
  root.querySelectorAll('[data-aisle]').forEach(btn => {
    btn.onclick = () => select(aisles[Number(btn.dataset.aisle)]);
  });
}

function forAisle([name,tint,items]) {
  const shown = [];
  let friends;
  const familiar = new Set(learnedWords());
  return {
    ...market,
    key: q => name + q.word + q.read,
    generate(stage,rng) {
      const turn = shown.length;
      const read = turn % 2 === 0;
      // 처음 세 상품을 소개하고 두 상품은 세 문제 간격으로 반대 방향에서 복습한다.
      const pool = turn >= 3 ? [shown[turn - 3]] : items.filter(w => !shown.includes(w));
      const known = pool.filter(w => familiar.has(w));
      const harder = pool.filter(w => [...w].some(ch => (ch.charCodeAt(0)-0xac00)%28 !== 0));
      let targets = pool;
      if (stage <= 2 && known.length && rng() < .65) targets = known;
      if (stage === 5 && harder.length && rng() < .75) targets = harder;
      const word = rng.pick(targets);
      const others = rng.shuffle(items.filter(w => w !== word));
      const distance = w => Math.abs(w.length-word.length) - (stage === 5 && w[0] === word[0] ? 5 : 0);
      if (stage === 3) others[1] = rng.pick(rng.pick(aisles.filter(a => a[0] !== name))[2]);
      if (stage === 5) others.sort((a,b) => distance(a)-distance(b));
      if (!friends) friends = rng.shuffle([0,1,2,3,4]);
      return { word, read, pal:friends[turn % friends.length], options:rng.shuffle([word,...others.slice(0,stage <= 2 ? 1 : 2)]) };
    },
    mount(el,{word,read,pal,options},api) {
      shown.push(word);
      const pair = () => `${picture(word)}<span>${word}</span>`;
      el.innerHTML = `${styles}<div class="mart-back mart"><div class="mart-awning"></div></div>
        <section class="mart-order" style="--tint:${tint}"><h1>${name} · ${read?'그림 찾기':'낱말 찾기'}</h1>
        <div class="mart-target" aria-label="${word}">${api.stage===1 ? pair() : read ? word : picture(word)}</div></section>
        <div class="mart-options" style="grid-template-columns:repeat(${options.length},1fr)">${options.map(w =>
          `<button data-word="${w}" aria-label="${w}${read?' 그림':''}">${read?picture(w):w}</button>`).join('')}</div>
        <div class="mart-pal">${friendArt(pal,'ready')}</div>`;
      const target = el.querySelector('.mart-target'), friend = el.querySelector('.mart-pal');
      api.say(read ? '같은 물건의 그림을 골라 봐!' : '그림에 맞는 낱말을 골라 봐!');
      api.setHint(() => { target.innerHTML = pair(); api.say('그림과 글자를 함께 봐!'); });
      const buttons = [...el.querySelectorAll('[data-word]')];
      for (const btn of buttons) btn.onclick = () => {
        if (api.solved) return;
        if (btn.dataset.word !== word) {
          btn.disabled = true;
          btn.classList.add('mart-retry');
          friend.innerHTML = friendArt(pal,'cheer');
          api.wrong(cheer[pal]);
          return;
        }
        target.innerHTML = pair();
        friend.innerHTML = friendArt(pal,'dance');
        btn.classList.add('mart-picked');
        buttons.forEach(b => b.disabled = true);
        api.correct(praise[pal]);
      };
    },
  };
}
const market = { id:'market', zone:'word', name:'보리네 마트', iconArt:basket, visualOnly:true, countsForBundle:false, chooseAisle, forAisle };
export default market;
