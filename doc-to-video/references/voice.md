# 음성 공급자

`scripts/tts.mjs`는 `scripts/providers/<이름>.mjs`를 불러 쓴다. 공급자는 아래 모양의 모듈이면 된다.

```js
export const paid = false;                       // true 면 --yes 없이는 합성하지 않는다
export async function quota() { return { remaining } }   // 선택. 유료면 두는 것을 권한다
export async function synthesize(text, { id, outDir, voice }) {
  return { file, captions, approx };             // captions: [{ text, startMs, endMs, timestampMs: null, confidence: null }] 어절 단위
}
```

## 들어 있는 공급자

| 공급자 | 비용 | 어절 타이밍 | 쓰는 법 |
|---|---|---|---|
| `say`(기본) | 무료, 오프라인 | 문장 경계는 정확, 문장 안 어절은 글자 수 비례 추정 | `node scripts/tts.mjs` |
| `elevenlabs` | 유료(글자 수만큼 사용량 차감) | 글자별 타임스탬프로 정확 | `node scripts/tts.mjs --provider elevenlabs --voice <id> --yes` |

- `say`: 음성은 `DOC_VIDEO_SAY_VOICE`(기본 Yuna), 속도는 `DOC_VIDEO_SAY_RATE`(기본 190)로 바꾼다. 한국어 음성 목록은 `say -v '?' | grep ko_KR`. 장면 시점을 문장 중간 단어에 걸면 실제 발음과 수백 ms 어긋날 수 있다. 문장 첫 어절에 거는 것이 안전하다.
- `elevenlabs`: `elevenlabs` CLI 로그인(키체인) 또는 `ELEVENLABS_API_KEY` 환경 변수. 키 값은 파일·대화에 적지 않는다. 다국어 모델에서 한국어 영문 약어(PRD·FE·AI)는 알파벳으로 읽는다.
- 다른 공급자(클라우드 TTS 등)를 붙이려면 같은 모양으로 `providers/<이름>.mjs`를 추가하고 `--provider <이름>`으로 부른다.

## 사용량 관리(유료)

- 시나리오가 확정되기 전에는 전체 합성을 하지 않는다. 1막과 약어 시험 문장만 먼저 합성한다.
- 합성 전에 「남은 사용량 / 필요한 글자 수」를 보여 주고 승인을 받는다. 부족하면 초기화 시점을 알리고 멈춘다.
- 받아쓰기 대조(`verify-stt.mjs`)도 사용량을 쓴다. 사용량이 바닥나면 받아쓰기 없이 사용자 청취로 확인한다.

## 받아쓰기 대조 읽는 법

- 영문 약어가 알파벳으로, 외래어가 원어 철자(Description)로 받아써진 것은 정상이다.
- 한글 낱자가 영문자로 바뀐 곳(「이」→「E」)은 발음이 뭉개졌을 수 있다. 그 구간 시작 시각을 알려 주고 들어 보게 한다.
- 일치율이 높아도 억양·속도는 알 수 없다. 첫 합성은 반드시 사람이 듣는다.
