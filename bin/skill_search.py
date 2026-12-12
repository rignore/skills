#!/usr/bin/env python3
"""Scoped BM25 search for local Markdown. Python 3.9+, standard library."""
import argparse
import collections
import hashlib
import json
import math
import os
from pathlib import Path
import re
import sys
import tempfile
import unicodedata

SKILLS = Path(__file__).resolve().parents[1]
SOURCES = {"prd": SKILLS / "prd-flow/shared/references",
           "deck": SKILLS / "deck-builder/references",
           "rnd": SKILLS / "rnd-proposal-reviewer/references",
           "biz": SKILLS / "bizplan-builder/references"}
ARCHIVE = re.compile(r"(^|[._ -])(archives?|backups?|bak|old|legacy|폐기|보관|아카이브|구버전)(?=[._ -]|\d|$)")
EXCLUDE = {"node_modules", "vendor", "dist", "build", "venv", "coverage", "__pycache__"}
SECRET = re.compile(r"(?i)(password|passwd|secret|credential|private[ _-]?key|api[ _-]?key|access[ _-]?token|비밀번호|인증키|bearer\s+|(?:sk-|ghp_|xox[baprs]-)\S{10,}|token\s*[:=])")
PARTICLE = re.compile(r"(?<=[가-힣]{2})(?:에서는|으로는|에서|으로|에게|까지|부터|에는|은|는|이|가|을|를|의|과|와|에|도|로)$")
ALIASES = re.compile(r"(?<![a-z0-9])(?:prd|제품\s*요구사항\s*문서)(?![a-z0-9])")
COUNT = collections.Counter


def norm(s):
    return unicodedata.normalize("NFC", s).lower()


def terms(s):
    s = ALIASES.sub(" prd ", norm(s))
    words = re.findall(r"[a-z0-9]+(?:[-_.][a-z0-9]+)*|[가-힣]+", s)
    for left,right in zip(words,words[1:]):
        if len(left) >= 2 and len(right) >= 2:
            yield "=" + PARTICLE.sub("",left) + " " + PARTICLE.sub("",right)
    for word in words:
        if '가' <= word[0] <= '힣':
            if len(word) < 2:
                continue
            yield word
            stem = PARTICLE.sub("", word)
            if stem != word:
                yield stem
            # Overlapping syllable pairs also match compounds with different spacing.
            if len(word) > 2:
                for i in range(len(word)-1):
                    yield "~" + word[i:i+2]
            else:
                yield "~" + word
        else:
            yield word


def chunks(lines):
    title, block = "", []
    for i, line in enumerate(lines + [""], 1):
        heading = re.match(r"^#{1,6}\s+(.+)", line)
        if block and (heading or not line.strip() or len(block) >= 6):
            yield i-len(block), i-1, COUNT(terms(title + " " + " ".join(block)))
            block = []
        if heading:
            title = heading[1]
        if line.strip():
            block.append(line)


def digest(s):
    return hashlib.sha256(s.encode()).hexdigest()


def files(root, archived):
    def walk(folder, old):
        for p in sorted(folder.iterdir()):
            name = norm(p.name)
            if p.is_symlink() or name.startswith(".") or name in EXCLUDE or SECRET.search(name):
                continue
            historical = old or bool(ARCHIVE.search(name))
            if root == SOURCES["deck"] and ("-draft" in name or name.startswith("changelog.")):
                historical = True
            if historical and not archived:
                continue
            if p.is_dir():
                yield from walk(p, historical)
            elif p.is_file() and name.endswith(".md") and historical == archived:
                yield p
    yield from walk(root, bool(ARCHIVE.search(norm(root.name))))


def fingerprint(p):
    st = p.stat()
    return [st.st_ino, st.st_size, st.st_mtime_ns, st.st_ctime_ns]


