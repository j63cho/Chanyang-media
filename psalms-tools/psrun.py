import sys,traceback
sys.path.insert(0,'.')
import psauto,ps_data2
import pswarp2
for n in map(int,sys.argv[1:]):
    ps_data2.D2[n]=psauto.d2(n)
    try:
        sj,meta,c=pswarp2.build(n)
        import os
        dur=float(os.popen(f"ffprobe -v error -show_entries format=duration -of csv=p=0 /home/claude/media/psalms/P{n:03d}.mp3").read())
        print(n,'OK cost',round(c,2),'last lyt',meta['lyt'][-1],'dur',round(dur,1),'meas',len(sj['m']))
    except Exception as e:
        print(n,'FAIL',type(e).__name__,str(e)[:150])
