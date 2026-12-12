# 제품 기획과 구현

[prd-flow](SKILL.md)에서 프로젝트 구조, 요구사항, 티켓, 디자인, 화면을 순서대로 정리한다. 특정 작업만 필요하면 [목록](../docs/skills.md)에서 담당 스킬을 직접 선택한다.

## 설치

저장소 전체를 유지한다. 하위 스킬은 같은 디렉터리의 공통 자료를 상대 경로로 읽는다. 저장소 루트에서 새 경로에만 링크를 만든다.

```sh
export SKILLS_ROOT="$(pwd -P)"
mkdir -p "$HOME/.codex/skills"
for skill in "$SKILLS_ROOT"/*/SKILL.md "$SKILLS_ROOT"/prd-flow/*/SKILL.md "$SKILLS_ROOT"/taste-skill/*/SKILL.md; do
  dir=$(dirname "$skill")
  name=$(sed -n 's/^name: *//p' "$skill" | head -1)
  target="$HOME/.codex/skills/$name"
  if [ -n "$name" ] && [ ! -e "$target" ] && [ ! -L "$target" ]; then
    ln -s "$dir" "$target"
  fi
done
```

Claude Code에서는 위 명령의 `.codex/skills`를 `.claude/skills`로 바꾼다. 검색 도구는 저장소의 실제 위치를 기준으로 자료를 찾는다. 터미널을 다시 열면 저장소 루트에서 환경 변수를 다시 지정하거나 절대 경로를 사용한다.

## 원문 확인

기획 자료부터 관련 문서를 찾고 싶다면 [공통 검색 안내](../references/skill-search.md)를 따른다. 검색 결과로 전체 요구사항 목록을 축소하지 않는다. 외부 시스템에 게시하는 단계는 연결된 도구와 승인된 범위를 확인한 뒤 진행한다.
