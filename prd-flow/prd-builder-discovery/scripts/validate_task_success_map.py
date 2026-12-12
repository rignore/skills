#!/usr/bin/env python3
"""Validate the canonical task-success-map.json contract."""

from __future__ import annotations

import argparse
import json
import re
import sys
from dataclasses import asdict, dataclass
from pathlib import Path


STAGES = {
    "entry_condition",
    "required_information",
    "decision",
    "action",
    "feedback",
    "outcome",
    "error_recovery",
}
APPLICABILITY = {"required", "not_applicable"}
DELIVERY = {"content", "interaction", "system", "mixed"}
CONFIDENCE = {"confirmed", "assumption", "unknown"}
FREQUENCY = {"daily", "recurring", "ad_hoc", "one_time", "unknown"}
TASK_ID_RE = re.compile(r"^TASK-[0-9]+$")
REQUIREMENT_ID_RE = re.compile(r"^TSR-[0-9]+$")


@dataclass(frozen=True)
class Finding:
    rule: str
    location: str
    detail: str


def validate(path: Path) -> list[Finding]:
    try:
        payload = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        return [Finding("task-map-read", str(path), str(exc))]

    findings: list[Finding] = []
    if not isinstance(payload, dict) or payload.get("version") != 1:
        findings.append(Finding("task-map-version", str(path), "version must be 1"))
    tasks = payload.get("tasks") if isinstance(payload, dict) else None
    if not isinstance(tasks, list) or not tasks:
        findings.append(Finding("task-map-tasks", str(path), "tasks must be a non-empty array"))
        return findings

    task_ids: set[str] = set()
    requirement_ids: set[str] = set()

    for task_index, task in enumerate(tasks, start=1):
        task_location = f"{path}#task-{task_index}"
        if not isinstance(task, dict):
            findings.append(Finding("task-object", task_location, "task must be an object"))
            continue

        for field in ("id", "persona", "goal", "frequency", "failure_possible"):
            if field not in task or task.get(field) in (None, ""):
                findings.append(Finding("task-required", task_location, f"missing {field}"))

        task_id = task.get("id")
        if task_id in task_ids:
            findings.append(Finding("task-duplicate-id", task_location, str(task_id)))
        elif isinstance(task_id, str):
            task_ids.add(task_id)
            if not TASK_ID_RE.fullmatch(task_id):
                findings.append(Finding("task-id-format", task_location, task_id))

        if task.get("frequency") not in FREQUENCY:
            findings.append(Finding("task-frequency", task_location, str(task.get("frequency"))))
        if not isinstance(task.get("failure_possible"), bool):
            findings.append(Finding("task-failure-possible", task_location, "must be boolean"))

        requirements = task.get("requirements")
        if not isinstance(requirements, list) or not requirements:
            findings.append(Finding("task-requirements", task_location, "requirements must be non-empty"))
            continue

        represented_stages: set[str] = set()
        required_recovery = False
        for req_index, requirement in enumerate(requirements, start=1):
            location = f"{task_location}/requirement-{req_index}"
            if not isinstance(requirement, dict):
                findings.append(Finding("requirement-object", location, "must be an object"))
                continue

            req_id = requirement.get("id")
            stage = requirement.get("stage")
            applicability = requirement.get("applicability")
            for field in ("id", "stage", "applicability"):
                if not requirement.get(field):
                    findings.append(Finding("requirement-required", location, f"missing {field}"))

            if req_id in requirement_ids:
                findings.append(Finding("requirement-duplicate-id", location, str(req_id)))
            elif isinstance(req_id, str):
                requirement_ids.add(req_id)
                if not REQUIREMENT_ID_RE.fullmatch(req_id):
                    findings.append(Finding("requirement-id-format", location, req_id))

            if stage not in STAGES:
                findings.append(Finding("requirement-stage", location, str(stage)))
            else:
                represented_stages.add(stage)
            if applicability not in APPLICABILITY:
                findings.append(Finding("requirement-applicability", location, str(applicability)))
                continue

            if applicability == "required":
                for field in ("statement", "delivery", "success_criterion", "evidence", "confidence"):
                    if not requirement.get(field):
                        findings.append(Finding("required-requirement-field", location, f"missing {field}"))
                if requirement.get("delivery") not in DELIVERY:
                    findings.append(Finding("requirement-delivery", location, str(requirement.get("delivery"))))
                if requirement.get("confidence") not in CONFIDENCE:
                    findings.append(Finding("requirement-confidence", location, str(requirement.get("confidence"))))
                if stage == "error_recovery":
                    required_recovery = True
            elif not requirement.get("rationale"):
                findings.append(Finding("not-applicable-rationale", location, "rationale is required"))

        for missing_stage in sorted(STAGES - represented_stages):
            findings.append(Finding("task-stage-missing", task_location, missing_stage))
        if task.get("failure_possible") is True and not required_recovery:
            findings.append(
                Finding("task-recovery-required", task_location, "failure_possible task needs required error_recovery")
            )

    return findings


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("task_map", type=Path)
    parser.add_argument("--json", action="store_true", dest="as_json")
    args = parser.parse_args()
    findings = validate(args.task_map)
    if args.as_json:
        print(json.dumps([asdict(item) for item in findings], ensure_ascii=False, indent=2))
    else:
        for item in findings:
            print(f"ERROR {item.location} [{item.rule}] {item.detail}")
        print(f"Validated {args.task_map}: {len(findings)} errors")
    return 1 if findings else 0


if __name__ == "__main__":
    sys.exit(main())
