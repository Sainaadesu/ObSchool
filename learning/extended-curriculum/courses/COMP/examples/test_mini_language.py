import unittest
from mini_language import Node, lex, parse, evaluate, generate, execute, fold

class PipelineTests(unittest.TestCase):
    def test_pipeline_and_precedence(self):
        for text, expected in [('2+3*4',14),('(2+3)*4',20),('a*2+1',9),('0',0)]:
            tree=parse(text)
            self.assertEqual(evaluate(tree,{'a':4}),expected)
            self.assertEqual(execute(generate(tree),{'a':4}),expected)
            self.assertEqual(evaluate(fold(tree),{'a':4}),expected)
    def test_positions_comments(self):
        self.assertEqual(lex('# төлбөр\nfee + 12')[0],('name','fee',2,1))
        with self.assertRaisesRegex(ValueError,'2:10'): lex('# тайлбар\nfee + 12 @')
    def test_invalid_syntax(self):
        for text in ['', '2 3', '(2+3','2+)','2@','true+1']:
            with self.subTest(text=text),self.assertRaises((ValueError,NameError)): evaluate(parse(text),{})
    def test_types_and_environment(self):
        env={'a':4}
        self.assertEqual(evaluate(parse('a+a'),env),8)
        self.assertEqual(env,{'a':4})
        with self.assertRaises(TypeError): evaluate(parse('a+1'),{'a':True})
        with self.assertRaises(NameError): execute(generate(parse('missing')), {})
    def test_invalid_ir(self):
        for code in [[],[('ADD',None)],[('PUSH',1),('PUSH',2)],[('BAD',None)]]:
            with self.assertRaises(ValueError): execute(code,{})
    def test_folding_preserves_input(self):
        tree=parse('(2+3)*a')
        changed=fold(tree)
        self.assertNotEqual(tree,changed)
        self.assertEqual(evaluate(changed,{'a':6}),30)
        self.assertEqual(tree.kind,'*')
    def test_invalid_node_rejected(self):
        node=Node('unknown',left=Node('int',2),right=Node('int',3))
        for operation in [lambda:evaluate(node,{}),lambda:generate(node),lambda:fold(node)]:
            with self.assertRaises(ValueError): operation()

if __name__=='__main__': unittest.main()
