// 숫자숲 마을 공용 일러스트. 모든 함수는 inline SVG 문자열을 돌려준다.
export const C={INK:'#3B2A20',HONEY:'#FFC857',APRI:'#FFB088',FOREST:'#2F7D5B',LEAF:'#4E9F6B',SKY:'#7CC4E8',BERRY:'#E8604C',PAPER:'#FFF6E5',FUR:'#E89A4F',WOOD:'#B9794A'};
const RAW={"bori": "<svg aria-hidden=\"true\" width=\"%W%\" viewBox=\"0 0 124 140\" fill=\"none\" stroke=\"#3B2A20\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n<path d=\"M76 122 C116 124 122 72 100 52 C88 41 72 50 78 66 C84 82 76 98 66 106 Z\" fill=\"#D9823B\"/>\n<path d=\"M96 60 C104 72 102 92 90 106\" stroke=\"#F4B777\" stroke-width=\"5\"/>\n<ellipse cx=\"44\" cy=\"130\" rx=\"11\" ry=\"6\" fill=\"#E89A4F\"/><ellipse cx=\"68\" cy=\"130\" rx=\"11\" ry=\"6\" fill=\"#E89A4F\"/>\n<ellipse cx=\"56\" cy=\"102\" rx=\"26\" ry=\"29\" fill=\"#E89A4F\"/>\n<ellipse cx=\"55\" cy=\"108\" rx=\"15\" ry=\"18\" fill=\"#FFE3B8\" stroke=\"none\"/>\n<path d=\"M33 34 L29 10 L47 24 Z\" fill=\"#E89A4F\"/><path d=\"M77 34 L83 10 L64 24 Z\" fill=\"#E89A4F\"/>\n<circle cx=\"55\" cy=\"52\" r=\"30\" fill=\"#E89A4F\"/>\n<ellipse cx=\"55\" cy=\"63\" rx=\"19\" ry=\"13\" fill=\"#FFE3B8\" stroke=\"none\"/>\n<circle cx=\"37\" cy=\"61\" r=\"5.5\" fill=\"#F6A38C\" stroke=\"none\"/><circle cx=\"73\" cy=\"61\" r=\"5.5\" fill=\"#F6A38C\" stroke=\"none\"/>\n<circle cx=\"44\" cy=\"50\" r=\"4\" fill=\"#3B2A20\" stroke=\"none\"/><circle cx=\"66\" cy=\"50\" r=\"4\" fill=\"#3B2A20\" stroke=\"none\"/>\n<circle cx=\"45.3\" cy=\"48.6\" r=\"1.3\" fill=\"#fff\" stroke=\"none\"/><circle cx=\"67.3\" cy=\"48.6\" r=\"1.3\" fill=\"#fff\" stroke=\"none\"/>\n<ellipse cx=\"55\" cy=\"58\" rx=\"3.6\" ry=\"2.6\" fill=\"#3B2A20\" stroke=\"none\"/>\n<path d=\"M49 64 Q55 70 61 64\"/>\n<path d=\"M34 92 Q26 100 34 108\" /><path d=\"M78 92 Q86 100 78 108\"/>\n<path d=\"M50 90 q5 -8 10 0 q2 10 -5 13 q-7 -3 -5 -13Z\" fill=\"#B9794A\"/><path d=\"M49 90 h12\" stroke-width=\"5\" stroke=\"#7A4A2A\"/>\n</svg>", "bear": "<svg aria-hidden=\"true\" width=\"%W%\" viewBox=\"0 0 100 100\" fill=\"none\" stroke=\"#3B2A20\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n<circle cx=\"24\" cy=\"26\" r=\"14\" fill=\"#B9794A\"/><circle cx=\"76\" cy=\"26\" r=\"14\" fill=\"#B9794A\"/>\n<circle cx=\"50\" cy=\"54\" r=\"36\" fill=\"#B9794A\"/><ellipse cx=\"50\" cy=\"65\" rx=\"17\" ry=\"13\" fill=\"#FFE3B8\" stroke=\"none\"/>\n<circle cx=\"37\" cy=\"48\" r=\"3.6\" fill=\"#3B2A20\" stroke=\"none\"/><circle cx=\"63\" cy=\"48\" r=\"3.6\" fill=\"#3B2A20\" stroke=\"none\"/>\n<ellipse cx=\"50\" cy=\"59\" rx=\"5\" ry=\"3.6\" fill=\"#3B2A20\" stroke=\"none\"/><path d=\"M44 67 Q50 73 56 67\"/>\n<circle cx=\"28\" cy=\"62\" r=\"5\" fill=\"#F6A38C\" stroke=\"none\"/><circle cx=\"72\" cy=\"62\" r=\"5\" fill=\"#F6A38C\" stroke=\"none\"/></svg>", "bird": "<svg aria-hidden=\"true\" width=\"%W%\" viewBox=\"0 0 100 100\" fill=\"none\" stroke=\"#3B2A20\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n<path d=\"M50 26 Q45 12 55 15\"/><ellipse cx=\"50\" cy=\"56\" rx=\"33\" ry=\"30\" fill=\"#7CC4E8\"/>\n<ellipse cx=\"50\" cy=\"66\" rx=\"18\" ry=\"15\" fill=\"#FFF6E5\" stroke=\"none\"/>\n<path d=\"M20 50 Q10 66 26 74\"/><path d=\"M80 50 Q90 66 74 74\"/>\n<path d=\"M43 53 L57 53 L50 62 Z\" fill=\"#FFC857\"/>\n<circle cx=\"39\" cy=\"45\" r=\"3.6\" fill=\"#3B2A20\" stroke=\"none\"/><circle cx=\"61\" cy=\"45\" r=\"3.6\" fill=\"#3B2A20\" stroke=\"none\"/>\n<path d=\"M42 86 v8 M58 86 v8\"/></svg>", "apple": "<svg aria-hidden=\"true\" width=\"%W%\" viewBox=\"0 0 64 64\" fill=\"none\" stroke=\"#3B2A20\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M32 20 C22 12 8 18 8 34 C8 50 20 60 32 56 C44 60 56 50 56 34 C56 18 42 12 32 20 Z\" fill=\"#E8604C\"/><path d=\"M32 20 Q32 10 37 6\"/><path d=\"M38 11 Q48 4 53 12 Q45 19 38 11Z\" fill=\"#4E9F6B\"/><path d=\"M17 32 Q19 25 25 23\" stroke=\"#fff\"/></svg>", "icons": {"num": "<text x=\"24\" y=\"35\" text-anchor=\"middle\" font-size=\"34\" fill=\"#3B2A20\" stroke=\"none\" style=\"font-family:'Jua','Apple SD Gothic Neo','Malgun Gothic',sans-serif\">3</text>", "op": "<path d=\"M24 10v28M10 24h28\" stroke-width=\"6\"/>", "shape": "<path d=\"M8 38 L20 14 L32 38 Z\" fill=\"#FFC857\"/><circle cx=\"34\" cy=\"18\" r=\"9\" fill=\"#7CC4E8\"/>", "meas": "<rect x=\"5\" y=\"16\" width=\"38\" height=\"16\" rx=\"4\" fill=\"#FFC857\"/><path d=\"M13 16v7M21 16v9M29 16v7M37 16v9\"/>", "pat": "<circle cx=\"10\" cy=\"24\" r=\"7\" fill=\"#E8604C\"/><rect x=\"18\" y=\"18\" width=\"12\" height=\"12\" rx=\"2\" fill=\"#7CC4E8\"/><circle cx=\"39\" cy=\"24\" r=\"7\" fill=\"#E8604C\"/>", "blk": "<polygon points=\"8,18 24,26 24,42 8,34\" fill=\"#FFC857\"/><polygon points=\"40,18 24,26 24,42 40,34\" fill=\"#D98A32\"/><polygon points=\"24,10 40,18 24,26 8,18\" fill=\"#FFE0A0\"/>", "count": "<circle cx=\"12\" cy=\"31\" r=\"7\" fill=\"#E8604C\"/><circle cx=\"24\" cy=\"17\" r=\"7\" fill=\"#E8604C\"/><circle cx=\"36\" cy=\"31\" r=\"7\" fill=\"#E8604C\"/>", "more": "<circle cx=\"9\" cy=\"13\" r=\"5\" fill=\"#7CC4E8\"/><circle cx=\"17\" cy=\"25\" r=\"5\" fill=\"#7CC4E8\"/><circle cx=\"9\" cy=\"37\" r=\"5\" fill=\"#7CC4E8\"/><path d=\"M27 7v34\" stroke-dasharray=\"1 6\"/><circle cx=\"38\" cy=\"25\" r=\"5\" fill=\"#FFC857\"/>", "dots": "<path d=\"M8 36 L18 14 L31 30 L40 11\" stroke-dasharray=\"3 5\" stroke-width=\"2.4\"/><circle cx=\"8\" cy=\"36\" r=\"3.5\" fill=\"#3B2A20\"/><circle cx=\"18\" cy=\"14\" r=\"3.5\" fill=\"#3B2A20\"/><circle cx=\"31\" cy=\"30\" r=\"3.5\" fill=\"#3B2A20\"/><circle cx=\"40\" cy=\"11\" r=\"3.5\" fill=\"#3B2A20\"/>", "pair": "<rect x=\"5\" y=\"9\" width=\"16\" height=\"30\" rx=\"4\" fill=\"#FFF6E5\"/><rect x=\"27\" y=\"9\" width=\"16\" height=\"30\" rx=\"4\" fill=\"#FFF6E5\"/><circle cx=\"13\" cy=\"24\" r=\"4\" fill=\"#E8604C\"/><circle cx=\"35\" cy=\"24\" r=\"4\" fill=\"#E8604C\"/>", "split": "<path d=\"M20 18 L13 30 M28 18 L35 30\"/><circle cx=\"24\" cy=\"12\" r=\"8\" fill=\"#FFC857\"/><circle cx=\"11\" cy=\"36\" r=\"7\" fill=\"#FFF6E5\"/><circle cx=\"37\" cy=\"36\" r=\"7\" fill=\"#FFF6E5\"/>", "plus1": "<circle cx=\"15\" cy=\"25\" r=\"9\" fill=\"#E8604C\"/><path d=\"M36 17v14M29 24h14\" stroke-width=\"4\"/>", "tangram": "<polygon points=\"6,42 6,6 24,24\" fill=\"#FFC857\"/><polygon points=\"6,6 42,6 24,24\" fill=\"#7CC4E8\"/><polygon points=\"42,6 42,42 24,24\" fill=\"#E8604C\"/><polygon points=\"6,42 42,42 24,24\" fill=\"#4E9F6B\"/>", "mirror": "<path d=\"M24 13 C16 3 3 11 7 24 C9 32 18 37 24 42Z\" fill=\"#FFB088\"/><path d=\"M24 13 C32 3 45 11 41 24 C39 32 30 37 24 42\" stroke-dasharray=\"2 5\"/><path d=\"M24 4v40\" stroke-dasharray=\"1 5\" stroke-width=\"2\"/>", "shadow": "<rect x=\"11\" y=\"26\" width=\"5\" height=\"14\" fill=\"#B9794A\"/><circle cx=\"13\" cy=\"18\" r=\"9\" fill=\"#4E9F6B\"/><rect x=\"33\" y=\"26\" width=\"5\" height=\"14\" fill=\"#3B2A20\"/><circle cx=\"35\" cy=\"18\" r=\"9\" fill=\"#3B2A20\"/>", "diff": "<circle cx=\"13\" cy=\"24\" r=\"10\" fill=\"#FFF6E5\"/><circle cx=\"35\" cy=\"24\" r=\"10\" fill=\"#FFF6E5\"/><circle cx=\"13\" cy=\"24\" r=\"3\" fill=\"#E8604C\" stroke=\"none\"/><rect x=\"32\" y=\"21\" width=\"6\" height=\"6\" fill=\"#7CC4E8\" stroke=\"none\"/>", "hidden": "<circle cx=\"20\" cy=\"20\" r=\"13\" fill=\"#CFEAF5\"/><path d=\"M30 30 L42 42\" stroke-width=\"5\"/><circle cx=\"20\" cy=\"21\" r=\"4.5\" fill=\"#FFC857\" stroke-width=\"2\"/>", "height": "<rect x=\"9\" y=\"24\" width=\"11\" height=\"18\" fill=\"#7CC4E8\"/><rect x=\"28\" y=\"8\" width=\"11\" height=\"34\" fill=\"#FFC857\"/><path d=\"M4 42h40\"/>", "scale": "<path d=\"M24 16v24M14 41h20M8 20 L40 13\"/><path d=\"M2 21 q6 11 12 0Z\" fill=\"#FFC857\"/><path d=\"M34 14 q6 11 12 0Z\" fill=\"#7CC4E8\"/>", "order": "<rect x=\"6\" y=\"30\" width=\"9\" height=\"12\" fill=\"#E8604C\"/><rect x=\"20\" y=\"21\" width=\"9\" height=\"21\" fill=\"#E8604C\"/><rect x=\"34\" y=\"10\" width=\"9\" height=\"32\" fill=\"#E8604C\"/>", "gap": "<circle cx=\"8\" cy=\"24\" r=\"6\" fill=\"#E8604C\"/><rect x=\"18\" y=\"18\" width=\"12\" height=\"12\" rx=\"2\" stroke-dasharray=\"2 4\"/><circle cx=\"40\" cy=\"24\" r=\"6\" fill=\"#E8604C\"/>", "sudoku": "<rect x=\"6\" y=\"6\" width=\"36\" height=\"36\" rx=\"5\" fill=\"#FFF6E5\"/><path d=\"M24 6v36M6 24h36\" stroke-width=\"2\"/><circle cx=\"15\" cy=\"15\" r=\"5\" fill=\"#E8604C\" stroke-width=\"2\"/><rect x=\"29\" y=\"29\" width=\"9\" height=\"9\" fill=\"#7CC4E8\" stroke-width=\"2\"/>", "sort": "<path d=\"M4 28h16l-2 13H6Z\" fill=\"#D9A566\"/><path d=\"M28 28h16l-2 13H30Z\" fill=\"#D9A566\"/><circle cx=\"12\" cy=\"16\" r=\"5\" fill=\"#E8604C\"/><rect x=\"31\" y=\"11\" width=\"10\" height=\"10\" fill=\"#7CC4E8\"/>", "views": "<polygon points=\"4,20 14,25 14,36 4,31\" fill=\"#FFC857\"/><polygon points=\"24,20 14,25 14,36 24,31\" fill=\"#D98A32\"/><polygon points=\"14,15 24,20 14,25 4,20\" fill=\"#FFE0A0\"/><rect x=\"30\" y=\"16\" width=\"13\" height=\"13\" fill=\"#FFC857\"/>", "maze": "<rect x=\"5\" y=\"5\" width=\"38\" height=\"38\" rx=\"5\" fill=\"#FFF6E5\"/><path d=\"M5 18h14v12M29 5v14h14M19 43v-5M29 30v13\" stroke-width=\"2.6\"/><circle cx=\"12\" cy=\"11\" r=\"3\" fill=\"#E8604C\" stroke=\"none\"/>", "arrows": "<path d=\"M8 36h14V16h12\"/><path d=\"M30 10l7 6-7 6\"/>", "floors": "<rect x=\"13\" y=\"30\" width=\"22\" height=\"11\" fill=\"#FFC857\"/><rect x=\"13\" y=\"19\" width=\"22\" height=\"11\" fill=\"#7CC4E8\"/><rect x=\"13\" y=\"8\" width=\"22\" height=\"11\" fill=\"#FFC857\"/>"}};
const SVG = (w, vb, inner, extra = '') => `<svg aria-hidden="true" width="${w}" viewBox="${vb}" fill="none" stroke="${C.INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" ${extra}>${inner}</svg>`;
const sized = (raw, w) => raw.replace('%W%', w);

