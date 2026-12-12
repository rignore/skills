#!/usr/bin/env python3
"""디자인 티켓의 「화면별 유저 스토리」 절에서 두 번 이상 나오는 글머리표를 찾는다.
사용: python3 design_ticket_dups.py <본문.md> [--key D1]
결과는 후보다. 뜻이 다른 줄이면 그대로 두고, 같으면 공통 자리로 옮긴다. 후보가 있으면 종료 코드 1."""
import re, sys
a = sys.argv[1:]
key = a[a.index("--key") + 1] if "--key" in a else None
s = open(a[0], encoding="utf-8").read()
if key:
    m = re.search(rf"<!-- ticket-key: {re.escape(key)} -->(.*?)(?=\n## (?:Story|Task): |\Z)", s, re.S)
    if not m: sys.exit(f"{key} 없음")
    s = m[1]
m = re.search(r"(?m)^## 화면별 유저 스토리$(.*?)(?=^## |\Z)", s, re.S | re.M)
if not m: sys.exit("「화면별 유저 스토리」 절 없음")
seen, where, parents = {}, "", {}
for l in m[1].split("\n"):
    h = re.match(r"### (.+)|\*\*(\d+\. .+?)\*\*", l)
    if l.startswith("### "): screen = where = l[4:]; continue
    if h: where = f"{screen} > {h[2]}"; continue
    b = re.match(r"( *)- (.+)", l)
    if b: seen.setdefault(re.sub(r"[\s*]+", "", b[2]), []).append((where, b[2]))
n = 0
for v in seen.values():
    if len(v) > 1:
        n += 1
        print(f"- {v[0][1]}")
        for w, _ in v: print(f"    {w}")
print(f"겹치는 글머리표 {n}가지")
sys.exit(1 if n else 0)
