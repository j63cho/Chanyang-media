import sys,json
import psmd
d=psmd.load()
def d2(n):
    bl=d[n];out=[]
    if any('후렴' in l for l,_ in bl): return None
    for i,(l,lines) in enumerate(bl):
        rep=2 if '두 번' in l else 1
        out.append((rep,lines,(i,0,999),f'{i+1}절'))
    return out
if __name__=='__main__':
    import ps_data2
    for n in map(int,sys.argv[1:]):
        ps_data2.D2[n]=d2(n)
