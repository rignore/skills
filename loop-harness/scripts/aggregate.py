#!/usr/bin/env python3
"""loop-harness 다섯 상태 집계 (statistics.md §2, §2-1, §2-3).

입력: 판정 출력 JSONL. 한 줄이 심판 한 명이 한 회차에 한 항목을 판정한 결과다.
  {"split": "explore", "case": "c01", "item": "M-statecolor", "rep": 1,
   "judge": "j1", "verdict": "pass", "reason": null, "integrity": false}
  - split: explore(탐색 세트) | holdout(보류 세트) | regression(회귀 세트) | all(분할 없음)
  - verdict: pass | fail | unknown | error | na
  - reason: unknown이면 no_info | split_vote | swap_flip, error이면 오류 사유
  - judge: 결정론 스크립트 판정이면 생략한다.
  - integrity: 무결성 필수(퇴행 불가) 항목이면 true

출력(--out-dir):
  - summary.json: 세트별 집계 수치만 담는다. 계획 담당이 읽어도 되는 파일이다.
  - items-<split>.json: 세트별 항목 단위 결과. items-holdout.json은 종료 전까지
    계획 담당과 solver가 읽지 않는다(planning.md §2의 9번 열람 권한).

집계 규칙:
  - 통과율 = pass / (pass + fail + unknown). unknown은 분모에 남긴다.
  - error(실행 오류)와 na(해당 없음)는 분모에서 뺀다.
  - 심판이 여럿이면 회차마다 표결한다. 모두 같으면 그 값, 3인 이상에서 과반이 있으면
    과반 값, 과반이 없으면 unknown(split_vote)이다. 2인이 갈리면 unknown(split_vote)이다.
    심판 호출 오류를 빼고 남은 표가 2표 미만이면 그 회차는 error(judge_error)다.
  - 항목 판정: Wilson 95% 하한(--item-rule rate면 통과율)이 --item-threshold 이상이면 pass다.
    아니면 fail이 하나라도 있을 때 fail, 없으면 unknown이다. 결정론 N=1은 --item-rule rate
    --item-threshold 1.0으로 준다(N=1의 Wilson 하한은 0.21이라 기준을 넘지 못한다).
  - 실행 오류 회차를 다시 실행하면 새 rep 번호를 쓰고 원래 error 행은 남긴다. (rep, judge)가
    겹치는 행은 오류로 멈춘다.
  - 세트 전체 wilson95는 회차를 합쳐 계산한 참고값이다. 같은 항목의 회차는 서로 독립이 아니라
    실제보다 좁다. 판정은 항목 단위 결과와 adopt_decision.py로 한다.
  - 불안정 항목: 유효 회차가 2회 이상이고 통과율이 --unstable-band 안에 있는 항목.
  - 전 회차 실패 항목: 유효 회차가 2회 이상이고 한 번도 통과하지 못한 항목.
"""
import argparse
import json
import math
import os
import sys
from collections import Counter, defaultdict

VERDICTS = {"pass", "fail", "unknown", "error", "na"}
SPLITS = {"explore", "holdout", "regression", "all"}
UNKNOWN_REASONS = {"no_info", "split_vote", "swap_flip"}


def wilson(k, n, z=1.959964):
    if n == 0:
        return None
    p = k / n
    den = 1 + z * z / n
    centre = (p + z * z / (2 * n)) / den
    half = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / den
    return [round(max(0.0, centre - half), 4), round(min(1.0, centre + half), 4)]


