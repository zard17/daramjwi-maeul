// 마을 고르기(앱 첫 화면)와 글자뜰 "아는 글자 찾기".
import * as art from './art.js';
import { speak, hush, hasKorean } from './speech.js';
import * as store from './store.js';
import { makeRng } from './rng.js';
import { VILLAGES, villageById, ready } from './games/index.js';
import { near, BUNDLES, setBundle } from './hangul.js';
const { C } = art;
const bubble = (x, y, w, text) => `<div class="bubble" style="left:${x}px;top:${y}px;width:${w}px">${text}</div>`;
const T = (ch, x, y, fs, fill = C.INK) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Jua,sans-serif" font-size="${fs}" fill="${fill}" stroke="none">${ch}</text>`;
// 마을 그림 (360×250)
const SCENE = {
  num: `<rect width="360" height="250" fill="#CFEAF5" stroke="none"/><path d="M0 170 Q90 120 180 160 T360 140 V250 H0Z" fill="#8CC66B" stroke="none"/>
${art.tree(70, 120, 1.5)}${art.tree(285, 105, 1.7)}${art.tree(180, 150, 1.2)}
${T('1', 70, 136, 44, '#fff')}${T('2', 180, 162, 36, '#fff')}${T('3', 285, 124, 50, '#fff')}`,
  han: `<rect width="360" height="250" fill="#FFE9C9" stroke="none"/><path d="M0 180 Q90 140 180 170 T360 160 V250 H0Z" fill="#BFDD9A" stroke="none"/>
${[[70, 120, C.APRI, '가'], [180, 96, C.SKY, '나'], [290, 124, C.HONEY, '다']].map(([x, y, f, ch]) => `<path d="M${x} ${y + 40} V${y + 96}" stroke-width="5" stroke="${C.FOREST}"/><path d="M${x} ${y + 78} q-22 -6 -26 -24 q22 0 26 24 M${x} ${y + 70} q22 -6 26 -24 q-22 0 -26 24" fill="${C.LEAF}"/><circle cx="${x}" cy="${y}" r="44" fill="${f}"/>${T(ch, x, y + 18, 50)}`).join('')}`,
  eng: `<rect width="360" height="250" fill="#D6EFF8" stroke="none"/><path d="M0 150 ${'q15 -10 30 0 t30 0 '.repeat(6)}V250 H0Z" fill="#8FD0E6" stroke="#fff" stroke-width="4"/>
<path d="M96 206 Q180 112 344 206 Q220 232 96 206Z" fill="#F3DDAE"/><path d="M244 168 Q254 116 236 70 L250 68 Q270 118 262 170Z" fill="${C.WOOD}"/><path d="M243 70 Q208 42 176 74 Q212 66 243 70 Q206 80 200 114 Q230 92 243 70 Q284 78 290 112 Q262 88 243 70 Q282 42 314 72 Q276 64 243 70 Q236 34 266 20 Q250 44 243 70Z" fill="${C.LEAF}"/>
<g transform="translate(164 150) scale(.5)" stroke-width="5"><path d="M38 76 L34 91 H66 L62 76Z" fill="#F28FA6"/><path d="M50 83 Q36 83 10 54 Q6 38 20 34 Q22 18 36 20 Q50 6 64 20 Q78 18 80 34 Q94 38 90 54 Q64 83 50 83Z" fill="#F7AFC0"/><path d="M50 81 V26 M46 81 L33 31 M54 81 L67 31"/></g>
<path d="M66 186 V112" stroke-width="5"/><path d="M72 114 Q108 144 72 172Z" fill="#fff"/><path d="M60 122 L34 168 H60Z" fill="${C.BERRY}"/><path d="M20 184 H116 Q108 214 88 214 H44 Q26 212 20 184Z" fill="${C.WOOD}"/>`,
};

export function town(root, nav) {
  // 카드는 마을 수에 맞춰 가운데로 모은다(둘이면 너비 400, 셋이면 300)
  const n = VILLAGES.length, cw = n > 2 ? 300 : 400, gap = n > 2 ? 30 : 40, x0 = (1024 - n * cw - (n - 1) * gap) / 2, sw = cw - 40, sh = Math.round(sw * 250 / 360);
  const card = (v, x) => `<button class="vcard pulse" data-v="${v.id}" aria-label="${v.name}. ${v.say}" style="position:absolute;left:${x}px;top:150px;width:${cw}px;height:${sh + 130}px;border:5px solid ${C.INK};border-radius:40px;background:${C.PAPER};padding:16px 16px 0;display:flex;flex-direction:column;align-items:center;gap:10px;box-shadow:0 8px 0 rgba(59,42,32,.25)">
<svg aria-hidden="true" width="${sw}" height="${sh}" viewBox="0 0 360 250" fill="none" stroke="${C.INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="border-radius:26px;border:3px solid ${C.INK}">${SCENE[v.id]}</svg>
<span style="font-size:52px;line-height:1.2">${v.name}</span></button>`;
  root.innerHTML = `<div class="scr" style="background:#FFE9A8"><div class="col">
${art.wide(art.hill('M0 600 Q300 540 600 590 T1024 570', '#8CC66B') + art.cloud(-200, 110) + art.cloud(1120, 90, .9) + art.trees([[-120, 540, 1.3], [1150, 520, 1.4]]))}
<div class="pill abs" style="left:28px;top:22px">다람쥐 마을</div>
<button class="round" data-el="voice" style="position:absolute;right:28px;top:20px;width:96px;height:96px"></button>
${VILLAGES.map((v, i) => card(v, x0 + i * (cw + gap))).join('')}
<div class="abs" style="left:36px;top:590px;pointer-events:none">${art.bori(130)}</div>
${bubble(176, 640, 300, '어느 마을로 갈까?')}
<div class="abs" style="right:40px;top:612px" aria-hidden="true">${art.bird(110)}</div>
</div></div>`;
  // 조용히 버튼: 기차나 식당에서 목소리를 바로 끈다(보호자 화면의 목소리와 같은 스위치). 끄면 듣는 문제가 그림 문제로 바뀐다
  const voice = root.querySelector('[data-el="voice"]'), on = () => store.state.settings.voice;   // 다른 기기에서 모두 지우면 settings가 새것으로 바뀌므로 잡아 두지 않는다
  const paint = () => { voice.innerHTML = art.svgIcon(on() ? art.I.sound : art.I.mute, 56); voice.style.background = on() ? C.HONEY : '#fff'; voice.setAttribute('aria-label', on() ? '목소리 켜짐. 누르면 조용해져요' : '목소리 꺼짐. 누르면 다시 말해요'); };
  paint();
  voice.addEventListener('click', () => {
    store.state.settings.voice = !on(); store.save(); paint();
    voice.classList.remove('pop'); void voice.offsetWidth; voice.classList.add('pop');
    if (on()) speak('어느 마을로 갈까?'); else hush();
  });
  speak('어느 마을로 갈까?');
  root.querySelectorAll('[data-v]').forEach(b => b.addEventListener('click', () => {
    const v = b.dataset.v; store.state.village = v; store.save();
    const { probe } = villageById(v);
    nav(probe && !store.state[v].probed ? probe : 'home');
  }));
}

