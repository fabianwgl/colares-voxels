# pena.py: own drawings of the Pena palace (outlines: OpenStreetMap; walls, stairs and ramps: read by eye from the view from above in Google Maps)
import random
from draw import *
f=lambda p:((p[0]-323)/10.95,-1110.8-(p[1]-438)/10.95)          # pixel of the view from above -> metres east, north
g=lambda p:((p[0]-323)/5.5+21.7,-1110.8-(p[1]-438)/5.5)
def pc(e,n): return 175+(-1068-n)*2.5,492.5-2.5*e                # game: palace at 3/4 of the real size
def py(m): return 110+(m-478)*2.5 if m>=478 else 30+(m-410)*1.18
RED,YEL,TIL,GOL,STO,ROOF,BLUE,PAV,SET=('#a8322a','#e0a01c','#857a8e','#e2c34e','#a59e8f','#c9785a','#6f7a80','#ddd2bb','#b5afa6')
AREA=[([g(p) for p in [(300,740),(345,735),(430,740),(440,745),(395,830),(330,845),(260,870),(320,810)]],SET),
 ([f(p) for p in [(470,350),(600,365),(622,430),(585,560),(560,620),(480,610),(430,640),(330,740),(285,790),(290,700),(385,520),(430,470),(470,400)]],PAV),
 ([f(p) for p in [(200,270),(290,225),(330,270),(300,300),(385,290),(340,400),(300,450),(225,580),(150,560),(175,450)]],PAV),
 ([f(p) for p in [(280,195),(370,110),(430,200),(330,265)]],PAV),
 ([f(p) for p in [(350,800),(480,720),(520,715),(600,700),(645,700),(650,800),(655,880),(560,920),(480,900)]],SET)]
RAMP=[(41,-1167)]+[f(p) for p in [(740,960),(770,860),(808,760),(818,600),(810,510),(750,458),(690,475),(645,540),(638,620),(632,700)]]
B=[([g(p) for p in [(315,190),(418,187),(415,320),(283,330),(285,322),(320,290)]],ROOF),
 ([g(p) for p in [(195,255),(265,200),(315,195),(320,290),(285,322),(250,275)]],ROOF),
 ([f(p) for p in [(385,290),(430,215),(470,215),(465,330),(430,355)]],YEL),
 ([f(p) for p in [(470,215),(708,215),(708,270),(565,270),(565,345),(470,330)]],YEL),
 ([f(p) for p in [(345,400),(385,345),(440,380),(420,450),(385,505),(300,460)]],GOL),
 ([f(p) for p in [(300,460),(383,510),(318,630),(225,585)]],TIL),
 ([g(p) for p in [(160,612),(300,680),(225,780),(180,745),(130,670)]],YEL),
 ([f(p) for p in [(470,620),(560,620),(545,710),(465,690)]],'#d8c48a'),
 ([f(p) for p in [(560,645),(685,665),(695,725),(665,730),(660,690),(560,668)]],'#d8c48a')]