// --- 캐릭터 ---
export const bori = (w = 150) => sized(RAW.bori, w);   // 다람쥐, 길잡이 (124×140 비율)
export const bear = (w = 80) => sized(RAW.bear, w);    // 담이, 힌트
export const bird = (w = 80) => sized(RAW.bird, w);    // 삐요, 칭찬

// --- 셀 수 있는 사물 (정사각 64 viewBox) ---
export const apple = (w = 64) => sized(RAW.apple, w);
export const acorn = (w = 64) => SVG(w, '0 0 64 64', `<path d="M15 28 C15 46 24 57 32 60 C40 57 49 46 49 28 Z" fill="#D9A566"/><path d="M10 29 C10 12 54 12 54 29 Z" fill="#7A4A2A"/><path d="M32 16 V7"/><path d="M22 36 Q23 44 28 50" stroke="#fff"/>`);
export const flower = (w = 64, fill = C.APRI) => SVG(w, '0 0 64 64', [0, 72, 144, 216, 288].map(a => `<ellipse cx="32" cy="15" rx="10" ry="12" fill="${fill}" transform="rotate(${a} 32 32)"/>`).join('') + `<circle cx="32" cy="32" r="9" fill="${C.HONEY}"/>`);
export const THINGS = { apple, acorn, flower };
export const THING_NAMES = { apple: '사과', acorn: '도토리', flower: '꽃' };

