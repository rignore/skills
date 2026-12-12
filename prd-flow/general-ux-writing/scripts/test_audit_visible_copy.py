#!/usr/bin/env python3

from __future__ import annotations

import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path


SCRIPT = Path(__file__).with_name("audit_visible_copy.py")


class AuditVisibleCopyTest(unittest.TestCase):
    def run_audit(
        self,
        source: str,
        items: list[dict],
        task_map: dict | None = None,
        manifest: dict | None = None,
        domain_terms: list[dict] | None = None,
    ) -> subprocess.CompletedProcess[str]:
        with tempfile.TemporaryDirectory() as temp_dir:
            root = Path(temp_dir)
            (root / "Screen.jsx").write_text(source, encoding="utf-8")
            content_map = root / "content-map.json"
            payload: dict = {"version": 1, "items": items}
            if domain_terms is not None:
                payload["domain_terms"] = domain_terms
            content_map.write_text(json.dumps(payload, ensure_ascii=False), encoding="utf-8")
            command = [
                sys.executable,
                str(SCRIPT),
                str(root),
                "--content-map",
                str(content_map),
                "--require-map-coverage",
            ]
            if task_map is not None:
                task_map_path = root / "task-success-map.json"
                task_map_path.write_text(json.dumps(task_map, ensure_ascii=False), encoding="utf-8")
                command.extend(["--task-map", str(task_map_path)])
            if manifest is not None:
                manifest_path = root / "manifest.json"
                manifest_path.write_text(json.dumps(manifest, ensure_ascii=False), encoding="utf-8")
                command.extend(["--manifest", str(manifest_path)])
            return subprocess.run(
                command,
                text=True,
                capture_output=True,
                check=False,
            )

    def task_map(self) -> dict:
        return {
            "version": 1,
            "tasks": [
                {
                    "id": "TASK-001",
                    "requirements": [
                        {
                            "id": "TSR-CONTENT",
                            "stage": "required_information",
                            "applicability": "required",
                            "delivery": "content",
                        },
                        {
                            "id": "TSR-ACTION",
                            "stage": "action",
                            "applicability": "required",
                            "delivery": "interaction",
                        },
                        {
                            "id": "TSR-FEEDBACK",
                            "stage": "feedback",
                            "applicability": "required",
                            "delivery": "mixed",
                        },
                    ],
                }
            ],
        }

    def test_approved_copy_passes(self) -> None:
        result = self.run_audit(
            '<button aria-label="프로젝트 삭제">삭제</button>',
            [
                {
                    "id": "C-001",
                    "source_type": "user_task",
                    "user_task": "프로젝트 삭제",
                    "decision": "VISIBLE_PRIMARY",
                    "destination": "button",
                    "copy": "삭제",
                },
                {
                    "id": "C-002",
                    "source_type": "user_task",
                    "decision": "A11Y_ONLY",
                    "destination": "aria-label",
                    "copy": "프로젝트 삭제",
                },
            ],
        )
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)

    def test_internal_marker_fails(self) -> None:
        result = self.run_audit(
            '<div><span>P0</span><p>V1 범위입니다</p></div>',
            [
                {
                    "id": "C-001",
                    "source_type": "acceptance_criteria",
                    "decision": "INTERNAL_SPEC",
                    "destination": "description",
                    "copy": None,
                }
            ],
        )
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("priority-marker", result.stdout)
        self.assertIn("scope-marker", result.stdout)

    def test_non_production_copy_fails_contract(self) -> None:
        result = self.run_audit(
            "export default function Screen() { return null; }",
            [
                {
                    "id": "C-001",
                    "source_type": "prototype_control",
                    "decision": "PROTOTYPE_ONLY",
                    "destination": "dev-panel",
                    "copy": "시나리오 실행",
                }
            ],
        )
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("non-production-copy", result.stdout)

    def test_prototype_only_file_is_excluded_from_visible_coverage(self) -> None:
        result = self.run_audit(
            '/* data-prototype-only */\n<div data-prototype-only="true">프로토타입 시뮬레이터</div>',
            [
                {
                    "id": "C-001",
                    "source_type": "prototype_control",
                    "decision": "PROTOTYPE_ONLY",
                    "destination": "dev-panel",
                    "copy": None,
                }
            ],
        )
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)

    def test_visible_map_copy_is_scanned_for_internal_markers(self) -> None:
        result = self.run_audit(
            '<span>V1 범위</span>',
            [
                {
                    "id": "C-001",
                    "source_type": "acceptance_criteria",
                    "user_task": "범위 확인",
                    "decision": "VISIBLE_PRIMARY",
                    "destination": "badge",
                    "copy": "V1 범위",
                }
            ],
        )
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("scope-marker", result.stdout)

    def test_task_content_and_implementation_coverage_passes(self) -> None:
        result = self.run_audit(
            '<p>삭제할 프로젝트를 확인하세요.</p><button>삭제</button>',
            [
                {
                    "id": "C-001",
                    "source_type": "user_task",
                    "user_task": "삭제 대상 확인",
                    "decision": "VISIBLE_PRIMARY",
                    "destination": "body",
                    "copy": "삭제할 프로젝트를 확인하세요.",
                    "task_id": "TASK-001",
                    "requirement_refs": ["TSR-CONTENT"],
                },
                {
                    "id": "C-002",
                    "source_type": "user_task",
                    "user_task": "프로젝트 삭제",
                    "decision": "VISIBLE_PRIMARY",
                    "destination": "button",
                    "copy": "삭제",
                    "task_id": "TASK-001",
                    "requirement_refs": ["TSR-FEEDBACK"],
                },
            ],
            self.task_map(),
            {
                "screens": [
                    {
                        "id": "screen-01",
                        "requirement_refs": ["TSR-ACTION", "TSR-FEEDBACK"],
                    }
                ]
            },
        )
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)

    def test_missing_task_content_requirement_fails(self) -> None:
        result = self.run_audit(
            '<button>삭제</button>',
            [
                {
                    "id": "C-001",
                    "source_type": "user_task",
                    "user_task": "프로젝트 삭제",
                    "decision": "VISIBLE_PRIMARY",
                    "destination": "button",
                    "copy": "삭제",
                    "task_id": "TASK-001",
                    "requirement_refs": ["TSR-FEEDBACK"],
                }
            ],
            self.task_map(),
        )
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("task-content-requirement-unmapped", result.stdout)

    def test_missing_manifest_requirement_fails(self) -> None:
        result = self.run_audit(
            '<p>삭제할 프로젝트를 확인하세요.</p><button>삭제</button>',
            [
                {
                    "id": "C-001",
                    "source_type": "user_task",
                    "user_task": "삭제 대상 확인",
                    "decision": "VISIBLE_PRIMARY",
                    "destination": "body",
                    "copy": "삭제할 프로젝트를 확인하세요.",
                    "task_id": "TASK-001",
                    "requirement_refs": ["TSR-CONTENT"],
                },
                {
                    "id": "C-002",
                    "source_type": "user_task",
                    "user_task": "프로젝트 삭제",
                    "decision": "VISIBLE_PRIMARY",
                    "destination": "button",
                    "copy": "삭제",
                    "task_id": "TASK-001",
                    "requirement_refs": ["TSR-FEEDBACK"],
                },
            ],
            self.task_map(),
            {"screens": [{"id": "screen-01", "requirement_refs": []}]},
        )
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("task-implementation-requirement-unmapped", result.stdout)

    def test_content_cannot_reference_interaction_only_requirement(self) -> None:
        result = self.run_audit(
            '<button>삭제</button>',
            [
                {
                    "id": "C-001",
                    "source_type": "user_task",
                    "user_task": "프로젝트 삭제",
                    "decision": "VISIBLE_PRIMARY",
                    "destination": "button",
                    "copy": "삭제",
                    "task_id": "TASK-001",
                    "requirement_refs": ["TSR-ACTION"],
                }
            ],
            self.task_map(),
        )
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("content-delivery-mismatch", result.stdout)

    def label_item(self, copy: str, item_id: str = "C-001") -> dict:
        return {
            "id": item_id,
            "source_type": "user_task",
            "user_task": "문서 확인",
            "decision": "VISIBLE_PRIMARY",
            "destination": "body",
            "copy": copy,
        }

    def prd_term(self) -> dict:
        return {
            "term": "PRD",
            "rules": ["internal-artifact"],
            "user_task": "PM이 티켓의 근거 PRD를 연다",
            "justification": "대상 사용자인 PM·개발자가 PRD를 문서 이름으로 쓴다",
        }

    def test_arrow_function_fragment_is_not_visible_copy(self) -> None:
        result = self.run_audit(
            "const n = docs.filter((d) => d.type === 'contract').length; return (<p>계약</p>);",
            [self.label_item("계약")],
        )
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertNotIn("unmapped-visible-copy", result.stdout)

    def test_comparison_fragment_is_not_visible_copy(self) -> None:
        result = self.run_audit(
            "{items.length > 0 && (<ul><li>항목</li></ul>)}\n{ok ? (<b>항목</b>) : (<i>항목</i>)}",
            [self.label_item("항목")],
        )
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertNotIn("unmapped-visible-copy", result.stdout)

    def test_code_fragment_identifiers_skip_hard_patterns(self) -> None:
        result = self.run_audit(
            "docs.map((d) => isPrd(d) && (<p>계약</p>))\n{prdList.length > 0 && isPRD(doc) && (<p>계약</p>)}",
            [self.label_item("계약")],
        )
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertNotIn("internal-artifact", result.stdout)

    def test_unmapped_korean_label_still_fails(self) -> None:
        result = self.run_audit(
            "{items.length > 0 && (<p>계약</p>)}<p>저장했습니다</p>",
            [self.label_item("계약")],
        )
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("[unmapped-visible-copy] 저장했습니다", result.stdout)

    def test_unmapped_english_label_still_fails(self) -> None:
        result = self.run_audit("<span>PR</span><p>계약</p>", [self.label_item("계약")])
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("[unmapped-visible-copy] PR", result.stdout)

    def test_allowlisted_prd_passes(self) -> None:
        result = self.run_audit(
            "<h2>PRD 문서</h2>",
            [self.label_item("PRD 문서")],
            domain_terms=[self.prd_term()],
        )
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)

    def test_non_allowlisted_prd_fails(self) -> None:
        result = self.run_audit("<h2>PRD 문서</h2>", [self.label_item("PRD 문서")])
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("internal-artifact", result.stdout)

    def test_allowlist_covers_only_the_listed_term(self) -> None:
        result = self.run_audit(
            "<h2>PRD 수용 기준</h2>",
            [self.label_item("PRD 수용 기준")],
            domain_terms=[self.prd_term()],
        )
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("[internal-artifact] PRD 수용 기준", result.stdout)

    def test_allowlist_without_justification_is_rejected(self) -> None:
        term = self.prd_term()
        del term["justification"]
        result = self.run_audit(
            "<h2>PRD 문서</h2>",
            [self.label_item("PRD 문서")],
            domain_terms=[term],
        )
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("domain-term-justification-required", result.stdout)
        self.assertIn("[internal-artifact] PRD 문서", result.stdout)

    def test_allowlist_cannot_waive_priority_marker(self) -> None:
        term = {**self.prd_term(), "term": "P0", "rules": ["priority-marker"]}
        result = self.run_audit("<span>P0</span>", [self.label_item("P0")], domain_terms=[term])
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("domain-term-rules", result.stdout)
        self.assertIn("[priority-marker] P0", result.stdout)

    MOCK_DOC = "export const DOC = `<td>OQ-1</td><td>결제 API</td>`;"

    def test_prototype_only_file_skips_leakage_rules(self) -> None:
        result = self.run_audit("/* data-prototype-only */\n" + self.MOCK_DOC, [self.label_item("계약")])
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertNotIn("prd-anchor", result.stdout)
        self.assertNotIn("technical-jargon", result.stdout)
        self.assertIn("[prototype-only]", result.stdout)

    def test_unmarked_mock_data_is_still_scanned(self) -> None:
        result = self.run_audit(self.MOCK_DOC, [self.label_item("계약")])
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("[prd-anchor] OQ-1", result.stdout)

    def test_marker_below_first_line_does_not_exempt(self) -> None:
        result = self.run_audit(self.MOCK_DOC + "\n/* data-prototype-only */", [self.label_item("계약")])
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("[prd-anchor] OQ-1", result.stdout)


class CodeFragmentHeuristicTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        sys.path.insert(0, str(SCRIPT.parent))
        import audit_visible_copy

        cls.module = audit_visible_copy

    def test_code_fragments(self) -> None:
        for text in (
            "0 && (",
            ") : (",
            "; return (",
            "d.type === 'contract').length; return (",
            ", refs.agent && docExists(ctx, repo, refs.agent) &&",
            "n + r.f.missing.length, 0); return (",
            ": e.type === 'done' ?",
            "(.*)",
        ):
            with self.subTest(text=text):
                self.assertTrue(self.module.is_code_fragment(text))

    def test_copy_is_not_code(self) -> None:
        for text in ("PR", "수용 기준", "저장했습니다", "이 저장소에는 PRD 문서가 없습니다", "3개 중 2개 완료"):
            with self.subTest(text=text):
                self.assertFalse(self.module.is_code_fragment(text))

    def test_prd_pattern_ignores_identifiers(self) -> None:
        for text in ("isPrd", "notionPrd", "prdCount", "PRD_PATH"):
            with self.subTest(text=text):
                self.assertEqual(self.module.hard_pattern_hits(text, []), [])
        for text in ("PRD", "PRDs", "PRD를 엽니다", "Notion PRD"):
            with self.subTest(text=text):
                self.assertIn("internal-artifact", self.module.hard_pattern_hits(text, []))


if __name__ == "__main__":
    unittest.main()
