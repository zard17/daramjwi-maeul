// 보호자 화면의 영어 읽기 기록. 스킬마다 최근 문항에서 스스로 맞힌 것과 도움(듣기·힌트)을 받은 것, 다시 볼 것(도움을 받았거나 다시 골라 맞힌 것)을 보여 준다. 기록이 없으면 아무것도 내지 않는다.
import { state, skillState } from '../store.js';
const NAME = { 'word.cvc.a': '짧은 a 낱말 (cat)', 'word.cvc.i': '짧은 i 낱말 (pig)', 'word.cvc.o': '짧은 o 낱말 (dog)', 'word.cvc.e': '짧은 e 낱말 (hen)', 'word.cvc.u': '짧은 u 낱말 (sun)', 'word.digraph': '두 글자가 한 소리 (fish, duck)', 'word.blend': '이어진 자음 (frog, drum)',
  'sentence.see': '물건 문장 (I see a cat.)', 'sentence.color': '색 문장 (I see a red hat.)', 'sentence.action': '동작 문장 (The dog can run.)', 'sentence.place': '자리 문장 (The hat is in the box.)', 'sentence.two': '색과 자리 문장', 'gap.picture': '그림 보고 빠진 낱말 채우기 (I see a _.)', 'listen.sight': '자주 나오는 낱말 듣고 찾기 (see, the)' };
const STATE = { learning: '배우는 중', practicing: '익히는 중', secure: '익힘' };
// S = 스킬 기록. 대시보드는 서버에서 받은 것을 넣는다
export function report(S = state.eng.skills) {
  const rows = Object.keys(NAME).filter(k => S[k]?.length).map(k => {
    const l = S[k], ok = l.filter(x => x.ok).length, help = l.filter(x => x.h).length, hard = l.filter(x => !x.ok).slice(-3).map(x => x.i);
    return `<tr><td>${NAME[k]}</td><td>${STATE[skillState(k, S)]}</td><td>${l.length}개 중 ${ok}개</td><td>${help}개</td><td>${hard.length ? hard.join(', ') : '–'}</td></tr>`;
  }).join('');
  return rows ? `<h2>영어 읽기 기록</h2><table data-eng><thead><tr><th>읽기</th><th>지금</th><th>스스로 맞힘</th><th>듣기·힌트 도움</th><th>다시 볼 것</th></tr></thead><tbody>${rows}</tbody></table><p style="margin:8px 0 22px;font-size:15px;color:#6B5546">읽기마다 최근 8개까지의 놀이 기록이에요. 그림의 영어를 들어 보고 글자와 맞춘 것도 스스로 맞힘에 들어가요. 시험 점수나 공식 읽기 수준이 아니에요.</p>` : '';
}
