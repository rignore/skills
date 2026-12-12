from pathlib import Path
import tempfile
import sys
import unittest

sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from skill_search import search, SOURCES


class TestSearch(unittest.TestCase):
    def setUp(self):
        d = tempfile.TemporaryDirectory()
        self.addCleanup(d.cleanup)
        self.root = Path(d.name)/"project"
        self.root.mkdir()
        self.cache = self.root.parent/"cache"
        self.p = self.root/"a.md"
        self.p.write_text("# 권한\n\n제품 요구사항 문서 매니저는 탐지 시나리오를 조회한다.\n")

    def find(self,q,old=False):
        return search(self.root,q,archived=old,cache=self.cache)

    def test_korean(self):
        for query in ["매니저", "PRD", "제품요구사항문서", "탐지시나리오", "시나리오를"]:
            hit = self.find(query)["hits"][0]
            self.assertEqual((hit["start"],hit["end"]),(3,3))
        self.assertFalse(self.find("급여명세서")["hits"])

    def test_changed_and_deleted(self):
        self.assertEqual(self.find("PRD")["reindexed"],1)
        self.assertEqual(self.find("PRD")["reindexed"],0)
        self.p.write_text("새로운 내용")
        self.assertFalse(self.find("PRD")["hits"])
        self.p.unlink()
        self.assertEqual(self.find("PRD")["removed"],1)

    def test_isolation(self):
        outside = self.root.parent/"other.md"
        outside.write_text("외부자료")
        (self.root/"other.md").symlink_to(outside)
        for folder in [".git","node_modules","아카이브","backup-2026"]:
            d = self.root/folder
            d.mkdir()
            (d/"past.md").write_text("외부자료")
        self.assertFalse(self.find("외부자료")["hits"])
        self.assertEqual(len(self.find("외부자료",True)["hits"]),2)
        self.assertFalse(self.find("PRD",True)["hits"])

    def test_no_plaintext(self):
        self.p.write_text("비밀번호 변경 안내")
        self.assertNotIn("비밀번호",self.find("비밀번호")["hits"][0]["text"])
        self.assertNotIn("비밀번호",next(self.cache.glob("*.json")).read_text())

    def test_identifier(self):
        self.p.write_text("REQ-27\n\nREQ-270")
        self.assertEqual(len(self.find("REQ-27")["hits"]),1)

    def test_sources(self):
        for folder in SOURCES.values():
            self.assertTrue(folder.is_dir(),folder)


if __name__ == "__main__":
    unittest.main()
