// 숨은 그림 찾기 (모양 공방) — 그림 속 동물·물건의 한 부분으로 "변장"한 모양을 찾아 누른다. 찾으면 보리가 "고양이 귀가 세모였네!" 하고 알려 준다.
// 위쪽 알림판에 찾을 모양과 남은 개수가 보인다. 찾은 것은 그 부분의 윤곽을 따라 빛난다.
// 단계 (한 번에 한 가지씩만 어려워진다):
//   1) 큼직한 변장 3개, 방해 없음 (동그라미 = 해·귤·도넛 …)
//   2) 큼직한 변장 3~4개 + 다른 모양을 품은 것이 방해 2~3개
//   3) 작은 부분에 숨은 것(귀·부리·꼬리·눈·바퀴·창문)이 둘 이상 섞인 4~5개
//   4) 두 가지 모양을 한꺼번에 (3개 + 2개)
//   5) 크기·기울기가 여러 가지, 한 그림에 여러 개(고양이 귀 2개), 한두 개는 덤불·구름에 살짝 가려진 5~6개
// 정답 판정: 그림에 나오는 모든 요소는 EL에 "품은 모양"(parts)을 데이터로 가진다. 정답 = 장면의 모든 부분 가운데 찾는 모양인 것 전부.
//   그래서 "없는 것을 찾으라"는 문제도, "똑같이 생겼는데 정답이 아닌 것"도 생기지 않는다. 이 규칙을 지키려고:
//   - 동그라미는 정원, 네모는 정사각형(돌리지 않는다), 세모는 곧은 변의 뾰족한 삼각형, 별은 다섯 꼭짓점, 하트만 모양으로 센다.
//   - 부분이 아닌 그림(몸통·머리·눈·배경)에는 이 다섯 모양을 그리지 않는다: 눈은 웃는 눈(호), 몸은 길쭉한 덩어리, 벽은 불룩한 통,
//     리본·창살처럼 네모를 작은 네모로 쪼개는 선도 긋지 않는다. 배경(언덕·덤불·구름·물)에도 다섯 모양이 없다. 해·달도 요소(동그라미)다.
//   - generate가 모든 부분이 놀이 영역 안에 있고, 요소끼리 겹치지 않고, 가리개가 정답을 조금만(모서리) 가리는지 확인한 뒤에만 문제를 낸다.
// 조작: 부분마다 84px 이상의 누르는 곳. 겹치면 손가락이 실제로 닿은 부분 → 가까운 아직 못 찾은 정답 순으로 고른다.
//   빈 곳은 오답이 아니다(물결·알림판 흔들림). 다른 모양을 품은 부분을 누르면 그것이 무슨 모양인지 알려 주고 오답 1회(같은 것을 또 누르면 말만).
// 찾을 모양·테마가 이어서 겹치지 않게 화면에 나온 문제를 적어 둔다(shown/note, mount에서).
import * as art from '../art.js';
import { h, josa, COUNT_ADJ } from '../ui.js';
const { C } = art;

const KINDS = ['circle', 'triangle', 'square', 'star', 'heart'];
const NAME = { ...art.SHAPE_NAMES, heart: '하트' };
const WAS = { circle: '동그라미였네', triangle: '세모였네', square: '네모였네', star: '별이었네', heart: '하트였네' };
const HEART = [[50, 88], [22, 66, 7, 48, 7, 31], [7, 17, 18, 9, 29, 9], [39, 9, 46, 15, 50, 24], [54, 15, 61, 9, 71, 9], [82, 9, 93, 17, 93, 31], [93, 48, 78, 66, 50, 88]];
const inner = (kind, fill) => kind === 'heart' ? `<path d="M50 88 C22 66 7 48 7 31 C7 17 18 9 29 9 C39 9 46 15 50 24 C54 15 61 9 71 9 C82 9 93 17 93 31 C93 48 78 66 50 88Z" fill="${fill}"/>` : art.shapeInner(kind, fill);
const shapeSvg = (kind, fill, w) => `<svg aria-hidden="true" width="${w}" height="${w}" viewBox="0 0 100 100" fill="none" stroke="${C.INK}" stroke-width="7" stroke-linejoin="round" style="display:block;pointer-events:none">${inner(kind, fill)}</svg>`;

// ── 모양 만들기 (요소 그림 좌표 160×160). d = 윤곽, c = 가운데, z = 크기, pts = 윤곽 위의 점들(자리 계산용) ──
const r1 = v => Math.round(v * 10) / 10, rad = a => a * Math.PI / 180;
const boxOf = pts => [Math.min(...pts.map(p => p[0])), Math.min(...pts.map(p => p[1])), Math.max(...pts.map(p => p[0])), Math.max(...pts.map(p => p[1]))];
const mk = {
  circle(cx, cy, r) {
    return { k: 'circle', c: [cx, cy], z: 2 * r, d: `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`, pts: Array.from({ length: 16 }, (_, i) => [cx + r * Math.cos(i * Math.PI / 8), cy + r * Math.sin(i * Math.PI / 8)]) };
  },
  square(x, y, s) { return { k: 'square', c: [x + s / 2, y + s / 2], z: s, d: `M${x} ${y}h${s}v${s}h${-s}Z`, pts: [[x, y], [x + s, y], [x + s, y + s], [x, y + s]] }; },
  triangle(x1, y1, x2, y2, x3, y3) {
    const pts = [[x1, y1], [x2, y2], [x3, y3]], b = boxOf(pts);
    return { k: 'triangle', c: [r1((x1 + x2 + x3) / 3), r1((y1 + y2 + y3) / 3)], z: Math.max(b[2] - b[0], b[3] - b[1]), d: `M${x1} ${y1}L${x2} ${y2}L${x3} ${y3}Z`, pts };
  },
  star(cx, cy, R, rot = 0) {
    const pts = Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? R * .48 : R, a = rad(rot + i * 36); return [r1(cx + r * Math.sin(a)), r1(cy - r * Math.cos(a))]; });
    return { k: 'star', c: [cx, cy], z: r1(R * 1.9), d: 'M' + pts.map(p => p.join(' ')).join('L') + 'Z', pts };
  },
  heart(cx, cy, w, rot = 0) {
    const k = w / 86, cs = Math.cos(rad(rot)), sn = Math.sin(rad(rot));
    const f = (x, y) => [r1(cx + k * ((x - 50) * cs - (y - 48.5) * sn)), r1(cy + k * ((x - 50) * sn + (y - 48.5) * cs))];
    const segs = HEART.map(s => { const o = []; for (let i = 0; i < s.length; i += 2) o.push(f(s[i], s[i + 1])); return o; });
    const pts = []; let p0 = segs[0][0];
    for (const s of segs.slice(1)) { for (let t = .2; t <= 1.001; t += .2) { const u = 1 - t; pts.push([0, 1].map(i => u * u * u * p0[i] + 3 * u * u * t * s[0][i] + 3 * u * t * t * s[1][i] + t * t * t * s[2][i])); } p0 = s[2]; }
    return { k: 'heart', c: [cx, cy], z: w, d: `M${segs[0][0].join(' ')}` + segs.slice(1).map(s => 'C' + s.map(p => p.join(' ')).join(' ')).join('') + 'Z', pts };
  },
};
const P = (shape, fill, label) => ({ ...shape, fill, label });

