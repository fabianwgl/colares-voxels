# order.py <category> ...  saves the files of a Commons category in the order of its gallery (order.json), so that pictures can be picked by number
import sys,os,json
from commons import get,HERE
import urllib.parse
P=os.path.join(HERE,'order.json');O=json.load(open(P)) if os.path.exists(P) else {}
for c in sys.argv[1:]:
  if c in O: continue
  r=[];k={}
  while 1:
    d=get('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode({'action':'query','format':'json','list':'categorymembers','cmtitle':'Category:'+c,'cmtype':'file','cmlimit':'500',**k}))
    r+=[m['title'] for m in d['query']['categorymembers']]
    if 'continue' not in d: break
    k={'cmcontinue':d['continue']['cmcontinue']}
  O[c]=r;json.dump(O,open(P,'w'),ensure_ascii=False,indent=0);print(c,len(r),r[0][5:40],flush=True)
