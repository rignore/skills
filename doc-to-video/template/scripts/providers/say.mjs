// macOS 내장 TTS(say). 무료이고 오프라인으로 동작한다.
// say 는 글자별 타임스탬프를 주지 않으므로 문장 단위로 따로 합성해 문장 경계를 정확히 잡고,
// 문장 안의 어절 시점은 글자 수 비례로 나눈다(approx). 자막은 문장 단위로 보이므로 화면에서는 차이가 작다.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

export const paid = false;
const DEFAULT_VOICE = process.env.DOC_VIDEO_SAY_VOICE ?? 'Yuna';   // 한국어 기본 음성
const RATE = process.env.DOC_VIDEO_SAY_RATE ?? '190';               // 분당 단어 수. 한국어 업무 내레이션에 맞춘 값
const SR = 22050, GAP_S = 0.25;                                      // 문장 사이 쉼

const splitSentences = (t) => t.match(/[^.?!]+[.?!]?/g).map((s) => s.trim()).filter(Boolean);
// AIFF 를 16비트 모노 WAV 로 바꾼 뒤 PCM 바이트만 꺼낸다(afconvert 는 macOS 기본 도구)
function pcmOf(aiff, dir) {
  const wav = path.join(dir, 'x.wav');
  execFileSync('afconvert', ['-f', 'WAVE', '-d', `LEI16@${SR}`, '-c', '1', aiff, wav]);
  const buf = readFileSync(wav);
  let off = 12;
  while (off < buf.length) { const id = buf.toString('ascii', off, off + 4), size = buf.readUInt32LE(off + 4); if (id === 'data') return buf.subarray(off + 8, off + 8 + size); off += 8 + size; }
  throw new Error('WAV data 청크를 찾지 못했습니다');
}
function wavHeader(bytes) {
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + bytes, 4); h.write('WAVE', 8); h.write('fmt ', 12);
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(SR, 24);
  h.writeUInt32LE(SR * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(bytes, 40);
  return h;
}

export async function synthesize(text, { id, outDir, voice }) {
  const dir = mkdtempSync(path.join(tmpdir(), 'say-'));
  const parts = [], captions = [];
  let t = 0;
  const gap = Buffer.alloc(Math.round(GAP_S * SR) * 2);
  for (const s of splitSentences(text)) {
    const aiff = path.join(dir, 's.aiff');
    execFileSync('say', ['-v', voice ?? DEFAULT_VOICE, '-r', RATE, '-o', aiff, s]);
    const pcm = pcmOf(aiff, dir);
    const dur = pcm.length / 2 / SR;
    const words = s.split(/\s+/).filter(Boolean);
    const total = words.reduce((n, w) => n + w.length, 0);
    let cur = t;
    for (const w of words) {
      const d = (w.length / total) * dur;
      captions.push({ text: w, startMs: Math.round(cur * 1000), endMs: Math.round((cur + d) * 1000), timestampMs: null, confidence: null });
      cur += d;
    }
    parts.push(pcm, gap); t += dur + GAP_S;
  }
  const data = Buffer.concat(parts);
  const file = path.join(outDir, `${id}.wav`);
  writeFileSync(file, Buffer.concat([wavHeader(data.length), data]));
  rmSync(dir, { recursive: true, force: true });
  return { file, captions, approx: true };
}