// ── 요소 그림. draw(색) → [마크업 문자열 | 부분(P)] 을 그리는 차례대로. 문자열에는 다섯 모양을 그리지 않는다 ──
// at: front(앞줄 땅) back(뒤 언덕) sky(하늘) water(연못 물 위)   th: 나올 수 있는 테마   tilt: 5단계에서 기울일 수 있는 각도
const W = '#fff', PINK = '#F58BA0', VIO = '#C9A6E8', GRN = '#5FAE62', DGRN = '#3E8C4A', CREAM = '#FFE9A8', ORG = '#F59A3C';
const ALL = ['picnic', 'pond', 'night', 'village'], DAY = ['picnic', 'pond', 'village'];
const STRING = 'q-10 14 0 28q8 12-2 22';
const EL = {
  // 동그라미
  sun: { at: ['sky'], th: DAY, pal: [C.HONEY], draw: c => [`<path d="M80 16V30M80 130V144M16 80H30M130 80H144M35 35l10 10M125 35l-10 10M35 125l10-10M125 125l-10-10" stroke-width="6"/>`, P(mk.circle(80, 80, 40), c, '해'), `<path d="M62 76q7-9 14 0M84 76q7-9 14 0M68 90q12 11 24 0"/>`] },
  moon: { at: ['sky'], th: ['night'], pal: ['#FFF1B8'], draw: c => [P(mk.circle(80, 80, 42), c, '보름달'), `<path d="M100 54q9-4 13 5M52 100q4 9 13 7" stroke="#D9C277"/><path d="M60 78q7 7 14 0M86 78q7 7 14 0M73 94q7 6 14 0"/>`] },
  balloon: { at: ['sky'], th: DAY, tilt: 10, pal: [C.BERRY, C.SKY, VIO, C.APRI], draw: c => [`<path d="M80 106${STRING}"/><path d="M73 109q7-10 14 0q-7 5-14 0Z" fill="${c}"/>`, P(mk.circle(80, 62, 42), c, '풍선'), `<path d="M56 48q6-14 20-17" stroke="#fff" stroke-width="4"/>`] },
  ladybug: { at: ['front', 'back'], th: DAY, pal: [C.BERRY], draw: c => [`<path d="M46 84l-20-10M36 108H14M46 134l-20 10M114 84l20-10M124 108h22M114 134l20 10M70 50q-6-18-20-15M90 50q6-18 20-15"/><path d="M54 76Q56 44 80 44Q104 44 106 76Z" fill="#4A3528"/>`, P(mk.circle(80, 108, 46), c, '무당벌레'), `<path d="M80 62V154"/><g fill="${C.INK}" stroke="none"><ellipse cx="59" cy="90" rx="9" ry="6" transform="rotate(-35 59 90)"/><ellipse cx="101" cy="90" rx="9" ry="6" transform="rotate(35 101 90)"/><ellipse cx="56" cy="124" rx="6" ry="9"/><ellipse cx="104" cy="124" rx="6" ry="9"/></g>`] },
  snail: { at: ['front', 'back'], th: ['picnic', 'pond', 'night'], pal: ['#F2A65A', VIO, C.APRI], draw: c => [`<path d="M22 100q-4-16-12-22M34 98q2-16 9-22"/><path d="M18 152Q2 150 8 128Q12 100 28 98Q44 98 44 118Q44 132 58 134H138Q156 138 150 152Z" fill="#FFE3B8"/><path d="M15 122q6 7 13 1"/>`, P(mk.circle(98, 96, 42), c, '달팽이 집'), `<path d="M98 100q-12-2-10-14q4-16 22-10q18 8 10 30q-12 20-36 10"/>`] },
  orange: { at: ['front', 'back'], th: ['picnic', 'village', 'night'], pal: ['#FFA94D'], draw: c => [`<path d="M80 76v-10"/><path d="M80 70Q92 48 114 56Q100 76 80 70Z" fill="${GRN}"/>`, P(mk.circle(80, 114, 40), c, '귤'), `<path d="M56 100q4-12 14-16" stroke="#fff" stroke-width="4"/><path d="M92 126h.1M102 112h.1M84 138h.1M100 136h.1" stroke="#D9822B"/>`] },
  donut: { at: ['front', 'back'], th: ['village', 'picnic'], pal: [PINK, VIO, '#9A6A45'], draw: c => [P(mk.circle(80, 110, 44), c, '도넛'), `<path d="M69 110a11 11 0 1 0 22 0a11 11 0 1 0-22 0Z" fill="#FFF6E5"/><g stroke-width="3.5"><path d="M56 90l6-5M100 84l6 5M106 122l4 6M58 130l5 5" stroke="#fff"/><path d="M76 78l4-5M80 140h7" stroke="${C.HONEY}"/></g>`] },
  wagon: { at: ['front', 'back'], th: ['village', 'picnic'], pal: [C.BERRY, C.SKY, C.HONEY], draw: c => [`<path d="M146 78L158 52" stroke-width="5"/><path d="M30 70Q28 48 48 50Q56 34 76 44Q92 30 106 46Q128 44 130 70Z" fill="${CREAM}"/><path d="M14 70H146L136 112H24Z" fill="${c}"/>`, P(mk.circle(46, 130, 24), '#FFF6E5', '수레 바퀴'), P(mk.circle(114, 130, 24), '#FFF6E5', '수레 바퀴'), `<path d="M46 116V144M32 130H60M114 116V144M100 130H128" stroke-width="2.4"/>`] },
  ball: { at: ['front', 'back', 'water'], th: DAY, tilt: 30, pal: [C.BERRY, C.SKY, C.HONEY, VIO], draw: c => [P(mk.circle(80, 114, 40), c, '공'), `<path d="M44 98Q80 122 116 98M44 130Q80 106 116 130" stroke-width="2.4"/><path d="M52 100q4-10 12-14" stroke="#fff" stroke-width="4"/>`] },
  lollipop: { at: ['front', 'back'], th: ['village', 'picnic'], pal: [PINK, C.SKY, VIO], draw: c => [`<path d="M76 96H84V156H76Z" fill="#fff"/>`, P(mk.circle(80, 62, 38), c, '막대 사탕'), `<path d="M80 66q-10-2-8-12q4-14 20-8q16 8 8 26q-10 16-30 8" stroke="#fff" stroke-width="4"/>`] },
  owl: { at: ['front'], th: ['night', 'picnic'], pal: ['#B98A5E', '#9C8CC4', '#8FB7A5'], draw: c => [`<path d="M62 150v8M98 150v8M40 42q-10-14-3-26M120 42q10-14 3-26"/><path d="M30 96Q26 30 80 28Q134 30 130 96Q130 152 80 152Q30 152 30 96Z" fill="${c}"/><ellipse cx="80" cy="118" rx="25" ry="34" fill="#FFE3B8" stroke="none"/><path d="M68 112q6 6 12 0M82 112q6 6 12 0M75 128q6 6 12 0M30 96q-5 26 8 42M130 96q5 26-8 42"/>`, P(mk.circle(55, 66, 23), W, '부엉이 눈'), P(mk.circle(105, 66, 23), W, '부엉이 눈'), `<g fill="${C.INK}" stroke="none"><ellipse cx="58" cy="68" rx="6" ry="9"/><ellipse cx="102" cy="68" rx="6" ry="9"/></g><path d="M73 93q7 11 14 0" stroke-width="9"/><path d="M73 93q7 11 14 0" stroke="${ORG}" stroke-width="4"/>`] },
  // 세모
  watermelon: { at: ['front', 'back'], th: ['picnic', 'pond'], pal: ['#F0605A'], draw: c => [`<path d="M14 126H146Q146 146 128 148H32Q14 146 14 126Z" fill="${GRN}"/>`, P(mk.triangle(80, 34, 142, 126, 18, 126), c, '수박 조각'), `<path d="M70 78v7M92 86v7M56 106v7M80 108v7M104 106v7" stroke-width="4"/>`] },
  sandwich: { at: ['front', 'back'], th: ['picnic', 'pond', 'night'], pal: ['#FFF1CC'], draw: c => [`<path d="M22 134H138Q142 152 130 152H30Q18 152 22 134Z" fill="#F2D29B"/><path d="M16 122q8-9 16 0t16 0t16 0t16 0t16 0t16 0t16 0t16 0v12H16Z" fill="#7DBF7A"/>`, P(mk.triangle(80, 36, 140, 122, 20, 122), c, '샌드위치'), `<path d="M72 78h.1M90 92h.1M62 102h.1M82 108h.1M102 106h.1M80 62h.1" stroke="#D9B36B" stroke-width="4"/>`] },
  hat: { at: ['front', 'back'], th: ['picnic', 'village'], tilt: 8, pal: [C.SKY, VIO, C.BERRY, C.HONEY], draw: c => [`<path d="M80 30q-14-8-20-22M80 30q-2-14 4-24M80 30q12-8 22-18"/>`, P(mk.triangle(80, 30, 128, 150, 32, 150), c, '고깔모자'), `<path d="M62 84q9-9 18 0t18 0M49 118q10-9 20 0t20 0t20 0" stroke="#fff" stroke-width="3"/>`] },
  cone: { at: ['front', 'back'], th: ['village', 'picnic'], pal: ['#FFD9E0', '#FFF6E5', '#DCC8F2'], draw: c => [`<path d="M40 86Q28 72 48 66Q40 50 60 48Q58 32 76 30Q84 12 92 28Q108 32 100 48Q120 50 112 66Q132 72 120 86Z" fill="${c}"/><path d="M56 66q24 8 50-2M66 48q16 6 32 0"/>`, P(mk.triangle(44, 86, 116, 86, 80, 156), '#F2B366', '아이스크림 콘'), `<path d="M60 94L76 130M78 94L88 118M96 94L99 102" stroke="#C98A3C" stroke-width="2.4"/>`] },
  tent: { at: ['front', 'back'], th: ['night', 'picnic', 'pond'], pal: [C.APRI, C.SKY, C.HONEY, PINK], draw: c => [`<path d="M80 36l-7-13M80 36l7-13M14 150l-9 6M146 150l9 6"/>`, P(mk.triangle(80, 36, 146, 150, 14, 150), c, '텐트'), `<path d="M80 80Q88 122 70 150M84 112h10"/>`] },
  pine: { at: ['front', 'back'], th: ['night', 'picnic', 'pond'], pal: ['#3F9A68'], draw: c => [`<path d="M74 124L71 157H89L86 124Z" fill="${C.WOOD}"/>`, P(mk.triangle(80, 20, 138, 126, 22, 126), c, '나무'), `<path d="M66 60q8 7 16 0M56 88q10 8 20 0M86 104q10 8 20 0" stroke="#2F7D5B"/>`] },
  sailboat: { at: ['water'], th: ['pond'], pal: [W, C.APRI, C.HONEY], draw: c => [`<path d="M76 20V126" stroke-width="5"/><path d="M76 22q10-7 20 1"/><path d="M20 124H142Q134 152 110 152H50Q28 152 20 124Z" fill="${C.BERRY}"/>`, P(mk.triangle(86, 30, 86, 114, 144, 114), c, '돛'), `<path d="M96 92h22" stroke="${C.SKY}" stroke-width="4"/>`] },
  fish: { at: ['water'], th: ['pond'], tilt: 12, pal: [C.APRI, C.HONEY, PINK, VIO], draw: c => [`<path d="M58 66Q72 40 94 64Z" fill="${c}"/><path d="M16 94Q40 56 84 64Q108 70 118 94Q108 118 84 124Q40 132 16 94Z" fill="${c}"/><path d="M36 86q6-8 13 0M22 100q6 6 12 2M66 86q8 9 0 18M84 84q8 11 0 22"/>`, P(mk.triangle(112, 94, 152, 67, 152, 121), c, '물고기 꼬리')] },
  chick: { at: ['front'], th: DAY, pal: ['#FFE08A'], draw: c => [`<path d="M62 146v11m-7 0h14M88 146v11m-7 0h14M82 30q-3-12 5-17M90 29q4-11 13-11"/><path d="M26 112Q22 74 56 64Q52 30 86 28Q118 28 118 60Q118 70 112 78Q138 100 124 128Q112 150 72 150Q32 150 26 112Z" fill="${c}"/><path d="M52 104q18 24 42 2M88 54q6-8 13 0"/>`, P(mk.triangle(112, 44, 154, 60, 112, 78), ORG, '병아리 부리')] },
  cat: { at: ['front'], th: ALL, pal: ['#F4B777', '#C4C4D2', '#FFF6E5', '#F2C078'], draw: c => [`<path d="M134 138q28-6 20-36" stroke-width="13"/><path d="M134 138q28-6 20-36" stroke="${c}" stroke-width="7"/><ellipse cx="54" cy="150" rx="15" ry="7" fill="${c}"/><ellipse cx="106" cy="150" rx="15" ry="7" fill="${c}"/><path d="M20 102Q20 60 80 60Q140 60 140 102Q140 148 80 148Q20 148 20 102Z" fill="${c}"/>`, P(mk.triangle(22, 80, 30, 22, 70, 60), c, '고양이 귀'), P(mk.triangle(138, 80, 130, 22, 90, 60), c, '고양이 귀'), `<path d="M44 94q8-10 16 0M100 94q8-10 16 0M80 132q-8 9-16 2M80 132q8 9 16 2M32 112H14M32 122l-16 6M128 112h18M128 122l16 6"/>`, P(mk.heart(80, 114, 36), PINK, '고양이 코')] },
  // 네모
  house: { at: ['front', 'back'], th: ['village'], pal: [C.BERRY, '#5B8FD9', '#4E9F6B', VIO], draw: c => [`<path d="M34 84Q26 156 40 156H120Q134 156 126 84Z" fill="${C.PAPER}"/><path d="M46 156V128a13 13 0 0 1 26 0V156" fill="${C.WOOD}"/><path d="M64 142h.1" stroke-width="4"/>`, P(mk.square(84, 100, 38), '#BFE3F5', '창문'), `<path d="M91 112l9-6M93 122l15-10" stroke="#fff" stroke-width="3"/>`, P(mk.triangle(80, 20, 150, 86, 10, 86), c, '지붕')] },
  gift: { at: ['front', 'back'], th: ['village', 'picnic'], pal: [C.BERRY, C.SKY, VIO, GRN], draw: c => [`<path d="M80 72C56 40 36 54 50 64C60 71 72 72 80 72C104 40 124 54 110 64C100 71 88 72 80 72Z" fill="${C.HONEY}"/>`, P(mk.square(38, 72, 84), c, '선물 상자'), `<path d="M50 96q10-10 20 0t20 0t20 0M50 132q10-10 20 0t20 0t20 0" stroke="#fff" stroke-width="4"/>`] },
  cracker: { at: ['front', 'back'], th: ['picnic', 'night', 'pond'], pal: ['#F2C078'], draw: c => [P(mk.square(41, 78, 78), c, '과자'), `<path d="M60 98h6M94 98h6M77 117h6M60 136h6M94 136h6" stroke="#B9794A" stroke-width="4"/>`] },
  sign: { at: ['front', 'back'], th: ALL, pal: [C.PAPER, '#F2D29B'], draw: c => [`<path d="M75 96H85L87 157H73Z" fill="${C.WOOD}"/>`, P(mk.square(44, 24, 72), c, '팻말'), `<path d="M58 46q8-8 16 0t16 0M58 64q8-8 16 0t16 0M58 80h22"/>`] },
  kite: { at: ['sky'], th: DAY, pal: [C.APRI, C.SKY, VIO, C.HONEY], draw: c => [`<path d="M80 92q-14 14 0 28q12 12-4 34"/><path d="M68 112l14 8M66 136l14 6" stroke="${C.BERRY}" stroke-width="5"/>`, P(mk.square(41, 14, 78), c, '연'), `<path d="M58 42q8-9 16 0M86 42q8-9 16 0M64 62q16 12 32 0"/>`] },
  blocks: { at: ['front'], th: ['village', 'picnic'], pal: [C.SKY, C.HONEY, PINK], draw: c => [P(mk.square(16, 98, 58), c, '블록'), P(mk.square(88, 104, 52), c === C.HONEY ? C.SKY : C.HONEY, '블록'), `<path d="M30 130q8-14 15 0t15 0M104 124q10-8 10 4q0 10-8 6"/>`] },
  robot: { at: ['front'], th: ['village'], pal: ['#9FD3E6', '#C9C9D6', C.HONEY], draw: c => [`<path d="M80 30V16q-9-5 0-11M52 122q-20 6-24 24M108 122q20 6 24 24"/><path d="M54 108Q40 132 50 156H110Q120 132 106 108Z" fill="${c}"/><path d="M68 126h24M68 138h14"/><path d="M42 58q-10 10 0 20M118 58q10 10 0 20" fill="${C.BERRY}"/>`, P(mk.square(42, 30, 76), c, '로봇 머리'), `<path d="M58 60h13M89 60h13" stroke-width="7"/><path d="M62 84q18 12 36 0"/>`] },
  raft: { at: ['water'], th: ['pond'], pal: [C.PAPER, C.APRI, C.HONEY], draw: c => [`<path d="M54 26V128" stroke-width="5"/><path d="M20 136H140M26 150H134" stroke-width="15"/><path d="M20 136H140M26 150H134" stroke="${C.WOOD}" stroke-width="9"/>`, P(mk.square(58, 34, 64), c, '뗏목 돛'), `<path d="M70 58q9-9 18 0t18 0"/>`] },
  lantern: { at: ['front', 'back'], th: ['night'], pal: ['#FFE08A'], draw: c => [`<path d="M60 62Q80 26 100 62"/><path d="M50 60H110L104 72H56Z" fill="${C.BERRY}"/><path d="M46 126H114V142H46Z" fill="${C.BERRY}"/>`, P(mk.square(52, 72, 56), c, '등불'), `<path d="M80 116Q66 102 80 84Q94 102 80 116Z" fill="${ORG}"/>`] },
  // 별
  starfish: { at: ['front'], th: ['pond'], tilt: 20, pal: [C.APRI, PINK, '#FF9F43'], draw: c => [P(mk.star(80, 104, 52), c, '불가사리'), `<path d="M66 100q6-8 12 0M82 100q6-8 12 0M70 114q10 9 20 0"/><path d="M80 66v8M46 96l7 3M114 96l-7 3M58 136l4-6M102 136l-4-6" stroke="#fff" stroke-width="4"/>`] },
  cookie: { at: ['front', 'back'], th: ['picnic', 'village', 'night'], tilt: 20, pal: ['#E8B36B'], draw: c => [P(mk.star(80, 106, 50), c, '쿠키'), `<path d="M66 100q7-8 14 0t14 0M70 116q10 8 20 0" stroke="#fff" stroke-width="3.5"/><path d="M80 74v.1M50 98h.1M110 98h.1M62 132h.1M98 132h.1" stroke="${C.BERRY}" stroke-width="5"/>`] },
  wand: { at: ['front', 'back'], th: ['picnic', 'village', 'night'], tilt: 14, pal: [C.HONEY, '#FFE08A'], draw: c => [`<path d="M96 60L34 152" stroke-width="10"/><path d="M96 60L34 152" stroke="${PINK}" stroke-width="5"/><path d="M142 86l8 5M56 34l-7-7M146 30l7-6M126 104l4 8"/>`, P(mk.star(104, 46, 34), c, '요술봉')] },
  starballoon: { at: ['sky'], th: DAY, tilt: 12, pal: [C.HONEY, '#FFE08A', C.SKY], draw: c => [`<path d="M80 84${STRING}"/>`, P(mk.star(80, 62, 50), c, '풍선'), `<path d="M73 87q7-10 14 0q-7 5-14 0Z" fill="${c}"/><path d="M66 56q3-9 10-12" stroke="#fff" stroke-width="4"/>`] },
  shootstar: { at: ['sky'], th: ['night'], tilt: 12, pal: ['#FFE08A'], draw: c => [`<path d="M62 62Q36 46 10 42M58 82Q34 76 8 78M64 102Q44 104 22 114" stroke="#FFF1B8" stroke-width="5"/>`, P(mk.star(102, 78, 40, 14), c, '별똥별')] },
  flowers: { at: ['front'], th: ALL, pal: [VIO, W, PINK, C.HONEY], draw: c => [`<path d="M48 78Q44 122 62 157M112 98Q114 132 98 157" stroke="${DGRN}" stroke-width="5"/><path d="M56 132Q30 122 24 100Q50 104 56 132ZM104 138Q128 132 136 112Q110 112 104 138Z" fill="${GRN}"/>`, P(mk.star(48, 52, 29), c, '꽃'), P(mk.star(112, 72, 29), c, '꽃'), `<path d="M48 47v10M43 52h10M112 67v10M107 72h10" stroke="${ORG}" stroke-width="3"/>`] },
  // 하트
  leaf: { at: ['front', 'back'], th: ALL, pal: ['#6FBF73', '#8CC66B', '#F08A4B'], draw: c => [`<path d="M80 116Q78 140 84 157M82 142q14-4 18-16" stroke="${DGRN}" stroke-width="5"/>`, P(mk.heart(80, 70, 100), c, '나뭇잎'), `<path d="M80 112V58M80 96L60 76M80 96L100 76M80 78L68 64M80 78L92 64" stroke-width="2.4" opacity=".55"/>`] },
  strawberry: { at: ['front', 'back'], th: DAY, tilt: 10, pal: [C.BERRY], draw: c => [`<path d="M80 44v-12"/><path d="M80 66Q58 40 50 58Q64 68 80 66Q102 40 110 58Q96 68 80 66Q72 44 80 38Q88 44 80 66Z" fill="${GRN}"/>`, P(mk.heart(80, 106, 96), c, '딸기'), `<path d="M58 92v6M80 102v6M102 92v6M68 116v6M92 116v6M80 130v6" stroke="${CREAM}" stroke-width="3.5"/>`] },
  butterfly: { at: ['sky'], th: DAY, tilt: 14, pal: [VIO, C.APRI, C.SKY, PINK], draw: c => [`<path d="M77 44q-8-20-21-19M83 44q8-20 21-19"/>`, P(mk.heart(80, 78, 106), c, '나비 날개'), `<path d="M46 60q9-10 18 0M96 60q9-10 18 0" stroke="#fff" stroke-width="3"/><ellipse cx="80" cy="76" rx="6" ry="31" fill="#7A4A2A"/>`] },
  heartballoon: { at: ['sky'], th: DAY, tilt: 10, pal: [C.BERRY, PINK], draw: c => [`<path d="M80 106${STRING}"/><path d="M73 109q7-10 14 0q-7 5-14 0Z" fill="${c}"/>`, P(mk.heart(80, 62, 98), c, '풍선'), `<path d="M50 44q4-12 14-14" stroke="#fff" stroke-width="4"/>`] },
  sprout: { at: ['front'], th: ALL, pal: ['#6FBF73', '#8CC66B'], draw: c => [`<path d="M80 157Q80 122 59 101M80 132Q84 112 101 101" stroke="${DGRN}" stroke-width="5"/>`, P(mk.heart(45, 81, 50, -35), c, '새싹 잎'), P(mk.heart(115, 81, 50, 35), c, '새싹 잎')] },
  clover: { hard: true, at: ['front'], th: ['picnic', 'pond', 'night'], pal: [GRN, '#6FBF73'], draw: c => [`<path d="M80 82Q86 122 76 157" stroke="${DGRN}" stroke-width="5"/>`, P(mk.heart(80, 44, 48), c, '클로버 잎'), P(mk.heart(112, 99, 48, 120), c, '클로버 잎'), P(mk.heart(48, 99, 48, 240), c, '클로버 잎')] },
  lotus: { at: ['water'], th: ['pond'], pal: ['#FFD9E0', W], draw: c => [`<path d="M118 78q-8 10-18 12" stroke="${DGRN}" stroke-width="5"/>`, P(mk.heart(58, 106, 92), '#6FBF73', '연잎'), `<path d="M58 142V96M58 116L38 96M58 116L78 96" stroke-width="2.4" opacity=".5"/>`, P(mk.star(130, 46, 27), c, '연꽃'), `<path d="M130 41v10M125 46h10" stroke="${ORG}" stroke-width="3"/>`] },
};
const IDS = Object.keys(EL), BIG = 60;
for (const id of IDS) { const e = EL[id]; e.parts = e.draw(e.pal[0]).filter(x => typeof x === 'object'); e.minZ = Math.min(...e.parts.map(q => q.z)); }