// 아는 글자 찾기: 묶음 1~4에서 글자를 두 개씩 물어 시작 묶음을 정한다. 틀리면 맞는 글자를 보여 주고, 틀린 묶음에서 멈춘다.
const ASK = [null, ['가', '누'], ['머', '소'], ['도', '히'], ['표', '차']];
export function probe(root, nav) {
  // 소리로만 묻는 진단이라, 소리를 낼 수 없으면 열지 않고 묶음 1에서 시작한다. 다음에 소리가 나면 그때 묻는다.
  // 그사이 글자뜰에서 이미 한 판이라도 놀았으면 다시 묻지 않는다(올라간 묶음을 되돌리지 않게).
  if (ready('han').some(g => store.game(g.id).rounds > 0)) { store.state.han.probed = true; store.save(); nav('home'); return; }
  if (!hasKorean()) { nav('home'); return; }
  const rng = makeRng(); let b = 1, i = 0, miss = 0, busy = false;
  const finish = start => { const h = store.state.han; h.probed = true; setBundle(start); nav('home'); };
  function ask() {
    const ans = ASK[b][i], opts = rng.shuffle([ans, ...rng.shuffle(near(ans, b)).slice(0, 2)]);
    busy = false;
    root.innerHTML = `<div class="scr" style="background:#FFE9C9"><div class="col">
${art.wide(art.hill('M0 600 Q300 540 600 590 T1024 570', '#BFDD9A'))}
<div class="pill abs" style="left:28px;top:22px">아는 글자 찾기</div>
<button class="btn paper abs" data-el="skip" style="right:28px;top:22px;height:64px;font-size:22px">건너뛰기</button>
<div class="abs" style="left:0;top:190px;width:1024px;display:flex;justify-content:center;gap:40px">${opts.map(ch => `<button data-ch="${ch}" aria-label="글자 ${ch}" style="width:220px;height:240px;border:5px solid ${C.INK};border-radius:36px;background:#fff;font-size:150px;line-height:1;box-shadow:0 8px 0 rgba(59,42,32,.25)">${ch}</button>`).join('')}</div>
<div class="abs" style="left:36px;top:590px;pointer-events:none">${art.bori(130)}</div>
${bubble(176, 628, 330, '잘 듣고 글자를 찾아봐.<br>몰라도 괜찮아!')}
<button class="round abs" data-el="again" style="left:530px;top:622px;width:100px;height:100px;background:${C.HONEY}" aria-label="다시 듣기">${art.svgIcon(art.I.sound, 56)}</button>
</div></div>`;
    const q = `${ans}. ${ans}는 어디 있을까?`; speak(q);
    root.querySelector('[data-el="again"]').addEventListener('click', () => speak(q));
    root.querySelector('[data-el="skip"]').addEventListener('click', () => finish(1));
    root.querySelectorAll('[data-ch]').forEach(btn => btn.addEventListener('click', () => {
      if (busy) return; busy = true;
      const ok = btn.dataset.ch === ans, right = root.querySelector(`[data-ch="${ans}"]`);
      // 틀려도 벌점은 없지만, 그냥 넘어가면 맞은 줄 알게 되므로 맞는 글자를 보여 주고 넘어간다
      if (ok) { btn.classList.add('pop'); btn.style.background = C.HONEY; speak('맞아!'); }
      else { miss++; btn.style.opacity = '.35'; right.classList.add('pop'); right.style.background = C.HONEY; root.querySelector('.bubble').innerHTML = '이 글자였어.<br>괜찮아, 같이 배우자!'; speak(`이게 ${ans}야. 괜찮아, 같이 배우자!`); }
      setTimeout(() => {
        if (++i < 2) return ask();
        if (miss || b === 4) return finish(miss ? b : 5);
        b++; i = 0; ask();
      }, ok ? 700 : 2200);
    }));
  }
  ask();
}
