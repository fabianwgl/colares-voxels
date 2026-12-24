# draw.py: own drawings for the guide of the coast: real plan, plan for the game, heights, tram stop, parts. Usage: draw.py <folder for the pictures>
import sys
from plan import *
from PIL import Image,ImageDraw,ImageFont
OUT=sys.argv[1] if len(sys.argv)>1 else '.'
F=lambda s,b=0:ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial%s.ttf'%(' Bold' if b else ''),s)
BG='#f6f3ea';INK='#22302a';RED='#c8402a';GREY='#7b776c';SEA='#3f86ad';SAND='#dcc59c';ROCK='#b59f78';GREEN='#a9bb84';BLUE='#1f55b0'
def tag(d,p,n,c=RED,r=17): d.ellipse((p[0]-r,p[1]-r,p[0]+r,p[1]+r),fill=c,outline='white',width=2);d.text(p,str(n),font=F(int(r*1.15),1),fill='white',anchor='mm')
def wrap(d,x,y,t,f,w,fill=INK,dy=26):
  l=''
  for q in t.split():
    if d.textlength(l+' '+q,font=f)>w: d.text((x,y),l.strip(),font=f,fill=fill);y+=dy;l=''
    l+=' '+q
  d.text((x,y),l.strip(),font=f,fill=fill);return y+dy