// ── 테마: 배경(다섯 모양 없음)과 윗줄에 놓을 수 있는 자리 ──
const blob = 'M-44 4Q-62-22-36-36Q-34-66-4-60Q18-80 38-56Q66-50 54-22Q66 4 36 8Q10 22-10 8Q-30 18-44 4Z';
const bushD = 'M4 70Q-6 42 12 32Q12 8 38 12Q52-2 70 10Q92 0 102 18Q124 22 114 46Q124 60 114 70Z', cloudD = 'M8 58Q-8 40 14 30Q16 6 42 12Q58-4 76 12Q102 6 104 30Q126 38 110 58Z';
const trees = (list, leaf) => `<g stroke="${C.INK}" stroke-width="3" stroke-linejoin="round">${list.map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-9 60Q-4 30-8 0H8Q4 30 9 60Z" fill="${C.WOOD}"/><path d="${blob}" fill="${leaf}"/></g>`).join('')}</g>`;
const bushes = (list, fill) => `<g stroke="${C.INK}" stroke-width="3" stroke-linejoin="round">${list.map(([x, y, s]) => `<path transform="translate(${x} ${y}) scale(${s})" d="${bushD}" fill="${fill}"/>`).join('')}</g>`;
const tufts = (list, col) => `<path d="${list.map(([x, y]) => `M${x} ${y}q2-12 9-15M${x + 9} ${y}q0-14 5-18M${x + 18} ${y}q-1-10 7-13`).join('')}" fill="none" stroke="${col}" stroke-width="3" stroke-linecap="round"/>`;
const SIDE_TREES = [[-262, 250, 1.3], [-96, 262, 1], [1118, 256, 1.1], [1272, 250, 1.4]], SIDE_BUSH = [[-320, 452, 1.7], [-150, 486, 1.2], [1068, 470, 1.3], [1230, 452, 1.8]];
const TUFTS = [[70, 456], [286, 430], [470, 462], [668, 428], [880, 458], [-200, 430], [1150, 440], [600, 610], [780, 690], [930, 600], [560, 720]];
const THEMES = {
  picnic: { upper: ['sky', 'back'], bg: () => art.band('#CFEAF5') + art.cloud(-250, 190, .9) + art.cloud(1130, 170) + art.hill('M0 300 Q260 272 520 296 T1024 288', '#B9E09A') + trees(SIDE_TREES, '#7DBF7A') + art.hill('M0 396 Q300 372 600 392 T1024 384', '#8CC66B') + bushes(SIDE_BUSH, GRN) + tufts(TUFTS, '#5FA052') },
  pond: { upper: ['sky', 'water'], bg: () => art.band('#D6EEF8') + art.cloud(-250, 180, .9) + art.cloud(1130, 196) + art.hill('M0 292 Q260 266 520 286 T1024 280', '#B9E09A') + trees(SIDE_TREES.map(([x, y, s]) => [x, y - 12, s * .9]), '#7DBF7A') + art.band('#8FD3EE', 300, 120)
    + `<path d="${[[-250, 318], [40, 326], [300, 314], [560, 328], [800, 316], [1080, 324], [150, 374], [470, 380], [720, 372], [960, 378], [-120, 372], [1230, 376]].map(([x, y]) => `M${x} ${y}q10-8 20 0t20 0`).join('')}" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>`
    + art.hill('M0 400 Q300 384 600 398 T1024 392', '#8CC66B') + `<g stroke="${C.INK}" stroke-width="3" stroke-linecap="round">${[[-210, 420], [-60, 428], [1090, 424], [1260, 418]].map(([x, y]) => `<path d="M${x} ${y}v-74M${x + 22} ${y}v-56M${x - 20} ${y}q-8-30-22-40" fill="none" stroke="${DGRN}" stroke-width="4"/><ellipse cx="${x}" cy="${y - 80}" rx="7" ry="17" fill="#8A5A3A"/><ellipse cx="${x + 22}" cy="${y - 62}" rx="6" ry="14" fill="#8A5A3A"/>`).join('')}</g>` + bushes(SIDE_BUSH, GRN) + tufts(TUFTS, '#5FA052') },
  night: { upper: ['sky', 'back'], bg: () => art.band('#44538F') + art.band('#5B6BAA', 236, 80) + `<path d="M-176 96a40 40 0 1 0 38 56a32 32 0 0 1-38-56Z" fill="#FFF1B8" stroke="${C.INK}" stroke-width="3" stroke-linejoin="round"/>` + art.hill('M0 300 Q260 272 520 296 T1024 288', '#6FAE88') + trees(SIDE_TREES, '#4F9068') + art.hill('M0 396 Q300 372 600 392 T1024 384', '#5A9E7A') + bushes(SIDE_BUSH, '#3F8560') + tufts(TUFTS, '#3A7A58')
    + `<g stroke="${C.INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="M724 700L836 676M724 676L836 700" stroke-width="15"/><path d="M724 700L836 676M724 676L836 700" stroke="${C.WOOD}" stroke-width="9"/><path d="M780 682Q742 650 768 618Q774 638 784 626Q780 596 800 580Q800 612 818 630Q830 656 800 682Z" fill="${ORG}"/><path d="M782 680Q764 660 782 640Q800 660 790 680Z" fill="${C.HONEY}" stroke="none"/></g>` },
  village: { upper: ['sky', 'back'], bg: () => art.band('#D9EEF7') + art.cloud(-250, 176, .9) + art.cloud(1130, 190) + art.hill('M0 300 Q260 276 520 296 T1024 290', '#CBE6A6') + trees(SIDE_TREES, '#8CC66B') + art.hill('M0 396 Q300 378 600 392 T1024 386', '#EED9B2')
    + `<path d="${[[-260, 440], [-40, 470], [200, 436], [430, 474], [660, 440], [900, 468], [1130, 440], [620, 620], [840, 660], [660, 716], [960, 720]].map(([x, y]) => `M${x} ${y}q26-12 54 0`).join('')}" fill="none" stroke="#D2B580" stroke-width="3" stroke-linecap="round"/>` + bushes(SIDE_BUSH, '#7DBF7A') },
};
const THEME_IDS = Object.keys(THEMES);

