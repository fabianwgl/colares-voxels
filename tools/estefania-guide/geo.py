# geo.py lat,lon,radius ...  lists Wikimedia Commons photos taken near a place (position stored in the photo) and adds them to photos.json
import sys,json,urllib.parse
from commons import get,idx,strip,IDX
def near(la,lo,r):
  d=get('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode({'action':'query','format':'json','generator':'geosearch','ggscoord':'%s|%s'%(la,lo),'ggsradius':r,'ggslimit':'200','ggsnamespace':'6','prop':'imageinfo','iiprop':'url|size|extmetadata','iiurlwidth':'1280','iiextmetadatafilter':'Artist|LicenseShortName|DateTimeOriginal|ImageDescription|GPSLatitude|GPSLongitude'}))
  for p in d.get('query',{}).get('pages',{}).values():
    if 'imageinfo' not in p: continue
    i=p['imageinfo'][0];m=i.get('extmetadata',{});g=lambda k:strip(str(m.get(k,{}).get('value','')))
    new=p['title'] not in idx
    idx.setdefault(p['title'],dict(cat='near',thumb=i.get('thumburl'),page=i['descriptionurl'],w=i['width'],h=i['height'],by=g('Artist'),lic=g('LicenseShortName'),date=g('DateTimeOriginal')[:20],desc=g('ImageDescription'),lat=g('GPSLatitude'),lon=g('GPSLongitude')))
    if new: print(p['title'][5:95],'|',g('DateTimeOriginal')[:10],'|',g('Artist')[:22],'|',g('GPSLatitude')[:7],g('GPSLongitude')[:7])
  json.dump(idx,open(IDX,'w'),indent=0,ensure_ascii=False)
for a in sys.argv[1:]: print('##',a);near(*a.split(','))
