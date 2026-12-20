// 마트 진열대용 원화. 100×100 안에서 윤곽과 대표 단면으로 상품을 구분한다.
const path = (d, fill) => `<path d="${d}" fill="${fill}"/>`;
const oval = (x,y,rx,ry,fill) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"/>`;
const line = d => path(d,'none');
const leaf = path('M52 28 Q54 8 77 12 Q73 29 52 28Z','#67ae68');
const stem = line('M49 32 Q51 20 46 13');
const gold = '#edaf63', pink = '#efa2a2', white = '#fff8df', green = '#62a66b';
const loaf = oval(51,58,40,28,gold);
const wheel = x => oval(x,71,10,10,'#54647a')+oval(x,71,3,3,white);

const drawings = {
  사과: path('M50 33 C24 15 7 41 18 68 Q30 95 49 84 Q69 95 82 69 C99 36 73 17 50 33Z','#eb6959')+stem+leaf+line('M28 47 Q30 41 36 40'),
  배: path('M41 23 Q29 28 34 42 C30 51 13 55 17 72 C21 94 77 96 83 73 C86 54 64 47 63 34 Q63 19 49 22Z','#e7c370')+stem+leaf+line('M27 69 l1 1 m8 6 l1 1 m31 -9 l1 1'),
  귤: oval(50,59,37,29,'#ffa73e')+path('M49 32 Q35 19 23 26 Q30 38 49 32Z',green)+line('M49 34 l6 -10 M25 57 l1 1 m6 8 l1 1 m35 5 l1 1'),
  우유: path('M28 13 H59 L74 29 V84 H26 V30 L32 22Z','#f6fbff')+path('M27 31 H57 V83 H27Z','#9fd6ec')+path('M57 31 L65 21 L74 30 V84 H57Z','#66abc8')+line('M31 21 H65 M28 31 H57')+path('M42 44 Q26 62 42 66 Q56 62 42 44Z','#fff'),
  치즈: path('M13 51 L62 23 Q77 27 88 43 L87 72 L14 82Z','#ffc64e')+path('M14 51 L62 23 Q80 28 88 43Z','#ffe59a')+oval(30,64,5,4,'#e49e42')+oval(68,56,4,3,'#e49e42')+oval(52,40,4,2,'#e49e42'),
  요거트: path('M19 35 H77 L69 83 Q50 90 30 82Z','#f8e9ef')+path('M23 51 Q47 58 74 50 L72 67 Q48 76 27 67Z','#dd8ba4')+oval(48,35,31,8,'#fffcf2')+path('M56 33 L71 12 Q78 6 81 11 Q85 15 76 23 L63 35Z','#bccbd0'),
  팥빵: loaf+path('M49 37 C70 32 80 48 70 60 Q65 49 52 51 Q39 53 34 43Z','#ad6750')+path('M50 40 Q65 36 69 48 Q56 43 47 48 L39 44Z','#753f42')+line('M28 54 l3 -2 m-6 9 l3 -2'),
  도넛: path('M91 54 A41 33 0 1 1 9 54 A41 33 0 1 1 91 54 M62 51 A12 9 0 1 0 38 51 A12 9 0 1 0 62 51Z',gold)+`<path fill-rule="evenodd" fill="#ed99b0" d="M88 49 Q91 60 80 57 Q75 54 70 62 Q65 69 58 62 Q51 56 44 64 Q37 73 30 63 Q25 56 17 59 Q5 55 15 38 C37 7 84 17 88 49Z M62 51 A12 9 0 1 0 38 51 A12 9 0 1 0 62 51Z"/>`+line('M26 42 l4 -3 m14 -10 l4 2 m19 4 l4 4'),
  베이글: `<path fill-rule="evenodd" fill="#dba260" d="M92 56 A42 31 0 1 1 8 56 A42 31 0 1 1 92 56 M62 53 A12 8 0 1 0 38 53 A12 8 0 1 0 62 53Z"/>`+line('M24 49 q4 -10 13 -12 m22 -5 l3 3 m9 3 l3 3 m-46 24 l3 3'),
  롤케이크: path('M34 35 L61 20 Q88 18 91 56 L71 77 H36Z',gold)+oval(43,58,29,28,'#f7ca88')+path('M56 69 C30 89 14 53 35 43 C58 32 71 65 49 67 C36 69 33 53 44 52 Q53 50 53 58',white),
  당근: path('M56 34 Q73 27 78 42 Q76 60 18 87 Q31 51 56 34Z','#fa9651')+path('M66 34 Q53 16 63 13 L72 25 Q73 4 82 11 L81 25 Q95 15 94 25 L77 39Z',green)+line('M45 49 l7 6 m-18 7 l5 4'),
  오이: path('M16 68 Q36 49 59 22 C77 4 91 22 78 41 Q60 66 34 82 C18 92 7 81 16 68Z','#78b665')+line('M22 73 Q48 57 71 26 M33 65 l1 1 m17 -17 l1 1 m15 -9 l1 1'),
  브로콜리: path('M33 53 L45 69 L42 86 Q53 92 63 85 L59 65 L75 48 L65 43 L52 59 L44 47Z','#a2c978')+path('M19 53 C7 42 17 29 28 30 C24 13 44 9 53 19 C62 6 81 16 78 28 C96 29 94 51 80 55 Q69 66 57 54 Q45 64 33 55 Q26 60 19 53Z','#599d62'),
  닭다리: path('M49 56 L32 76 Q34 86 25 87 Q19 88 18 81 Q8 82 9 74 Q10 66 19 68 L38 48Z',white)+path('M34 53 C29 38 50 13 67 17 C94 19 94 46 76 59 Q54 74 42 62Z','#da9259')+line('M49 36 Q58 25 66 27'),
  소시지: path('M18 35 l-9 -3 4 12 8 -2 M80 62 l11 1 -3 -10 -8 2Z','#cf8066')+path('M18 42 C19 65 51 83 78 68 C89 62 84 46 72 48 C49 56 40 45 36 34 C31 22 15 26 18 42Z','#cf7758')+line('M31 39 l6 -5 m1 16 l7 -7 m4 15 l7 -8'),
  스테이크: path('M15 48 Q21 26 44 25 C72 18 96 48 83 70 Q72 86 46 76 Q8 71 15 48Z','#bc6957')+path('M18 43 Q27 22 50 24 C77 23 90 45 79 60 Q66 74 45 65 Q12 62 18 43Z',pink)+line('M33 46 Q47 29 61 39 M43 55 Q58 40 69 47'),
  자동차: path('M12 52 L25 49 L37 30 H62 L75 47 Q87 47 88 56 V71 H12Z','#70adc8')+path('M33 48 L41 35 H59 L68 48Z','#e1f6fa')+wheel(30)+wheel(70),
  공: oval(50,51,35,35,'#fff3c9')+path('M29 23 Q58 43 74 77 Q64 85 53 85 Q48 54 18 38Z','#ed8066')+path('M58 17 Q56 34 80 44 L85 53 Q55 47 46 16Z','#83bbcc'),
  로봇: path('M47 28 V16',white)+oval(47,14,5,5,'#e88c63')+path('M25 30 Q25 26 31 26 H70 Q76 26 76 32 V56 Q76 60 71 60 H30 Q25 60 25 55Z','#a6c8ce')+path('M35 61 H66 V80 H35Z','#74aaad')+line('M35 64 l-13 7 m44 -7 l13 8 M40 81 v7 m20 -7 v7')+oval(38,41,3,3,'#40372e')+oval(63,41,3,3,'#40372e')+line('M44 50 h11'),
};

