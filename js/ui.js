// 놀이 공용 위젯.
export function h(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; }

// 큰 답 버튼 (보통 3개). 화면 오른쪽 아래에 놓인다.
// options: [{ value, html, label }] — html은 숫자 글자나 SVG, label은 읽어 주는 이름.
// onPick(value, ctl) 에서 맞으면 ctl.mark(value,'ok'); ctl.lock(), 틀리면 ctl.mark(value,'no').
export function choices(el, options, onPick) {
  const box = h('<div class="choices"></div>'); let locked = false; const btns = new Map();
  const ctl = {
    box,
    mark(value, kind) { const b = btns.get(value); if (!b) return; b.classList.remove('ok', 'no', 'pop', 'wiggle'); void b.offsetWidth; b.classList.add(kind, kind === 'ok' ? 'pop' : 'wiggle'); if (kind === 'no') b.disabled = true; },
    lock() { locked = true; },
  };
  for (const o of options) {
    const b = h(`<button class="choice" aria-label="${o.label ?? o.value}">${o.html ?? o.value}</button>`);
    b.addEventListener('click', () => { if (!locked) onPick(o.value, ctl); });
    btns.set(o.value, b); box.append(b);
  }
  el.append(box); return ctl;
}

// 정답 n과 가까운 오답 2개를 작은 수부터 돌려준다. 정답 자리(왼쪽·가운데·오른쪽)가 고르게 나오도록 자리를 먼저 뽑는다.
export function numberOptions(n, rng, min = 1, max = 20) {
  const a = rng.pick([1, 1, 2]), b = a + rng.pick([1, 1, 2]);
  const forms = [[n, n + a, n + b], [n - a, n, n + rng.pick([1, 1, 2])], [n - b, n - a, n]];
  const ok = f => f[0] >= min && f[2] <= max;
  for (const i of rng.shuffle([0, 1, 2])) if (ok(forms[i])) return forms[i];
  for (const f of [[n, n + 1, n + 2], [n - 1, n, n + 1], [n - 2, n - 1, n]]) if (ok(f)) return f;
  const set = new Set([n]); for (let v = min; set.size < 3; v++) set.add(v);
  return [...set].sort((x, y) => x - y);
}
export const COUNT_WORDS = ['', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열', '열하나', '열둘', '열셋', '열넷', '열다섯', '열여섯', '열일곱', '열여덟', '열아홉', '스물'];
export const COUNT_ADJ = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열', '열한', '열두', '열세', '열네', '열다섯', '열여섯', '열일곱', '열여덟', '열아홉', '스무'];
// 받침에 맞는 조사 붙이기: josa('꽃','은','는') → '꽃은', josa('사과','은','는') → '사과는'
export function josa(word, withFinal, without) { const c = word.charCodeAt(word.length - 1); const has = c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 !== 0; return word + (has ? withFinal : without); }
