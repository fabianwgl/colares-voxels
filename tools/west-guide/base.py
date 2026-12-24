# base.py: map data and drawing helpers for the guide of the west side of Sintra (own drawings, map data of OpenStreetMap)
import json,math,os,sys
from PIL import Image,ImageDraw,ImageFont
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..');MAP=os.path.join(R,'refs','sintra-west','map')
OUT=os.path.join(R,'tools','out','evidence','sg4xvYKH');os.makedirs(OUT,exist_ok=True)
xy=lambda la,lo:((lo+9.3906)*86760,(la-38.7976)*111000)
W={};N={}
for f in('o3.json','o2.json','o1.json'):
  for e in json.load(open(os.path.join(MAP,f)))['elements']:
    if e['type']=='way' and 'geometry' in e: W[e['id']]=(e.get('tags')or{},[xy(g['lat'],g['lon']) for g in e['geometry'] if g])
    elif e['type']=='node': N[e['id']]=(e.get('tags')or{},xy(e['lat'],e['lon']))
F=lambda s,b=0:ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial%s.ttf'%(' Bold' if b else ''),s)
PAPER='#f6f3ea';INK='#22302a';RED='#c8402a';GREY='#8b877c';BLUE='#5f97b8';GREEN='#b9c79c';WOOD='#9fb383';PATH='#fbf4df';ROAD='#8d8f92';STONE='#5c5850';HOUSE='#d9a184';TUN='#7a3fa0'
def tag(d,p,n,c=RED,r=15):
  d.ellipse((p[0]-r,p[1]-r,p[0]+r,p[1]+r),fill=c,outline='white',width=2);d.text(p,str(n),font=F(r+2,1),fill='white',anchor='mm')
def dash(d,P,c,w,on=14,off=9):
  s=0
  for a,b in zip(P,P[1:]):
    l=math.dist(a,b);t=0
    while t<l:
      k=(s%(on+off));st=min((on-k) if k<on else (on+off-k),l-t);st=max(st,.01)
      if k<on: d.line([tuple(a[i]+(b[i]-a[i])*t/l for i in(0,1)),tuple(a[i]+(b[i]-a[i])*(t+st)/l for i in(0,1))],fill=c,width=w)
      t+=st;s+=st
def wrap(d,x,y,t,w,f,fill=INK,lh=1.25):
  l=''
  for q in t.split():
    if d.textlength(l+' '+q,font=f)>w: d.text((x,y),l.strip(),font=f,fill=fill);y+=f.size*lh;l=''
    l+=' '+q
  d.text((x,y),l.strip(),font=f,fill=fill);return y+f.size*lh
def plan(d,P,inb,num=None,names=(),paths=5):                 # everything of the map inside inb, P maps metres to pixels
  Z=[(t,g) for t,g in W.values() if any(inb(*q) for q in g)]
  poly=lambda g,c,o=None,w=1: len(g)>2 and d.polygon([P(*q) for q in g],fill=c,outline=o)
  for t,g in Z:
    if t.get('natural')=='wood' or t.get('leisure')=='garden' or t.get('landuse')=='grass': poly(g,WOOD if t.get('natural') else GREEN)
  for t,g in Z:
    if t.get('natural')=='water' or t.get('leisure')=='swimming_pool': poly(g,BLUE,'#2f5f7a')
    if t.get('waterway') and not t.get('tunnel'): d.line([P(*q) for q in g],fill=BLUE,width=3)
    if t.get('leisure')=='pitch': poly(g,'#d8cfae','#8b877c')
    if t.get('highway')=='pedestrian' and g[0]==g[-1]: poly(g,PATH,STONE)
  for t,g in Z:
    h=t.get('highway')
    if h and not t.get('tunnel') and g[0]!=g[-1]:
      big=h in('residential','tertiary','unclassified');d.line([P(*q) for q in g],fill=ROAD if big else '#b0763a' if h=='steps' else PATH,width=paths*3 if big else paths+(h=='service')*3,joint='curve')
  for t,g in Z:
    if t.get('barrier') in('wall','retaining_wall'): d.line([P(*q) for q in g],fill=STONE,width=3)
    if t.get('building') or t.get('man_made')=='tower': poly(g,HOUSE,'#8c5a45')
