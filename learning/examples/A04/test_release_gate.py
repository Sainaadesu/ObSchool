import unittest
from release_gate import gate, percentile


class ReleaseTests(unittest.TestCase):
    def test_ready_requires_evidence(self):
        evidence = {'tests':True, 'restore':True, 'permission':True,
                    'coverage':0.85, 'p95_ms':180, 'budget_ok':True}
        self.assertEqual(gate(evidence, 200), ())

    def test_missing_is_not_pass(self):
        reasons = gate({}, 200)
        self.assertIn('restore', reasons)
        self.assertIn('coverage', reasons)

    def test_mean_does_not_hide_tail(self):
        values = tuple([10] * 18 + [1000, 1000])
        self.assertEqual(percentile(values, 0.95), 1000)

    def test_bad_percentile(self):
        for bad in ((), None, '10', iter((10, 20))):
            with self.subTest(values=bad), self.assertRaises(ValueError):
                percentile(bad, .95)

    def test_bool_is_not_numeric_coverage(self):
        for bad in (True, float('inf'), float('nan')):
            with self.subTest(value=bad):
                self.assertIn('coverage', gate({'coverage':bad}, 200))
                self.assertIn('p95_ms', gate({'p95_ms':bad}, 200))

    def test_percentile_requires_real_finite_observations(self):
        for bad in (float('nan'), float('inf'), -1, True, '10'):
            with self.subTest(value=bad), self.assertRaises(ValueError):
                percentile((10, bad), .95)

    def test_fraction_is_numeric_and_bounded(self):
        for bad in (True, '0.95', float('nan'), float('inf'), 0, -1, 1.1):
            with self.subTest(fraction=bad), self.assertRaises(ValueError):
                percentile((10, 20), bad)

    def test_invalid_target_is_configuration_error(self):
        for bad in (True, '200', float('nan'), float('inf'), -1):
            with self.subTest(target=bad), self.assertRaises(ValueError):
                gate({'p95_ms':100}, bad)


if __name__ == '__main__':
    unittest.main()