export const picture = word => `<svg aria-hidden="true" viewBox="0 0 100 100" fill="none" stroke="#583d32" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">${drawings[word]}</svg>`;

const friends = [
  ['토끼 봄이','#ffe2d0',oval(35,27,9,22,'#ffe2d0')+oval(63,27,9,22,'#ffe2d0')],
  ['고양이 나비','#edbc86',path('M21 52 L19 19 L42 36 M60 35 L81 18 L80 51','#edbc86')],
  ['판다 동글이','#fffaf0',oval(26,31,12,13,'#554b51')+oval(73,31,12,13,'#554b51')],
  ['개구리 초록이','#a6ce88',oval(32,34,12,13,'#a6ce88')+oval(68,34,12,13,'#a6ce88')],
  ['병아리 삐오','#ffdb75',path('M42 34 Q31 13 44 16 L53 27 Q52 9 63 18 L59 34Z','#efb75b')],
];
export function friendArt(i, mood) {
  const [name,color,ears] = friends[i];
  const happy = mood === 'dance', cheer = mood === 'cheer';
  const eyes = happy ? line('M32 52 q5 -7 10 0 M59 52 q5 -7 10 0') : oval(38,51,2.5,3,'#46362f')+oval(62,51,2.5,3,'#46362f');
  const patches = i === 2 ? oval(38,50,7,8,'#baa7a1')+oval(62,50,7,8,'#baa7a1') : '';
  const cheeks = oval(29,58,5,3,'#efad96')+oval(71,58,5,3,'#efad96');
  return `<svg class="mart-friend ${mood}" role="img" aria-label="${name}" viewBox="0 0 100 100" stroke="#513c33" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">${oval(50,82,21,14,color)+ears+oval(50,54,31,25,color)+patches+eyes}${i===4?path('M44 59 L50 65 L57 59Z','#eb9653'):line(happy?'M43 59 Q50 71 58 58':'M44 60 Q50 65 56 60')}${cheeks}${path('M36 77 Q50 83 63 77 L66 94 H34Z','#78afa0')}${oval(cheer?21:32,happy?72:82,8,6,color)+oval(cheer?79:69,happy||cheer?71:82,8,6,color)}</svg>`;
}