def index(root, archived, cache):
    # Cache only term hashes, counts and line positions. Never cache Markdown.
    db = cache / (digest(str(root) + str(archived)) + ".json") if cache else None
    version = hashlib.sha256(Path(__file__).read_bytes()).hexdigest()
    old, fresh, rows, changed = {}, {}, [], 0
    if db and db.exists():
        try:
            data = json.loads(db.read_text(encoding="utf-8"))
            if data["version"] == version and isinstance(data["files"],dict):
                old = data["files"]
        except (ValueError, KeyError, TypeError):
            pass
    for p in files(root, archived):
        key, stamp = digest(str(p)), fingerprint(p)
        if key in old and old[key][0] == stamp:
            blocks = old[key][1]
        else:
            changed += 1
            lines = p.read_text(encoding="utf-8-sig").splitlines()
            blocks = [[a,b,{digest(t):n for t,n in counts.items()}]
                      for a,b,counts in chunks(lines) if counts]
        fresh[key] = [stamp, blocks]
        rows.extend((p,stamp,a,b,c) for a,b,c in blocks)
    if db and (changed or old.keys() != fresh.keys()):
        cache.mkdir(mode=0o700, parents=True, exist_ok=True)
        with tempfile.NamedTemporaryFile("w", dir=cache, delete=False) as tmp:
            json.dump({"version":version,"files":fresh}, tmp, separators=(",",":"))
        os.replace(tmp.name, db)
    return rows, {"files":len(fresh), "reindexed":changed, "removed":len(old.keys()-fresh.keys())}


def search(root, query, limit=5, archived=False, cache=None):
    root = root.resolve()
    rows, stats = index(root, archived, cache)
    q = {digest(t):0.25 if t.startswith("~") else 1.5 if t.startswith("=") else 1.0 for t in terms(query)}
    pairs = {t for t,w in q.items() if w == 0.25}
    lengths = [sum(r[-1].values()) for r in rows]
    avg = sum(lengths) / len(rows) if rows else 1
    df = COUNT(t for *_,c in rows for t in q.keys() & c.keys())
    idf = {t:math.log(1+(len(rows)-n+0.5)/(n+0.5)) for t,n in df.items()}
    scored = []
    for i, (*_,c) in enumerate(rows):
        matched = q.keys() & c.keys()
        if not matched or (matched <= pairs and len(matched) < max(2,len(pairs)*0.5)):
            continue
        k = 1.5 * (0.25+0.75*lengths[i]/avg)
        score = sum(q[t]*idf[t]*c[t]*2.5/(c[t]+k) for t in sorted(matched))
        if score:
            scored.append((-score,i))
    hits, texts = [], {}
    for neg,i in sorted(scored)[:limit]:
        p,stamp,a,b,_ = rows[i]
        if p not in texts:
            if p.is_symlink() or root not in p.resolve().parents or fingerprint(p) != stamp:
                raise ValueError("검색 중 원본 변경. 다시 실행하세요.")
            texts[p] = p.read_text(encoding="utf-8-sig").splitlines()
        snippet = " ".join(texts[p][a-1:b])
        hits.append(dict(path=str(p), start=a, end=b, score=round(-neg,3),
                         text="[민감 항목 생략]" if SECRET.search(snippet) else snippet[:240]))
    return {"archive":archived, **stats, "hits":hits}


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("query")
    src = ap.add_mutually_exclusive_group(required=True)
    src.add_argument("--source",choices=sorted(SOURCES))
    src.add_argument("--root", type=Path, help="한 프로젝트의 자료 폴더")
    ap.add_argument("--archive-only",action="store_true")
    ap.add_argument("--no-cache",action="store_true")
    ap.add_argument("-n",type=int,default=5)
    args = ap.parse_args()
    folder = SOURCES[args.source] if args.source else args.root.expanduser()
    root = folder.resolve()
    if (folder.is_symlink() or not root.is_dir() or root in
            {Path("/"),Path.home(),SKILLS} or not 1 <= args.n <= 30
            or not list(terms(args.query))):
        ap.error("검색어, 단일 자료 폴더, 결과 수(1~30)를 확인하세요.")
    cache = None if args.no_cache else Path.home()/".cache/rignore-skills-bm25"
    try:
        result = search(root,args.query,args.n,args.archive_only,cache)
    except (OSError,ValueError) as err:
        sys.exit(f"검색 실패 ({type(err).__name__}). 원본을 직접 확인하세요.")
    print(json.dumps(result,ensure_ascii=False,indent=2))


if __name__ == "__main__":
    main()
