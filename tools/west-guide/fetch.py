# fetch.py <folder> <prefix> "<text in the file name>" ...  downloads, renames, notes it in picks.json
import sys,os,json,shutil,time
from commons import get,idx,HERE
PK=os.path.join(HERE,'picks.json');picks=json.load(open(PK)) if os.path.exists(PK) else {}
def fetch(folder,prefix,names):
  os.makedirs(os.path.join(HERE,'..',folder),exist_ok=True)
  for n in names:
    m=[k for k in idx if n in k]
    if len(m)!=1: m2=[k for k in m if k[5:].rsplit('.',1)[0]==n];m=m2 or m
    if not m: print('NOT FOUND',n);continue
    k=m[0]
    if any(v==k and p.startswith(folder+'/'+prefix) for p,v in picks.items()): continue
    i=1
    while f'{folder}/{prefix}{i:02}.jpg' in picks: i+=1
    f=f'{folder}/{prefix}{i:02}.jpg'
    while shutil.disk_usage(HERE).free<2e9: print('disk nearly full, waiting',flush=True);time.sleep(120)
    b=get(idx[k]['thumb'],True);open(os.path.join(HERE,'..',f),'wb').write(b)
    picks[f]=k;json.dump(picks,open(PK+'.new','w'),indent=0,ensure_ascii=False);os.replace(PK+'.new',PK);print(f,len(b)//1000,'KB',k[5:60],flush=True)
if __name__=='__main__': fetch(sys.argv[1],sys.argv[2],sys.argv[3:])
