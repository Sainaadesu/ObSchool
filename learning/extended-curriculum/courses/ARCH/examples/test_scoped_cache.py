import unittest
from scoped_cache import get_note, capacity

class ArchitectureTests(unittest.TestCase):
    def test_cache_permission_every_time(self):
        notes={7:('A','private')};cache={}
        value,cache=get_note(notes,cache,'A',7,0,10)
        self.assertEqual(value,'private')
        self.assertEqual(get_note(notes,cache,'A',7,1,10)[0],'private')
        with self.assertRaises(PermissionError): get_note(notes,cache,'B',7,1,10)
        with self.assertRaises(PermissionError): get_note({},cache,'A',7,1,10)
        changed={7:('A','new')}
        self.assertEqual(get_note(changed,cache,'A',7,20,10)[0],'new')
        self.assertEqual(notes,{7:('A','private')})
    def test_capacity_validation(self):
        self.assertEqual(capacity(20,.1),2)
        for a,b in [(-1,1),(1,-1),(float('nan'),1)]:
            with self.assertRaises(ValueError): capacity(a,b)
        with self.assertRaises(ValueError): get_note({7:('A','x')},{},'A',7,0,-1)

if __name__=='__main__': unittest.main()
