// 놀이 등록부. 놀이터(zone)와 놀이 목록. 놀이를 채울 때 이 파일은 고치지 않는다.
import { C } from '../art.js';
import count from './count.js';
import pattern from './pattern.js';
import split from './split.js';
import weigh from './weigh.js';
import maze from './maze.js';
import blocks from './blocks.js';
import shape from './shape.js';
import diff from './diff.js';
import more from './more.js';
import sequence from './sequence.js';
import match from './match.js';
import rods from './rods.js';
import onemore from './onemore.js';
import addsub from './addsub.js';
import mirror from './mirror.js';
import shadow from './shadow.js';
import hidden from './hidden.js';
import length from './length.js';
import order from './order.js';
import missing from './missing.js';
import sudoku from './sudoku.js';
import sort from './sort.js';
import memory from './memory.js';
import views from './views.js';
import route from './route.js';
import floors from './floors.js';
import build from './build.js';
import wpair from './wpair.js';
import errand from './errand.js';
import clap from './clap.js';
import wsplit from './wsplit.js';
import samech from './samech.js';
import swap from './swap.js';
import make from './make.js';
import table from './table.js';
import alike from './alike.js';
import shellword from './shellword.js';
import bridge from './bridge.js';
import treasure from './treasure.js';
import { roundDone } from '../hangul.js';

export const GAMES = [count, more, sequence, match, rods, split, onemore, addsub, shape, mirror, shadow, diff, hidden,
  weigh, length, order, pattern, missing, sudoku, sort, memory, blocks, views, floors, maze, route, build,
  wpair, errand, clap, wsplit, samech, swap, make, table, alike,
  shellword, bridge, treasure];
export const byId = id => GAMES.find(g => g.id === id);
// 마을: 숫자숲(수학), 글자뜰(한글), 영어섬(영어). 놀이터(zone)는 v로 마을에 속한다.
// sky·hills: 홈 배경색(하늘, [뒤 언덕, 앞 언덕]). probe: 처음 들어갈 때 한 번 여는 화면(store.state[id].probed로 기억). onRound(놀이 id): 한 판을 끝낼 때마다 부를 일.
// 마을을 더할 때: 여기 한 줄, 아래 ZONES, store.js의 DAILY 한 줄, town.js의 SCENE 그림. probe를 쓰면 store.js의 defaults에 그 마을 자리({ probed: false })도 필요하다.
export const VILLAGES = [
  { id: 'num', name: '숫자숲', say: '숫자랑 모양 놀이', sky: '#CFEAF5', hills: ['#A9D58A', '#8CC66B'] },
  { id: 'han', name: '글자뜰', say: '글자랑 낱말 놀이', sky: '#FFE9C9', hills: ['#D3E6A4', '#B1D680'], probe: 'probe', onRound: roundDone },
  { id: 'eng', name: '영어섬', say: '영어 읽기 놀이', sky: '#BDE4F2', hills: ['#B5DB94', '#F0D6A0'] },
];
export const villageById = id => VILLAGES.find(v => v.id === id) || VILLAGES[0];
export const ZONES = [
  { id: 'num', label: '세기', name: '수 세기', place: '열매 가게', icon: 'num', roof: C.BERRY, x: 70, y: 150 },
  { id: 'op', label: '더하기', name: '더하기·빼기', place: '도토리 창고', icon: 'op', roof: C.HONEY, x: 300, y: 92 },
  { id: 'shape', label: '모양', name: '도형·퍼즐', place: '모양 공방', icon: 'shape', roof: C.SKY, x: 540, y: 150 },
  { id: 'meas', label: '재기', name: '길이·무게 재기', place: '키재기 다리', icon: 'meas', roof: C.APRI, x: 790, y: 104 },
  { id: 'pat', label: '규칙', name: '규칙·논리', place: '칙칙 기차역', icon: 'pat', roof: C.LEAF, x: 645, y: 425 },
  { id: 'blk', label: '쌓기', name: '공간·쌓기', place: '블록 언덕', icon: 'blk', roof: '#D98A32', x: 365, y: 405 },
  { id: 'word', v: 'han', label: '낱말', name: '낱말 익히기', place: '낱말 가게', icon: 'word', roof: C.BERRY, x: 80, y: 150 },
  { id: 'chop', v: 'han', label: '쪼개기', name: '낱말 쪼개기', place: '쪼개기 방앗간', icon: 'chop', roof: C.HONEY, x: 340, y: 92 },
  { id: 'fab', v: 'han', label: '만들기', name: '글자 만들기', place: '글자 공장', icon: 'fab', roof: C.SKY, x: 610, y: 150 },
  { id: 'lib', v: 'han', label: '글자표', name: '글자표·구별', place: '글자표 도서관', icon: 'lib', roof: C.LEAF, x: 470, y: 400 },
  { id: 'shell', v: 'eng', label: '낱말', name: '낱말 읽기', place: '조개 가게', icon: 'shell', roof: C.BERRY, x: 230, y: 130 },
  { id: 'beach', v: 'eng', label: '문장', name: '문장 읽기', place: '보물 해변', icon: 'chest', roof: C.HONEY, x: 620, y: 150 },
];
export const zoneById = id => ZONES.find(z => z.id === id);
export const villageOf = zone => zoneById(zone).v || 'num';
for (const g of GAMES) if (villageOf(g.zone) === 'han') g.maskSay = true;   // engine.js의 EAR 참고
export const ready = v => GAMES.filter(g => !g.comingSoon && (!v || villageOf(g.zone) === v));
