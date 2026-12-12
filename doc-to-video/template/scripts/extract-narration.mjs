// 시나리오 md 에서 막별 내레이션을 뽑아 scenes/scenes.json 을 만든다.
// 시나리오 형식: 「## N막. 이름」 제목 아래 「**내레이션**」 줄, 그 다음 빈 줄 전까지가 내레이션 문단.
// 사용: node scripts/extract-narration.mjs <시나리오.md>
// 기존 scenes.json 의 막 id 는 순서대로 유지하고(act1, act2 …), 내레이션과 이름만 바꾼다.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const src = process.argv[2];
if (!src) { console.error('사용: node scripts/extract-narration.mjs <시나리오.md>'); process.exit(2); }
const md = readFileSync(src, 'utf8');
const re = /^##\s*(\d+)막\.\s*([^\n(]+?)\s*(?:\([^)]*\))?\s*\n[\s\S]*?\*\*내레이션\*\*\s*\n([\s\S]*?)(?:\n\s*\n|$)/gm;
const acts = [];
for (const m of md.matchAll(re)) acts.push({ id: `act${m[1]}`, name: m[2].trim(), narration: m[3].replace(/\s*\n\s*/g, ' ').trim() });
if (!acts.length) { console.error('막을 찾지 못했습니다. 「## 1막. 이름」 과 「**내레이션**」 형식을 확인하세요.'); process.exit(1); }
const prev = existsSync('scenes/scenes.json') ? JSON.parse(readFileSync('scenes/scenes.json', 'utf8')).acts : [];
const changed = acts.filter((a) => prev.find((p) => p.id === a.id)?.narration !== a.narration).map((a) => a.id);
writeFileSync('scenes/scenes.json', JSON.stringify({ acts }, null, 1));
console.log(`막 ${acts.length}개, ${acts.reduce((s, a) => s + a.narration.length, 0)}자. 바뀐 막: ${changed.join(', ') || '없음'}`);
for (const a of acts) if (/\d\.\d|\.[a-z]{2,4}\b/i.test(a.narration)) console.warn(`${a.id}: 소수점·파일명처럼 마침표가 문장 중간에 있습니다. 문장 분리와 자막이 틀어질 수 있습니다.`);
