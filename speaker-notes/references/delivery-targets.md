# 노트를 넣을 자리

덱 도구가 노트 칸을 제공하면 반드시 그 칸에 넣는다. 별도 마크다운 파일은 발표 화면에서 보이지 않는다.

## open-slide (`slides/<id>/index.tsx`)

- `index.tsx`에 `export const notes: (string | undefined)[]`를 둔다. `export default` 페이지 배열과 **순서가 1:1**이다.
- 장마다 템플릿 리터럴 하나. 줄바꿈은 유지되고 마크다운은 렌더되지 않는다.
- 섹션 단위로 채울 때는 아직 안 쓴 장을 비워 두지 말고 배열 끝에서 멈춘다(뒤쪽 `undefined`는 생략 가능). 장 앞에 `// NN 장 제목` 주석을 달아 정렬을 눈으로 확인한다.
- 장을 추가·삭제·이동하면 같은 편집에서 노트 순서도 맞춘다.
- 확인: 편집 화면 왼쪽 아래 Notes 서랍, 발표 모드의 발표자 화면. PPTX로 내보내면 슬라이드 노트로 들어간다.
- 저장소 규칙(린트 스크립트 등)이 있으면 넣은 뒤 돌린다.

## PPTX

- `python-pptx`로 `slide.notes_slide.notes_text_frame.text`에 넣는다. 기존 노트가 있으면 덮어쓰기 전에 사용자에게 확인한다.
- 원본을 백업한 뒤 고친다.

## deck-builder 산출물

- 카피 시트가 정본이고 HTML은 생성물이다. 노트는 `deck/{slug}/speaker-notes.md`에 장 슬러그별로 두고, PPTX를 내보낼 때 위 PPTX 방식으로 넣는다.

## 노트 칸이 없는 도구

- Keynote·Google Slides처럼 직접 쓸 수 없는 도구는 장 제목별 노트를 대화와 파일로 주고, 붙여 넣을 위치를 알려 준다.