// ── 장면 속 자리 계산 ──
const TOUCH = 84, AREA = [6, 180, 1018, 540];
const toWorld = (e, [px, py]) => { const dx = (px - 80) * e.s * e.flip, dy = (py - 80) * e.s, a = rad(e.tilt), cs = Math.cos(a), sn = Math.sin(a); return [e.x + dx * cs - dy * sn, e.y + dx * sn + dy * cs]; };
const elT = e => `translate(${e.x} ${e.y}) rotate(${e.tilt}) scale(${r1(e.s * e.flip * 1000) / 1000} ${e.s}) translate(-80 -80)`;
const elBox = e => boxOf([[6, 6], [154, 6], [154, 160], [6, 160]].map(q => toWorld(e, q)));
// 장면의 모든 부분(정답·방해 모두): 화면 좌표의 가운데·크기·윤곽 상자·누르는 곳 크기
function worldParts(p) {
  const kinds = p.targets.map(t => t.kind), out = [];
  p.els.forEach((e, ei) => EL[e.id].parts.forEach((q, qi) => {
    const [cx, cy] = toWorld(e, q.c), z = q.z * e.s;
    out.push({ e: ei, q: qi, id: e.id, kind: q.k, label: q.label, target: kinds.includes(q.k), cx, cy, z, t: Math.max(z, TOUCH), box: boxOf(q.pts.map(pt => toWorld(e, pt))) });
  }));
  return out;
}
const hit = (a, b, m = 0) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > m && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > m;
const tbox = w => [w.cx - w.t / 2, w.cy - w.t / 2, w.cx + w.t / 2, w.cy + w.t / 2];
const coverBox = c => [c.x, c.y, c.x + c.w, c.y + c.w * .6];
// 문제 검사: 빈 배열이면 통과. generate가 내기 전에 부르고, 점검 스크립트도 같은 것을 쓴다.
function check(p) {
  const bad = [], ws = worldParts(p), boxes = p.els.map(elBox);
  for (const t of p.targets) { const n = ws.filter(w => w.kind === t.kind).length; if (n !== t.n) bad.push(`알림판 ${t.kind} ${t.n}개 ≠ 장면 ${n}개`); }
  boxes.forEach((b, i) => { if (b[0] < 0 || b[2] > 1024 || b[1] < 174 || b[3] > 542) bad.push(`요소 ${p.els[i].id} 자리 밖`); boxes.forEach((c, j) => { if (j > i && hit(b, c, 4)) bad.push(`요소 겹침 ${p.els[i].id}/${p.els[j].id}`); }); });
  ws.forEach((w, i) => {
    if (w.box[0] < AREA[0] || w.box[1] < AREA[1] || w.box[2] > AREA[2] || w.box[3] > AREA[3]) bad.push(`부분 ${w.label} 놀이 영역 밖`);
    if (w.z < 32) bad.push(`부분 ${w.label} 너무 작음 ${w.z.toFixed(0)}`);
    ws.forEach((v, j) => { if (j > i && v.e !== w.e && hit(tbox(w), tbox(v), -8)) bad.push(`누르는 곳 겹침 ${w.label}/${v.label}`); });
  });
  for (const c of p.covers) {
    const cb = coverBox(c), own = ws[c.part], ob = own.box;
    if (cb[0] < 0 || cb[2] > 1024 || cb[3] > 542) bad.push('가리개 자리 밖');
    const ov = Math.max(0, Math.min(cb[2], ob[2]) - Math.max(cb[0], ob[0])) * Math.max(0, Math.min(cb[3], ob[3]) - Math.max(cb[1], ob[1]));
    if (ov / ((ob[2] - ob[0]) * (ob[3] - ob[1])) > .2) bad.push(`가리개가 ${own.label}을 너무 가림`);
    ws.forEach((w, i) => { if (i !== c.part && hit(cb, w.box, -4)) bad.push(`가리개가 ${w.label}에 닿음`); });
  }
  return bad;
}

