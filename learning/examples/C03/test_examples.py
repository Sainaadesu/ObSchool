import unittest
from pathlib import Path
import subprocess
import sys
from counting import count_accepted
from graph import bfs, dfs
from structures import contains_sorted, duplicate_pairwise, duplicate_set, sum_recursive


class AlgorithmTests(unittest.TestCase):
    def test_count(self):
        self.assertEqual(count_accepted([59, 60, 100]), (2, 3))
        self.assertEqual(count_accepted([]), (0, 0))
        with self.assertRaises(ValueError):
            count_accepted([101])

    def test_search(self):
        self.assertTrue(contains_sorted([2, 4, 7], 4))
        for values, target in [([], 1), ([2, 4], 8), ([2], 1)]:
            self.assertFalse(contains_sorted(values, target))

    def test_duplicates(self):
        for values, expected in [([], False), (["a"], False), (["a", "a"], True), (["a", "b"], False)]:
            self.assertEqual(duplicate_pairwise(values), expected)
            self.assertEqual(duplicate_set(values), expected)

    def test_recursion(self):
        self.assertEqual(sum_recursive(()), 0)
        self.assertEqual(sum_recursive((2, 4, 7)), 13)

    def test_cycle_terminates(self):
        graph = {"A": ("B",), "B": ("A",), "C": ()}
        self.assertEqual(bfs(graph, "A"), ("A", "B"))
        self.assertEqual(dfs(graph, "A"), {"A", "B"})
        with self.assertRaises(ValueError):
            bfs(graph, "unknown")
        with self.assertRaises(ValueError):
            bfs({"A": ("missing",)}, "A")
        with self.assertRaises(ValueError):
            dfs(graph, "unknown")

    def test_diamond_has_no_repeated_or_unreachable_nodes(self):
        graph = {"A": ("B", "C"), "B": ("D",), "C": ("D",), "D": (), "E": ()}
        self.assertEqual(bfs(graph, "A"), ("A", "B", "C", "D"))
        self.assertEqual(dfs(graph, "A"), {"A", "B", "C", "D"})

    def test_cli_outputs_and_timing_labels(self):
        folder = Path(__file__).parent
        outputs = {}
        for name in ("counting.py", "structures.py", "graph.py"):
            result = subprocess.run([sys.executable, "-X", "utf8", str(folder / name)], capture_output=True, text=True, encoding="utf-8", check=True)
            outputs = {**outputs, name: result.stdout}
        self.assertIn("accepted=2; total=4; percent=50.0", outputs["counting.py"])
        self.assertIn("queue=эхний", outputs["structures.py"])
        self.assertIn("recursive_sum=13", outputs["structures.py"])
        self.assertIn("tasks=('read', 'clean', 'report')", outputs["graph.py"])
        for method in ("duplicate_pairwise", "duplicate_set"):
            self.assertRegex(outputs["graph.py"], method + r": \d+\.\d+s per 10 runs")


if __name__ == "__main__":
    unittest.main()
