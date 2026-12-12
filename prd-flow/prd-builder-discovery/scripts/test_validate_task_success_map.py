#!/usr/bin/env python3

from __future__ import annotations

import copy
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path


SCRIPT = Path(__file__).with_name("validate_task_success_map.py")
STAGES = [
    "entry_condition",
    "required_information",
    "decision",
    "action",
    "feedback",
    "outcome",
    "error_recovery",
]


def valid_payload() -> dict:
    requirements = []
    for index, stage in enumerate(STAGES, start=1):
        requirements.append(
            {
                "id": f"TSR-{index:03d}",
                "stage": stage,
                "statement": f"{stage} requirement",
                "applicability": "required",
                "delivery": "content" if stage == "required_information" else "interaction",
                "success_criterion": f"{stage} succeeds",
                "evidence": "confirmed PRD",
                "confidence": "confirmed",
            }
        )
    return {
        "version": 1,
        "tasks": [
            {
                "id": "TASK-001",
                "persona": "관리자",
                "goal": "프로젝트를 생성한다",
                "frequency": "recurring",
                "failure_possible": True,
                "requirements": requirements,
            }
        ],
    }


class ValidateTaskSuccessMapTest(unittest.TestCase):
    def run_validator(self, payload: dict) -> subprocess.CompletedProcess[str]:
        with tempfile.TemporaryDirectory() as temp_dir:
            path = Path(temp_dir) / "task-success-map.json"
            path.write_text(json.dumps(payload, ensure_ascii=False), encoding="utf-8")
            return subprocess.run(
                [sys.executable, str(SCRIPT), str(path)],
                text=True,
                capture_output=True,
                check=False,
            )

    def test_valid_contract_passes(self) -> None:
        result = self.run_validator(valid_payload())
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)

    def test_missing_stage_fails(self) -> None:
        payload = valid_payload()
        payload["tasks"][0]["requirements"] = payload["tasks"][0]["requirements"][:-1]
        result = self.run_validator(payload)
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("task-stage-missing", result.stdout)
        self.assertIn("task-recovery-required", result.stdout)

    def test_not_applicable_requires_rationale(self) -> None:
        payload = valid_payload()
        requirement = payload["tasks"][0]["requirements"][-1]
        requirement.clear()
        requirement.update(
            {
                "id": "TSR-007",
                "stage": "error_recovery",
                "applicability": "not_applicable",
            }
        )
        payload["tasks"][0]["failure_possible"] = False
        result = self.run_validator(payload)
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("not-applicable-rationale", result.stdout)

    def test_duplicate_requirement_id_fails(self) -> None:
        payload = copy.deepcopy(valid_payload())
        payload["tasks"][0]["requirements"][1]["id"] = "TSR-001"
        result = self.run_validator(payload)
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("requirement-duplicate-id", result.stdout)

    def test_identifier_format_is_enforced(self) -> None:
        payload = valid_payload()
        payload["tasks"][0]["id"] = "task-one"
        payload["tasks"][0]["requirements"][0]["id"] = "entry-one"
        result = self.run_validator(payload)
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("task-id-format", result.stdout)
        self.assertIn("requirement-id-format", result.stdout)


if __name__ == "__main__":
    unittest.main()