// --- 모양: kind = circle | square | triangle | star ---
export const SHAPE_NAMES = { circle: '동그라미', square: '네모', triangle: '세모', star: '별' };
export function shapeInner(kind, fill) {   // 100×100 좌표계 안의 도형 (svg 태그 없음)
  if (kind === 'circle') return `<circle cx="50" cy="50" r="38" fill="${fill}"/>`;
  if (kind === 'square') return `<rect x="14" y="14" width="72" height="72" rx="5" fill="${fill}"/>`;
  if (kind === 'triangle') return `<path d="M50 12 L92 86 L8 86 Z" fill="${fill}"/>`;
  return `<path d="M50 8 L61 38 L93 39 L68 59 L77 90 L50 72 L23 90 L32 59 L7 39 L39 38 Z" fill="${fill}"/>`;
}
export const shape = (kind, fill = C.SKY, w = 84) => SVG(w, '0 0 100 100', shapeInner(kind, fill), 'stroke-width="5"');

// --- 아이콘 (48 viewBox). 키: num op shape meas pat blk count more dots pair split plus1 tangram mirror shadow diff hidden height scale order gap sudoku sort views maze arrows floors
// 글자뜰 놀이터 아이콘
const T = (ch, x, y, fs, fill = C.INK) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Jua,sans-serif" font-size="${fs}" fill="${fill}" stroke="none">${ch}</text>`;
Object.assign(RAW.icons, {
  word: `<rect x="6" y="6" width="36" height="36" rx="7" fill="#fff"/><circle cx="24" cy="19" r="8" fill="${C.BERRY}"/><path d="M24 11 q2 -5 6 -4" /><path d="M14 34 H34" stroke-width="4"/>`,
  chop: `<rect x="3" y="12" width="19" height="24" rx="5" fill="${C.HONEY}"/><rect x="26" y="12" width="19" height="24" rx="5" fill="${C.SKY}"/>${T('나', 12.5, 30, 15)}${T('무', 35.5, 30, 15)}<path d="M24 5 V43" stroke-dasharray="2 5"/>`,
  fab: `<rect x="4" y="14" width="16" height="20" rx="4" fill="${C.APRI}"/><rect x="28" y="14" width="16" height="20" rx="4" fill="${C.SKY}"/>${T('ㄱ', 12, 30, 14)}${T('ㅏ', 36, 30, 14)}<path d="M21 24 H27 M24 21 V27"/>`,
  lib: `<rect x="5" y="5" width="38" height="38" rx="6" fill="#fff"/><path d="M5 18 H43 M5 30.5 H43 M18 5 V43 M30.5 5 V43"/><rect x="18" y="18" width="12.5" height="12.5" fill="${C.HONEY}" stroke="none"/><path d="M18 18 h12.5 v12.5 h-12.5z"/>`,
  // 영어섬 놀이터 아이콘
  shell: `<path d="M18 36 L16 44 H32 L30 36Z" fill="#F28FA6"/><path d="M24 40 Q17 40 5 26 Q3 18 9.5 16 Q10.5 8 17 9.5 Q24 3 31 9.5 Q37.5 8 38.5 16 Q45 18 43 26 Q31 40 24 40Z" fill="#F7AFC0"/><path d="M24 38 V13 M21 38 L15 16 M27 38 L33 16" stroke-width="2"/>`,
  chest: `<path d="M5 22 V17 Q5 7 15 7 H33 Q43 7 43 17 V22Z" fill="${C.WOOD}"/><path d="M5 22 H43 V41 H5Z" fill="${C.WOOD}"/><path d="M12 8 V41 M36 8 V41" stroke-width="2"/><rect x="19" y="18" width="10" height="11" rx="2" fill="${C.HONEY}"/>`,
});
export const ICON_KEYS = Object.keys(RAW.icons);
export const icon = (k, w = 48) => SVG(w, '0 0 48 48', RAW.icons[k] || RAW.icons.num);
// 놀이 아이콘: 놀이 파일의 iconArt(48×48 좌표 SVG 안쪽 마크업)가 있으면 그것, 없으면 icon 키
export const gameIcon = (g, w = 48) => g.iconArt ? SVG(w, '0 0 48 48', g.iconArt) : icon(g.icon, w);