QT=[f(p) for p in [(565,270),(705,270),(745,270),(740,310),(690,300),(600,345),(565,345)]]
C=[((-11,-1133),7.1,YEL,BLUE),((-16.4,-1126),2.8,YEL,BLUE),((11.1,-1103.3),2.3,TIL,GOL),((7.1,-1111),2.3,TIL,GOL),((-.7,-1162.4),3.6,YEL,ROOF),((-15.6,-1152.6),2.6,STO,STO),((16.6,-1153.4),1.5,YEL,GOL),((35.8,-1097.3),3,YEL,'#c9785a'),((-4.6,-1078.5),2,RED,RED)]
SQ=[((13.5,-1070),6.5,RED),((38,-1086),5,RED)]
PROW=[f(p) for p in [(455,572),(505,585),(530,510),(550,425),(535,412)]]
TUN=[f((512,700)),f((520,620)),f((560,575))]
CAST=[f(p) for p in [(605,365),(617,425),(595,495),(575,570)]]
S=[('Forecourt with trees, end of the drive',(44,-1168),478,(0,0)),('Hairpin of the ramp, round wall above',(41,-1113),483,(26,-22)),('Arab gate, horseshoe arch with tiles',(33,-1133),487,(30,8)),('Small square before the main gate',(24,-1146),488,(0,0)),('Porta Férrea with drawbridge and flag',(17,-1135),491,(-30,16)),('White arcade tunnel, 20 m, then stairs',(18.5,-1127),494,(30,-10)),('Terrace of the Triton: tiles, two gold domes',(16,-1112),499,(0,0)),('Triton arch, passage through the house',(7.2,-1106.5),499,(-34,-20)),('Pátio dos Arcos, yellow arcade, sea view',(-7,-1104),499,(0,0)),('Stairs beside a big rock',(4,-1097),502,(0,-26)),('Upper court: chapel, black-and-white spire',(1,-1088),504,(0,0)),('Red clock tower',(13.5,-1070),504,(0,0)),('Queen\'s terrace, stone railing, sun cannon',(28,-1098),506,(0,0)),('Narrow walk around the walls, turrets',(43,-1083),500,(16,0)),('Big round tower, grey-blue dome',(-11,-1133),499,(0,0)),('Old stables: café roof, onion tower',(4,-1155),496,(0,0)),('Cloister, only seen from above',(25,-1078),504,(0,0))]
def body(d,P,m,seed=2):
  poly=lambda q,c,o=None:d.polygon([P(*a) for a in q],fill=c,outline=o)
  line=lambda q,c,w:d.line([P(*a) for a in q],fill=c,width=max(2,int(w*m)),joint='curve')
  line(RAMP,'#7d7768',5.6);line(RAMP,SET,4.4)
  for q,c in AREA: poly(q,c)
  for q,c in B: poly(q,c,'#3c352c')
  poly(QT,'#c9785a','#efe6cf');line(QT[1:],'#efe6cf',.7)
  hole=[(21,-1074.3),(28.6,-1074.3),(28.6,-1082.4),(21,-1082.4)];poly(hole,'#efe9da','#3c352c')
  line([f(p) for p in [(280,195),(200,270),(175,450),(140,560)]],YEL,1.2)
  line([g(p) for p in [(375,95),(385,150),(420,172),(445,190),(452,255),(445,300),(438,345)]],'#a59e8f',1.6)
  line(PROW,RED,1);line(CAST,'#8f897d',1.8);line([f(p) for p in [(585,560),(480,612),(430,640),(330,735),(290,790)]],'#8f897d',1.3)
  line(TUN,'#ffffff',1.8)
  for q in ([(300,300),(345,275),(392,240)],[(440,625),(405,660)],[(556,585),(560,560)]): line([f(p) for p in q],'#7a1d10',1.5)
  def circ(c,r,a,b):
    x,y=P(*c);R=r*m;d.ellipse((x-R,y-R,x+R,y+R),fill=a,outline='#3c352c',width=2);R*=.8;d.ellipse((x-R,y-R,x+R,y+R),fill=b)
  for q in C: circ(*q)
  for c,s,k in SQ: poly([(c[0]-s/2,c[1]-s/2),(c[0]+s/2,c[1]-s/2),(c[0]+s/2,c[1]+s/2),(c[0]-s/2,c[1]+s/2)],k,'#2b1512')
  for p in CAST: circ(p,1.2,'#efe2b0','#d8c48a')
  poly([(1.3,-1083.8),(3.7,-1083.8),(3.7,-1086.2),(1.3,-1086.2)],'#efe9da','#222222')
def legend(im,d,w,rows,y,x0=24):
  for i,s in rows:
    tag(d,(w+38,y+12),chr(65+i),r=15);l=''
    for q in s.split():
      if d.textlength(l+' '+q,font=F(20))>540: d.text((w+66,y),l.strip(),font=F(20),fill=INK);y+=25;l=''
      l+=' '+q
    d.text((w+66,y),l.strip(),font=F(20),fill=INK);y+=37
  return y
def grass(im,w,h):
  d=ImageDraw.Draw(im);random.seed(2)
  for i in range(1100):
    x,y=random.randint(0,w),random.randint(90,h+90);r=random.randint(8,24);d.ellipse((x-r,y-r,x+r,y+r),fill=random.choice(['#c4d1a6','#bccb9c','#cbd6ae']))
  return d
