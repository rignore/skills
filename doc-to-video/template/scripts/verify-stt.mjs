// 합성한 음성을 받아쓰기(speech-to-text)로 되돌려 내레이션 원문과 글자 단위로 대조한다.
// 받아쓰기 공급자가 없으면 건너뛰고 「귀로 확인」을 안내한다. 지금 연결된 것: elevenlabs CLI(scribe).
// 사용: node scripts/verify-stt.mjs [--only act1,act3]
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const onlyArg = process.argv.indexOf('--only');
const only = onlyArg > 0 ? new Set(process.argv[onlyArg + 1].split(',')) : null;
const { acts } = JSON.parse(readFileSync('scenes/scenes.json', 'utf8'));
let cli = true; try { execFileSync('elevenlabs', ['--help'], { stdio: 'ignore' }); } catch { cli = false; }
if (!cli) { console.log('받아쓰기 도구가 없어 건너뜁니다. public/audio 의 음성을 직접 들어 약어·숫자 발음을 확인하세요.'); process.exit(0); }
const norm = (t) => t.replace(/[\s.,「」"'·]/g, '');
// 글자 단위 LCS 로 다른 구간만 뽑는다
function diff(a, b) {
  const n = a.length, m = b.length, dp = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const out = []; let i = 0, j = 0, x = '', y = '';
  const flush = () => { if (x || y) out.push([x, y]); x = ''; y = ''; };
  while (i < n || j < m) {
    if (i < n && j < m && a[i] === b[j]) { flush(); i++; j++; }
    else if (j < m && (i >= n || dp[i][j + 1] >= dp[i + 1][j])) y += b[j++];
    else x += a[i++];
  }
  flush(); return { same: dp[0][0] / Math.max(n, 1), out };
}
for (const a of acts.filter((x) => !only || only.has(x.id))) {
  const { audio } = JSON.parse(readFileSync(`public/audio/${a.id}.json`, 'utf8'));
  const text = JSON.parse(execFileSync('elevenlabs', ['speech-to-text', 'convert', '--model-id', 'scribe_v1', '--file', `public/${audio}`, '--params', '{"language_code":"kor"}', '--query', 'text', '--format', 'json']).toString());
  const { same, out } = diff(norm(a.narration), norm(text));
  console.log(`${a.id} 일치 ${(same * 100).toFixed(1)}%  ${out.length ? out.map(([x, y]) => `「${x}」→「${y}」`).join(' ') : '차이 없음'}`);
}
console.log('영문 약어가 알파벳으로 받아써진 것은 정상이다. 한글 낱자가 영문자로 바뀐 곳(예: 「이」→「E」)은 그 구간을 들어 본다.');