// --- 아이소메트릭 쌓기나무 ---
export function isoCube(x, y, a, b, h, top, left, right) {
  return `<polygon points="${x - a},${y} ${x},${y + b} ${x},${y + b + h} ${x - a},${y + h}" fill="${left}"/>` +
    `<polygon points="${x + a},${y} ${x},${y + b} ${x},${y + b + h} ${x + a},${y + h}" fill="${right}"/>` +
    `<polygon points="${x},${y - b} ${x + a},${y} ${x},${y + b} ${x - a},${y}" fill="${top}"/>`;
}
const ISO_PAL = [['#FFE0A0', C.HONEY, '#D98A32'], ['#D6EEF9', C.SKY, '#4E9CC4']];
// cubes: [[i,j,k],...] (i 오른쪽 앞, j 왼쪽 앞, k 위). 알맞은 크기의 svg 문자열을 돌려준다.
export function isoBlocks(cubes, { a = 60, b = 30, h = 64, label = '쌓기나무' } = {}) {
  const cs = cubes.map(c => [...c]).sort((p, q) => (p[0] + p[1]) - (q[0] + q[1]) || p[2] - q[2]);
  const pts = cs.map(([i, j, k]) => ({ x: (i - j) * a, y: (i + j) * b - k * h, p: ISO_PAL[(i + j + k) % 2] }));
  const minX = Math.min(...pts.map(p => p.x)) - a - 4, maxX = Math.max(...pts.map(p => p.x)) + a + 4;
  const minY = Math.min(...pts.map(p => p.y)) - b - 4, maxY = Math.max(...pts.map(p => p.y)) + b + h + 4;
  const inner = pts.map(p => isoCube(p.x - minX, p.y - minY, a, b, h, ...p.p)).join('');
  return `<svg role="img" aria-label="${label}" width="${maxX - minX}" height="${maxY - minY}" viewBox="0 0 ${maxX - minX} ${maxY - minY}" stroke="${C.INK}" stroke-width="4" stroke-linejoin="round">${inner}</svg>`;
}

