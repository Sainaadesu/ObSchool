import unittest
from search_eval import Document, search, answer, grade, assert_split_ids


DOCS = (Document('p1','public','Номын сан 09:00 нээнэ.'),
        Document('a1','alice','Ажилтны цалин 900000.'),
        Document('b1','bob','Ажилтны цалин 800000.'))


class SearchTests(unittest.TestCase):
    def test_keyword_order_and_no_match(self):
        self.assertEqual(search('номын сан', 'alice', DOCS)[0].id, 'p1')
        self.assertEqual(search('сарны чулуу', 'alice', DOCS), ())

    def test_access_filter_before_rank(self):
        self.assertEqual(tuple(d.id for d in search('цалин', 'alice', DOCS)), ('a1',))

    def test_source_and_abstention(self):
        result = answer('номын сан', 'alice', DOCS)
        self.assertEqual(result['source_ids'], ('p1',))
        self.assertEqual(result['retrieved_ids'], ('p1',))
        self.assertEqual(answer('чулуу', 'alice', DOCS)['status'], 'abstain')

    def test_grade_separates_relevance_grounding_leakage(self):
        case = {'relevant_ids':['p1'], 'allowed_ids':['p1'], 'must_abstain':False}
        report = grade(case, {'status':'answer','source_ids':('p1',),
                              'text':'Зохиосон хариу'}, DOCS)
        self.assertEqual(report['retrieval_recall'], 1.0)
        self.assertFalse(report['grounded_exact'])
        self.assertFalse(report['access_leak'])
        leak = grade(case, {'status':'answer','source_ids':('b1',),
                            'text':'Ажилтны цалин 800000.'}, DOCS)
        self.assertTrue(leak['access_leak'])

    def test_split_overlap_rejected(self):
        self.assertTrue(assert_split_ids({'dev':['d1'], 'heldout':['h1'], 'regression':['r1']}))
        with self.assertRaises(ValueError):
            assert_split_ids({'dev':['x'], 'heldout':['x'], 'regression':[]})

    def test_empty_query_and_unknown_user(self):
        self.assertEqual(search('', 'stranger', DOCS), ())
        self.assertEqual(search('цалин', 'stranger', DOCS), ())


if __name__ == '__main__':
    unittest.main()
