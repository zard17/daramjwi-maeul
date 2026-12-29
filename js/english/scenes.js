// 영어섬 장면 그림: sentences.js의 장면 하나를 200×200 그림으로. 물건 그림은 words.js의 것을 옮겨 놓는다. 글자는 넣지 않는다.
import { inner } from './words.js';
const K = '#3B2A20', WOOD = '#C98F55', DARK = '#7E4A28', SKY = '#7CC4E8';
const PAINT = { red: '#E8604C', blue: '#4F93D2', green: '#5DA85A', yellow: '#F6C453' };
// 색을 바꿔 그리는 물건: [칠할 색들, 하얗게 둘 색들]. 다른 색이 섞여 보이지 않게 한다.
const TINT = {
  hat: [['#FFC857'], ['#E8604C']], cap: [['#7CC4E8', '#3E7FB8'], []], bag: [['#E8604C'], ['#FFC857']], pot: [['#E8604C', '#F08A79'], ['#F6C453']],
  fan: [['#7CC4E8'], ['#F6C453']], top: [['#F6C453'], ['#E8604C']], dot: [['#E8604C'], []], mug: [['#6DB56A'], []], cup: [['#F08AA0'], ['#FFDCE4', '#F6C453']], sock: [['#7CC4E8', '#E8604C'], []],
};
export const canTint = w => !!TINT[w];
// 그림(100×100)에서 물건의 바닥 높이. 바닥에 붙여 놓을 때 쓴다.
const FOOT = { cat: 94, dog: 92, pig: 87, fox: 91, hen: 95, hat: 82, cap: 75, mug: 91, sock: 92, jam: 91, bag: 91, cup: 93 };
function draw(w, color) {
  let s = inner(w); if (!color) return s;
  const [main, plain] = TINT[w]; for (const c of plain) s = s.replaceAll(c, '#fff'); for (const c of main) s = s.replaceAll(c, PAINT[color]); return s;
}
// 물건을 크기 z로, 가운데 x, 바닥 y에
const put = (s, x, y, z, extra = '') => `<g transform="translate(${x - z / 2} ${y - z * (FOOT[s.obj] || 92) / 100}) scale(${z / 100})" stroke-width="${Math.min(3.6, 300 / z)}"><g ${extra}>${draw(s.obj, s.color)}</g></g>`;
// 상자나 욕조 속: 납작한 모자는 덜 잠기게 해서 무엇인지 보이게 한다
const sink = (o, rim, deep) => rim + (['hat', 'cap'].includes(o.obj) ? 8 : deep);
const ground = `<path d="M8 184 H192" stroke="#6DB56A" stroke-width="6"/>`;

