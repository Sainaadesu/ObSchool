import unittest
from booking import State, reserve, cache_key, interleaving, report_counts


class BookingTests(unittest.TestCase):
    def test_one_seat_sequential_and_repeat(self):
        initial = State(1)
        first, receipt = reserve(initial, 'u1', 'k1')
        second, repeat = reserve(first, 'u1', 'k1')
        self.assertEqual(initial.remaining, 1)
        self.assertEqual(first.remaining, 0)
        self.assertEqual(receipt, repeat)
        self.assertEqual(first, second)
        self.assertEqual(reserve(first, 'u2', 'k2')[1], 'sold-out')

    def test_key_payload_conflict(self):
        state, _ = reserve(State(1), 'u1', 'k')
        with self.assertRaises(ValueError):
            reserve(state, 'u2', 'k')

    def test_bad_boundary(self):
        for user, key in (('', 'k'), ('u', ''), ('u', 'x' * 65), (None,'k'),
                          ('u',12), (' ', 'k'), ('u',' '), ('x' * 65,'k')):
            with self.assertRaises(ValueError):
                reserve(State(1), user, key)
        for remaining in (-1, 1.5, True):
            with self.assertRaises(ValueError):
                reserve(State(remaining), 'u', 'k')

    def test_bad_schedule_exposes_two_confirmations(self):
        self.assertEqual(interleaving(), (0, 2))

    def test_cache_isolates_tenant_version_and_query(self):
        keys = {cache_key('a', 1, 'open'), cache_key('b', 1, 'open'),
                cache_key('a', 2, 'open'), cache_key('a', 1, 'all')}
        self.assertEqual(len(keys), 4)

    def test_indexed_summary_equals_scan(self):
        rows = (('a', 2), ('b', 3), ('a', 5))
        scan, grouped, scans, groups = report_counts(rows, ('a','b','a'))
        self.assertEqual(scan, grouped)
        self.assertEqual(scans, 9)
        self.assertEqual(groups, 6)


if __name__ == '__main__':
    unittest.main()
