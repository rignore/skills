---
name: ui-ux-pro-max
description: 디자인 후보와 차트, 접근성, 구현 지침을 로컬에서 검색한다.
---

# UI UX Pro Max

프로젝트의 디자인 근거를 찾는다. 사용자가 지정한 디자인과 기존 프로젝트 규칙을 우선한다.

## 검색

한국어 요청에서 제품 유형과 과업을 뽑아 짧은 영어 검색어로 바꾼다. 고유명사나 고객 데이터는 넣지 않는다. 아래에서 목적에 맞는 명령만 실행한다. `SKILLS_ROOT`가 없으면 이 SKILL.md의 실제 폴더에서 한 단계 위를 저장소 루트로 사용한다.

```sh
search_script="$SKILLS_ROOT/ui-ux-pro-max/scripts/search.py"
python3 -B "$search_script" "learning dashboard education" --design-system -f markdown
python3 -B "$search_script" "anomaly detection" --domain chart -n 3
python3 -B "$search_script" "focus not obscured" --domain ux -n 3
python3 -B "$search_script" "form validation" --stack react
```

- 디자인 방향을 정할 때는 제품별 추천과 실제 화면 용도를 대조한다. 대시보드에 마케팅 페이지가 추천되면 해당 레이아웃은 버리고 `--domain style` 등으로 좁힌다.
- 기존 화면에서는 문제별로 검색한다. 차트는 사용 금지 조건과 대체 표현도 확인한다. 접근성 검색은 검토 후보를 찾는 용도다. 실제 동작을 검증하기 전에는 통과로 판정하지 않는다.
- 결과가 없거나 맞지 않으면 더 넓은 키워드로 재검색한다. 그래도 없으면 미일치를 밝히고 호출자의 기존 자료를 따른다.
- 프로젝트에 확정된 디자인 문서, 브랜드, 한글 표시와 과업 요구사항이 우선한다. 기획 흐름에서는 추천만 반환한다. 별도의 MASTER.md, 토큰 파일을 저장하거나 기존 문서를 덮어쓰지 않는다. 직접 검색 요청은 검색 결과만 보고한다.

추가 옵션은 [원본 지침](upstream.md)의 해당 절만 참고한다. 원본의 자동 호출 범위는 적용하지 않는다. [배포 원본](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/tree/24355cfcc5296872bd9ebda9fe523f8b92230075/.claude/skills/ui-ux-pro-max)과 MIT 라이선스를 보존했다.
