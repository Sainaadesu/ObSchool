import unittest
from parallel_words import chunks, count_words, merge, parallel_count

class ParallelTests(unittest.TestCase):
    def test_partition(self):
        self.assertEqual(chunks((1,2,3,4,5),2),((1,2),(3,4),(5,)))
        self.assertEqual(chunks((),2),())
        for size in [0,-1,True]:
            with self.assertRaises(ValueError): chunks((1,),size)
    def test_serial_merge(self):
        self.assertEqual(count_words(('ном ном','AI')),{'ном':2,'AI':1})
        self.assertEqual(merge(({'a':2},{'a':1,'b':1})),{'a':3,'b':1})
        self.assertEqual(merge(()),{})
        with self.assertRaises(TypeError): count_words((None,))
    def test_real_processes_and_failure(self):
        texts=('ном ном','AI ном','','Ө Ү')
        self.assertEqual(parallel_count(texts,2,2),count_words(texts))
        self.assertEqual(parallel_count((),2,1),{})
        with self.assertRaises(TypeError): parallel_count((None,),1,1)
        self.assertEqual(parallel_count(('again',),1,1),{'again':1})
        for workers in [0,True,5]:
            with self.assertRaises(ValueError): parallel_count(('a',),workers,1)

if __name__=='__main__': unittest.main()
