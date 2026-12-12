import unittest
from information import entropy, conditional_entropy, mutual_information, encode, decode, parity, majority

class InformationTests(unittest.TestCase):
    def test_entropy(self):
        self.assertAlmostEqual(entropy([.5,.25,.25,0]),1.5)
        self.assertEqual(entropy([1,0]),0)
        for p in [[],[.5],[-.1,1.1],[float('nan')],[float('inf')]]:
            with self.assertRaises(ValueError): entropy(p)
    def test_joint(self):
        table=[[.5,.25],[0,.25]]
        self.assertAlmostEqual(conditional_entropy(table),.5)
        self.assertAlmostEqual(mutual_information(table),.31127812445913283)
        self.assertAlmostEqual(mutual_information([[.25,.25],[.25,.25]]),0)
        self.assertEqual(conditional_entropy([[1,0],[0,0]]),0)
        for t in [[],[[.5],[.25,.25]],[[1.2,-.2]]]:
            with self.assertRaises(ValueError): conditional_entropy(t)
    def test_prefix_roundtrip(self):
        book={'A':'0','B':'10','C':'11'}
        for text in ['', 'AABC','CBAC']:
            self.assertEqual(decode(encode(text,book),book),text)
        for book2 in [{'A':'0','B':'01'}, {'A':''}, {'A':'2'}, {'A':'0','B':'0'},{}]:
            with self.assertRaises(ValueError): encode('A',book2)
        with self.assertRaises(ValueError): encode('X',book)
        with self.assertRaises(ValueError): decode('1',book)
        with self.assertRaises(ValueError): decode('2',book)
        with self.assertRaises(ValueError): decode('11',{'A':'0','B':'10'})
    def test_noise(self):
        self.assertEqual(parity('101'), '1010')
        self.assertEqual(majority('101'), '1')
        self.assertEqual(majority('001'), '0')
        for bits in ['x','', '11']:
            with self.assertRaises(ValueError): majority(bits)
        with self.assertRaises(ValueError): parity('x')

if __name__=='__main__': unittest.main()
