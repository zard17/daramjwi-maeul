// 낱말 그림 모음. 낱말 → 100×100 좌표의 SVG 안쪽 마크업. 그림 파일은 js/words/ 에 묶음별로 있다.
import a1 from './words/a1.js';
import a2 from './words/a2.js';
import a3 from './words/a3.js';
import a4 from './words/a4.js';
export const PICS = { ...a1, ...a2, ...a3, ...a4 };