// ── 문제 만들기 ──
// 화면에 실제로 나온 문제(mount에서 적는다). 엔진이 generate를 여러 번 불러 다시 뽑아도 이 기록은 흔들리지 않는다.
const shown = [];
const note = p => { shown.push({ kinds: p.targets.map(t => t.kind), theme: p.theme }); if (shown.length > 4) shown.shift(); };
function kindOrder(rng) {   // 바로 앞 문제의 모양, 최근 네 문제에 두 번 나온 모양은 뒤로
  const last = shown[shown.length - 1]?.kinds || [], times = k => shown.filter(s => s.kinds.includes(k)).length;
  return rng.shuffle(KINDS).sort((a, b) => (last.includes(a) * 2 + (times(a) >= 2)) - (last.includes(b) * 2 + (times(b) >= 2)));
}
function themeOrder(rng) {   // 최근 두 문제의 테마는 뒤로
  const rec = shown.slice(-2).map(s => s.theme);
  return rng.shuffle(THEME_IDS).sort((a, b) => (rec.lastIndexOf(a) + 1) - (rec.lastIndexOf(b) + 1));
}
const RULE = { 1: { dis: [0, 0] }, 2: { dis: [2, 3] }, 3: { dis: [2, 4] }, 4: { dis: [2, 3] }, 5: { dis: [3, 5] } };
// 요소 고르기: 찾는 모양의 개수가 want와 꼭 맞고, 방해 부분 수가 범위 안이게
function compose(stage, want, theme, rng) {
  const T = THEMES[theme].upper, kinds = Object.keys(want), [dMin, dMax] = RULE[stage].dis;
  const pool = rng.shuffle(IDS.filter(id => { const e = EL[id]; return e.th.includes(theme) && (stage >= 5 || !e.hard) && (stage >= 3 || e.minZ >= BIG) && (e.at.includes('front') || e.at.some(a => T.includes(a))); }));
  const cnt = id => { const o = {}; let other = 0; for (const q of EL[id].parts) kinds.includes(q.k) ? o[q.k] = (o[q.k] || 0) + 1 : other++; return { o, other }; };
  const got = Object.fromEntries(kinds.map(k => [k, 0])), ids = []; let dis = 0, lo = 0, up = 0;
  const room = id => { const e = EL[id], f = e.at.includes('front'), u = e.at.some(a => T.includes(a)); const l2 = lo + (f && !u), u2 = up + (u && !f); return l2 <= 5 && u2 <= 5 && ids.length < 10 ? (lo = l2, up = u2, true) : false; };
  const done = () => kinds.every(k => got[k] === want[k]);
  // 3단계는 작은 부분이 둘 이상, 5단계는 한 그림에 여러 개가 먼저 들어가도록 그런 요소를 앞에 둔다
  const lead = id => stage === 3 ? EL[id].parts.some(q => kinds.includes(q.k) && q.z < BIG) : stage === 5 ? EL[id].parts.filter(q => kinds.includes(q.k)).length > 1 : false;
  const order = [...pool.filter(lead), ...pool.filter(id => !lead(id))];
  for (const id of order) {
    const { o, other } = cnt(id); if (!Object.keys(o).length || done()) continue;
    if (kinds.some(k => got[k] + (o[k] || 0) > want[k]) || dis + other > dMax || !room(id)) continue;
    for (const k of kinds) got[k] += o[k] || 0; dis += other; ids.push(id);
  }
  if (!done()) return null;
  const tp = ids.flatMap(id => EL[id].parts.filter(q => kinds.includes(q.k)));
  if (stage === 3 && (tp.filter(q => q.z < BIG).length < 2 || !tp.some(q => q.z >= BIG))) return null;
  if (stage === 5 && !ids.some(id => EL[id].parts.filter(q => kinds.includes(q.k)).length > 1)) return null;
  const goal = rng.int(dMin, dMax);
  for (const id of pool) { if (dis >= goal) break; const { o, other } = cnt(id); if (Object.keys(o).length || dis + other > dMax || !room(id)) continue; dis += other; ids.push(id); }
  return dis < dMin ? null : ids;
}
// 자리 잡기: 윗줄(하늘·뒤 언덕·물)과 아랫줄(앞 땅), 줄마다 다섯 칸까지
function layout(stage, theme, ids, rng) {
  const T = THEMES[theme].upper, up = [], lo = [];
  const its = rng.shuffle(ids).map(id => ({ id, u: EL[id].at.filter(a => T.includes(a)), f: EL[id].at.includes('front') }));
  for (const it of its) if (!it.f) up.push(it);
  for (const it of its) if (it.f && !it.u.length) lo.push(it);
  for (const it of its) if (it.f && it.u.length) (up.length < lo.length && up.length < 5 || lo.length >= 5 ? up : lo).push(it);
  if (up.length > 5 || lo.length > 5) return null;
  const els = [];
  const row = (list, upper) => rng.shuffle(list).forEach((it, i) => {
    const e = EL[it.id], at = !upper ? 'front' : it.u.find(a => a !== 'sky') || 'sky';
    let s = stage === 1 ? (upper ? 1 : 1.08) : stage < 5 ? (upper ? .9 : 1) : upper ? .8 + rng() * .15 : .86 + rng() * .19;
    s = Math.round(Math.max(s, Math.min(1, 34 / e.minZ)) * 100) / 100;
    const tilt = stage === 5 && e.tilt ? rng.int(-e.tilt, e.tilt) : 0, a = rad(Math.abs(tilt)), half = 80 * s * (Math.cos(a) + Math.sin(a));
    const cell = 1024 / list.length, j = Math.max(0, Math.min(cell / 2 - half - 6, 44));
    const x = Math.round((i + .5) * cell + (rng() * 2 - 1) * j);
    const y = Math.round(upper ? (at === 'sky' ? 186 + half + rng() * Math.max(0, 348 - 186 - 2 * half) : 352 - half) : (stage === 1 ? 537 : 534) - half);
    els.push({ id: it.id, at, x, y, s, flip: rng() < .5 ? 1 : -1, tilt, c: rng.pick(e.pal) });
  });
  row(up, true); row(lo, false);
  return els;
}
const OV = { square: .28, triangle: .32, circle: .36, star: .36, heart: .38 };   // 가리개가 부분의 아래 모서리를 덮는 폭(부분 크기의 몇 배)
function addCovers(p, rng) {   // 5단계: 정답 한두 개의 아래 모서리를 덤불(땅)·구름(하늘)이 살짝 가린다
  const ws = worldParts(p); let want = rng.int(1, 2);
  for (const i of rng.shuffle(ws.map((_, i) => i))) {
    const w = ws[i], e = p.els[w.e];
    if (!want) break;
    if (!w.target || w.z < 62 || e.at === 'water' || p.covers.some(c => ws[c.part].e === w.e)) continue;
    if (e.at !== 'sky' && EL[e.id].parts[w.q].pts.every(pt => pt[1] < 118)) continue;   // 땅에 닿은 부분만 덤불로
    const side = rng() < .5 ? 1 : -1, ov = OV[w.kind] * w.z, cw = Math.round(Math.max(72, w.z * .8)), ch = cw * .6;
    const c = { part: i, kind: e.at === 'sky' ? 'cloud' : 'bush', side, w: cw, x: Math.round(side > 0 ? w.box[2] - ov : w.box[0] + ov - cw), y: Math.round(Math.min(w.box[3] - ov * .8, 541 - ch)) };
    p.covers.push(c);
    if (check(p).length) p.covers.pop(); else want--;
  }
}
function build(stage, want, rng) {
  for (const theme of themeOrder(rng)) for (let t = 0; t < 40; t++) {
    const ids = compose(stage, want, theme, rng); if (!ids) continue;
    for (let u = 0; u < 12; u++) {
      const els = layout(stage, theme, ids, rng); if (!els) break;
      const p = { stage, theme, targets: Object.entries(want).map(([kind, n]) => ({ kind, n })), els, covers: [] };
      if (check(p).length) continue;
      if (stage === 5) addCovers(p, rng);
      return p;
    }
  }
  return null;
}

