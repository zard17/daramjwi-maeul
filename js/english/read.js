// 영어 읽기 놀이가 함께 쓰는 것: 조개 듣기 버튼, 영어로 듣고 담기, 바닷가 배경. 언어와 상관없는 부분은 js/read.js에 있다.
import * as art from '../art.js';
import { speakEn, hasEnglish } from '../speech.js';
import * as read from '../read.js';
export { svg, LETTER, paint } from '../read.js';

export const SHELL = `<path d="M38 76 L34 91 H66 L62 76Z" fill="#F28FA6"/><path d="M50 83 Q36 83 10 54 Q6 38 20 34 Q22 18 36 20 Q50 6 64 20 Q78 18 80 34 Q94 38 90 54 Q64 83 50 83Z" fill="#F7AFC0"/><path d="M50 81 V26 M46 81 L33 31 M54 81 L67 31" stroke-width="2.5"/>`;
// 조개 듣기 버튼. 영어 음성이 없으면 숨는다. help: false면 도움으로 세지 않는다(소리가 곧 문제인 듣기 놀이).
export const earButton = (text, api, x, y, { help = true } = {}) => read.earButton(text, api, x, y, { icon: SHELL, label: '영어로 들어 보기', say: speakEn, can: hasEnglish, help });
// 듣고 담기: 보기를 누르면 영어를 들려준다
export const listenAndPut = (box, api, answer) => read.listenAndPut(box, api, answer, speakEn);
// 하늘, 바다, 모래
const waves = 'q19 -12 38 0 t38 0 '.repeat(22);
export const BEACH = art.band('#D6EFF8', 0, 250) + art.band('#8FD0E6', 236, 90) + `<path d="M-338 250 ${waves}" stroke="#fff" stroke-width="5" fill="none"/>` + art.band('#F3DDAE', 310, 460) + art.cloud(-190, 150, 1) + art.cloud(1130, 140, 1);
