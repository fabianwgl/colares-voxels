# Lists a Wikimedia Commons category with author and licence. Slow on purpose.
import json,sys,time,urllib.request,urllib.parse,re,html,os
UA={'User-Agent':'reference-photo-lister/1.0'}
HERE=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../refs/sintra-west/data');os.makedirs(HERE,exist_ok=True);IDX=os.path.join(HERE,'photos.json')
idx=json.load(open(IDX)) if os.path.exists(IDX) else {}
def get(u,raw=False):
  for t in range(6):
    try:
      r=urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=60).read()
      time.sleep(5);return r if raw else json.loads(r)
    except urllib.error.HTTPError as e:
      if e.code!=429: raise
      w=int(e.headers.get('Retry-After') or 50);print('429, wait',w,flush=True);time.sleep(w+3)
  raise SystemExit('too many 429')
def strip(s): return re.sub(r'\s+',' ',html.unescape(re.sub('<[^>]+>','',s or ''))).strip()[:90]
def cat(c,pages=2):
  q={'action':'query','format':'json','generator':'categorymembers','gcmtitle':'Category:'+c,'gcmtype':'file','gcmlimit':'50','prop':'imageinfo','iiprop':'url|size|extmetadata','iiurlwidth':'1280','iiextmetadatafilter':'Artist|LicenseShortName|DateTimeOriginal|ImageDescription|GPSLatitude|GPSLongitude'}
  cont={};n=0
  for _ in range(pages):
    d=get('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode({**q,**cont}))
    for p in d.get('query',{}).get('pages',{}).values():
      if 'imageinfo' not in p: continue
      i=p['imageinfo'][0];m=i.get('extmetadata',{});g=lambda k:strip(str(m.get(k,{}).get('value','')))
      idx[p['title']]=dict(cat=c,thumb=i.get('thumburl'),page=i['descriptionurl'],w=i['width'],h=i['height'],by=g('Artist'),lic=g('LicenseShortName'),date=g('DateTimeOriginal')[:20],desc=g('ImageDescription'),lat=g('GPSLatitude'),lon=g('GPSLongitude'));n+=1
    cont=d.get('continue')
    if not cont: break
  print('##',c,n,flush=True)
  json.dump(idx,open(IDX,'w'),indent=0,ensure_ascii=False)
def subs(c):
  d=get('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode({'action':'query','format':'json','list':'categorymembers','cmtitle':'Category:'+c,'cmtype':'subcat','cmlimit':'200'}))
  print('SUBS',c,':',' | '.join(x['title'][9:] for x in d['query']['categorymembers']),flush=True)
if __name__=='__main__':
  for a in sys.argv[2:]:
    c,_,n=a.partition('#');cat(c,int(n or 3)) if sys.argv[1]=='cat' else subs(c)