def plan():
  k=9.6;E0,N0=-34,-1056;w,h=int(100*k),int(126*k);P=lambda e,n:((e-E0)*k,(N0-n)*k+90)
  im=Image.new('RGB',(w+640,h+90),'#cfdab4');d=grass(im,w,h);body(d,P,k)
  for i,(n,p,m,o) in enumerate(S):
    x,y=P(*p);a,b=o
    if o!=(0,0): d.line((x,y,x+a*1.3,y+b*1.3),fill='#b3261e',width=3)
    tag(d,(x+a*1.3,y+b*1.3),chr(65+i))
  im.paste('#f6f3ea',(w,0,w+640,h+90));im.paste('#f6f3ea',(0,0,w+640,90));d.text((20,24),'The Pena palace: the real place from above',font=F(34,1),fill=INK)
  d.text((w+20,110),'Letters, in the order of the walk',font=F(23,1),fill=INK);y=legend(im,d,w,[(i,n+', %d m'%m) for i,(n,p,m,o) in enumerate(S)],152)
  for c,t in ((RED,'red: the old monastery'),(YEL,'yellow: the new palace, stables, arcades'),(TIL,'middle wing with violet tiles'),(BLUE,'grey-blue dome'),(GOL,'gold domes'),(ROOF,'tile roofs and terraces of red tiles'),('#7a1d10','stairs'),(SET,'grey setts'),('#ffffff','white arcade tunnel')): d.rectangle((w+26,y+5,w+56,y+21),fill=c);d.text((w+66,y),t,font=F(19),fill=INK);y+=28
  d.line((w+28,y+22,w+28+20*k,y+22),fill=INK,width=5);d.text((w+28,y+30),'20 m, north is up',font=F(19),fill=INK)
  d.text((w+28,y+62),'Outlines: OpenStreetMap contributors (ODbL).\nWalls, ramps, stairs: by eye from pictures from above. Own drawing.',font=F(16),fill=GREY);im.save(OUT+'/pena-1-real-plan.png')
WAY=[('From the castle, forest path',(10,262),30),('Estrada da Pena, end closed by a parked green bus',(28,205),32),('Road bend between mossy walls',(92,112),40),('Park gate, two low yellow houses',(190,50),49),('Drive of grey setts under old trees',(330,72),72),('Lamp, steps on the left: short cut',(415,200),91),('Fork, first full view of the palace',(250,248),100)]
RD=[(28,215),(50,180),(66,140),(92,112),(130,95),(160,62),(190,50),(255,52),(330,72),(390,125),(415,200),(370,226),(310,240),(250,248),(262,268),(330,296),(400,338),(436,378),(432,395)]
def game():
  k=2.75;w,h=640*0+int(640*k*.94),int(512*k);w=int(600*k);Q=lambda x,z:((600-z)*k,x*k+90);P=lambda e,n:Q(*pc(e,n))
  im=Image.new('RGB',(w+640,h+90),'#cfdab4');d=grass(im,w,h)
  L=lambda q,c,b:d.line([Q(*a) for a in q],fill=c,width=int(b*k),joint='curve')
  L([(0,270),(28,258),(40,200)],'#d8c79c',7);L(RD,'#7d7768',18);L(RD,SET,14);L([(415,200),(408,240),(420,290),(424,345)],'#7a1d10',5)
  body(d,P,2.5*k)
  x,y=Q(190,50);d.rectangle((x-30,y-34,x-6,y+34),fill=YEL,outline=INK);d.rectangle((x+14,y-34,x+38,y+34),fill=YEL,outline=INK)
  for i,(n,(x,z),yy) in enumerate(WAY): tag(d,Q(x,z),str(i+1),r=17)
  for i,(n,p,m,o) in enumerate(S):
    x,y=P(*p);a,b=o
    if o!=(0,0): d.line((x,y,x+a,y+b),fill='#b3261e',width=2)
    tag(d,(x+a,y+b),chr(65+i),r=13)
  im.paste('#f6f3ea',(w,0,w+640,h+90));im.paste('#f6f3ea',(0,0,w+640,90));d.text((20,24),'Proposal for the game: box 512 x 252 x 640, the palace at 3/4 of its real size, the way much shorter',font=F(32,1),fill=INK)
  y=104;d.text((w+20,y),'The way: x, z, and y of the ground',font=F(23,1),fill=INK);y+=38
  for i,(n,(x,z),yy) in enumerate(WAY):
    tag(d,(w+38,y+12),str(i+1),r=15);d.text((w+66,y),'%d, %d, %d'%(x,z,yy),font=F(19,1),fill=INK);d.text((w+190,y),n,font=F(17),fill=INK);y+=33
  y+=8;d.text((w+20,y),'The palace: x, z, and y of the floor',font=F(23,1),fill=INK);y+=38
  for i,(n,p,m,o) in enumerate(S):
    x,z=pc(*p);tag(d,(w+38,y+12),chr(65+i),r=15);d.text((w+66,y),'%d, %d, %d'%(x,z,py(m)),font=F(19,1),fill=INK);d.text((w+190,y),n.split(',')[0],font=F(17),fill=INK);y+=33
  d.line((w+28,y+22,w+28+100*k,y+22),fill=INK,width=5);d.text((w+28,y+30),'100 cubes = 30 m in the game; north is up (x grows south, z west)',font=F(17),fill=INK)
  d.text((w+28,y+58),'z 600 to 640 is forest. Own drawing.\nOutlines: OpenStreetMap contributors (ODbL).',font=F(16),fill=GREY)
  for z in range(50,600,50): d.text(((600-z)*k,h+76),'z%d'%z,font=F(17,1),fill=INK,anchor='mm')
  for x in range(50,512,50): d.text((6,x*k+90),'x%d'%x,font=F(17,1),fill=INK,anchor='lm')
  im.save(OUT+'/pena-2-game-plan.png')
