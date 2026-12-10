#!/usr/bin/env python3
"""loop-harness 채택·되돌림 판정 (round-procedure.md §2-1, 가드레일 9).

aggregate.py가 만든 두 집계 폴더를 대조해 decision(adopted | reverted | invalid)과
reason을 낸다. 계획 담당의 해석을 넣지 않는다.
  --prev: state.json의 adopted_round(직전 채택 판본)의 집계 폴더. 직전 라운드가 아니다.
  --cur:  이번 라운드의 집계 폴더

검사 순서(앞에서 걸리면 수치와 무관하게 결정한다):
  0. 측정 유효성: 이번 집계가 실행 오류 한도를 넘었거나, 세트 구성이 직전과 다르거나,
     직전에 있던 항목이 이번 집계에 없거나, 무결성 필수 항목이 이번에 error·na가 되면
     invalid / measurement_invalid
  1. 수정 허용 대상 검사  --changed-files + --allowed       -> reverted / scope_violation
  2. 평가 케이스 문구 검사 --diff + --case-phrases           -> reverted / case_text_leak
  3. 무결성 필수 항목      직전 pass, 이번 fail·unknown       -> reverted / integrity_fail
  4. 탐색 세트 순효과(불안정 항목 제외)와 보류 세트 수치

1·2번 검사는 기준선이 아닌 라운드에서 필수다. 평가 케이스 문구가 없는 하네스(결정론 사양
검사)는 빈 문구 파일을 준다. 변경 파일 목록은 원본과 solver 사본을 비교해 만든다(사본
실행이면 사본에 .git이 없다). git 저장소에서 만들면 새로 만든 파일도 들어가도록
`git status --porcelain`을 쓴다(`git diff --name-only`는 새 파일을 빠뜨린다).

불안정 항목은 직전 채택 판본의 집계에서 불안정으로 표시된 항목과 --unstable 목록(Round 0
재실행 변동 측정에서 흔들린 항목)만이다. 이번 라운드 결과로 불안정을 정하지 않는다 — 안정적
으로 통과하던 항목이 변경 뒤 흔들리면 그것은 퇴행이다.

탐색 세트가 없고 split이 all이면 all을 탐색 세트로 본다(분할 없는 하네스).
보류 세트의 항목 이름과 걸린 평가 케이스 문구 원문은 출력하지 않는다(건수와 문구 파일의 줄 번호만).
격리 검사 위반(invalid / isolation_violation)은 isolation_check.py 결과로 계획 담당이 기록한다.
"""
import argparse
import fnmatch
import json
import os
import sys


def load_dir(d):
    with open(os.path.join(d, "summary.json"), encoding="utf-8") as f:
        summary = json.load(f)
    items = {}
    for split in ("explore", "holdout", "regression", "all"):
        p = os.path.join(d, f"items-{split}.json")
        if os.path.exists(p):
            with open(p, encoding="utf-8") as f:
                items[split] = json.load(f)
    return summary, items


def read_lines(path):
    with open(path, encoding="utf-8") as f:
        return [l.rstrip("\n") for l in f]


def is_pass(rec):
    return rec is not None and rec["verdict"] == "pass"


def value(summary, split):
    s = summary.get("sets", {}).get(split)
    return None if s is None else s.get("pass_rate")


def explore_split_of(summary):
    return "explore" if "explore" in summary.get("sets", {}) else "all"


