#!/bin/bash
# 프로젝트 뼈대를 만든다. 이미 있는 파일과 폴더는 건드리지 않는다.
#
# 사용법:
#   scaffold.sh <대상 폴더> <planning|dev|contest|product|none> [--apply] [--extra-dirs <파일>]
#
# --apply 가 없으면 무엇을 만들지 보여 주기만 한다.
# --extra-dirs 파일에는 더 만들 폴더를 한 줄에 하나씩 적는다(# 으로 시작하는 줄은 무시).

set -euo pipefail

SKILL_DIR="$(cd "$(dirname "$0")/.." && pwd)"
TPL="$SKILL_DIR/templates"

usage() {
  sed -n '2,9p' "$0" | sed 's/^# \{0,1\}//'
  exit 2
}

[ $# -ge 2 ] || usage
TARGET="$1"
PROFILE="$2"
shift 2

APPLY=0
EXTRA=""
while [ $# -gt 0 ]; do
  case "$1" in
    --apply) APPLY=1 ;;
    --extra-dirs)
      shift
      [ $# -gt 0 ] || usage
      EXTRA="$1"
      ;;
    *) usage ;;
  esac
  shift
done

case "$PROFILE" in
  planning|dev|contest|product|none) ;;
  *) echo "오류: 유형은 planning, dev, contest, product, none 중 하나여야 한다: $PROFILE" >&2; exit 2 ;;
esac

if [ -n "$EXTRA" ] && [ ! -f "$EXTRA" ]; then
  echo "오류: --extra-dirs 파일이 없다: $EXTRA" >&2
  exit 2
fi

# 홈 폴더에 직접 만드는 실수를 막는다.
ABS_PARENT="$(cd "$(dirname "$TARGET")" 2>/dev/null && pwd || true)"
if [ -z "$ABS_PARENT" ]; then
  echo "오류: 대상 폴더의 상위 폴더가 없다: $(dirname "$TARGET")" >&2
  exit 2
fi
ABS_TARGET="$ABS_PARENT/$(basename "$TARGET")"
[ "$(basename "$TARGET")" = "." ] && ABS_TARGET="$ABS_PARENT"
if [ "$ABS_TARGET" = "$HOME" ] || [ "$ABS_TARGET" = "/" ]; then
  echo "오류: 홈 폴더나 최상위 폴더에는 만들지 않는다. 프로젝트 폴더를 지정한다." >&2
  exit 2
fi

# 공통 파일: "템플릿 경로|대상 경로"
COMMON_FILES="
common/AGENTS.md|AGENTS.md
common/CLAUDE.md|CLAUDE.md
common/status.md|status.md
common/README.md|README.md
common/gitignore|.gitignore
common/decisions.md|docs/decisions.md
"
COMMON_DIRS="docs/archive"

read_dirs() {
  # 빈 줄과 주석을 뺀 폴더 목록을 낸다.
  grep -v '^[[:space:]]*#' "$1" | sed 's/[[:space:]]*$//' | grep -v '^$' || true
}

DIRS="$COMMON_DIRS"
if [ "$PROFILE" != "none" ]; then
  DIRS="$DIRS
$(read_dirs "$TPL/profiles/$PROFILE.dirs")"
fi
if [ -n "$EXTRA" ]; then
  DIRS="$DIRS
$(read_dirs "$EXTRA")"
fi

if [ "$APPLY" -eq 1 ]; then
  mkdir -p "$ABS_TARGET"
fi

# 파일
echo "$COMMON_FILES" | while IFS='|' read -r src dst; do
  [ -n "$src" ] || continue
  if [ -e "$ABS_TARGET/$dst" ] || [ -L "$ABS_TARGET/$dst" ]; then
    echo "SKIP|$dst"
  else
    if [ "$APPLY" -eq 1 ]; then
      mkdir -p "$(dirname "$ABS_TARGET/$dst")"
      cp "$TPL/$src" "$ABS_TARGET/$dst"
    fi
    echo "CREATE|$dst"
  fi
done > "${TMPDIR:-/tmp}/scaffold.$$.files"

# 폴더
echo "$DIRS" | while read -r d; do
  [ -n "$d" ] || continue
  case "$d" in
    /*|*..*) echo "오류: 폴더 목록에 쓸 수 없는 경로가 있다: $d" >&2; exit 2 ;;
  esac
  if [ -e "$ABS_TARGET/$d" ]; then
    echo "SKIP|$d/"
  else
    if [ "$APPLY" -eq 1 ]; then
      mkdir -p "$ABS_TARGET/$d"
      : > "$ABS_TARGET/$d/.gitkeep"
    fi
    echo "CREATE|$d/"
  fi
done > "${TMPDIR:-/tmp}/scaffold.$$.dirs"

RESULT="$(cat "${TMPDIR:-/tmp}/scaffold.$$.files" "${TMPDIR:-/tmp}/scaffold.$$.dirs")"
rm -f "${TMPDIR:-/tmp}/scaffold.$$.files" "${TMPDIR:-/tmp}/scaffold.$$.dirs"

if [ "$APPLY" -eq 1 ]; then
  echo "대상: $ABS_TARGET (유형: $PROFILE) — 만들었다"
else
  echo "대상: $ABS_TARGET (유형: $PROFILE) — 미리 보기. 아무것도 만들지 않았다"
fi
echo
echo "만들 것:"
echo "$RESULT" | grep '^CREATE|' | sed 's/^CREATE|/  + /' || echo "  (없음)"
echo
echo "이미 있어 건너뛸 것:"
echo "$RESULT" | grep '^SKIP|' | sed 's/^SKIP|/  = /' || echo "  (없음)"

if [ "$APPLY" -eq 0 ]; then
  echo
  echo "실제로 만들려면 같은 명령에 --apply 를 붙인다."
fi
