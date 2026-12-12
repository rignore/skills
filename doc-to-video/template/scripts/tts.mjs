// 막 내레이션을 음성으로 합성하고 public/audio/<id>.json(음성 경로 + 어절 자막 타이밍)을 만든다.
// 사용: node scripts/tts.mjs [--provider say|elevenlabs] [--voice 이름] [--only act1,act3] [--yes]
//  - 기본 공급자는 say(macOS 내장 TTS, 무료). 다른 공급자는 scripts/providers/<이름>.mjs 를 추가하면 연결된다.
//  - 덮어쓰기 전에 기존 음성을 public/audio/_backup/<시각>/ 으로 옮긴다.
//  - 유료 공급자는 합성 전에 글자 수(=예상 사용량)를 보여 주고 --yes 가 없으면 멈춘다.
import { readFileSync, writeFileSync, mkdirSync, existsSync, copyFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

const args = Object.fromEntries(process.argv.slice(2).reduce((acc, a, i, all) => {
  if (a.startsWith('--')) acc.push([a.slice(2), all[i + 1] && !all[i + 1].startsWith('--') ? all[i + 1] : true]);
  return acc;
}, []));
const providerName = args.provider ?? process.env.DOC_VIDEO_TTS ?? 'say';
const provider = await import(`./providers/${providerName}.mjs`).catch(() => {
  console.error(`공급자 ${providerName} 를 찾지 못했습니다. scripts/providers/ 에 ${providerName}.mjs 를 두세요.`); process.exit(2);
});
const { acts } = JSON.parse(readFileSync('scenes/scenes.json', 'utf8'));
const only = typeof args.only === 'string' ? new Set(args.only.split(',')) : null;
const targets = acts.filter((a) => !only || only.has(a.id));
const chars = targets.reduce((s, a) => s + a.narration.length, 0);
console.log(`공급자 ${providerName}, 막 ${targets.length}개, ${chars}자`);
if (provider.paid && !args.yes) {
  if (provider.quota) { const q = await provider.quota().catch(() => null); if (q) console.log(`남은 사용량: ${q.remaining}자 (필요 ${chars}자)`); if (q && q.remaining < chars) { console.error('사용량이 부족합니다. 충전하거나 막을 나눠 합성하세요.'); process.exit(3); } }
  console.error('유료 공급자입니다. 사용량을 확인한 뒤 --yes 를 붙여 다시 실행하세요.'); process.exit(4);
}

mkdirSync('public/audio', { recursive: true });
const stamp = new Date().toISOString().replace(/[:.]/g, '-');
for (const a of targets) {
  // 백업: 같은 id 로 시작하는 기존 파일을 옮겨 둔다
  const old = readdirSync('public/audio').filter((f) => f.startsWith(a.id + '.'));
  if (old.length) { const dir = `public/audio/_backup/${stamp}`; mkdirSync(dir, { recursive: true }); old.forEach((f) => copyFileSync(path.join('public/audio', f), path.join(dir, f))); }
  const { file, captions, approx } = await provider.synthesize(a.narration, { id: a.id, outDir: 'public/audio', voice: typeof args.voice === 'string' ? args.voice : undefined });
  writeFileSync(`public/audio/${a.id}.json`, JSON.stringify({ audio: `audio/${path.basename(file)}`, provider: providerName, approx: !!approx, captions }, null, 1));
  console.log(`${a.id} → ${file} ${captions.length}어절 ${(captions.at(-1).endMs / 1000).toFixed(1)}초${approx ? ' (어절 타이밍은 문장 길이로 추정)' : ''}`);
}
