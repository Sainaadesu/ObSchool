"""Teacher smoke runs with exact synthetic inputs; not learner work."""
from pathlib import Path
import json
import sys
ROOT=Path(__file__).resolve().parents[1]
for code in ('COMP','PLT','DIST','INFO','ARCH','REV'):
    sys.path.insert(0,str(ROOT/'courses'/code/'examples'))
from mini_language import parse,evaluate,generate,execute
from language_rules import Closure,apply
from failure_model import simulate
from information import entropy,conditional_entropy,mutual_information,encode,decode,parity,majority
from owned_format import pack,parse as parse_record,frames
from scoped_cache import get_note,capacity

tree=parse('rate*days+1')
env={'rate':5,'days':4}
book={'A':'0','B':'10','C':'11'}
raw=pack('ӨҮОУ')
value,cache=get_note({7:('A','private')},{},'A',7,0,10)
try:
    get_note({7:('A','private')},cache,'B',7,1,10)
except PermissionError:
    denied=True
result={'python':sys.version,'COMP':{'source':'rate*days+1','env':env,'interpreter':evaluate(tree,env),'ir':generate(tree),'vm':execute(generate(tree),env)},
 'PLT':{'lexical':apply(Closure('y',('add',('name','x'),('name','y')),{'x':2}),4,{'x':9}),
        'dynamic':apply(Closure('y',('add',('name','x'),('name','y')),{'x':2}),4,{'x':9},True)},
 'DIST':{'durableModel':simulate([('request','r7','b'),('crash',),('restart',),('request','r7','b')]),
         'volatileCounterexample':simulate([('request','r7','b'),('crash',),('restart',),('request','r7','b')],False)},
 'INFO':{'entropy':entropy([.5,.25,.25,0]),'conditional':conditional_entropy([[.5,.25],[0,.25]]),'MI':mutual_information([[.5,.25],[0,.25]]),
         'stream':'AABC','encoded':encode('AABC',book),'decoded':decode(encode('AABC',book),book),'parity101':parity('101'),'majority101':majority('101'),'majority001':majority('001')},
 'REV':{'text':'ӨҮОУ','hex':raw.hex(),'decoded':parse_record(raw),'byteChunksDecoded':frames([bytes([b]) for b in raw])},
 'ARCH':{'validValue':value,'crossUserDenied':denied,'averageInFlight':capacity(20,.1)},
 'limits':['in-memory DIST model, not disk durability','synthetic ARCH cache, not HTTP/server','native LLVM/Ghidra/GPU not executed']}
print(json.dumps(result,ensure_ascii=False,indent=2))
