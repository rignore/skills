// ElevenLabs(유료). 글자별 타임스탬프를 받아 어절 자막을 정확히 만든다.
// 인증: elevenlabs CLI 로그인(키체인) 또는 환경 변수 ELEVENLABS_API_KEY. 키 값은 파일에 적지 않는다.
// 음성: --voice 또는 ELEVENLABS_VOICE_ID. 둘 다 없으면 멈춘다(조직 팩이 기본 음성을 정해 둘 수 있다).
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import path from 'node:path';

export const paid = true;
const MODEL = process.env.ELEVENLABS_MODEL_ID ?? 'eleven_multilingual_v2';
const hasCli = () => { try { execFileSync('elevenlabs', ['--help'], { stdio: 'ignore' }); return true; } catch { return false; } };

export async function quota() {
  if (hasCli()) {
    const d = JSON.parse(execFileSync('elevenlabs', ['user', 'subscription', 'get', '--format', 'json']).toString());
    return { remaining: d.character_limit - d.character_count, resetUnix: d.next_character_count_reset_unix };
  }
  const key = process.env.ELEVENLABS_API_KEY; if (!key) return null;
  const d = await (await fetch('https://api.elevenlabs.io/v1/user/subscription', { headers: { 'xi-api-key': key } })).json();
  return { remaining: d.character_limit - d.character_count, resetUnix: d.next_character_count_reset_unix };
}

export async function synthesize(text, { id, outDir, voice }) {
  const v = voice ?? process.env.ELEVENLABS_VOICE_ID;
  if (!v) throw new Error('ElevenLabs 음성 id 가 없습니다. --voice 또는 ELEVENLABS_VOICE_ID 를 주세요.');
  let data;
  if (hasCli()) {
    const params = JSON.stringify({ voice_id: v, text, model_id: MODEL, output_format: 'mp3_44100_128' });
    data = JSON.parse(execFileSync('elevenlabs', ['text-to-speech', 'convert_with_timestamps', '--params', params, '--format', 'json'], { maxBuffer: 64 * 1024 * 1024 }).toString());
  } else {
    const key = process.env.ELEVENLABS_API_KEY;
    if (!key) throw new Error('elevenlabs CLI 로그인 또는 ELEVENLABS_API_KEY 가 필요합니다.');
    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${v}/with-timestamps?output_format=mp3_44100_128`, { method: 'POST', headers: { 'xi-api-key': key, 'content-type': 'application/json' }, body: JSON.stringify({ text, model_id: MODEL }) });
    if (!r.ok) throw new Error(`${r.status} ${await r.text()}`);
    data = await r.json();
  }
  const file = path.join(outDir, `${id}.mp3`);
  writeFileSync(file, Buffer.from(data.audio_base64, 'base64'));
  const a = data.alignment, captions = [];
  let cur = '', start = null, end = 0;
  a.characters.forEach((ch, i) => {
    const st = a.character_start_times_seconds[i] * 1000, en = a.character_end_times_seconds[i] * 1000;
    if (ch === ' ' || ch === '\n') { if (cur) captions.push({ text: cur, startMs: Math.round(start), endMs: Math.round(end), timestampMs: null, confidence: null }); cur = ''; start = null; return; }
    if (start === null) start = st; cur += ch; end = en;
  });
  if (cur) captions.push({ text: cur, startMs: Math.round(start), endMs: Math.round(end), timestampMs: null, confidence: null });
  return { file, captions, approx: false };
}
