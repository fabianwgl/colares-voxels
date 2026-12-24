# draw.py path: own drawings of the forest path from OpenStreetMap and the height model
import sys,os
from plan import *
from PIL import Image,ImageDraw,ImageFont
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','..','tools','out','evidence','1QbTKiMa')
F=lambda s,b=0:ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial%s.ttf'%(' Bold' if b else ''),s)
INK='#22302a';RED='#c8402a';GREY='#8b877c';BLUE='#2f5fa8';GREEN='#4d6a37'
def tag(d,p,n,c=RED,r=17):
  d.ellipse((p[0]-r,p[1]-r,p[0]+r,p[1]+r),fill=c,outline='white',width=2);d.text(p,str(n),font=F(20,1),fill='white',anchor='mm')
def contours(im,T,box,s,step=10):                 # shaded heights: T maps pixel to real
  px=im.load();W0,H0=im.size
  for j in range(box[1],box[3],s):
    for i in range(box[0],box[2],s):
      e,n=T(i,j);h=float(cop(e,n));k=max(0,min(1,(h-240)/220));b=int(h//step)%2
      c=(int(222-60*k)-b*7,int(230-46*k)-b*7,int(205-70*k)-b*7)
      for a in range(s):
        for q in range(s):
          if i+a<box[2] and j+q<box[3]: px[i+a,j+q]=c
RING=geo(BY[169389713]);OUTER=geo(BY[199880120]);ROCK=[geo(e) for e in W if e.get('tags',{}).get('natural') in('bare_rock','rock')]
BLD=[geo(e) for e in W if e.get('tags',{}).get('building')]
WAY=way((87,-184),(424,-363),(487,-410),(401,-441),(359,-415),(311,-563),(219,-583))
SPOT=[('Church Igreja de Santa Maria',(503,-420)),('Ramp Rampa do Castelo, cobbles',(462,-475)),('11 steps beside the old church São Miguel',(401,-441)),('First gate, with a passage and an arch',(366,-416)),('151 steps in bends',(330,-430)),('First bend: stone bench, seat cut in a rock, view north',(284,-408)),('Rocks and a stone bench, quietest stretch',(299,-465)),('View east over the plain',(312,-536)),('Second gate, in the outer wall of the castle',(312,-561)),('Hairpin bend along the outer wall',(286,-528)),('Rock steps up to the church',(232,-581)),('Church São Pedro de Canaferrim',(207,-581)),('Guard\'s house, Casa do Guarda',(206,-673)),('Tower with a passage: the way to Pena',(145,-729))]
def path():
  k=3.1;E0,N0=-20,-330;w,h=int(560*k),int(430*k);im=Image.new('RGB',(w+620,h+90),'#f6f3ea');T=lambda x,y:(E0+x/k,N0-(y-90)/k);P=lambda e,n:((e-E0)*k,(N0-n)*k+90)
  contours(im,T,(0,90,w,h+90),3);d=ImageDraw.Draw(im);C=im.crop((0,90,w,h+90))
  for b in ROCK:
    if len(b)>2: d.polygon([P(*q) for q in b],fill='#a9a497',outline='#77736a')
  for b in BLD: d.polygon([P(*q) for q in b],fill='#d9a184',outline='#8c5a45')
  for e in W:
    t=e.get('tags',{})
    if t.get('highway'): d.line([P(*q) for q in geo(e)],fill='#fffdf5' if t['highway'] not in('path','footway','steps') else '#c9b88e',width=9 if t['highway'] not in('path','footway','steps') else 4)
  d.line([P(*q) for q in OUTER],fill='#5c5850',width=8);d.line([P(*q) for q in RING],fill='#38342e',width=11,joint='curve')
  for a,b,k0 in WAY: d.line([P(*a),P(*b)],fill=RED if k0!='steps' else '#7a1d10',width=8)
  for i,(n,p) in enumerate(SPOT): tag(d,P(*p),i+1)
  d.text((P(118,-575)),'Moorish castle',font=F(26,1),fill=INK,anchor='mm')
  im.paste('#f6f3ea',(w,0,w+620,h+90));im.paste('#f6f3ea',(0,0,w+620,90))
  d.text((20,24),'Sintra, the forest path to the castle: the real place',font=F(36,1),fill=INK)
  y=110;d.text((w+24,y),'Numbers along the way',font=F(24,1),fill=INK);y+=44
  for i,(n,p) in enumerate(SPOT):
    tag(d,(w+42,y+12),i+1,r=15);words=n.split();l='';
    for q in words:
      if d.textlength(l+' '+q,font=F(21))>510: d.text((w+72,y),l.strip(),font=F(21),fill=INK);y+=26;l=''
      l+=' '+q
    d.text((w+72,y),l.strip(),font=F(21),fill=INK);y+=42
  for c,t in((RED,'path'),('#7a1d10','stairs'),('#38342e','castle wall'),('#5c5850','outer wall'),('#a9a497','bare rock in the map'),('#d9a184','houses')):
    d.rectangle((w+28,y+4,w+58,y+20),fill=c);d.text((w+72,y),t,font=F(20),fill=INK);y+=30
  d.line((w+30,y+30,w+30+50*k,y+30),fill=INK,width=5);d.text((w+30,y+38),'50 m, north is up',font=F(20),fill=INK)
  d.text((w+30,y+72),'Shades change every 10 m of height.\nMap: OpenStreetMap contributors (ODbL).\nShades: Copernicus DEM (tree tops). Own drawing.',font=F(17),fill=GREY)
  im.save(OUT+'/path-1-real-plan.png')
def game():
  k=2.6;w,h=int(640*k),int(512*k);im=Image.new('RGB',(w+560,h+90),'#f6f3ea');d=ImageDraw.Draw(im)
  Q=lambda x,z:(w-z*k,x*k+90)                      # picture: north up, east right; x south, z west
  P=lambda e,n:Q(*cube(e,n))
  inv=lambda v,K:interp(v,[(b,a) for a,b in K])
  KX=[(10,375),(153,500),(397,650),(500,740)];KZ=[(12,-520),(170,-360),(373,-190),(630,-30)]
  def T(i,j):
    z=(w-i)/k;x=(j-90)/k;return -interp(min(max(z,12),660),KZ),-interp(max(x,10),KX)
  contours(im,T,(0,90,w,h+90),3)
  for b in ROCK:
    if len(b)>2: d.polygon([P(*q) for q in b],fill='#a9a497')
  d.line([P(*q) for q in OUTER],fill='#5c5850',width=7);d.line([P(*q) for q in RING],fill='#38342e',width=10,joint='curve')
  for a,b,k0 in WAY:
    if a[1]>-366: continue
    d.line([P(*a),P(*b)],fill=RED if k0!='steps' else '#7a1d10',width=9)
  for a,b,k0 in way((219,-583),(206,-673),(150,-722),(145,-732)): d.line([P(*a),P(*b)],fill='#b98a3a',width=7)
  d.line([Q(0,100),Q(29,74)],fill=RED,width=9)
  im.paste('#f6f3ea',(w,0,w+560,h+90));im.paste('#f6f3ea',(0,0,w+560,90));d.rectangle((0,90,w,h+89),outline=INK,width=3)
  for a in range(0,641,100): d.text((w-a*k-4,h+72),'z%d'%a,font=F(17),fill=INK,anchor='rm')
  for a in range(100,512,100): d.text((8,a*k+90),'x%d'%a,font=F(17),fill=INK)
  for i,(n,p) in enumerate(SPOT): tag(d,P(*p),i+1)
  d.text(P(118,-575),'Moorish castle',font=F(26,1),fill=INK,anchor='mm')
  a=P(424,-363);d.text((w-100*k-16,108),'from the town',font=F(20,1),fill=BLUE,anchor='rm');b=P(145,-735);d.text((b[0]+26,b[1]+6),'to Pena',font=F(20,1),fill=BLUE)
  d.text((20,24),'Proposal for the game: castle hill in one box, 512 x 352 x 640 cubes',font=F(34,1),fill=INK)
  y=110;d.text((w+20,y),'Number: x, z, y (in cubes of 0.3 m)',font=F(22,1),fill=INK);y+=42
  for i,(n,p) in enumerate(SPOT):
    x,z=cube(*p);tag(d,(w+38,y+12),i+1,r=15);d.text((w+66,y),'%d, %d, %d   (%s)'%(x,z,gy(HG[i]),n.split(',')[0].split(':')[0][:34]),font=F(17),fill=INK);y+=36
  d.text((w+20,y+10),'x grows to the south, z to the west,\ny upwards, as in the old town.\nThe castle keeps half its real size.\nThe forest is shortened a little more,\nthe streets at the church most.\nShades change every 10 real metres.\nThe drawing follows the real bends.',font=F(19),fill=INK)
  d.line((w+24,h+30,w+24+100*k,h+30),fill=INK,width=5);d.text((w+24,h+38),'100 cubes = 30 m in the game',font=F(18),fill=INK)
  im.save(OUT+'/path-2-game-plan.png')
HG=[279,290,303,316,333,345,352,358,359,367,382,388,369,393]  # ground heights: street and castle from Google Street View, forest between them by hand, checked with the number of steps
def profile():
  im=Image.new('RGB',(1900,760),'#f6f3ea');d=ImageDraw.Draw(im);P=line(WAY);s=0;pts=[]
  for a,b in zip([P[0]]+P,P): s+=math.dist(a,b);pts.append((s,float(cop(*b)),b))
  X=lambda s:70+s*1.42;Y=lambda h:690-(h-225)*2.6
  import bisect
  hs=[];m=0
  KH=sorted([(min(pts,key=lambda q:math.dist(q[2],SPOT[i][1]))[0],HG[i]) for i in (1,2,3,4,5,6,7,8,9,10,11)])
  for s,h,b in pts: m=max(m,h if s<KH[0][0] else interp(s,KH));hs.append((X(s),Y(m)))
  d.polygon([(X(0),700)]+hs+[(X(pts[-1][0]),700)],fill='#b9c79a');d.line(hs,fill=RED,width=6)
  for h in range(225,425,25): d.line((66,Y(h),1850,Y(h)),fill='#d5d0c0');d.text((60,Y(h)),str(h),font=F(17),fill=INK,anchor='rm')
  d.line(hs,fill=RED,width=6)
  for q in range(0,1251,100): d.text((X(q),704),'%d m'%q,font=F(16),fill=INK,anchor='ma')
  for i,(n,p) in enumerate(SPOT[:12]):
    j=min(range(len(pts)),key=lambda j:math.dist(pts[j][2],p));x,y=hs[j];tag(d,(x,y-26),i+1,r=15)
  d.text((20,14),'The climb from the side: height in metres above the sea, along the 1230 m of the way (heights drawn 1.8 times too steep)',font=F(26,1),fill=INK)
  d.text((90,60),'The numbers are the same as in the plan. Heights from Google Street View, between 3 and 11 estimated (plus or minus 8 m).',font=F(19),fill=GREY)
  im.save(OUT+'/path-3-climb.png')
if __name__=='__main__': path();game();profile()
