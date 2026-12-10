#!/usr/bin/env python3
"""loop-harness 격리 검사 (context-management.md §5-3, 가드레일 10).

solver 수정 에이전트와 블라인드 산출 에이전트의 도구 호출 기록에서 평가 구역 경로,
정답표·판정 프로토콜·라운드 보고서 파일 이름, (선택) git 기록 조회 명령을 찾는다.

읽는 기록(solver 수정 에이전트와 블라인드 산출 에이전트의 것만 넣는다):
  - Claude Code 하위 에이전트 기록: ~/.claude/projects/<프로젝트>/<세션 ID>/subagents/agent-*.jsonl
    계획 담당의 메인 세션 기록(<세션 ID>.jsonl)은 넣지 않는다. 계획 담당은 평가 구역을
    읽으므로 늘 위반이 나온다.
  - Codex 세션 기록: ~/.codex/sessions/<연>/<월>/<일>/rollout-*.jsonl 가운데 그 에이전트를 실행한 세션
  - 그 밖의 텍스트 파일: --raw를 주면 줄 전체를 검사한다
  도구 호출(tool_use·function_call·custom_tool_call·local_shell_call)의 인자와, 도구 결과
  (tool_result·function_call_output·custom_tool_call_output)를 모두 검사한다. 결과까지 보는 것은
  상대 경로나 와일드카드 검색(`ls ../*`)으로 평가 구역 파일이 보인 경우를 잡기 위해서다.
  금지 문자열이 경로이면 마지막 폴더·파일 이름도 자동으로 금지 목록에 넣는다(`../proj-loop` 대비).

종료 코드:
  0 통과(도구 호출을 1건 이상 찾았고 금지 대상 0건)
  1 위반(1건 이상) -> 그 라운드는 무효(decision: invalid)
  2 블라인드 미확인(읽지 못한 기록이 있거나 도구 호출을 하나도 찾지 못함) -> 통과로 치지 않는다

--git-history는 기록 조회뿐 아니라 checkout·diff처럼 일상 명령도 위반으로 센다. 평가 자료가
커밋된 적이 있는 저장소에서 solver가 git을 쓸 이유가 없다는 전제다. 사본 실행이면 사본에
.git이 없으므로 이 옵션 대신 금지 문자열로 원본 저장소 경로를 넣는다.
"""
import argparse
import json
import os
import re
import sys

TOOL_TYPES = {"tool_use", "function_call", "custom_tool_call", "local_shell_call"}
RESULT_TYPES = {"tool_result", "function_call_output", "custom_tool_call_output", "local_shell_call_output"}
PAYLOAD_KEYS = ("input", "arguments", "action", "content", "output")
GIT_HISTORY = re.compile(
    r"\bgit(?:\s+(?:-[cC]\s+\S+|--\S+))*\s+(log|show|reflog|rev-list|cat-file|blame|checkout|restore|stash|"
    r"archive|worktree|grep|diff|ls-tree)\b")


def strings(obj):
    """JSON 값의 문자열을 모두 모은다. 문자열 안에 JSON이 들어 있으면 풀어서 모은다."""
    if isinstance(obj, str):
        s = obj.strip()
        if s[:1] in "[{":
            try:
                return strings(json.loads(s))
            except json.JSONDecodeError:
                pass
        return [obj]
    if isinstance(obj, dict):
        return [x for v in obj.values() for x in strings(v)]
    if isinstance(obj, list):
        return [x for v in obj for x in strings(v)]
    return []


def tool_blocks(obj):
    """JSON 객체에서 도구 호출·결과 블록을 재귀로 찾아 (종류, 도구 이름, 검사할 문자열)을 낸다."""
    if isinstance(obj, dict):
        t = obj.get("type")
        if isinstance(t, str) and (t in TOOL_TYPES or t in RESULT_TYPES):
            payload = [obj[k] for k in PAYLOAD_KEYS if k in obj]
            kind = "call" if t in TOOL_TYPES else "result"
            # 명령이 낱말 목록(["git","log"])이면 공백으로 이어 붙여 명령 문장으로 검사한다.
            yield kind, obj.get("name", t), " ".join(strings(payload))
            return
        for v in obj.values():
            yield from tool_blocks(v)
    elif isinstance(obj, list):
        for v in obj:
            yield from tool_blocks(v)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--logs", nargs="+", required=True, help="도구 호출 기록 파일들")
    ap.add_argument("--forbid", action="append", default=[],
                    help="금지 문자열(평가 구역 경로, 회귀 세트 경로, 정답표·판정 프로토콜·보고서 파일 이름). 여러 번 지정")
    ap.add_argument("--forbid-file", help="금지 문자열 목록 파일(한 줄에 하나)")
    ap.add_argument("--git-history", action="store_true",
                    help="평가 자료가 커밋된 적이 있는 저장소면 git 기록 조회 명령도 위반으로 센다")
    ap.add_argument("--raw", action="store_true", help="JSON이 아닌 기록은 줄 전체를 검사한다")
    ap.add_argument("--out", help="결과 JSON 경로")
    args = ap.parse_args()

    forbid = [f for f in args.forbid if f.strip()]
    if args.forbid_file:
        with open(args.forbid_file, encoding="utf-8") as f:
            forbid += [l.strip() for l in f if l.strip()]
    if not forbid and not args.git_history:
        sys.exit("--forbid, --forbid-file, --git-history 가운데 하나는 있어야 한다")
    for f in list(forbid):
        base = os.path.basename(f.rstrip("/"))
        if "/" in f and base and base not in forbid:
            forbid.append(base)

    n_calls, hits, missing = 0, [], []
    for path in args.logs:
        try:
            fh = open(path, encoding="utf-8", errors="replace")
        except OSError:
            missing.append(path)
            continue
        with fh:
            for no, line in enumerate(fh, 1):
                line = line.strip()
                if not line:
                    continue
                try:
                    blocks = list(tool_blocks(json.loads(line)))
                except json.JSONDecodeError:
                    blocks = [("call", "raw", line)] if args.raw else []
                for kind, name, text in blocks:
                    if kind == "call":
                        n_calls += 1
                    found = [f for f in forbid if f in text]
                    if kind == "call" and args.git_history and GIT_HISTORY.search(text):
                        found.append("git 기록 조회 명령")
                    if found:
                        hits.append({"file": path, "line": no, "kind": kind, "tool": name, "matched": found,
                                     "excerpt": text[:200]})

    if hits:
        status, code = "violation", 1
    elif n_calls == 0 or missing:
        status, code = "blind_unverified", 2
    else:
        status, code = "pass", 0
    result = {"status": status, "tool_calls_scanned": n_calls, "hits": hits, "missing_logs": missing}
    text = json.dumps(result, ensure_ascii=False, indent=2)
    if args.out:
        with open(args.out, "w", encoding="utf-8") as f:
            f.write(text + "\n")
    print(text)
    return code


if __name__ == "__main__":
    sys.exit(main())