def dash(d,p,c,w,n=14):
  for a,b in zip(p,p[1:]):
    l=math.dist(a,b);k=max(1,int(l//n))
    for i in range(0,k,2): d.line([(a[0]+(b[0]-a[0])*i/k,a[1]+(b[1]-a[1])*i/k),(a[0]+(b[0]-a[0])*min(1,(i+1)/k),a[1]+(b[1]-a[1])*min(1,(i+1)/k))],fill=c,width=w)
half=lambda v:'%g'%(round(v*2)/2)
AT=lambda m,P=along(WALK,1):P[min(len(P)-1,int(m))][1:]
def real():
  k=.98;E0,N1=-330,1590;w,h=int(960*k),int(1870*k);P=lambda q:((q[0]-E0)*k,(N1-q[1])*k+90)
  im=Image.new('RGB',(w+640,h+90),BG);d=ImageDraw.Draw(im);d.rectangle((0,90,w,h+90),fill='#dfe5cf')
  land=[q for q in COAST];N=[(149,1086),(200,1165),(250,1245),(290,1300),(340,1330),(372,1330),(372,1371),(408,1421),(470,1510),(550,1590),(600,1700)]
  c=[q for q in land if q[1]>-90];c=sorted(c,key=lambda q:-q[1]) if c[0][1]<c[-1][1] else c
  d.polygon([P(q) for q in N[::-1]+c+[(-330,-300),(-400,-300),(-400,1700)]],fill=SEA)
  d.polygon([P(q) for q in geo(BY[1023897546])],fill=SAND)
  for e in W:
    t=e.get('tags',{});H=t.get('highway')
    if H: d.line([P(q) for q in geo(e)],fill='#fffdf5' if H not in('footway','path','steps','track') else '#d8cba6',width=8 if H not in('footway','path','steps','service','track') else 3,joint='curve')
  for e in W:
    if e.get('tags',{}).get('building') and len(e['geometry'])>3: d.polygon([P(q) for q in geo(e)],fill='#d9a184',outline='#a06a52')
  for l in CLIFF: d.line([P(q) for q in l],fill='#6b5a3c',width=4)
  dash(d,[P(q) for q in OLD],'#7a4fa0',4)
  for r in RAILS: d.line([P(q) for q in r],fill='#111',width=5)
  T=geo(BY[137571329]) if 137571329 in BY else [];
  if T: d.line([P(q) for q in T],fill='#111',width=4)
  d.line([P(q) for q in WALK],fill=RED,width=6,joint='curve');dash(d,[P(q) for q in BEACH],RED,4)
  for i,(n,m,_,_) in enumerate(SPOT): tag(d,P(AT(m)),i+1,r=14)
  d.text(P((-250,900)),'Atlantic',font=F(34,1),fill='#d5e8f0');d.text(P((-215,-90)),'beach',font=F(22,1),fill='#7a6232');d.text(P((395,1560)),'village',font=F(22,1),fill=INK)
  d.text(P((640,1200)),'',font=F(20),fill=INK);d.rectangle((w,0,w+640,h+90),fill=BG);d.rectangle((0,0,w+640,90),fill=BG)
  d.text((20,24),'From Azenhas do Mar to the tram in Praia das Maçãs: the real place',font=F(34,1),fill=INK)
  y=110;d.text((w+24,y),'In the order of the walk',font=F(24,1),fill=INK);y+=44
  for i,(n,m,hh,q) in enumerate(SPOT): tag(d,(w+42,y+12),i+1,r=15);y=wrap(d,w+72,y,'%s. At %d m; ground %s%s m'%(n,m,'about ' if q=='g' else '',half(hh)),F(21),540)+10
  y+=16
  for c,t in((RED,'the way on foot, %d m (dashed: down to the beach)'%(round(L(WALK),-1))),('#111','rails of today'),('#7a4fa0','old tram line, 1930 to about 1954, no rails today'),('#6b5a3c','edge of the cliff'),(SAND,'sand'),('#d9a184','houses')):
    d.rectangle((w+28,y+4,w+58,y+20),fill=c);d.text((w+72,y),t,font=F(20),fill=INK);y+=32
  d.line((w+30,y+30,w+30+200*k,y+30),fill=INK,width=5);d.text((w+30,y+38),'200 m, north is up',font=F(20),fill=INK)
  d.text((w+30,y+80),'Map: OpenStreetMap contributors (ODbL).\nHeights: camera of Google Street View minus 2.5 m;\n"about": guess from pictures and Copernicus DEM.\nOwn drawing.',font=F(17),fill=GREY)
  im.save(OUT+'/1-real-plan.png')
def edge(z): # edge of the cliff in the box: 14 to 34 cubes on the sea side of the way
  B=waybox();x=min(B,key=lambda q:abs(q[1]-z))[0];return x-(24+9*math.sin(z/31)+5*math.sin(z/11))-(26 if z<140 else 0)
def game():
  k=1.62;w,h=int(320*k),int(1024*k);Q=lambda x,z:(x*k,z*k+90);im=Image.new('RGB',(w+760,h+90),BG);d=ImageDraw.Draw(im);B=waybox()
  d.rectangle((0,90,w,h+90),fill=GREEN);R=range(0,781,10)
  E=[(edge(z),z) for z in R]
  d.polygon([Q(-5,-5)]+[Q(x-16,z) for x,z in E]+[Q(70,810),Q(40,870),Q(20,1030),Q(-5,1030)],fill=SEA)
  d.polygon([Q(x-16+3*math.sin(z),z) for x,z in E]+[Q(x,z) for x,z in E[::-1]],fill='#7b6947')
  d.polygon([Q(x,z) for x,z in E if 140<=z<=640]+[Q(x+44+6*math.sin(z/17),z) for x,z in E[::-1] if 140<=z<=640],fill=ROCK)
  d.polygon([Q(100,775),Q(140,800),Q(150,850),Q(150,930),Q(120,1024),Q(20,1030),Q(40,870),Q(70,810)],fill=SAND)
  d.line([Q(150,800),Q(152,850),Q(160,890),Q(156,930)],fill='#efece2',width=8);d.line([Q(150,800),Q(152,850),Q(160,890),Q(156,930)],fill=BLUE,width=3)
  road=[(243,0),(232,60),(236,112),(230,150),(222,200),(214,280),(208,380),(212,470),(200,560),(192,620),(168,668)]
  d.line([Q(*q) for q in road],fill='#8d8f90',width=int(22*k),joint='curve')
  s=[q for q in B if q[1]>=664]+[(214,930),(232,980),(246,1024)];s=[(x-(0 if z<840 else 6),z) for x,z in s];d.line([Q(*q) for q in s],fill='#8d8f90',width=int(24*k),joint='curve')
  d.line([Q(330,92),Q(270,104),Q(236,114)],fill='#8d8f90',width=int(20*k));dash(d,[Q(330,92),Q(270,104)]+[Q(x+3,z) for x,z in road if z>112]+[Q(x+6,z) for x,z in B if 668<z<=862],'#7a4fa0',3)
  d.polygon([Q(228,866),Q(250,866),Q(278,1024),Q(262,1024)],fill='#e9e2d2');d.polygon([Q(206,872),Q(232,866),Q(262,1024),Q(256,1024)],fill='#e9e2d2')
  for r in(RAIL_A,RAIL_B): d.line([Q(*q) for q in r],fill='#111',width=4)
  H=lambda x0,z0,x1,z1,c='#efe9de':d.rectangle((*Q(x0,z0),*Q(x1,z1)),fill=c,outline='#8c5a45',width=2)
  H(188,184,212,208);d.line([Q(206,166),Q(180,190),Q(180,216),Q(210,216)],fill='white',width=4)                              # white house and its wall
  for z0,x0 in((250,172),(300,164),(548,166),(584,160)): H(x0,z0,x0+26,z0+22)
  H(166,506,200,532,'#ffffff')                                                                                    # villa with towers
  d.line([Q(x+17,z) for x,z in B if 505<=z<=600],fill='white',width=5)
  d.line([Q(x-9,z) for x,z in B if 672<=z<=745],fill='#8a6a42',width=4)                                           # wooden fence
  H(186,772,206,790,'#ffffff')
  for z0 in(700,735): H(184,z0,214,z0+24)
  for z0 in(806,836): H(196,z0,224,z0+22)
  H(134,806,150,828);H(240,820,312,858,'#ffffff');H(232,858,247,871,'#ffffff');d.line([Q(248,868),Q(268,965)],fill=BLUE,width=6);H(150,952,170,966)
  d.line([Q(*q) for q in B],fill=RED,width=6,joint='curve');dash(d,[Q(*q) for q in((172,834),(158,846),(146,880),(120,900))],RED,4)
  NZ=[(n,interp(m,Z)) for n,m,_,_ in SPOT];NZ[2]=('Fork of two roads. The real school stands here: leave it out, the village already has it',NZ[2][1])
  for i,(n,z) in enumerate(NZ): x=min(B,key=lambda q:abs(q[1]-z))[0];tag(d,Q(x,z),i+1,r=14)
  d.text(Q(14,400),'sea',font=F(30,1),fill='#d5e8f0');d.text(Q(60,960),'beach',font=F(24,1),fill='#7a6232')
  d.rectangle((w,0,w+760,h+90),fill=BG);d.rectangle((0,0,w+760,90),fill=BG)
  d.text((20,24),'Proposal for the game: one box of 320 x 176 x 1024 cubes',font=F(34,1),fill=INK)
  y=110;d.text((w+24,y),'Middle of the way: x, z and height y of the ground (sea = 14)',font=F(22,1),fill=INK);y+=44
  for i,((n,z),(_,m,hh,_)) in enumerate(zip(NZ,SPOT)): x=min(B,key=lambda q:abs(q[1]-z))[0];tag(d,(w+42,y+12),i+1,r=15);y=wrap(d,w+72,y,'%s. x %d, z %d, y %d'%(n,x,z,gy(hh)),F(21),660)+10
  y+=20
  for c,t in((RED,'way, %d cubes = %d m = %d seconds'%(L(B),L(B)*.3,L(B)/13)),('#111','rails, end of the tram line of today'),('#7a4fa0','the old line under the road: no rails'),(ROCK,'bare rock and sand on top of the cliff'),('#7b6947','cliff with ledges, blocks at its foot'),('#8d8f90','road'),('#efe9de','houses: places are taste, look is in the table'),(BLUE,'white wall with blue: beach street and tram stop')):
    d.rectangle((w+28,y+4,w+58,y+20),fill=c,outline=GREY);d.text((w+72,y),t,font=F(20),fill=INK);y+=32
  d.line((w+30,y+30,w+30+100*k,y+30),fill=INK,width=5);d.text((w+30,y+38),'100 cubes = 30 m. Village at the top, beach at the bottom.\nThe box is turned by 18 degrees: the real coast runs a little\nto the west of south.',font=F(20),fill=INK)
  im.save(OUT+'/2-game-plan.png')
def heights():
  im=Image.new('RGB',(1700,860),BG);d=ImageDraw.Draw(im);d.text((24,20),'Heights along the way',font=F(34,1),fill=INK)
  def strip(y0,X,Y,title,sea,labels,ticks):
    d.text((24,y0-300),title,font=F(22,1),fill=INK);d.rectangle((70,sea,1650,y0+20),fill=SEA)
    p=[(X(s),Y(s)) for s in SPOT];d.polygon([(p[0][0],y0+20)]+p+[(p[-1][0],y0+20)],fill='#c9b68f');d.line(p,fill=RED,width=6)
    for v,yy in ticks: d.line((70,yy,1650,yy),fill='#cfc8b6');d.text((62,yy),str(v),font=F(17),fill=GREY,anchor='rm')
    d.line(p,fill=RED,width=6)
    for i,q in enumerate(p): tag(d,(q[0],q[1]-24),i+1,r=13);d.text((q[0],q[1]+18),labels[i],font=F(17),fill=INK,anchor='mm')
  X=lambda s:90+s[1]*.84;Y=lambda s:400-s[2]*5.5
  strip(400,X,Y,'Real: metres above the sea, over 1,840 m of way (heights drawn 6.5 times too large)',400,[half(s[2]) for s in SPOT],[(v,400-v*5.5) for v in(0,10,20,30,40)])
  X=lambda s:90+(interp(s[1],Z)-24)*1.8;Y=lambda s:790-(gy(s[2])-14)*2.9
  strip(790,X,Y,'Game: cubes above the bottom of the box, sea at 14 (heights drawn 1.6 times too large)',790,['%d'%gy(s[2]) for s in SPOT],[(v,790-(v-14)*2.9) for v in(14,34,54,74,94)])
  im.save(OUT+'/3-heights.png')
def stop():
  im=Image.new('RGB',(1700,1180),BG);d=ImageDraw.Draw(im);d.text((24,20),'The tram stop of Praia das Maçãs today (June and October 2026)',font=F(34,1),fill=INK)
  k=105;gx,gy0=90,640;T=lambda a,b:(gx+a*k,gy0-b*k)
  R=lambda a,b,c,e,f,o=None,w=2:d.rectangle((*T(a,e),*T(c,b)),fill=f,outline=o,width=w)
  d.text((24,76),'A  Front of the small tram house and the beginning of the wall, seen from the road',font=F(22,1),fill=INK)
  d.rectangle((*T(-.6,0),*T(15,-.35)),fill='#d9d1c0')
  R(0,0,4.6,3.5,'#f2f1ec','#b9b5aa');R(0,0,4.6,.5,BLUE);R(4.3,0,4.6,3.35,BLUE);R(0,0,.3,3.35,BLUE);R(0,3.3,4.6,3.38,BLUE)
  R(-.2,3.5,4.8,3.68,'#c9764a')
  for i in range(26): d.ellipse((*T(-.2+i*.192,3.62),*T(-.02+i*.192,3.44)),fill='#d9885c')
  R(-.05,3.68,4.65,3.9,'#f2f1ec');R(-.05,3.86,4.65,3.92,BLUE)
  g=[(.55,3.9),(.6,4.02),(.85,4.05),(.95,4.15)]+[(2.3-1.3*math.cos(math.radians(a)),4.1+.62*math.sin(math.radians(a))) for a in range(5,176,10)]+[(3.65,4.15),(3.75,4.05),(4.0,4.02),(4.05,3.9)]
  d.polygon([T(*q) for q in g],fill='#f2f1ec');d.line([T(*q) for q in g],fill=BLUE,width=7,joint='curve');R(.62,3.8,3.98,3.95,'#f2f1ec')
  for t,y,z in(('COMPANHIA SINTRA ATLÂNTICO',4.47,12),('PRAIA',4.29,17),('DAS',4.13,11),('MAÇÃS',3.95,17)): d.text(T(2.3,y),t,font=F(z,1),fill=BLUE,anchor='mm')
  for a in(.15,4.45): R(a-.13,3.9,a+.13,4.1,BLUE);d.ellipse((*T(a-.19,4.46),*T(a+.19,4.08)),fill=BLUE)
  d.pieslice((*T(1.6,3.05),*T(3.0,1.65)),180,360,fill='#c8bda6');R(1.6,0,3.0,2.36,'#c8bda6')
  for a in(.95,3.0): R(a,.95,a+.65,2.25,'#c8bda6');R(a+.17,1.1,a+.48,2.1,'#eceae2')
  d.pieslice((*T(1.8,2.85),*T(2.8,1.85)),180,360,fill='#27405e');R(1.8,0,2.8,2.34,BLUE);d.line([T(2.3,0),T(2.3,2.34)],fill='#123a80',width=3)
  for a in(30,60,90,120,150): d.line([T(2.3,2.36),T(2.3+.47*math.cos(math.radians(a)),2.36+.47*math.sin(math.radians(a)))],fill='#e8e8e8',width=2)
  R(4.6,0,14.4,1.7,'#f2f1ec','#b9b5aa');R(4.6,0,14.4,.45,BLUE)
  for a in(7.6,11.4): R(a,0,a+.28,1.68,BLUE);R(a-.14,.45,a,.95,BLUE);R(a-.28,.45,a-.14,.7,BLUE)
  for a in(5.1,6.35,8.2,9.8,12.0,13.2): R(a,.65,a+1.05,1.45,'#77756f');R(a+.06,.7,a+.99,1.4,'#a9a69d')
  R(9.2,0,9.42,5.35,'#8f8f89');d.line([T(6.6,5.0),T(12.4,5.25)],fill='#77776f',width=6);d.text(T(9.55,4.75),'mast: 7.5 m high, arm at 5.9 m (cut here)',font=F(16),fill=GREY)
  for a,b,t in((0,-.75,'front 4.6 m = 15 cubes'),): d.line([T(0,b),T(4.6,b)],fill=INK,width=3);d.text(T(2.3,b-.2),t,font=F(18),fill=INK,anchor='mm')
  d.line([T(4.6,-.75),T(14.4,-.75)],fill=INK,width=3);d.text(T(9.5,-.95),'wall 1.7 m high, posts about 4 m apart, old photos of the tram on it; real length about 40 m',font=F(18),fill=INK,anchor='mm')
  d.text(T(5.0,3.6),'3.6 m',font=F(17),fill=INK,anchor='lm');d.text(T(3.3,4.75),'top 4.7 m',font=F(17),fill=INK,anchor='lm');d.text(T(5.0,2.4),'The same curved top looks\ntowards the wall side too.',font=F(17),fill=GREY)
  d.text((24,790),'B  From above, 1 square = 1 m. South is to the right: the line to Sintra. At 86 m both tracks become one',font=F(22,1),fill=INK)
  k=30;ox,oy=60,840;P=lambda a,b:(ox+a*k,oy+b*k);R=lambda a,b,c,e,f,o=None:d.rectangle((*P(a,b),*P(c,e)),fill=f,outline=o,width=2)
  R(0,0,53,10.4,'#e6dfcf')
  for i in range(54): d.line([P(i,0),P(i,10.4)],fill='#d9d1bf')
  for i in range(11): d.line([P(0,i),P(53,i)],fill='#d9d1bf')
  R(3.9,-.0,8.3,4,'#f2f1ec',BLUE);d.text(P(6.1,2),'house',font=F(17),fill=INK,anchor='mm');R(8.3,.9,53,1.25,'#ffffff',BLUE)
  R(0,8.6,53,10.4,'#77797b')
  for i in range(8,53): R(i,8.25,i+.5,8.6,'#d9b22c');R(i+.5,8.25,i+1,8.6,'#222')
  a=[(9,1.95+.6),(46,3.9),(53,4.0)];b=[(9.5,7.4),(53,7.4)];c=[(24,7.4),(27,7.1),(42,4.1),(46,3.9)]
  for l in(a,b,c):
    for o in(-.5,.5): d.line([P(x,y+o) for x,y in l],fill='#4a3a30',width=4)
  R(8.75,1.75,9.2,3.35,'#d9a62c','#222');R(8.9,6.6,9.4,8.2,'#d9a62c','#222')
  R(11,6.25,21,8.05,'#b5342c','#5a1a16');d.text(P(16,7.15),'the tram waits here, 10 m',font=F(17,1),fill='white',anchor='mm')
  for x in(11,30): R(x-.2,4.9,x+.2,5.3,'#55554f')
  R(15,4.4,16.8,4.9,'#7a4a34');R(17.6,4.4,19.4,4.9,'#7a4a34');d.ellipse((*P(13,4.2),*P(14,5.2)),fill='#f7f6f2',outline=GREY,width=2)
  d.text(P(20,4.65),'benches, white bowl with plants',font=F(16),fill=INK,anchor='lm');d.text(P(31,.5),'white and blue wall, round bushes behind it',font=F(16),fill=INK,anchor='lm');d.text(P(30,9.5),'road Avenida Eugene Levy, about 7 m wide',font=F(16),fill='white',anchor='lm');d.text(P(41,6.2),'link between the tracks',font=F(16),fill=INK,anchor='lm')
  im.save(OUT+'/4-tram-stop.png')
def parts():
  im=Image.new('RGB',(1700,1050),BG);d=ImageDraw.Draw(im);d.text((24,20),'Parts of the way, with sizes',font=F(34,1),fill=INK)
  k=21;B0=548;T=lambda a,b:(60+a*k,B0-b*k);d.text((24,76),'A  Section through the cliff path, sea on the left as on the plan',font=F(22,1),fill=INK)
  d.rectangle((*T(-1,0),*T(73,-1.6)),fill=SEA)
  d.polygon([T(12,-1.6),T(13,1.2),T(16,1.6),T(17,4),T(19,4.4),T(19.6,8),T(20.6,8.4),T(21,12.2),T(22.4,12.5),T(23,14.2),T(26,14.4),T(31,14.2),T(36,14.6),T(41,15.6),T(47,17.2),T(61,18.2),T(73,18.6),T(73,-1.6)],fill='#b9a377')
  for y,x in((1.6,16),(4.4,19),(6.2,19.4),(8.4,20.6),(10.3,20.9),(12.5,22.4)): d.line([T(x,y),T(73,y+1.2)],fill='#96814f',width=3)
  for x,y,s in((5,-.8,3.2),(8.4,-.6,4),(12.2,.2,3),(3,-1,2.2),(14.4,1.6,2.2)): a=T(x,y);d.polygon([(a[0],a[1]),(a[0]+s*k,a[1]+6),(a[0]+s*k*.9,a[1]-s*k*.62),(a[0]+s*k*.15,a[1]-s*k*.7)],fill='#8c7a59',outline='#4f4028')
  d.line([T(28,14.4),T(32.4,14.3)],fill='#e8d6ad',width=12)
  for x in range(24,28): d.ellipse((*T(x,14.9),*T(x+1,14.2)),fill='#7f8a3e')
  for x in range(33,42): d.ellipse((*T(x,15.6+(x-33)*.13),*T(x+1.2,14.4+(x-33)*.13)),fill='#6c7b3b')
  d.rectangle((*T(42,17.4),*T(42.4,15.4)),fill='#f4f2ec',outline=GREY)
  for i in range(14): x=43+i*.35;d.line([T(x,16),T(x+.2,20)],fill='#7c9a4c',width=4)
  d.rectangle((*T(50,20.4),*T(58,17.5)),fill='#f2f1ec',outline=GREY);d.polygon([T(49.4,20.4),T(54,22.6),T(58.6,20.4)],fill='#c9603c')
  for x0,x1,y,t in((23,28,16.6,'5 to 12 m to the edge  '),(28,32.4,18.2,'path 3 to 5 m'),(33,42,16.9+1.6,'ice plant, 5 to 10 m'),):
    d.line([T(x0,y),T(x1,y)],fill=INK,width=3);d.text(((T(x0,y)[0]+T(x1,y)[0])/2,T(0,y)[1]-14),t,font=F(17),fill=INK,anchor='mm')
  d.text(T(42.6,14.2),'garden wall 1.5 to 2 m, giant reeds 3 to 4 m,\nthen houses and the road',font=F(17),fill=INK);d.text(T(1,3.6),'blocks 2 to 5 m, flat sides',font=F(17),fill=INK);d.text(T(24,8.6),'layers 0.5 to 2 m thick, a little tilted; cliff about 15 to 25 m high (guess)',font=F(17),fill=INK)
  y0=1000;k=70
  def head(x,t): wrap(d,x,600,t,F(20,1),380,dy=24)
  head(24,'B  Sea wall and lookout');head(450,'C  Wooden fence at the road');head(870,'D  Terrace at the end of the path');head(1300,'E  Beam at the end of the rails, kerb')
  T=lambda x,a,b:(x+a*k,y0-b*k);R=lambda x,a,b,c,e,f,o=None:d.rectangle((*T(x,a,e),*T(x,c,b)),fill=f,outline=o,width=2)
  for x in(24,450,870,1300): d.rectangle((x,y0,x+385,y0+16),fill='#d9d1c0')
  R(24,.1,0,5.3,1.0,'#cbbd9c','#8d8067');R(24,.0,1.0,5.4,1.18,'#ded3b8','#8d8067');R(24,3.3,0,4.2,.5,'#ded3b8','#8d8067');d.text(T(24,0,2.1),'1.0 to 1.1 m high, 0.5 m thick,\nstone seats 0.45 m, paved walk\n3 to 4 m wide beside it',font=F(17),fill=INK)
  for a in(.3,2.3,4.3): R(450,a,0,a+.16,1.15,'#8a6a42')
  for b in(.35,1.0): R(450,.0,b,5.2,b+.12,'#a5814f')
  d.line([T(450,.4,.4),T(450,2.3,1.05)],fill='#a5814f',width=8);d.line([T(450,2.5,1.05),T(450,4.3,.4)],fill='#a5814f',width=8);d.text(T(450,0,2.1),'posts 2 m apart, 1.1 m high,\ntwo rails and a cross piece',font=F(17),fill=INK)
  R(870,0,0,5.3,2.1,'#a99b86','#6e6454')
  import random;random.seed(4)
  for i in range(60): a=random.random()*4.9;b=random.random()*1.75;R(870,a,b,a+.25+random.random()*.25,b+.2+random.random()*.12,random.choice(['#c2b49c','#b08a70','#d3c8b4','#94866f']))
  for a in(.3,2.1,3.9): R(870,a,2.1,a+.18,3.2,'#6e3f2c')
  for a in(.4,2.2):
    for b in(2.95,2.55): d.arc((*T(870,a,b+.12),*T(870,a+1.75,b-.22)),0,180,fill='#5f7f78',width=5)
  d.text(T(870,0,4.55),'stone wall about 2 m, dark red posts\n1.1 m, two green ropes, steps down\nto a lower terrace',font=F(17),fill=INK)
  for i in range(8): R(1300,.3+i*.32,.75,.3+i*.32+.32,1.05,'#d9a62c' if i%2 else '#222')
  R(1300,1.45,0,1.7,.75,'#222')
  for i in range(5): R(1300,3.2+i*.42,0,3.2+i*.42+.42,.22,'#d9b22c' if i%2 else '#222')
  d.text(T(1300,0,2.1),'beam 2.6 m wide, 0.3 m high, top at\n1.05 m; kerb 0.2 m high,\nstripes 0.5 m, paint worn',font=F(17),fill=INK)
  im.save(OUT+'/5-parts.png')
real();game();heights();stop();parts()