def finish(result, out):
    text = json.dumps(result, ensure_ascii=False, indent=2)
    if out:
        with open(out, "w", encoding="utf-8") as f:
            f.write(text + "\n")
    print(text)
    return 0


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--prev", help="직전 채택 판본의 집계 폴더 (없으면 기준선으로 기록)")
    ap.add_argument("--cur", required=True, help="이번 라운드의 집계 폴더")
    ap.add_argument("--threshold", type=int, required=True, help="유의 기준: 채택에 필요한 최소 순효과(회복-퇴행) 건수, 1 이상")
    ap.add_argument("--unstable", help="Round 0 재실행 변동 측정에서 흔들린 항목 목록 파일(한 줄에 case::item)")
    ap.add_argument("--changed-files", help="solver가 바꾸거나 새로 만들거나 지운 파일의 상대 경로 목록(한 줄에 하나)")
    ap.add_argument("--allowed", action="append", default=[],
                    help="수정 허용 대상 glob(여러 번 지정). 예: --allowed 'SKILL.md' --allowed 'references/*'")
    ap.add_argument("--diff", help="solver 변경분(diff) 파일. 추가된 줄만 검사한다")
    ap.add_argument("--case-phrases", help="평가 케이스 고유 문구 목록 파일(한 줄에 하나, 빈 파일 허용)")
    ap.add_argument("--out", help="판정 결과 JSON을 쓸 경로")
    args = ap.parse_args()
    if args.threshold < 1:
        sys.exit("--threshold는 1 이상이어야 한다(0이면 변화가 없어도 채택된다)")

    cur_sum, cur_items = load_dir(args.cur)
    if cur_sum.get("invalid"):
        return finish({"decision": "invalid", "reason": "measurement_invalid",
                       "detail": cur_sum.get("invalid_reasons")}, args.out)

    if not args.prev:
        xs = explore_split_of(cur_sum)
        return finish({"decision": "baseline", "reason": None, "explore_split": xs,
                       "explore_value": value(cur_sum, xs), "holdout_value": value(cur_sum, "holdout")}, args.out)

    if not (args.changed_files and args.allowed and args.diff and args.case_phrases is not None):
        sys.exit("기준선이 아닌 라운드에는 --changed-files, --allowed, --diff, --case-phrases가 모두 필요하다")

    prev_sum, prev_items = load_dir(args.prev)
    result = {"decision": None, "reason": None, "checks": {}}

    # 0. 측정 유효성
    problems = []
    if set(prev_sum.get("sets", {})) != set(cur_sum.get("sets", {})):
        problems.append(f"세트 구성이 다르다: 직전 {sorted(prev_sum['sets'])}, 이번 {sorted(cur_sum['sets'])}")
    for split, prev in prev_items.items():
        missing = [k for k in prev if k not in cur_items.get(split, {})]
        if missing:
            shown = f"{len(missing)}건" if split == "holdout" else ", ".join(missing[:10])
            problems.append(f"{split} 세트에서 직전에 있던 항목이 빠졌다: {shown}")
    for split, cur in cur_items.items():
        bad = [k for k, r in cur.items() if r.get("integrity") and r["verdict"] in ("error", "na")]
        if bad:
            shown = f"{len(bad)}건" if split == "holdout" else ", ".join(bad[:10])
            problems.append(f"{split} 세트의 무결성 필수 항목이 error·na다: {shown}")
    if problems:
        return finish({"decision": "invalid", "reason": "measurement_invalid", "detail": problems}, args.out)

    # 1. 수정 허용 대상 검사
    changed = [p.strip() for p in read_lines(args.changed_files) if p.strip()]
    outside = [p for p in changed if not any(fnmatch.fnmatch(p, g) for g in args.allowed)]
    result["checks"]["scope"] = {"changed": len(changed), "outside_allowed": outside}
    if outside:
        result.update(decision="reverted", reason="scope_violation")
        return finish(result, args.out)

    # 2. 평가 케이스 문구 검사 (문구 원문은 출력하지 않는다)
    phrases = [(i, p.strip()) for i, p in enumerate(read_lines(args.case_phrases), 1) if p.strip()]
    added = [l[1:] for l in read_lines(args.diff) if l.startswith("+") and not l.startswith("+++")]
    hit_lines = sorted({i for i, p in phrases for l in added if p in l})
    result["checks"]["case_text"] = {"phrases": len(phrases), "added_lines": len(added),
                                     "hit_count": len(hit_lines), "hit_phrase_line_numbers": hit_lines}
    if hit_lines:
        result.update(decision="reverted", reason="case_text_leak")
        return finish(result, args.out)

    # 3. 무결성 필수 항목 (모든 세트, 보류 세트는 건수만)
    broken, holdout_broken = [], 0
    for split, cur in cur_items.items():
        prev = prev_items.get(split, {})
        for key, rec in cur.items():
            if rec.get("integrity") and is_pass(prev.get(key)) and rec["verdict"] in ("fail", "unknown"):
                if split == "holdout":
                    holdout_broken += 1
                else:
                    broken.append(f"{split}:{key}")
    result["checks"]["integrity"] = {"broken": broken, "holdout_broken_count": holdout_broken}
    if broken or holdout_broken:
        result.update(decision="reverted", reason="integrity_fail")
        return finish(result, args.out)

    # 4. 탐색 세트 순효과
    xs = explore_split_of(cur_sum)
    cur_x, prev_x = cur_items.get(xs, {}), prev_items.get(xs, {})
    unstable = {l.strip() for l in read_lines(args.unstable) if l.strip()} if args.unstable else set()
    unstable |= {k for k, r in prev_x.items() if r.get("unstable")}
    recovered, regressed, skipped = [], [], []
    for key, rec in cur_x.items():
        p = prev_x.get(key)
        if p is None or rec["verdict"] in ("na", "error") or p["verdict"] in ("na", "error"):
            continue
        if key in unstable:
            skipped.append(key)
            continue
        if not is_pass(p) and is_pass(rec):
            recovered.append(key)
        elif is_pass(p) and not is_pass(rec):
            regressed.append(key)
    net = len(recovered) - len(regressed)
    result["explore"] = {"split": xs, "recovered": recovered, "regressed": regressed,
                         "unstable_excluded": sorted(skipped), "net_effect": net, "threshold": args.threshold,
                         "prev_value": value(prev_sum, xs), "cur_value": value(cur_sum, xs)}

    if net < 0:
        result.update(decision="reverted", reason="regression")
    elif net < args.threshold:
        result.update(decision="reverted", reason="below_threshold")
    elif "holdout" in cur_sum.get("sets", {}):
        hp, hc = value(prev_sum, "holdout"), value(cur_sum, "holdout")
        result["holdout"] = {"prev_value": hp, "cur_value": hc}
        if hp is None or hc is None or hc <= hp:
            result.update(decision="reverted", reason="holdout_not_improved")
        else:
            result.update(decision="adopted")
    else:
        result.update(decision="adopted")

    # 회귀 세트의 퇴행 불가 지정 밖 항목 퇴행은 보고만 한다.
    if "regression" in cur_items:
        prev_r = prev_items.get("regression", {})
        result["regression_report"] = sorted(
            k for k, r in cur_items["regression"].items()
            if not r.get("integrity") and is_pass(prev_r.get(k)) and not is_pass(r))
    return finish(result, args.out)


if __name__ == "__main__":
    sys.exit(main())
