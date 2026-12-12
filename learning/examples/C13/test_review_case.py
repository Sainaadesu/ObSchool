import unittest
from review_case import check_acceptance


class AcceptanceTests(unittest.TestCase):
    def test_observable_criterion(self):
        row = {'actor':'member', 'given':'own active loan', 'when':'renew once',
               'then':'due date increases by 7 days', 'failure':'other member gets 403'}
        self.assertEqual(check_acceptance(row), ())

    def test_missing_failure_is_visible(self):
        self.assertIn('failure', check_acceptance({'actor':'member'}))

    def test_whitespace_and_wrong_type(self):
        self.assertIn('actor', check_acceptance({'actor':' '}))
        with self.assertRaises(TypeError):
            check_acceptance([])


if __name__ == '__main__':
    unittest.main()