Y2=['#e0a01c','#d8951a','#e8ac2c','#cf8c1c'];R2=['#a8322a','#9b2c25','#b53c32'];V2=['#857a8e','#786e84','#8f8597'];S2=['#a59e8f','#989182','#b2ab9c'];W2='#efe9da';K2='#26303a';G2=['#e2c34e','#d6b440','#ecd06a'];B2=['#6f7a80','#667077','#7a858b'];CR=['#d8c48a','#cdb87c','#e0ce98'];RO=['#c9785a','#bd6d50'];WG=['#8f897d','#857f73','#9a9488']
class Grid:
  def __init__(s,W0,H0,C): s.C=C;s.im=Image.new('RGB',(W0*C,H0*C),'#f6f3ea');s.d=ImageDraw.Draw(s.im)
  def px(s,x,y,c): C=s.C;c=random.choice(c) if isinstance(c,list) else c;s.d.rectangle((x*C,y*C,x*C+C-1,y*C+C-1),fill=c)
  def box(s,x,y,w,h,c):                                      # x,y = left foot, y = first row above the ground line
    for j in range(h):
      for i in range(w): s.px(x+i,y-1-j,c)
  def teeth(s,x,y,w,c,on=2,off=1,h=2):
    for i in range(0,w-on+1,on+off): s.box(x+i,y,on,h,c)
  def win(s,x,y,w=3,h=5,fr=W2,g=K2,r=1):                     # window with a pale frame and a round top
    s.box(x-1,y+1,w+2,h+2,S2);s.box(x,y,w,h,g)
    s.box(x+w//2,y,1,h,fr)
    if r: s.px(x,y-h,S2);s.px(x+w-1,y-h,S2)
  def dome(s,cx,y,rx,ry,c,rib=None):
    for j in range(ry):
      w=round(rx*math.sqrt(1-((j+.3)/ry)**2))
      for i in range(-w,w+1): s.px(cx+i,y-1-j,rib if rib and i%4==0 else c)
  def t(s,x,y,q,b=0,z=17): s.d.text((x*s.C,y*s.C),q,font=F(z,b),fill=INK)
def face():
  random.seed(4);G=Grid(236,152,9);o=95;p=G.box;X=6
  G.d.rectangle((0,0,236*9,152*9),fill='#f6f3ea');G.d.rectangle((0,12*9,222*9,130*9),fill='#dfe8ec')
  # trees and slope
  for x in range(222):
    h=int(6+3*math.sin(x/7)+3*math.sin(x/3.1));p(x,130,1,h+(8 if x>140 else 0),['#4d6a37','#5b7a40','#43602f'])
  # clock tower, behind
  x=X+146;O=o;p(x,O-12,16,8,R2);o=O-5;p(x,o-12,16,30,R2);p(x,o-12,2,30,WG);p(x+14,o-12,2,30,WG);p(x-1,o-42,18,2,WG);G.teeth(x-1,o-44,18,WG);p(x+1,o-44,14,19,R2);p(x+4,o-49,8,8,W2)
  G.d.ellipse(((x+4)*9,(o-57)*9,(x+12)*9-1,(o-49)*9-1),fill='#ece6d6',outline='#3a3a3a',width=3);G.d.line(((x+8)*9,(o-53)*9,(x+8)*9,(o-56)*9),fill=K2,width=3);G.d.line(((x+8)*9,(o-53)*9,(x+10)*9,(o-52)*9),fill=K2,width=3)
  G.teeth(x+1,o-63,14,WG);[G.win(x+a,o-26,2,5) for a in (5,9)]
  for a in (-1,14): p(x+a,o-58,3,9,R2);p(x+a,o-67,3,3,WG);p(x+a+1,o-70,1,3,WG)
  o=O
  # yellow wing behind the queen's terrace
  p(X+129,o-14,70,17,Y2);G.teeth(X+129,o-31,70,WG,2,1,3)
  for a in range(134,196,9): G.win(X+a,o-19,3,6)
  # red corner tower
  p(X+197,o+4,12,41,R2);G.teeth(X+197,o-37,12,WG);p(X+207,o-30,3,10,R2);p(X+207,o-40,3,2,WG);p(X+208,o-42,1,3,WG);G.win(X+201,o-22,3,6)
  # galleries, two rows of arches, terrace on top
  p(X+129,o,68,17,Y2);p(X+129,o-16,68,1,RO);p(X+129,o-17,68,3,'#e6dcc4')
  for a in range(X+130,X+196,2): G.px(a,o-19,'#8f8468')
  for r in (0,8):
    for a in range(152,190,5): p(X+a,o-1-r,4,5,K2);G.px(X+a,o-6-r,Y2);G.px(X+a+3,o-6-r,Y2);p(X+a+4,o-1-r,1,5,W2)
  for a in (133,141): G.win(X+a,o-2,3,5);G.win(X+a,o-10,3,4,r=0)
  # gold towers and triton bay
  p(X+108,o,10,34,S2);p(X+110,o-14,6,9,WG);G.win(X+112,o-15,3,7);p(X+110,o-10,6,4,['#7d7768','#6f695b','#8b8576']);p(X+111,o-26,5,1,WG)
  p(X+110,o,6,9,K2);G.px(X+110,o-9,S2);G.px(X+115,o-9,S2)
  G.dome(X+113,o-34,8,7,G2)
  for a in (97,118):
    p(X+a,o,11,38,V2);p(X+a,o,1,38,S2);p(X+a+10,o,1,38,S2);G.teeth(X+a-1,o-38,13,WG);p(X+a-1,o-36,13,2,S2)
    for y in (3,13,26): G.win(X+a+4,o-y,3,5)
    G.dome(X+a+5,o-40,5,6,G2);p(X+a+5,o-46,1,2,'#b08d2c');p(X+a,o-11,11,1,S2);p(X+a,o-22,11,1,S2)
  # tiled front
  p(X+57,o,40,30,V2);p(X+65,o,24,34,V2);p(X+57,o-30,40,2,WG);p(X+65,o-34,24,2,WG)
  for a in (57,64,89,96): p(X+a,o,1,30,S2)
  p(X+57,o-11,40,1,S2)
  for a in (59,67,83,91): G.win(X+a,o-3,3,5);G.win(X+a,o-14,3,6)
  p(X+73,o,8,11,WG);p(X+74,o,6,10,K2);p(X+71,o-11,12,3,S2);G.win(X+75,o-15,4,8)
  for a in (68,76,84): G.d.ellipse(((X+a)*9,(o-29)*9,(X+a+3)*9,(o-26)*9),fill=K2,outline='#efe9da',width=5)
  # big round tower
  for j in range(46):
    for i in range(35): G.px(X+22+i,o-1-j,WG if j in (15,30) else ['#c98c1a'] if i<4 or i>30 else Y2)
  p(X+21,o-46,37,2,WG)
  for y in (4,19,34):
    for a in (27,38,49): G.win(X+a,o-y,3,6)
  G.dome(X+39,o-48,15,16,B2,'#4f595f');G.teeth(X+21,o-48,37,Y2,2,1,2);p(X+38,o-64,3,4,'#8a7a60');G.dome(X+39,o-68,2,2,['#8a7a60']);p(X+39,o-70,1,4,'#8a7a60')
  # pinnacle tower
  p(X+2,o+34,13,42,S2);G.teeth(X+1,o-8,15,WG);p(X+5,o-8,7,7,S2);p(X+6,o-15,5,6,WG);p(X+7,o-21,3,4,S2);p(X+8,o-25,1,4,WG)
  # old stables
  p(X+15,o+34,44,31,Y2);p(X+15,o+34,44,4,WG);G.teeth(X+15,o+3,44,WG,2,1,3)
  for a in (18,30,42): G.win(X+a,o+16,4,7);p(X+a-1,o+17,6,1,WG);G.win(X+a,o+30,3,6)
  p(X+49,o+34,6,10,K2);p(X+50,o+24,4,1,K2)
  p(X+58,o+34,5,34,Y2);p(X+57,o,7,2,S2);[p(X+a,o-2,1,5,W2) for a in (57,59,61,63)];p(X+56,o-7,9,3,G2);G.dome(X+60,o-10,4,4,G2);p(X+60,o-14,1,2,'#b08d2c')
  # wall of the terrace with pointed arches and turrets
  p(X+63,o+34,147,33,S2);G.teeth(X+63,o+1,147,WG,2,1,2);p(X+96,o+7,46,7,R2);p(X+116,o+7,5,5,K2)
  for a in range(148,206,14):
    for j in range(17):
      w=5 if j<11 else 5-(j-10)*5//7
      for i in range(-w,w+1): G.px(X+a+i,o+24-j,'#3b4038')
  for a in (98,136,155,172): p(X+a,o+10,8,9,CR);G.teeth(X+a-1,o+1,10,W2,2,1,3);p(X+a+2,o+12,4,2,CR)
  # main gate and arab gate
  p(X+88,o+34,26,17,CR);
  for j in range(17):
    for i in range(26):
      if (i//2+j//2)%2: G.px(X+88+i,o+33-j,'#b9a878')
  p(X+97,o+34,8,11,WG);p(X+98,o+34,6,10,K2);G.teeth(X+88,o+17,26,WG)
  for a in (87,112): p(X+a,o+23,4,10,S2);G.dome(X+a+1,o+13,2,3,WG)
  p(X+100,o+17,1,9,W2);p(X+101,o+9,3,3,'#b3261e');p(X+101,o+9,1,3,'#2f6a3a')
  p(X+120,o+34,24,22,CR);G.teeth(X+120,o+12,24,WG);p(X+124,o+34,16,18,WG);p(X+126,o+34,12,15,['#9fb4b4','#c4d2cf','#7f9ca4']);p(X+128,o+34,8,9,K2);p(X+127,o+27,10,4,K2);p(X+129,o+23,6,1,K2)
  p(0,o+36,222,2,SET)
  G.t(2,2,'Pena palace, the side everybody knows, unrolled from south-west to north-east. Each square is one cube of the game (0.3 m), palace at 3/4 of the real size',1,25)
  G.t(2,6,'y 0 in the scale is the terrace of the Triton (game y 162). Colours are the suggested ones. The clock tower stands further back in reality.',0,21)
  for v in range(-30,75,10): G.d.line((222*9,(o-v)*9,223.5*9,(o-v)*9),fill=INK,width=3);G.t(224.3,o-v-1.2,'%+d'%v if v else '0',0,19)
  for a,q in ((2,'Pinnacle tower'),(25,'Big round tower, behind; old stables, in front'),(82,'Main gate; tiled front above'),(124,'Arab gate; gold domes'),(152,'Clock tower, behind; galleries'),(196,'Red corner tower')): G.t(a+X-4,132,q,1,16)
  G.im.crop((0,0,236*9,136*9)).save(OUT+'/pena-3-front.png')
def details():
  random.seed(5);G=Grid(182,108,11);p=G.box;T=lambda x,y,a,b: (G.t(x,y,a,1,19),G.t(x,y+2,b,0,16))
  G.t(2,1.5,'Pena palace, parts. Each square is one cube of the game (0.3 m)',1,30)
  # arcade
  b=42;x0=3;p(x0,b,40,17,Y2);p(x0,b,4,18,Y2);p(x0+36,b,4,18,Y2)
  for i in range(4):
    x=x0+5+i*8;p(x,b-4,6,6,'#bcd6e4');p(x-1+0,b-10,8,3,'#bcd6e4');p(x,b-13,6,1,'#bcd6e4');p(x+6,b-4,2,6,['#7a6656','#6b5a4d']);p(x+6,b-10,2,1,'#8a7a66')
    if i<3: p(x+6,b-13,2,2,'#bcd6e4')
  p(x0+36,b-4,1,9,Y2);p(x0,b-17,40,1,WG);G.teeth(x0+1,b-18,38,S2,4,2,2);G.teeth(x0+2,b-20,37,S2,2,4,1);T(3,43.5,'Pátio dos Arcos: arcade wall','bay 8 wide, parapet 4, opening 10, round hole 2, teeth on top')
  # chapel porch
  x0=52;p(x0,b,18,3,S2)
  for a in (0,8,16): p(x0+a,b-3,2,9,S2)
  p(x0,b-12,18,3,WG);p(x0+2,b-12,6,1,K2);p(x0+10,b-12,6,1,K2)
  for j in range(20):
    w=max(0,round(7*(1-j/20)))
    for i in range(-w,w+1): G.px(x0+9+i,b-16-j,'#f1ede0' if (j+(i%4 if i%4<3 else 1))%4<2 else '#2b2b2b')
  p(x0+9,b-36,1,1,WG);T(50,43.5,'Porch of the chapel','spire of black and white zigzag tiles, 20 high')
  # onion tower
  x0=83;p(x0+2,b,9,9,CR);p(x0+1,b-9,11,1,S2)
  for a in (2,4,6,8,10): p(x0+a,b-10,1,6,W2)
  p(x0+1,b-16,11,3,S2);
  for j,w in enumerate((5,6,7,7,7,6,5,3,2,1)): p(x0+6-w,b-19-j,2*w+1,1,G2)
  p(x0+6,b-29,1,3,'#b08d2c');T(80,43.5,'Onion tower of the stables','gold tiles, 9 thin columns')
  # turrets
  x0=110;p(x0,b,8,3,WG);p(x0+1,b-3,6,8,CR);p(x0,b-11,8,1,S2);G.teeth(x0,b-12,8,W2,2,1,2)
  x0=124;p(x0,b,6,11,WG);p(x0+2,b-5,1,4,K2);p(x0-1,b-11,8,1,S2);G.dome(x0+3,b-12,4,4,WG,'#6a655a');p(x0+3,b-16,1,2,WG);T(108,43.5,'Turrets','cream: terrace; grey: walk on the walls')
  # teeth
  x0=145
  for i,(q) in enumerate((0,1,2)):
    x=x0+i*11;p(x,b,9,5,[S2,Y2,WG][i])
    if i==0: G.teeth(x,b-5,9,S2,3,3,3)
    if i==1:
      for a in (0,5): p(x+a,b-5,4,1,WG);p(x+a,b-6,3,1,WG);p(x+a,b-7,2,1,WG)
    if i==2:
      for a in (0,3,6): p(x+a,b-5,2,2,WG);G.px(x+a,b-8,WG)
  T(143,43.5,'Three kinds of teeth','plain; steps; small teeth')
  # main gate
  b=98;x0=3;p(x0+4,b,34,20,S2)
  for j in range(20):
    for i in range(34):
      a=(i%4,j%4);G.px(x0+4+i,b-1-j,'#cfc6b2' if a in((1,1),(1,2),(2,2)) else '#6f6858' if a in((3,0),(2,0),(3,1),(0,0)) else '#a59e8f')
  p(x0+14,b,14,15,['#8b8475','#bdb5a3']);p(x0+16,b,10,13,Y2);p(x0+17,b,8,12,W2);p(x0+18,b,6,10,'#d6d2c6');p(x0+19,b-2,4,7,'#b7b2a4');p(x0+17,b,8,1,'#7a5a3c')
  G.teeth(x0+4,b-20,34,WG,4,2,3)
  for a in (0,37): p(x0+a,b-13,5,12,['#b9b09c','#8b8475']);G.dome(x0+a+2,b-25,3,4,S2);p(x0+a+1,b-9,3,4,WG)
  p(x0+21,b-23,1,14,W2);p(x0+22,b-33,2,4,'#2f6a3a');p(x0+24,b-33,4,4,'#b3261e');G.px(x0+24,b-35,'#e2c34e');T(3,99.5,'Porta Férrea: stone points, 2 round turrets, flag','opening 8 wide, 12 high; wooden bridge; white tunnel behind')
  # arab gate
  x0=54;p(x0,b,30,33,CR);p(x0+4,b,22,30,S2);p(x0,b-33,30,3,WG);G.teeth(x0,b-36,30,WG,4,2,3);cx=x0+15
  def hs(r,c,cy,foot):
    for j in range(-r,r+1):
      w=int(math.sqrt(r*r-j*j))
      for i in range(-w,w): G.px(cx+i,b-cy-1-j if 1 else 0,c)
    p(cx-foot,b,foot*2,cy-r+3,c)
  hs(9,['#9fb4b4','#c4d2cf','#7f9ca4'],18,7);hs(6,S2,9,5);hs(5,K2,9,4);T(54,99.5,'Arab gate: a big arch, a small one inside','small arch 10 wide, 14 high; tiles pale blue-green')
  # triton window
  x0=94;p(x0,b,36,46-6,V2)
  for j in range(0,40,3):
    for i in range(0,36,3): G.px(x0+i,b-1-j,'#aebccb')
  p(x0+8,b,20,40,S2);p(x0+12,b,12,13,WG);p(x0+13,b,10,11,K2);p(x0+14,b-11,8,2,K2);p(x0+16,b-13,4,1,K2)
  q=['#c9bfa6','#a89d84','#7d745f','#b5ab92']
  for j,w in enumerate((2,4,6,7,7,7,6,6,7,8,8)): p(x0+18-w,b-15-j,2*w,1,q)
  p(x0+15,b-18,6,4,'#d8cfb8');p(x0+17,b-22,3,3,'#e2dac4');p(x0+13,b-20,2,5,'#d8cfb8');p(x0+21,b-20,2,5,'#d8cfb8');p(x0+17,b-22,1,1,K2);p(x0+19,b-22,1,1,K2)
  p(x0+10,b-26,16,9,q);p(x0+14,b-26,8,8,W2);p(x0+15,b-26,3,7,K2);p(x0+18,b-26,3,7,K2);p(x0+11,b-35,14,2,q);p(x0+13,b-37,10,1,q);T(94,99.5,'Triton: head, two arms, shells, window above','16 wide; use small cubes for face, shells, branches')
  # clock
  x0=145;p(x0,b,16,22,R2);p(x0,b,2,22,S2);p(x0+14,b,2,22,S2);p(x0+5,b-8,2,6,K2);p(x0+9,b-8,2,6,K2);p(x0+4,b-5,8,2,S2);p(x0-1,b-22,18,2,WG);G.teeth(x0-1,b-24,18,WG)
  p(x0+1,b-24,14,18,R2);G.d.ellipse(((x0+4)*11,(b-37)*11,(x0+12)*11,(b-29)*11),fill='#ece6d6',outline='#3a3a3a',width=4);G.d.line(((x0+8)*11,(b-33)*11,(x0+8)*11,(b-36)*11),fill=K2,width=4);G.d.line(((x0+8)*11,(b-33)*11,(x0+10)*11,(b-32)*11),fill=K2,width=4)
  G.teeth(x0+4,b-42,8,WG)
  for a in (-1,14): p(x0+a,b-36,3,9,R2);p(x0+a,b-45,3,2,WG);p(x0+a+1,b-47,1,2,WG)
  T(143,99.5,'Clock tower: 16 wide, 58 above its court','four round corner turrets, clock on each side')
  G.im.save(OUT+'/pena-4-parts.png')
if __name__=='__main__': plan();game();face();details()