export default {
  id: 'hidden', zone: 'shape', name: '숨은 그림 찾기',
  iconArt: `<path d="M30 30 L43 43" stroke-width="6"/><circle cx="20" cy="20" r="14" fill="#CFEAF5"/><path d="M20 11 L28 26 H12Z" fill="${C.HONEY}"/>`,
  generate(stage, rng) {
    stage = Math.max(1, Math.min(5, stage | 0 || 1));
    for (let round = 0; round < 6; round++) for (const a of kindOrder(rng)) {
      let wants;
      if (stage === 4) wants = rng.shuffle(KINDS.filter(k => k !== a)).map(b => ({ [a]: 3, [b]: 2 }));
      else wants = (stage === 1 ? [3] : stage === 2 ? rng.shuffle([3, 4]) : stage === 3 ? rng.shuffle([4, 5]) : rng.shuffle([5, 6])).map(n => ({ [a]: n }));
      for (const want of wants) { const p = build(stage, want, rng); if (p) return p; }
    }
    throw new Error('hidden: 문제를 만들지 못했어');
  },
  // 찾을 모양이 같으면 같은 문제로 본다 (자리만 다른 "네모 찾기"가 이어서 나오지 않게)
  key: p => p.targets.map(t => t.kind).sort().join('+'),
  _note: note, _els: EL, _themes: THEMES, _world: worldParts, _check: check, _last: null,
  mount(el, p, api) {
    note(p); this._last = p;
    const timers = [], tried = new Set(); let dead = false, misses = 0, hinted = -1;
    const later = (fn, ms) => timers.push(setTimeout(() => { if (!dead) fn(); }, ms));
    const ws = worldParts(p), found = ws.map(() => false);
    const names = p.targets.map(t => NAME[t.kind]);
    const both = names.map((n, i) => i < names.length - 1 ? josa(n, '과', '와') : n).join(' ');   // '세모와 별'
    const left = Object.fromEntries(p.targets.map(t => [t.kind, t.n]));
    const total = () => Object.values(left).reduce((a, b) => a + b, 0);
    // 장면: 윗줄부터 차례로, 부분은 data-p(부분 번호)를 단 path로 그린다
    let pi = 0;
    const scene = p.els.map(e => {
      const layers = EL[e.id].draw(e.c).map(x => typeof x === 'string' ? x : `<path data-p="${pi++}" d="${x.d}" fill="${x.fill}"/>`).join('');
      const b = elBox(e), wave = e.at === 'water' ? `<path d="M${r1(b[0] + 6)} ${r1(b[3] + 3)}q10-8 20 0t20 0t20 0t20 0t20 0t20 0" stroke="#fff" opacity=".9"/>` : '';
      return `${wave}<g transform="${elT(e)}">${layers}</g>`;
    }).join('') + p.covers.map(c => `<path transform="translate(${c.side > 0 ? c.x : c.x + c.w} ${c.y}) scale(${r1(c.w / 120 * c.side * 100) / 100} ${r1(c.w / 120 * 100) / 100})" d="${c.kind === 'cloud' ? cloudD : bushD}" fill="${c.kind === 'cloud' ? '#fff' : p.theme === 'night' ? '#3F8560' : GRN}"/>`).join('');
    const svgOpen = `<svg aria-hidden="true" width="1024" height="768" viewBox="0 0 1024 768" fill="none" stroke="${C.INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="position:absolute;left:0;top:0;pointer-events:none"`;
    el.innerHTML = `${art.wide(THEMES[p.theme].bg())}
<button data-el="bg" aria-label="그림. 숨은 모양을 찾아 눌러 봐" style="position:absolute;left:0;top:176px;width:1024px;height:368px;background:transparent;border:0;padding:0"></button>
${svgOpen} data-el="scene">${scene}</svg>${svgOpen} data-el="glow"></svg>
<div data-el="board" role="img" style="position:absolute;left:0;top:114px;width:1024px;display:flex;justify-content:center;pointer-events:none"><div class="pill" data-el="pill" style="display:flex;align-items:center;gap:22px;padding:5px 22px;box-shadow:0 5px 0 rgba(59,42,32,.2)">${p.targets.map(t => `<span style="display:flex;align-items:center;gap:6px" data-kind="${t.kind}">${Array.from({ length: t.n }, () => `<span style="display:flex">${shapeSvg(t.kind, '#fff', 44)}</span>`).join('')}</span>`).join(`<span style="width:4px;height:40px;border-radius:2px;background:${C.INK};opacity:.3"></span>`)}</div></div>`;
    const bg = el.querySelector('[data-el="bg"]'), pill = el.querySelector('[data-el="pill"]'), board = el.querySelector('[data-el="board"]'), glow = el.querySelector('[data-el="glow"]');
    const label = () => board.setAttribute('aria-label', '찾을 것: ' + p.targets.map(t => `${NAME[t.kind]} ${left[t.kind]}개 남음`).join(', '));
    label();
    const local = ev => { const box = el.getBoundingClientRect(), k = box.width / 1024 || 1; return [(ev.clientX - box.left) / k, (ev.clientY - box.top) / k]; };
    function ripple(x, y) {
      const r = h(`<div style="position:absolute;left:${x - 30}px;top:${y - 30}px;width:60px;height:60px;border-radius:50%;border:5px solid #fff;pointer-events:none;opacity:.9"></div>`);
      el.append(r); r.animate?.([{ transform: 'scale(.3)', opacity: 1 }, { transform: 'scale(1.3)', opacity: 0 }], { duration: 480, fill: 'forwards' }); later(() => r.remove(), 500);
    }
    // 손가락이 닿은 자리의 부분 고르기: 실제 윤곽 상자 안(아직 못 찾은 정답 먼저) → 누르는 곳 안의 가까운 미발견 정답 → 가장 가까운 부분
    function pickAt(x, y) {
      const cand = ws.map((w, i) => ({ i, w, d: Math.hypot(x - w.cx, y - w.cy) })).filter(o => Math.abs(x - o.w.cx) <= o.w.t / 2 && Math.abs(y - o.w.cy) <= o.w.t / 2).sort((a, b) => a.d - b.d);
      const open = o => o.w.target && !found[o.i], tight = o => x >= o.w.box[0] - 3 && x <= o.w.box[2] + 3 && y >= o.w.box[1] - 3 && y <= o.w.box[3] + 3;
      const o = cand.find(o => open(o) && tight(o)) || cand.find(tight) || cand.find(open) || cand[0];
      return o ? o.i : -1;
    }
    function miss(x, y) {
      if (x != null) ripple(x, y);
      pill.classList.remove('wiggle'); void pill.offsetWidth; pill.classList.add('wiggle');
      if (misses++ % 2 === 0) api.say(`음, 거긴 아니네. ${josa(both, '을', '를')} 찾아 콕 눌러 봐!`);
    }
    bg.addEventListener('click', ev => {
      if (api.solved) return;
      if (!ev.clientX && !ev.clientY) return miss();
      const [x, y] = local(ev), i = pickAt(x, y);
      i < 0 ? miss(x, y) : tap(i);
    });
    const btns = ws.map((w, i) => {
      const b = h(`<button aria-label="그림의 한 부분" style="position:absolute;left:${r1(w.cx - w.t / 2)}px;top:${r1(w.cy - w.t / 2)}px;width:${r1(w.t)}px;height:${r1(w.t)}px;border-radius:30%;border:0;background:transparent;padding:0"></button>`);
      b.addEventListener('click', ev => { if (api.solved) return; const j = ev.clientX || ev.clientY ? pickAt(...local(ev)) : i; tap(j < 0 ? i : j); });
      el.append(b); return b;
    });
    const outline = (i, extra) => { const w = ws[i], e = p.els[w.e]; return `<path d="${EL[e.id].parts[w.q].d}" transform="${elT(e)}" vector-effect="non-scaling-stroke" ${extra}/>`; };
    function tap(i) {
      if (api.solved) return;
      const w = ws[i];
      if (found[i]) { api.say('그건 벌써 찾았어! 다른 것도 찾아볼까?'); return; }
      if (!w.target) {   // 같은 방해 부분을 또 누른 것은 오답으로 다시 세지 않는다 (말만)
        const again = tried.has(i); tried.add(i);
        pill.classList.remove('wiggle'); void pill.offsetWidth; pill.classList.add('wiggle');
        const g = h(`<svg>${outline(i, `data-no="1" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="2 12"`)}</svg>`).firstChild; glow.append(g); later(() => g.remove(), 1200);
        (again ? api.say : api.wrong)(`괜찮아! ${josa(w.label, '은', '는')} ${josa(NAME[w.kind], '이야', '야')}. ${josa(both, '을', '를')} 찾아봐!`); return;
      }
      found[i] = true; left[w.kind]--; hinted = -1;
      el.querySelectorAll('[data-hint]').forEach(x => x.remove());
      // 찾은 부분의 실제 윤곽을 따라 빛난다
      const g = h(`<svg><g data-found="${i}">${outline(i, `fill="rgba(255,255,255,.38)" stroke="#fff" stroke-width="13"`)}${outline(i, `fill="none" stroke="${C.HONEY}" stroke-width="7"`)}</g></svg>`).firstChild;
      glow.append(g); g.animate?.([{ opacity: 0 }, { opacity: 1 }, { opacity: .5 }, { opacity: 1 }], { duration: 700 });
      btns[i].setAttribute('aria-label', `찾은 ${NAME[w.kind]}: ${w.label}`);
      const slots = [...pill.querySelectorAll(`[data-kind="${w.kind}"] > span`)], t = p.targets.find(x => x.kind === w.kind);
      const s = slots[t.n - left[w.kind] - 1]; s.innerHTML = shapeSvg(w.kind, C.HONEY, 44); s.classList.add('pop');
      label();
      const trick = `${josa(w.label, '이', '가')} ${WAS[w.kind]}!`;
      if (total() === 0) api.correct(`${trick} ${josa(both, '을', '를')} 모두 찾았어!`);
      else api.say(`찾았다! ${trick}`);
    }
    // 담이 힌트: 아직 못 찾은 것 하나가 든 그림 둘레를 반짝인다. 같은 것을 또 물으면 그 부분만 좁게 반짝인다
    api.setHint(() => {
      if (api.solved) return;
      el.querySelectorAll('[data-hint]').forEach(x => x.remove());
      const i = hinted >= 0 && !found[hinted] ? hinted : ws.findIndex((w, j) => w.target && !found[j]); if (i < 0) return;
      const near = hinted === i, w = ws[i], e = p.els[w.e]; hinted = i;
      const cx = near ? w.cx : e.x, cy = near ? w.cy : e.y, R = near ? w.z / 2 + 20 : 92 * e.s + 8;
      const ring = h(`<div data-hint="${near ? 2 : 1}" style="position:absolute;left:${cx - R}px;top:${cy - R}px;width:${R * 2}px;height:${R * 2}px;border-radius:50%;background:rgba(255,200,87,${near ? .25 : .5});border:6px dashed #fff;box-shadow:0 0 0 4px ${C.HONEY};pointer-events:none"></div>`);
      el.insertBefore(ring, near ? glow.nextSibling : bg.nextSibling);
      ring.animate?.([{ opacity: 1 }, { opacity: .25 }, { opacity: 1 }], { duration: 900, iterations: 5 });
      later(() => ring.remove(), 4600);
      api.say(near ? '더 가까이 알려 줄게. 반짝이는 곳을 콕 눌러 봐!' : `담이가 알려 줄게. 반짝이는 그림 속에 ${josa(NAME[w.kind], '이', '가')} 있어!`);
    });
    const ask = p.targets.map(t => `${NAME[t.kind]} ${COUNT_ADJ[t.n]} 개`);
    api.say(ask.length > 1 ? `그림 속에 ${ask[0]}와 ${ask[1]}가 숨어 있어. 찾아볼까?` : `그림 속에 ${josa(NAME[p.targets[0].kind], '이', '가')} ${COUNT_ADJ[p.targets[0].n]} 개 숨어 있어. 찾아볼까?`);
    return () => { dead = true; timers.forEach(clearTimeout); };
  },
};
