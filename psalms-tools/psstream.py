import sys;import os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from psparse import parse
def streams(n):
    ms,_=parse(n);out={}
    for v in range(4):
        s=[(t.strip()) for m in ms for _,t in m['syl'].get(v,[])]
        if s: out[v]=s
    return out
if __name__=='__main__':
    for n in map(int,sys.argv[1:]):
        for v,s in streams(n).items(): print(n,v+1,len(s),''.join(s))
