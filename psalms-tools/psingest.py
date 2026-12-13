import sys,glob,os,re,shutil,subprocess,json
U='/mnt/user-data/uploads/시편 150 노래/ACE 합창/'
nums=[int(x) for x in sys.argv[1:]]
info={}
for n in nums:
    f=glob.glob(U+f'시편 {n:03d}편 *(ACE 4부 합창).mp3')[0]
    title=re.sub(r'^시편 \d+편 | \(ACE 4부 합창\)\.mp3$','',os.path.basename(f))
    d=f'/home/claude/media/psalms/P{n:03d}.mp3'
    if os.path.exists(d): os.chmod(d,0o644)
    shutil.copy(f,d);os.chmod(d,0o644)
    sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
    import psaudio
    segs,cutsec=psaudio.process(f,d)
    os.chmod(d,0o644)
    dur=round(float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',d])),1)
    info[n]=[title,dur,os.path.getsize(d)]
os.chdir('/home/claude/media')
subprocess.run(['git','add','psalms'],check=True);subprocess.run(['git','commit','-qm','psalms '+str(nums)],check=True)
subprocess.run('git push -q origin HEAD:media-tmp 2>&1 | grep -v -e moved -e "^remote:"',shell=True)
sha=subprocess.check_output(['git','rev-parse','HEAD']).decode().strip()
json.dump({'sha':sha,'info':info},open('/tmp/psinfo.json','w'),ensure_ascii=False)
print(sha,info)