// --- 배경·소품 ---
export const tree = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="${C.INK}" stroke-width="3"><rect x="-6" y="20" width="12" height="30" fill="${C.WOOD}"/><circle cx="0" cy="0" r="30" fill="${C.LEAF}"/><circle cx="-10" cy="-8" r="6" fill="#7DBF7A" stroke="none"/></g>`;
export const house = (roof, k, w = 150) => `<svg aria-hidden="true" width="${w}" viewBox="0 0 160 146" fill="none" stroke="${C.INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><rect x="104" y="26" width="16" height="30" fill="${C.WOOD}"/><rect x="30" y="72" width="100" height="66" rx="8" fill="${C.PAPER}"/><path d="M14 78 L80 22 L146 78 Z" fill="${roof}"/><path d="M68 138 V110 a12 12 0 0 1 24 0 V138" fill="${C.WOOD}"/><rect x="40" y="92" width="18" height="18" rx="4" fill="${C.SKY}"/><rect x="102" y="92" width="18" height="18" rx="4" fill="${C.SKY}"/><circle cx="80" cy="58" r="21" fill="#fff" stroke-width="3"/><g transform="translate(62 40) scale(.75)" stroke-width="3.6">${RAW.icons[k]}</g></svg>`;
// ── 넓은 배경 ─────────────────────────────────────────────────────────────
// 스테이지는 높이 768, 너비 W(1024~1700). 내용은 가운데 1024 너비 "내용 기둥"(.col)에 그대로 두고,
// 배경만 wide()로 1700 너비(기둥 좌표 x -338 ~ 1362)까지 진짜로 그린다. 화면 밖 부분은 스테이지가 잘라 낸다.
export const WIDE = 1700, WX0 = -338, WX1 = 1362;
export const wide = (inner, attrs = '') => `<svg aria-hidden="true" class="wide" width="${WIDE}" height="768" viewBox="${WX0} 0 ${WIDE} 768" ${attrs}>${inner}</svg>`;
// 가로 띠(하늘·벽·바닥): y부터 높이 h만큼 전체 너비
export const band = (fill, y = 0, h = 768 - y) => `<rect x="${WX0}" y="${y}" width="${WIDE}" height="${h}" fill="${fill}" stroke="none"/>`;
// 가로 줄(바닥선·기찻길): 전체 너비
export const hline = (y, stroke = C.INK, sw = 4) => `<path d="M${WX0} ${y} H${WX1}" stroke="${stroke}" stroke-width="${sw}" fill="none"/>`;
// 언덕: top = 1024 기준 윗선('M0 y Qcx cy … x1024 y'). 양옆으로 매끄럽게 이어 그린다. yL/yR = 양 끝 높이.
export function hill(top, fill, yL, yR) {
  const m = top.match(/^M0 (\S+) Q(\S+) (\S+)/), y0 = +m[1], t = 169 / +m[2], y1 = +top.trim().split(/\s+/).pop();
  return `<path d="M${WX0} ${yL ?? y0 + 14} Q-169 ${(y0 - (+m[3] - y0) * t).toFixed(1)} 0 ${y0} ${top.replace(/^M0 \S+ /, '')} T${WX1} ${yR ?? y1 + 14} V768 H${WX0}Z" fill="${fill}" stroke="none"/>`;
}
export const cloud = (x, y, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 0 q14 -26 40 -12 q26 -18 44 8 q26 2 20 24 h-110 q-18 -8 6 -20Z" fill="#fff" stroke="${C.INK}" stroke-width="3" stroke-linejoin="round"/>`;
export const trees = list => list.map(t => tree(...t)).join('');
// 절대좌표 경로(M L Q T H V Z)의 x만 k배 — 홈·단계 길처럼 W에 맞춰 다시 그리는 화면에서 쓴다.
export function stretch(d, k) {
  return d.replace(/([MLQTHV])([^MLQTHVZ]*)/g, (_, c, a) => { const n = a.trim().split(/[\s,]+/).filter(Boolean).map(Number); return c + (c === 'V' ? n : n.map((v, i) => c === 'H' || i % 2 === 0 ? +(v * k).toFixed(1) : v)).join(' '); });
}
// 방 안(벽 + 바닥 + 양옆 벽의 창문). 창문은 넓은 화면에서만 보인다.
const win = x => `<g transform="translate(${x} 150)" stroke="${C.INK}" stroke-width="4" stroke-linejoin="round"><path d="M0 200 V70 a70 70 0 0 1 140 0 V200Z" fill="#CFEAF5"/><path d="M2 150 Q50 110 138 140 V198 H2Z" fill="#A9D58A" stroke="none"/><circle cx="100" cy="62" r="18" fill="${C.HONEY}" stroke-width="3"/><path d="M0 200 V70 a70 70 0 0 1 140 0 V200Z M70 0 V200 M0 104 H140" fill="none"/><rect x="-12" y="196" width="164" height="16" rx="6" fill="${C.WOOD}"/></g>`;
export const room = (wall = '#FBE9C8', floor = '#E7BE8C', y = 548, sw = 4, extra = '') => band(wall) + extra + win(-274) + win(1158) + band(floor, y) + hline(y, C.INK, sw);
// 기본 놀이 배경 (하늘 + 풀밭). 놀이가 자기 배경을 그리지 않을 때 쓴다.
export const meadow = (sky = '#CFEAF5') => wide(band(sky) + cloud(-250, 170, .9) + cloud(1130, 130) + hill('M0 560 Q300 510 600 550 T1024 530', '#8CC66B') + trees([[-70, 505, 1.1], [-215, 520, 1.5], [1090, 480, 1.2], [1240, 490, 1.5]]));
// 말풍선에 넣는 표시 그림 (api.say의 pic). 보호자가 한 번 가르쳐 주는 짧은 표시라서 모양과 자리를 늘 똑같이 둔다.
export const signPic = inner => `<svg aria-hidden="true" width="326" height="104" viewBox="0 0 326 104" fill="none" stroke="${C.INK}" stroke-width="4" stroke-linejoin="round" style="display:block;overflow:visible;margin:auto">${inner}</svg>`;
export const signText = (t, x, y, fs, o = 1) => `<text x="${x}" y="${y}" font-size="${fs}" font-weight="bold" text-anchor="middle" fill="${C.INK}" stroke="none" opacity="${o}">${t}</text>`;
export const signBlank = x => `<rect x="${x}" y="16" width="72" height="72" rx="16" fill="${C.HONEY}" stroke-dasharray="8 7"/>${signText('?', x + 36, 70, 50)}`;
// 가장 큰 것(MAX)과 가장 작은 것(min) 가운데 무엇을 묻는지: 큰 카드는 늘 왼쪽, 작은 카드는 늘 오른쪽. 묻는 쪽만 노란색, 굵은 테두리, 별
export function maxMin(max) {
  const card = (x, y, w, h, t, fs, on) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" ${on ? `fill="${C.HONEY}" stroke-width="5"` : 'fill="#EFE9DD" stroke-width="3" stroke-dasharray="7 8" opacity=".5"'}/>${signText(t, x + w / 2, y + h / 2 + fs * .36, fs, on ? 1 : .35)}${on ? `<path transform="translate(${x + w - 4} ${y + 4}) scale(.9)" d="M0 -18 L5 -6 L18 -5 L8 3 L12 16 L0 9 L-12 16 L-8 3 L-18 -5 L-5 -6Z" fill="#fff" stroke-width="3"/>` : ''}`;
  return signPic(card(8, 6, 180, 94, 'MAX', 64, max) + card(214, 40, 96, 60, 'min', 36, !max));
}
export const svgIcon = (d, w = 36) => `<svg aria-hidden="true" width="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
export const I = {
  home: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10', sound: 'M4 9v6h4l5 4V5L8 9H4zM16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12', mute: 'M4 9v6h4l5 4V5L8 9H4zM16.5 9.5l5 5M21.5 9.5l-5 5',
  arrow: 'M5 12h14M13 6l6 6-6 6', lock: 'M7 11h10a2 2 0 012 2v5a2 2 0 01-2 2H7a2 2 0 01-2-2v-5a2 2 0 012-2zM8 11V8a4 4 0 018 0v3',
  book: 'M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3V4zM9 4v16M14.5 9l1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2-1.6-1.5 2.2-.3z', check: 'M5 13l4 4L19 7', back: 'M19 12H5M11 6l-6 6 6 6',
};