def load_rows(path):
    rows = []
    with open(path, encoding="utf-8") as f:
        for no, line in enumerate(f, 1):
            line = line.strip()
            if not line:
                continue
            try:
                r = json.loads(line)
            except json.JSONDecodeError as e:
                sys.exit(f"{path}:{no}: JSON 형식 오류 ({e})")
            for key in ("split", "case", "item", "verdict"):
                if key not in r:
                    sys.exit(f"{path}:{no}: '{key}' 필드가 없다")
            if r["verdict"] not in VERDICTS:
                sys.exit(f"{path}:{no}: verdict '{r['verdict']}'는 {sorted(VERDICTS)} 가운데 하나여야 한다")
            if r["split"] not in SPLITS:
                sys.exit(f"{path}:{no}: split '{r['split']}'는 {sorted(SPLITS)} 가운데 하나여야 한다")
            if r["verdict"] == "unknown" and r.get("reason") not in UNKNOWN_REASONS:
                sys.exit(f"{path}:{no}: unknown에는 reason({sorted(UNKNOWN_REASONS)})이 있어야 한다")
            r.setdefault("rep", 1)
            rows.append(r)
    return rows


def vote(judgments):
    """한 회차 안의 심판 판정들을 하나로 합친다. 반환: (verdict, reason)."""
    if len(judgments) == 1:
        return judgments[0]
    verdicts = [v for v, _ in judgments]
    if all(v == "na" for v in verdicts):
        return ("na", None)
    if "na" in verdicts:
        # na는 판정 전 페어링 단계에서 정하므로 심판마다 다를 수 없다.
        return ("unknown", "split_vote")
    valid = [(v, r) for v, r in judgments if v != "error"]
    if len(valid) < 2:
        # 심판 호출 오류로 표가 2표 미만이면 판정이 아니라 실행 오류다. 다시 실행해 채운다.
        reasons = [r for v, r in judgments if v == "error" and r]
        return ("error", "judge_error: " + (reasons[0] if reasons else "사유 없음"))
    vs = [v for v, _ in valid]
    if len(set(vs)) == 1:
        reasons = [r for _, r in valid if r]
        return (vs[0], reasons[0] if reasons else None)
    if len(valid) >= 3:
        top, cnt = Counter(vs).most_common(1)[0]
        if cnt * 2 > len(valid):
            reasons = [r for v, r in valid if v == top and r]
            return (top, reasons[0] if reasons else None)
    return ("unknown", "split_vote")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--in", dest="inp", required=True, help="판정 출력 JSONL")
    ap.add_argument("--out-dir", required=True)
    ap.add_argument("--item-threshold", type=float, required=True,
                    help="항목을 pass로 보는 기준(설계서의 항목별 통과 기준). 결정론 N=1이면 1.0을 준다")
    ap.add_argument("--item-rule", choices=("wilson", "rate"), default="wilson",
                    help="wilson: Wilson 95%% 하한이 기준 이상이면 pass(기본, statistics.md §2의 보수적 판정). "
                         "rate: 통과율 점추정이 기준 이상이면 pass")
    ap.add_argument("--unstable-band", default="0.4,0.6",
                    help="불안정 항목으로 표시할 통과율 구간 (기본 0.4,0.6 — 10회 중 4~6회 통과)")
    ap.add_argument("--max-error-rate", type=float, default=None,
                    help="실행 오류 비율 한도. 넘으면 summary.json의 invalid가 true (설계서 값)")
    ap.add_argument("--label", default=None, help="이 집계를 가리키는 이름(예: round-2)")
    args = ap.parse_args()
    lo, hi = (float(x) for x in args.unstable_band.split(","))

    rows = load_rows(args.inp)
    if not rows:
        sys.exit("판정 행이 없다")

    # (split, case, item, rep) -> [(verdict, reason)]
    per_rep = defaultdict(list)
    integrity = {}
    seen = set()
    for r in rows:
        dkey = (r["split"], str(r["case"]), str(r["item"]), r["rep"], r.get("judge"))
        if dkey in seen:
            sys.exit(f"중복 판정: {dkey}. 실행 오류 회차를 다시 실행했으면 새 rep 번호를 쓰고 원래 error 행은 남긴다. "
                     "반복 회차마다 rep를, 심판이 여럿이면 judge를 반드시 적는다.")
        seen.add(dkey)
        key = (r["split"], str(r["case"]), str(r["item"]), r["rep"])
        per_rep[key].append((r["verdict"], r.get("reason")))
        ikey = (r["split"], str(r["case"]), str(r["item"]))
        integrity[ikey] = integrity.get(ikey, False) or bool(r.get("integrity"))

    # 표결 뒤 (split, case, item) -> [(verdict, reason)] 회차별
    per_item = defaultdict(list)
    for (split, case, item, rep), js in sorted(per_rep.items(), key=lambda kv: str(kv[0])):
        per_item[(split, case, item)].append(vote(js))

    sets = {}
    items_by_split = defaultdict(dict)
    for (split, case, item), reps in per_item.items():
        c = Counter(v for v, _ in reps)
        unk_reasons = Counter(r for v, r in reps if v == "unknown")
        s = sets.setdefault(split, {"counts": Counter(), "unknown_reasons": Counter(), "items": Counter()})
        s["counts"].update(c)
        s["unknown_reasons"].update(unk_reasons)
        valid = c["pass"] + c["fail"] + c["unknown"]
        if valid == 0:
            iv = "error" if c["error"] else "na"
            rate = None
        else:
            rate = c["pass"] / valid
            score = wilson(c["pass"], valid)[0] if args.item_rule == "wilson" else rate
            if score >= args.item_threshold:
                iv = "pass"
            elif c["fail"] > 0:
                iv = "fail"
            else:
                iv = "unknown"
        s["items"][iv] += 1
        items_by_split[split][f"{case}::{item}"] = {
            "case": case, "item": item, "verdict": iv,
            "pass": c["pass"], "fail": c["fail"], "unknown": c["unknown"],
            "error": c["error"], "na": c["na"],
            "pass_rate": None if rate is None else round(rate, 4),
            "wilson95": wilson(c["pass"], valid),
            "unstable": bool(valid >= 2 and rate is not None and lo <= rate <= hi),
            "all_fail": bool(valid >= 2 and c["pass"] == 0),
            "integrity": integrity[(split, case, item)],
            "unknown_reasons": dict(unk_reasons),
        }

    summary = {"label": args.label, "input": os.path.abspath(args.inp), "sets": {}, "invalid": False, "invalid_reasons": []}
    for split, s in sorted(sets.items()):
        c = s["counts"]
        valid = c["pass"] + c["fail"] + c["unknown"]
        attempted = valid + c["error"]
        err_rate = (c["error"] / attempted) if attempted else 0.0
        summary["sets"][split] = {
            "pass": c["pass"], "fail": c["fail"], "unknown": c["unknown"], "error": c["error"], "na": c["na"],
            "pass_rate": round(c["pass"] / valid, 4) if valid else None,
            "wilson95": wilson(c["pass"], valid),
            "error_rate": round(err_rate, 4),
            "unknown_reasons": dict(s["unknown_reasons"]),
            "items": dict(s["items"]),
        }
        if args.max_error_rate is not None and err_rate > args.max_error_rate:
            summary["invalid"] = True
            summary["invalid_reasons"].append(f"{split} 실행 오류 비율 {err_rate:.3f} > 한도 {args.max_error_rate}")
    if "holdout" in sets:
        summary["note"] = "items-holdout.json은 종료 전까지 계획 담당과 solver가 읽지 않는다."

    os.makedirs(args.out_dir, exist_ok=True)
    with open(os.path.join(args.out_dir, "summary.json"), "w", encoding="utf-8") as f:
        json.dump(summary, f, ensure_ascii=False, indent=2)
    for split, items in items_by_split.items():
        with open(os.path.join(args.out_dir, f"items-{split}.json"), "w", encoding="utf-8") as f:
            json.dump(items, f, ensure_ascii=False, indent=2, sort_keys=True)

    for split, s in summary["sets"].items():
        print(f"{split}: 통과율 {s['pass_rate']} (pass {s['pass']} / fail {s['fail']} / unknown {s['unknown']}, "
              f"error {s['error']}·na {s['na']} 제외), Wilson95 {s['wilson95']}")
    if summary["invalid"]:
        print("측정 무효: " + "; ".join(summary["invalid_reasons"]))
        sys.exit(3)


if __name__ == "__main__":
    main()