const AT = {
  box: {
    in: o => `<path d="M42 104 H158 V130 H42Z" fill="${DARK}"/><path d="M42 104 L20 84 M158 104 L180 84" stroke-width="16"/><path d="M42 104 L20 84 M158 104 L180 84" stroke="#E2B27C" stroke-width="10"/>${put(o, 100, sink(o, 118, 32), 104)}<rect x="42" y="118" width="116" height="66" fill="${WOOD}"/><path d="M88 118 H112 V142 H88Z" fill="#E2B27C"/>`,
    on: o => `${put(o, 100, 104, 94)}<rect x="42" y="104" width="116" height="80" fill="${WOOD}"/><path d="M36 100 H164 V118 H36Z" fill="#E2B27C"/><path d="M88 118 H112 V140 H88Z" fill="#E2B27C"/>`,
  },
  bed: (o, prep) => `<path d="M22 44 V184 M178 74 V184" stroke-width="13"/><path d="M22 44 V184 M178 74 V184" stroke="${WOOD}" stroke-width="7"/>${prep === 'under' ? put(o, 100, 183, 74) : ''}<rect x="27" y="86" width="146" height="22" fill="#fff"/><path d="M78 80 H173 V108 H78Z" fill="${SKY}"/><path d="M78 94 H173" stroke="#fff" stroke-width="5"/><ellipse cx="50" cy="78" rx="22" ry="11" fill="#fff"/>${prep === 'on' ? put(o, 122, 82, 80) : ''}`,
  tub: (o, prep) => `${prep === 'in' ? put(o, 92, sink(o, 72, 26), 96) : ''}<path d="M44 108 V184 M156 108 V184" stroke-width="12"/><path d="M44 108 V184 M156 108 V184" stroke="#C9D1D6" stroke-width="6"/>${prep === 'under' ? put(o, 100, 183, 68) : ''}<path d="M168 74 V44 Q168 32 156 34 Q148 36 149 46" stroke-width="6"/><path d="M20 72 H180 Q178 114 146 114 H54 Q22 114 20 72Z" fill="#fff"/><path d="M14 72 H186" stroke-width="10"/><path d="M14 72 H186" stroke="${SKY}" stroke-width="4.5"/>`,
  hut: (o, prep) => `<rect x="30" y="98" width="140" height="86" fill="#E2B27C"/><path d="M44 104 V184 M156 104 V184" stroke="${WOOD}" stroke-width="4"/><path d="M60 184 V126 Q100 92 140 126 V184Z" fill="${DARK}"/>${prep === 'in' ? put(o, 100, 183, 66) : ''}<path d="M56 72 H144 L186 106 Q176 116 166 106 Q154 118 144 106 Q132 118 122 106 Q110 118 100 106 Q90 118 78 106 Q68 118 56 106 Q46 118 34 106 Q24 116 14 106Z" fill="#F6C453"/><path d="M72 80 L58 98 M100 80 V98 M128 80 L142 98" stroke="#C98A1E" stroke-width="4"/>${prep === 'on' ? put(o, 100, 73, 72) : ''}`,
};
// 낮잠: 감은 눈을 그린 안대. [가운데 x, y, 너비, 기울기]
const MASK = { cat: [50, 38, 46], dog: [50, 30, 46], pig: [50, 41, 52], fox: [50, 38, 50], hen: [68, 33, 24] };
const mask = w => { const [x, y, z] = MASK[w]; return `<rect x="${x - z / 2}" y="${y - 8}" width="${z}" height="16" rx="8" fill="#5B6FA8"/>` + (w === 'hen' ? `<path d="M${x - 5} ${y - 1} q5 6 10 0" stroke="#fff" stroke-width="2.5"/>` : `<path d="M${x - z * .32} ${y - 1} q6 6 12 0 M${x + z * .32 - 12} ${y - 1} q6 6 12 0" stroke="#fff" stroke-width="2.5"/>`); };
const ACT = {
  run: o => `<path d="M12 74 H40 M4 100 H34 M14 126 H38" stroke="#9FB4C0" stroke-width="6"/><g transform="rotate(10 112 120)">${put(o, 114, 170, 128)}</g><g fill="#EAE3D6" stroke-width="2.5"><circle cx="34" cy="170" r="11"/><circle cx="52" cy="176" r="8"/><circle cx="16" cy="177" r="7"/></g>`,
  hop: o => `<path d="M16 178 Q30 60 74 56" stroke="#9FB4C0" stroke-width="5" stroke-dasharray="3 12"/><ellipse cx="112" cy="180" rx="40" ry="7" fill="#C9BFA9" stroke="none"/><path d="M84 156 V142 M112 160 V144 M140 156 V142" stroke="#9FB4C0" stroke-width="5"/>${put(o, 112, 134, 124)}`,
  nap: o => `<path d="M158 16 Q136 20 140 42 Q148 58 168 52 Q150 44 158 16Z" fill="#F6C453"/><circle cx="34" cy="34" r="3.5" fill="#F6C453" stroke-width="2"/><circle cx="58" cy="18" r="3" fill="#F6C453" stroke-width="2"/><path d="M30 96 Q100 74 170 96 V130 H30Z" fill="#fff"/><g transform="translate(40 44) scale(1.2)" stroke-width="2.8">${inner(o.obj)}${mask(o.obj)}</g><path d="M18 128 Q100 108 182 128 V184 H18Z" fill="${SKY}"/><path d="M18 128 Q100 108 182 128 V144 Q100 124 18 144Z" fill="#fff"/>`,
  dig: o => `${put(o, 92, 168, 122)}<path d="M4 186 Q40 128 84 160 Q120 134 150 186Z" fill="#A8693D"/><path d="M36 170 h1 M64 164 h1 M92 172 h1 M116 166 h1" stroke="${DARK}" stroke-width="6"/><path d="M176 74 L156 152" stroke-width="11"/><path d="M176 74 L156 152" stroke="${WOOD}" stroke-width="5"/><path d="M166 70 L188 77" stroke-width="8"/><path d="M142 148 L170 156 Q170 180 146 186 Q134 172 142 148Z" fill="#C9D1D6"/><g fill="#A8693D" stroke-width="2.5"><circle cx="20" cy="112" r="6"/><circle cx="38" cy="92" r="5"/><circle cx="12" cy="86" r="4"/></g>`,
};
export function scene(s, size) {
  let body;
  if (s.act) body = (s.act === 'nap' ? '' : ground) + ACT[s.act](s);
  else if (s.place) { const p = AT[s.place]; body = ground + (typeof p === 'function' ? p(s, s.prep) : p[s.prep](s)); }
  else body = `<g transform="translate(20 20) scale(1.6)" stroke-width="2.6">${draw(s.obj, s.color)}</g>`;
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 200 200" fill="none" stroke="${K}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
}
