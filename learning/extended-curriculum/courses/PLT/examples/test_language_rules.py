import unittest
from language_rules import Closure, apply, infer, step, run, substitute

class RuleTests(unittest.TestCase):
    def test_closure_scope(self):
        f=Closure('y',('add',('name','x'),('name','y')),{'x':2})
        self.assertEqual(apply(f,4,{'x':9}),6)
        self.assertEqual(apply(f,4,{'x':9},dynamic=True),13)
        self.assertEqual(f.environment,{'x':2})
    def test_closure_snapshot_is_immutable(self):
        original={'x':2}
        f=Closure('y',('add',('name','x'),('name','y')),original)
        original['x']=9
        self.assertEqual(apply(f,4,{}),6)
        with self.assertRaises(TypeError): f.environment['x']=8
    def test_types(self):
        self.assertEqual(infer(('if',('bool',True),('num',1),('num',2)),{}),'Number')
        for ast in [('add',('bool',True),('num',2)),('if',('num',0),('num',1),('num',2)),('if',('bool',True),('num',1),('bool',False)),('name','missing')]:
            with self.assertRaises((TypeError,NameError)): infer(ast,{})
    def test_small_step(self):
        self.assertEqual(run(('add',('num',2),('add',('num',3),('num',4)))),('num',9))
        self.assertEqual(run(('if',('bool',False),('loop',),('num',5))),('num',5))
        with self.assertRaises(TimeoutError): run(('loop',),3)
        with self.assertRaises(TypeError): step(('add',('bool',True),('num',1)))
        self.assertEqual(infer(('name','n'),{'n':'Number'}),'Number')
    def test_rule_boundaries(self):
        with self.assertRaises(TypeError): infer(('unknown',),{})
        with self.assertRaises(NameError): substitute(('name','missing'),{})
        with self.assertRaises(TypeError): step(('unknown',))
        with self.assertRaises(TypeError): step(('if',('num',1),('num',2),('num',3)))
        nested=('if',('if',('bool',True),('bool',False),('bool',True)),('num',7),('num',9))
        self.assertEqual(run(nested),('num',9))
        self.assertEqual(substitute(('loop',),{}),('loop',))

if __name__=='__main__': unittest.main()
