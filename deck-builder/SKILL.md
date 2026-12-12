---
name: deck-builder
description: 발표자료와 제안서의 근거를 선별하고 장별 구성과 시각 표현을 설계한다. 기존 자료 수정과 편집 가능한 PPTX 제작에 사용한다.
---

# 발표자료 제작

`SKILLS_ROOT`가 없으면 이 파일의 실제 폴더에서 한 단계 위를 저장소 루트로 지정한다.

1. 청중과 발표 후 내려야 할 결정, 전달 방식, 사용자가 지정한 원본과 템플릿을 확인한다. [참조 자료](references/reference-ingestion.md)와 [출처 기준](references/source-hygiene.md)에 따라 주장과 근거를 대응시킨다.
2. 구성 지침은 `python3 -B "$SKILLS_ROOT/bin/skill_search.py" --source deck "정보 밀도"`로 찾는다. 발표 원고는 `--source deck` 대신 `--root "<발표 폴더>"`로 조회한다. [공통 검색 안내](../references/skill-search.md)에 따라 해당 줄과 원문을 대조한다. 결과가 없으면 직접 찾는다.
3. 장마다 핵심 질문과 답을 먼저 적는다. [정보 밀도](references/information-density.md)와 [배치](references/grid-layout-policy.md)를 적용한다. 복잡한 관계는 [도식 기준](references/complex-diagram-image-policy.md)을 따른다.
4. 기존 발표를 수정할 때는 [수정 절차](references/revision-protocol.md)에 따라 직접 편집한 문구와 배치를 유지한다. 사용자가 지정한 도구나 프로젝트에 설치된 도구로 제작한다. PPTX는 [편집 가능 여부](references/editable-pptx.md)를 확인한다.
5. 전체 장을 실제로 렌더링해 잘림, 겹침, 숫자와 출처를 대조한다. 발표 노트는 [speaker-notes](../speaker-notes/SKILL.md)를 사용한다.
