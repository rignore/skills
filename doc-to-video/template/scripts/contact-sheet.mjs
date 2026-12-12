// 막마다 문장 중간 시점의 정지 화면을 뽑아 한 장으로 모은다(out/sheet.png).
// 문장 중간을 고르는 이유: 막 시작·장면 전환 직후(약 0.5초)를 뽑으면 두 층이 겹쳐 보여 배치 문제로 오인한다.
// 사용: node scripts/contact-sheet.mjs [--per 3]
import { readFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const FPS = 30, GAP_MS = 700;
const per = Number(process.argv[process.argv.indexOf('--per') + 1]) || 3;
const { acts } = JSON.parse(readFileSync('scenes/scenes.json', 'utf8'));
mkdirSync('out/stills', { recursive: true });
let start = 0; const files = [];
for (const a of acts) {
  const { captions } = JSON.parse(readFileSync(`public/audio/${a.id}.json`, 'utf8'));
  // 문장 경계(마침표로 끝나는 어절)로 문장을 나누고, 고르게 per 개를 고른다
  const sents = []; let s0 = 0;
  captions.forEach((c, i) => { if (/[.?!]$/.test(c.text)) { sents.push([captions[s0].startMs, c.endMs]); s0 = i + 1; } });
  const pick = sents.length <= per ? sents : Array.from({ length: per }, (_, k) => sents[Math.round((k * (sents.length - 1)) / Math.max(per - 1, 1))]);
  for (const [s, e] of pick) {
    const fr = start + Math.round(((s + e) / 2 / 1000) * FPS);
    const out = `out/stills/${a.id}-${fr}.png`;
    execFileSync('npx', ['remotion', 'still', 'src/index.ts', 'DocVideo', out, `--frame=${fr}`, '--log=error'], { stdio: 'inherit' });
    files.push(out);
  }
  start += Math.ceil(((captions.at(-1).endMs + GAP_MS) / 1000) * FPS);
}
try {
  const cols = per, inputs = files.flatMap((f) => ['-i', f]);
  const scale = files.map((_, i) => `[${i}:v]scale=640:360[v${i}]`).join(';');
  const layout = files.map((_, i) => `${(i % cols) * 640}_${Math.floor(i / cols) * 360}`).join('|');
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...inputs, '-filter_complex', `${scale};${files.map((_, i) => `[v${i}]`).join('')}xstack=inputs=${files.length}:layout=${layout}`, 'out/sheet.png']);
  console.log(`out/sheet.png (${files.length}장, 막 순서대로)`);
} catch { console.log(`ffmpeg 가 없어 모음 이미지는 만들지 않았습니다. 낱장: out/stills/ (${files.length}장)`); }
