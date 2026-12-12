"""Teacher arithmetic language: integers, ASCII names, +, *, parentheses.

It deliberately does not implement the learner's independent operators/functions.
"""
from dataclasses import dataclass
import re

@dataclass(frozen=True)
class Node:
    kind: str
    value: object = None
    left: object = None
    right: object = None

def lex(text):
    tokens = []
    index = 0
    line = column = 1
    while index < len(text):
        char = text[index]
        if char == '#':
            end = text.find('\n', index)
            end = len(text) if end < 0 else end
            column += end - index
            index = end
        elif char.isspace():
            line, column = (line + 1, 1) if char == '\n' else (line, column + 1)
            index += 1
        else:
            match = re.match('[0-9]+|[A-Za-z_][A-Za-z_0-9]*|[+*()]', text[index:])
            if not match:
                raise ValueError(f'unknown character {char!r} at {line}:{column}')
            token = match.group()
            kind = 'int' if token.isdecimal() else 'name' if token[0].isalpha() or token[0] == '_' else token
            tokens.append((kind, token, line, column))
            index += len(token)
            column += len(token)
    return tuple(tokens) + (('eof', '', line, column),)

class Parser:

    def __init__(self, text):
        self.tokens = lex(text)
        self.index = 0

    def current(self):
        return self.tokens[self.index]

    def take(self, kind):
        token = self.current()
        if token[0] != kind:
            raise ValueError(f'expected {kind}, got {token[0]} at {token[2]}:{token[3]}')
        self.index += 1
        return token

    def atom(self):
        token = self.current()
        if token[0] == 'int':
            return Node('int', int(self.take('int')[1]))
        if token[0] == 'name':
            return Node('name', self.take('name')[1])
        self.take('(')
        result = self.expression()
        self.take(')')
        return result

    def term(self):
        result = self.atom()
        while self.current()[0] == '*':
            self.take('*')
            result = Node('*', left=result, right=self.atom())
        return result

    def expression(self):
        result = self.term()
        while self.current()[0] == '+':
            self.take('+')
            result = Node('+', left=result, right=self.term())
        return result

def parse(text):
    parser = Parser(text)
    result = parser.expression()
    parser.take('eof')
    return result

def number(value):
    if type(value) is not int:
        raise TypeError('Number requires an integer, not bool/text')
    return value

def evaluate(node, environment):
    if node.kind not in ('int', 'name', '+', '*'):
        raise ValueError('unknown AST node')
    if node.kind == 'int':
        return number(node.value)
    if node.kind == 'name':
        if node.value not in environment:
            raise NameError(node.value)
        return number(environment[node.value])
    left = evaluate(node.left, environment)
    right = evaluate(node.right, environment)
    return left + right if node.kind == '+' else left * right

def generate(node):
    if node.kind not in ('int', 'name', '+', '*'):
        raise ValueError('unknown AST node')
    if node.kind in ('int', 'name'):
        return (('PUSH' if node.kind == 'int' else 'LOAD', node.value),)
    return generate(node.left) + generate(node.right) + (('ADD' if node.kind == '+' else 'MUL', None),)

def execute(instructions, environment):
    stack = ()
    for opcode, operand in instructions:
        if opcode == 'PUSH':
            stack = stack + (number(operand),)
        elif opcode == 'LOAD':
            stack = stack + (evaluate(Node('name', operand), environment),)
        elif opcode in ('ADD', 'MUL'):
            if len(stack) < 2:
                raise ValueError('stack underflow')
            a, b = stack[-2:]
            stack = stack[:-2] + (a + b if opcode == 'ADD' else a * b,)
        else:
            raise ValueError('unknown instruction')
    if len(stack) != 1:
        raise ValueError('final stack must contain exactly one value')
    return stack[0]

def fold(node):
    if node.kind not in ('int', 'name', '+', '*'):
        raise ValueError('unknown AST node')
    if node.kind in ('int', 'name'):
        return node
    a, b = (fold(node.left), fold(node.right))
    rebuilt = Node(node.kind, left=a, right=b)
    return Node('int', evaluate(rebuilt, {})) if a.kind == b.kind == 'int' else rebuilt
