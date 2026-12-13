import json
M='https://chanyang-media.jaewcho.workers.dev'
import os
I=json.load(open('/tmp/psinfo.json'))['info'] if os.path.exists('/tmp/psinfo.json') else {}
for f in ['/home/claude/chanyang-media/catalog.json','/home/claude/chanyang-media/web.json','/home/claude/chanyang-app/www/catalog.json']:
    c=json.load(open(f));a=[x for x in c['albums'] if x['id']=='psalms-150'][0]
    have={t['id'] for t in a['tracks']}
    for n,(ti,d,_) in I.items():
        n=int(n)
        if f'ps-{n:03d}' in have:
            for t in a['tracks']:
                if t['id']==f'ps-{n:03d}':
                    t['dur']=d;t['src']=f'{M}/psalms/P{n:03d}.mp3?v=1213'
            continue
        a['tracks'].append({'id':f'ps-{n:03d}','n':str(n),'title':f'시편 {n}편 · {ti}','part':'시편 150 노래','src':f'{M}/psalms/P{n:03d}.mp3?v=1213','dur':d,'info':f'시편 {n}편 · ACE 4부 합창','lyr':[]})
    a['tracks'].sort(key=lambda t:int(t['n']))
    al=a
    al['media']='https://chanyang-media.jaewcho.workers.dev/psalms';al['scores']='some'
    import os
    for t in al['tracks']:
        mf=f'/home/claude/chanyang-media/psalms-meta/{int(t["n"]):03d}.json'
        if os.path.exists(mf):
            m=json.load(open(mf));t['lyr']=m['lyr'];t['lyt']=m['lyt'];t['sc']=1
    json.dump(c,open(f,'w'),ensure_ascii=False,separators=(',',':'))
print('ok')
