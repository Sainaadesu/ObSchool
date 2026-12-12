"""Explicit toy-language rules; tuples are ASTs, not executable host code."""
from dataclasses import dataclass
from types import MappingProxyType

@dataclass(frozen=True)
class Closure:
    parameter: str
    body: tuple
    environment: dict

    def __post_init__(self):
        object.__setattr__(self, 'environment', MappingProxyType(dict(self.environment)))

def value(ast):
    return ast[0] in ('num', 'bool')

def infer(ast, environment):
    tag = ast[0]
    if tag == 'num':
        return 'Number'
    if tag == 'bool':
        return 'Bool'
    if tag == 'name':
        if ast[1] not in environment:
            raise NameError(ast[1])
        return environment[ast[1]]
    if tag == 'add':
        if infer(ast[1], environment) != 'Number' or infer(ast[2], environment) != 'Number':
            raise TypeError('add requires Number operands')
        return 'Number'
    if tag == 'if':
        condition = infer(ast[1], environment)
        a, b = (infer(ast[2], environment), infer(ast[3], environment))
        if condition != 'Bool' or a != b:
            raise TypeError('if condition/branch type mismatch')
        return a
    raise TypeError('unknown syntax')

def substitute(ast, environment):
    tag = ast[0]
    if tag == 'name':
        if ast[1] not in environment:
            raise NameError(ast[1])
        result = environment[ast[1]]
        return ('bool' if type(result) is bool else 'num', result)
    if value(ast) or tag == 'loop':
        return ast
    return (tag,) + tuple((substitute(child, environment) for child in ast[1:]))

def apply(closure, argument, caller_environment, dynamic=False):
    base = caller_environment if dynamic else closure.environment
    environment = {**base, closure.parameter: argument}
    return run(substitute(closure.body, environment))[1]

def step(ast):
    tag = ast[0]
    if tag == 'loop':
        return ast
    if tag == 'add':
        a, b = ast[1:]
        if not value(a):
            return ('add', step(a), b)
        if not value(b):
            return ('add', a, step(b))
        if a[0] != 'num' or b[0] != 'num':
            raise TypeError('stuck add')
        return ('num', a[1] + b[1])
    if tag == 'if':
        c, a, b = ast[1:]
        if not value(c):
            return ('if', step(c), a, b)
        if c[0] != 'bool':
            raise TypeError('stuck condition')
        return a if c[1] else b
    raise TypeError('no step rule')

def run(ast, fuel=100):
    for _ in range(fuel):
        if value(ast):
            return ast
        ast = step(ast)
    raise TimeoutError('fuel exhausted; not a nontermination proof')
