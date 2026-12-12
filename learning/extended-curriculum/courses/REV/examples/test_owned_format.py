import unittest
from owned_format import pack, parse, frames

class FormatTests(unittest.TestCase):
    def test_roundtrip_and_readonly(self):
        for text in ['', 'A','ӨҮОУ','ном']:
            raw=pack(text); before=bytes(raw)
            self.assertEqual(parse(raw),text)
            self.assertEqual(raw,before)
        self.assertEqual(pack('Ө').hex(),'010200d3a8')
    def test_malformed(self):
        for raw in [b'',b'\x01',b'\x02\x00\x00',b'\x01\x03\x00A',b'\x01\x01\x00\xff',b'\x01\x00\x00x',b'\x01\xff\xff']:
            with self.subTest(raw=raw),self.assertRaises(ValueError): parse(raw)
        with self.assertRaises(ValueError): pack('a'*4097)
        with self.assertRaises(TypeError): pack(3)
    def test_stream(self):
        data=pack('A')+pack('Ө')
        self.assertEqual(frames([bytes([b]) for b in data]),('A','Ө'))
        self.assertEqual(frames([data]),('A','Ө'))
        self.assertEqual(frames([]),())
        for parts in [[data[:-1]], [b'\x02\x00\x00'],[b'\x01\xff\xff']]:
            with self.assertRaises(ValueError): frames(parts)

if __name__=='__main__': unittest.main()
