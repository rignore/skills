#!/usr/bin/env python3
"""Audit likely user-visible strings in JSX/TSX/HTML prototypes.

The scanner is intentionally conservative: deterministic leakage is a hard error,
while context-dependent wording is a warning for semantic review.
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from dataclasses import dataclass, asdict
from pathlib import Path
from typing import Iterable


SUPPORTED_SUFFIXES = {".html", ".htm", ".jsx", ".tsx", ".js", ".ts"}
VISIBLE_DECISIONS = {
    "VISIBLE_PRIMARY",
    "VISIBLE_CONDITIONAL",
    "VISIBLE_ON_DEMAND",
    "A11Y_ONLY",
}
NON_PRODUCTION_DECISIONS = {"INTERNAL_SPEC", "PROTOTYPE_ONLY", "DROP"}
CONTENT_DELIVERY = {"content", "mixed"}
IMPLEMENTATION_DELIVERY = {"interaction", "system", "mixed"}

HARD_PATTERNS = {
    "priority-marker": re.compile(r"(?<![A-Za-z0-9])P[0-2](?![A-Za-z0-9])"),
    "scope-marker": re.compile(r"(?<![A-Za-z0-9])V[1-9][0-9]*(?![A-Za-z0-9])"),
    "prd-anchor": re.compile(r"(?<![A-Za-z0-9])(FN|F|D|K|OQ|TC)-[0-9]+"),
    "internal-artifact": re.compile(
        r"(?<![A-Za-z0-9_])PRDs?(?![A-Za-z0-9_])|수용\s*기준|acceptance\s+criteria|\[개발\s*위임\]",
        re.IGNORECASE,
    ),
    "draft-marker": re.compile(r"TODO|TBD|\bmock\b|\bdummy\b|\{placeholder\}", re.IGNORECASE),
    "prototype-control": re.compile(r"프로토타입\s*시뮬레이터|prototype\s*simulator", re.IGNORECASE),
}

# Hard rules a content map may waive through `domain_terms`. Priority, scope and
# PRD-anchor markers are never user-task vocabulary.
ALLOWLISTABLE_RULES = {"internal-artifact", "draft-marker"}

WARNING_PATTERNS = {
    "system-perspective": re.compile(
        r"본\s*시스템|시스템에서|설정된\s*정책에\s*따라|처리\s*로직|데이터가\s*존재하지\s*않"
    ),
    "technical-jargon": re.compile(
        r"(?<![A-Za-z])(API|DB|schema|payload|endpoint|timeout|retry|backend|frontend)(?![A-Za-z])",
        re.IGNORECASE,
    ),
    "generic-error": re.compile(
        r"^(?:오류가\s*발생했습니다\.?\s*)?(?:다시\s*시도해주세요\.?)$|^문제가\s*발생했습니다\.?$"
    ),
    "internal-constraint-language": re.compile(r"제약\s*조건|요구사항에\s*따라|정책상"),
}

JSX_TEXT_RE = re.compile(r">\s*([^<>{}\n][^<>{}]*)\s*<")
VISIBLE_ATTR_RE = re.compile(
    r"\b(?:placeholder|title|aria-label|label|helperText|errorMessage|description|caption)\s*=\s*"
    r"(?:\{\s*)?([\"'])(.*?)\1(?:\s*\})?",
    re.DOTALL,
)

# JSX_TEXT_RE also matches JavaScript between an arrow/comparison '>' and the next
# JSX tag, e.g. "0 && (" or "d.type === 'contract').length; return (".
WORD_CHAR_RE = re.compile(r"[A-Za-z가-힣ㄱ-ㆎ]")
CODE_FRAGMENT_RE = re.compile(
    r"&&|\|\||===|!==|=>"
    r"|^[,:)?;]"
    r"|\);"
    r"|;\s*(?:return|const|let|var|if|else|for|while|switch)\b"
)


@dataclass(frozen=True)
class DomainTerm:
    term: str
    rules: frozenset[str]


@dataclass(frozen=True)
class Finding:
    severity: str
    rule: str
    file: str
    line: int
    text: str


def iter_source_files(targets: Iterable[Path]) -> Iterable[Path]:
    seen: set[Path] = set()
    for target in targets:
        if target.is_file() and target.suffix.lower() in SUPPORTED_SUFFIXES:
            resolved = target.resolve()
            if resolved not in seen:
                seen.add(resolved)
                yield target
        elif target.is_dir():
            for path in sorted(target.rglob("*")):
                if path.is_file() and path.suffix.lower() in SUPPORTED_SUFFIXES:
                    if any(part in {"node_modules", "dist", "build", ".git"} for part in path.parts):
                        continue
                    resolved = path.resolve()
                    if resolved not in seen:
                        seen.add(resolved)
                        yield path


PROTOTYPE_ONLY_MARKER_RE = re.compile(r"\s*/\*\s*data-prototype-only\s*\*/")


def is_prototype_only(source: str) -> bool:
    """Developer controls and mock data never ship, so they are not production copy."""
    return bool(PROTOTYPE_ONLY_MARKER_RE.match(source))


def is_code_fragment(text: str) -> bool:
    """True when a JSX text candidate is JavaScript, not copy."""
    return not WORD_CHAR_RE.search(text) or bool(CODE_FRAGMENT_RE.search(text))


def likely_visible_strings(source: str) -> list[tuple[str, int]]:
    candidates: list[tuple[str, int]] = []
    for pattern in (JSX_TEXT_RE, VISIBLE_ATTR_RE):
        for match in pattern.finditer(source):
            group = 1 if pattern is JSX_TEXT_RE else 2
            text = re.sub(r"\s+", " ", match.group(group)).strip()
            if not text or text in {"/", "-", "·"}:
                continue
            if pattern is JSX_TEXT_RE and is_code_fragment(text):
                continue
            line = source.count("\n", 0, match.start()) + 1
            candidates.append((text, line))
    return candidates


def normalize_term(text: str) -> str:
    return re.sub(r"\s+", "", text).casefold()


def hard_pattern_hits(text: str, domain_terms: list[DomainTerm]) -> list[str]:
    """Hard rules matched by text, ignoring matches that are allowlisted domain terms."""
    hits: list[str] = []
    for rule, pattern in HARD_PATTERNS.items():
        for match in pattern.finditer(text):
            matched = normalize_term(match.group(0))
            if not any(rule in term.rules and normalize_term(term.term) == matched for term in domain_terms):
                hits.append(rule)
                break
    return hits


def load_domain_terms(path: Path) -> tuple[list[DomainTerm], list[Finding]]:
    """Read the opt-in `domain_terms` allowlist; entries without a justification are ignored."""
    payload = json.loads(path.read_text(encoding="utf-8"))
    raw_terms = payload.get("domain_terms", []) if isinstance(payload, dict) else []
    terms: list[DomainTerm] = []
    findings: list[Finding] = []
    if not isinstance(raw_terms, list):
        return terms, [Finding("error", "domain-terms-format", str(path), 1, "domain_terms must be an array")]

    for index, entry in enumerate(raw_terms, start=1):
        location = f"{path}#domain-term-{index}"
        if not isinstance(entry, dict):
            findings.append(Finding("error", "domain-terms-format", location, 1, "entry must be an object"))
            continue
        term = entry.get("term")
        rules = entry.get("rules", ["internal-artifact"])
        missing = [
            field for field in ("term", "user_task", "justification")
            if not isinstance(entry.get(field), str) or not entry[field].strip()
        ]
        if missing:
            findings.append(
                Finding("error", "domain-term-justification-required", location, 1, f"{term}: missing {', '.join(missing)}")
            )
            continue
        if not isinstance(rules, list) or not rules or any(rule not in ALLOWLISTABLE_RULES for rule in rules):
            findings.append(Finding("error", "domain-term-rules", location, 1, f"{term}: {rules}"))
            continue
        if not any(HARD_PATTERNS[rule].fullmatch(term.strip()) for rule in rules):
            findings.append(Finding("error", "domain-term-no-match", location, 1, f"{term}: {rules}"))
            continue
        terms.append(DomainTerm(term.strip(), frozenset(rules)))
    return terms, findings


def scan_file(path: Path, domain_terms: list[DomainTerm] | None = None) -> list[Finding]:
    source = path.read_text(encoding="utf-8")
    findings: list[Finding] = []
    if is_prototype_only(source):
        return findings

    for text, line in likely_visible_strings(source):
        for rule in hard_pattern_hits(text, domain_terms or []):
            findings.append(Finding("error", rule, str(path), line, text))
        for rule, pattern in WARNING_PATTERNS.items():
            if pattern.search(text):
                findings.append(Finding("warning", rule, str(path), line, text))
    return findings


def load_content_items(path: Path) -> list[dict]:
    payload = json.loads(path.read_text(encoding="utf-8"))
    items = payload.get("items") if isinstance(payload, dict) else payload
    if not isinstance(items, list):
        raise ValueError("content map must be an array or an object with an items array")
    return items


def validate_content_map(
    path: Path, domain_terms: list[DomainTerm] | None = None
) -> tuple[list[Finding], set[str]]:
    findings: list[Finding] = []
    visible_copies: set[str] = set()
    items = load_content_items(path)
    ids: set[str] = set()

    for index, item in enumerate(items, start=1):
        location = f"{path}#item-{index}"
        if not isinstance(item, dict):
            findings.append(Finding("error", "content-map-item", location, 1, "item must be an object"))
            continue

        item_id = item.get("id")
        decision = item.get("decision")
        copy = item.get("copy")

        for required in ("id", "source_type", "decision"):
            if not item.get(required):
                findings.append(Finding("error", "content-map-required", location, 1, f"missing {required}"))

        if item_id in ids:
            findings.append(Finding("error", "content-map-duplicate-id", location, 1, str(item_id)))
        elif item_id:
            ids.add(str(item_id))

        if decision in VISIBLE_DECISIONS:
            if not isinstance(copy, str) or not copy.strip():
                findings.append(Finding("error", "visible-copy-required", location, 1, str(item_id)))
            else:
                normalized_copy = re.sub(r"\s+", " ", copy).strip()
                visible_copies.add(normalized_copy)
                for rule in hard_pattern_hits(normalized_copy, domain_terms or []):
                    findings.append(Finding("error", rule, location, 1, normalized_copy))
                for rule, pattern in WARNING_PATTERNS.items():
                    if pattern.search(normalized_copy):
                        findings.append(Finding("warning", rule, location, 1, normalized_copy))
            if decision != "A11Y_ONLY" and not item.get("user_task"):
                findings.append(Finding("error", "visible-user-task-required", location, 1, str(item_id)))
            if not item.get("destination"):
                findings.append(Finding("error", "visible-destination-required", location, 1, str(item_id)))
            if decision == "VISIBLE_CONDITIONAL" and not item.get("trigger"):
                findings.append(Finding("error", "conditional-trigger-required", location, 1, str(item_id)))
        elif decision in NON_PRODUCTION_DECISIONS:
            if isinstance(copy, str) and copy.strip():
                findings.append(Finding("error", "non-production-copy", location, 1, str(item_id)))
        else:
            findings.append(Finding("error", "content-map-decision", location, 1, str(decision)))

    return findings, visible_copies


def load_task_requirements(path: Path) -> dict[str, dict]:
    payload = json.loads(path.read_text(encoding="utf-8"))
    tasks = payload.get("tasks") if isinstance(payload, dict) else None
    if not isinstance(tasks, list):
        raise ValueError("task success map must contain a tasks array")

    requirements: dict[str, dict] = {}
    for task in tasks:
        if not isinstance(task, dict) or not isinstance(task.get("requirements"), list):
            raise ValueError("every task must contain a requirements array")
        task_id = task.get("id")
        if not isinstance(task_id, str) or not task_id:
            raise ValueError("every task must have an id")
        for requirement in task["requirements"]:
            if not isinstance(requirement, dict) or not requirement.get("id"):
                raise ValueError("every requirement must have an id")
            req_id = str(requirement["id"])
            if req_id in requirements:
                raise ValueError(f"duplicate task requirement id: {req_id}")
            requirements[req_id] = {**requirement, "task_id": task_id}
    return requirements


def collect_manifest_requirement_refs(value: object) -> set[str]:
    refs: set[str] = set()
    if isinstance(value, dict):
        raw_refs = value.get("requirement_refs")
        if isinstance(raw_refs, list):
            refs.update(str(item) for item in raw_refs if item)
        for child in value.values():
            refs.update(collect_manifest_requirement_refs(child))
    elif isinstance(value, list):
        for child in value:
            refs.update(collect_manifest_requirement_refs(child))
    return refs


def validate_task_coverage(
    task_map_path: Path,
    content_map_path: Path,
    manifest_path: Path | None,
) -> list[Finding]:
    findings: list[Finding] = []
    requirements = load_task_requirements(task_map_path)
    items = load_content_items(content_map_path)
    content_refs: set[str] = set()

    for index, item in enumerate(items, start=1):
        if not isinstance(item, dict) or item.get("decision") not in VISIBLE_DECISIONS:
            continue
        location = f"{content_map_path}#item-{index}"
        task_id = item.get("task_id")
        refs = item.get("requirement_refs")
        if not isinstance(task_id, str) or not task_id:
            findings.append(Finding("error", "content-task-id-required", location, 1, str(item.get("id"))))
        if not isinstance(refs, list) or not refs:
            findings.append(
                Finding("error", "content-requirement-refs-required", location, 1, str(item.get("id")))
            )
            continue
        for raw_ref in refs:
            ref = str(raw_ref)
            requirement = requirements.get(ref)
            if requirement is None:
                findings.append(Finding("error", "content-requirement-ref-unknown", location, 1, ref))
                continue
            if task_id and requirement["task_id"] != task_id:
                findings.append(Finding("error", "content-task-ref-mismatch", location, 1, ref))
            if requirement.get("delivery") not in CONTENT_DELIVERY:
                findings.append(Finding("error", "content-delivery-mismatch", location, 1, ref))
            content_refs.add(ref)

    for req_id, requirement in requirements.items():
        if requirement.get("applicability") != "required":
            continue
        if requirement.get("delivery") in CONTENT_DELIVERY and req_id not in content_refs:
            findings.append(
                Finding(
                    "error",
                    "task-content-requirement-unmapped",
                    str(task_map_path),
                    1,
                    f"{requirement['task_id']}:{req_id}",
                )
            )

    if manifest_path is not None:
        manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
        manifest_refs = collect_manifest_requirement_refs(manifest)
        for ref in sorted(manifest_refs):
            if ref not in requirements:
                findings.append(Finding("error", "manifest-requirement-ref-unknown", str(manifest_path), 1, ref))
        for req_id, requirement in requirements.items():
            if requirement.get("applicability") != "required":
                continue
            if requirement.get("delivery") in IMPLEMENTATION_DELIVERY and req_id not in manifest_refs:
                findings.append(
                    Finding(
                        "error",
                        "task-implementation-requirement-unmapped",
                        str(manifest_path),
                        1,
                        f"{requirement['task_id']}:{req_id}",
                    )
                )

    return findings


def coverage_findings(files: list[Path], approved: set[str]) -> list[Finding]:
    findings: list[Finding] = []
    for path in files:
        source = path.read_text(encoding="utf-8")
        if is_prototype_only(source):
            continue
        for text, line in likely_visible_strings(source):
            normalized = re.sub(r"\s+", " ", text).strip()
            if normalized not in approved:
                findings.append(Finding("error", "unmapped-visible-copy", str(path), line, normalized))
    return findings


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("targets", nargs="+", type=Path)
    parser.add_argument("--content-map", type=Path)
    parser.add_argument("--task-map", type=Path)
    parser.add_argument("--manifest", type=Path)
    parser.add_argument("--require-map-coverage", action="store_true")
    parser.add_argument("--strict", action="store_true", help="Treat warnings as failures")
    parser.add_argument("--json", action="store_true", dest="as_json")
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    files = list(iter_source_files(args.targets))
    findings: list[Finding] = []

    domain_terms: list[DomainTerm] = []
    if args.content_map:
        try:
            domain_terms, term_findings = load_domain_terms(args.content_map)
            findings.extend(term_findings)
        except (OSError, json.JSONDecodeError):
            pass  # reported below as content-map-read

    for path in files:
        findings.extend(scan_file(path, domain_terms))

    approved: set[str] = set()
    if args.content_map:
        try:
            map_findings, approved = validate_content_map(args.content_map, domain_terms)
            findings.extend(map_findings)
        except (OSError, ValueError, json.JSONDecodeError) as exc:
            findings.append(Finding("error", "content-map-read", str(args.content_map), 1, str(exc)))
    elif args.require_map_coverage:
        findings.append(Finding("error", "content-map-required", "<arguments>", 1, "--content-map is required"))

    if args.require_map_coverage and approved:
        findings.extend(coverage_findings(files, approved))

    if args.task_map and args.content_map:
        try:
            findings.extend(validate_task_coverage(args.task_map, args.content_map, args.manifest))
        except (OSError, ValueError, json.JSONDecodeError) as exc:
            findings.append(Finding("error", "task-coverage-read", str(args.task_map), 1, str(exc)))
    elif args.task_map and not args.content_map:
        findings.append(Finding("error", "task-coverage-content-map-required", "<arguments>", 1, "--content-map"))
    elif args.manifest and not args.task_map:
        findings.append(Finding("error", "task-map-required", "<arguments>", 1, "--task-map"))

    findings.sort(key=lambda item: (item.file, item.line, item.severity, item.rule))

    if args.as_json:
        print(json.dumps([asdict(item) for item in findings], ensure_ascii=False, indent=2))
    else:
        for item in findings:
            print(f"{item.severity.upper()} {item.file}:{item.line} [{item.rule}] {item.text}")
        errors = sum(item.severity == "error" for item in findings)
        warnings = sum(item.severity == "warning" for item in findings)
        skipped = [path for path in files if is_prototype_only(path.read_text(encoding="utf-8"))]
        for path in skipped:
            print(f"SKIPPED {path} [prototype-only]")
        print(f"Scanned {len(files)} files ({len(skipped)} prototype-only skipped): {errors} errors, {warnings} warnings")

    has_error = any(item.severity == "error" for item in findings)
    has_warning = any(item.severity == "warning" for item in findings)
    return 1 if has_error or (args.strict and has_warning) else 0


if __name__ == "__main__":
    sys.exit(main())
