# draw.py: own drawings for the guide of Estefânia: real plan, plan for the game, heights, house fronts, parts. Usage: draw.py <folder for the pictures>
import sys,os
from plan import *
from PIL import Image,ImageDraw,ImageFont
OUT=sys.argv[1] if len(sys.argv)>1 else '.'
F=lambda s,b=0:ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial%s.ttf'%(' Bold' if b else ''),s)
BG='#f6f3ea';INK='#22302a';RED='#c8402a';GREY='#8b877c';BLUE='#2f5fa8'
def tag(d,p,n,c=RED,r=17):
  d.ellipse((p[0]-r,p[1]-r,p[0]+r,p[1]+r),fill=c,outline='white',width=2);d.text(p,str(n),font=F(int(r*1.15),1),fill='white',anchor='mm')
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
NAME={'Museu de Arte Moderna':'#e3c766','Vila Alda':'#dfe7ee','Centro Cultural Olga Cadaval':'#efe3a4','Estação Ferroviária de Sintra':'#d98a6c'}
def real():
  k=2.1;E0,N1=355,905;w,h=int(560*k),int(760*k);P=lambda q:((q[0]-E0)*k,(N1-q[1])*k+90)
  im=Image.new('RGB',(w+640,h+90),BG);d=ImageDraw.Draw(im);d.rectangle((0,90,w,h+90),fill='#dfe5cf')
  for e in W:
    t=e.get('tags',{})
    if t.get('leisure') in('park','garden') or t.get('landuse') in('grass','forest') or t.get('natural')=='wood': 
      g=geo(e)
      if len(g)>3: d.polygon([P(q) for q in g],fill='#c3d3a3')
  for e in W:
    t=e.get('tags',{});H=t.get('highway')
    if H: d.line([P(q) for q in geo(e)],fill='#fffdf5' if H not in('footway','path','steps') else '#d8cba6',width=13 if H not in('footway','path','steps','service') else 5,joint='curve')
  for i in (173080992,552199583,128669256,173080994): d.polygon([P(q) for q in geo(BY[i])],fill='#f3e6c8')
  for i in (51383462,): d.line([P(q) for q in geo(BY[i])],fill='#f0d9a8',width=26,joint='curve')
  for e in W:
    t=e.get('tags',{})
    if t.get('building') and len(e['geometry'])>3: d.polygon([P(q) for q in geo(e)],fill=NAME.get(t.get('name'),'#d9a184'),outline='#8c5a45')
    if t.get('railway')=='rail': d.line([P(q) for q in geo(e)],fill='#6d6a72',width=4)
  dash(d,[P(q) for q in OLD],'#7a4fa0',4);d.line([P(q) for q in RAIL],fill='#1c1c1c',width=8,joint='curve')
  d.line([P(q) for q in WALK],fill=RED,width=8,joint='curve')
  for i,(n,p,_) in enumerate(SPOT): tag(d,P(p),i+1)
  d.rectangle((w,0,w+640,h+90),fill=BG);d.rectangle((0,0,w+640,90),fill=BG)
  d.text((20,24),'Estefânia, Sintra: from the last tram stop to the train station, the real place',font=F(34,1),fill=INK)
  y=110;d.text((w+24,y),'In the order of the walk',font=F(24,1),fill=INK);y+=44
  for i,(n,p,hh) in enumerate(SPOT): tag(d,(w+42,y+12),i+1,r=15);y=wrap(d,w+72,y,'%s (%.0f m)'%(n,hh),F(21),540)+12
  y+=6;d.text((w+28,y),'In brackets: ground above the sea',font=F(18),fill=GREY);y+=40
  for c,t in((RED,'way on foot, %d m'%round(L(WALK))),('#1c1c1c','tram rails of today'),('#7a4fa0','tram line of the past, no rails today'),('#6d6a72','railway to Lisbon'),('#f0d9a8','street without cars'),('#d9a184','houses')):
    d.rectangle((w+28,y+4,w+58,y+20),fill=c);d.text((w+72,y),t,font=F(20),fill=INK);y+=30
  d.line((w+30,y+30,w+30+100*k,y+30),fill=INK,width=5);d.text((w+30,y+38),'100 m, north is up',font=F(20),fill=INK)
  d.text((w+30,y+76),'Map: OpenStreetMap contributors (ODbL).\nHeights: camera in Google Street View\nminus 2.5 m, checked with Copernicus DEM.\nOwn drawing.',font=F(17),fill=GREY)
  im.save(OUT+'/1-real-plan.png')
# Houses of the proposal: name, x0, z0, x1, z1, floors, colour, front
HOUSE=[('Cream house with three dormers',402,30,428,54,3,'#e4d3a6','w'),('Pale yellow house, green awning',402,60,428,86,2,'#eadba8','w'),('White house, steep red roof',402,88,428,108,2,'#f0ece0','w'),('Pharmacy, cream, one dormer',402,118,426,133,2,'#e6d9b0','w'),('Orange block, grey balconies',402,135,432,168,4,'#c4684a','w'),('Bank, bare concrete',402,170,434,198,3,'#b9b5aa','w'),
('White block, round corner, arcade',404,246,440,268,4,'#efece4','w'),('Ochre block, arcade',404,268,436,287,4,'#d9a348','w'),('Pale blue house, stone balcony',404,287,428,301,2,'#c4d3e0','w'),('Pale yellow old house',404,306,428,318,2,'#e6ddb4','w'),('Pink houses, dormers',404,318,430,342,2,'#e3a7ab','w'),('Cream house, round balconies',404,344,430,361,3,'#e6cf95','w'),('Pink and white corner building',404,363,440,417,2,'#e0b1aa','w'),('White block, stone rail on the roof',404,448,428,481,3,'#ece8de','w'),
('Vila Alda',270,90,316,117,2,'#e6ebef','e'),('Museum MU.SA',290,133,348,219,2,'#ead9a6','e'),('Theatre',190,140,276,214,3,'#eadf9c','n'),('White flats, green balconies',110,112,250,136,3,'#ebe6da','n'),('Beige block, cafés below',346,224,380,248,3,'#d9c8a4','e'),('Cream shop',350,249,380,270,2,'#e6dcc2','e'),('Pale green old house, wooden lace',346,276,380,293,3,'#dfe0b8','e'),('Yellow house, butcher',346,293,380,313,3,'#e2c276','e'),('Low shop, green awning',356,315,380,328,1,'#e8e2d2','e'),('Blue and white tiled house',350,331,380,345,2,'#7f9cc4','e'),('Pale green house, striped café',350,345,380,360,2,'#cfe0c0','e'),('Concrete grid, shop',346,361,380,374,4,'#d3c5ae','e'),('Stone front, institute',346,376,380,391,3,'#c9bda3','e'),('White palace front, terrace on top',330,394,380,418,1,'#f1eee6','e'),('Low white shops, garden on the roof',346,420,380,462,1,'#efece4','e'),('White house, blue doors',352,466,380,484,2,'#f1efe9','e'),
('Row houses, tiles, pink and green shutters',276,488,360,504,3,'#c9cfae','s'),('White goods shed of the station',404,624,424,640,1,'#eeeae0','w')]
def game():
  k=2.35;w,h=int(512*k),int(640*k);Q=lambda x,z:(x*k,z*k+90);im=Image.new('RGB',(w+660,h+90),BG);d=ImageDraw.Draw(im)
  d.rectangle((0,90,w,h+90),fill='#b4c793');B=lambda x0,z0,x1,z1,c,o=None:d.rectangle((*Q(x0,z0),*Q(x1,z1)),fill=c,outline=o)
  d.polygon([Q(0,250),Q(200,300),Q(262,500),Q(262,556),Q(372,556),Q(372,640),Q(0,640)],fill='#86a26a')
  d.polygon([Q(0,430),Q(190,560),Q(330,600),Q(330,640),Q(0,640)],fill='#6d8b57')
  R=[cube(p,'B') for p in RAIL];R=[q for q in R if q[0]>-60];R=[R[0]]+[q for a,q in zip(R,R[1:]) if math.dist(a,q)>3]
  def side(n):                                    # line beside the rails, n cubes to the north
    o=[]
    for i,q in enumerate(R):
      a,b=R[max(0,i-1)],R[min(len(R)-1,i+1)];l=math.dist(a,b);o.append((q[0]-(b[1]-a[1])/l*n,q[1]+(b[0]-a[0])/l*n))
    return o
  d.line([Q(*q) for q in [(372,52)]+side(17)],fill='#77756f',width=int(16*k),joint='curve')      # main road beside the rails
  B(352,20,402,240,'#8e8a82');B(384,236,512,246,'#8e8a82');pass
  B(402,109,512,117,'#8e8a82');B(250,118,352,130,'#8e8a82');B(396,0,402,30,'#8e8a82');d.line([Q(384,40),Q(440,0)],fill='#8e8a82',width=int(11*k))
  B(316,70,360,122,'#d9d2c2');B(348,130,360,222,'#d9d2c2')
  d.ellipse((*Q(368,58),*Q(390,102)),fill='#d6cdb8',outline='#6f6c66',width=3);B(318,8,370,44,'#cfd5b5')
  B(380,246,404,418,'#d8d3c8');B(380,418,404,448,'#d8d3c8');B(380,436,512,446,'#8e8a82');B(382,446,402,640,'#77756f');B(376,446,382,640,'#d9d2c2')
  B(262,505,380,511,'#8e8a82');B(258,513,376,554,'#dcd6c6')
  for x in range(262,372,5): d.arc((*Q(x,526),*Q(x+6,538)),0,180,fill='#4a4a48',width=3)
  d.line([Q(258,554),Q(376,554)],fill='#f7f4ea',width=6);d.line([Q(258,512),Q(258,554)],fill='#f7f4ea',width=6)
  B(410,500,442,640,'#a8a196');[d.line([Q(x,500),Q(x,640)],fill='#55525a',width=3) for x in (415,420,430,435)];d.line([Q(406,484),Q(406,622)],fill='#f3efe4',width=6)
  d.line([Q(*q) for q in R],fill='#141414',width=8,joint='curve')
  for n,x0,z0,x1,z1,fl,c,f in HOUSE:
    B(x0,z0,x1,z1,c,'#5d4a3c');a,b=Q(x0,z0),Q(x1,z1)
    s={'w':(a[0],a[1],a[0]+5,b[1]),'e':(b[0]-5,a[1],b[0],b[1]),'n':(a[0],a[1],b[0],a[1]+5),'s':(a[0],b[1]-5,b[0],b[1])}[f];d.rectangle(s,fill='#5d4a3c')
  for x,z in [(334,24)]: d.ellipse((*Q(x-15,z-15),*Q(x+15,z+15)),fill='#264a32')
  for x,z in [side(6)[i] for i in range(2,len(R)-3,2)]+[(x,520) for x in range(276,372,16)]+[(407,z) for z in (488,506,528,552)]+[(379,z) for z in (566,586,606,626)]: d.ellipse((*Q(x-7,z-7),*Q(x+7,z+7)),fill='#7b9a45',outline='#4e6a2c')
  G=[(345,83),(352,92),(371,112),(371,216),(392,240),(392,500),(386,520),(386,640)];d.line([Q(*q) for q in G],fill=RED,width=8,joint='curve')
  d.rectangle((w,0,w+660,h+90),fill=BG);d.rectangle((0,0,w+660,90),fill=BG);d.rectangle((0,90,w,h+89),outline=INK,width=3)
  for a in range(100,640,100): d.text((8,a*k+90),'z%d'%a,font=F(17),fill=INK)
  for a in range(100,512,100): d.text((a*k,96),'x%d'%a,font=F(17),fill=INK)
  X=[(345,83),(293,104),(379,80),(319,176),(233,176),(384,230),(392,254),(392,338),(422,392),(392,432),(389,512),(300,533),(386,590),(386,634)]
  for i,q in enumerate(X): tag(d,Q(*q),i+1)
  d.text(Q(60,28),'tram from the sea',font=F(20,1),fill=INK,anchor='mm');d.text(Q(140,600),'valley, deep and green',font=F(22,1),fill='white',anchor='mm');d.text((w-12,h+62),'to the station',font=F(20,1),fill=BLUE,anchor='rm')
  d.text((20,24),'Proposal for the game: Estefânia in one box, 512 x 176 x 640 cubes',font=F(34,1),fill=INK)
  y=110;d.text((w+20,y),'Number: x, z, ground y (cubes of 0.3 m)',font=F(22,1),fill=INK);y+=40
  Y=[54,59,55,68,64,67,71,71,72,74,66,66,64,67]
  for i,(n,p,_) in enumerate(SPOT): tag(d,(w+38,y+12),i+1,r=15);d.text((w+66,y),'%d, %d, %d   %s'%(*X[i],Y[i],n.split(':')[0].split(',')[0][:42]),font=F(18),fill=INK);y+=36
  d.text((w+20,y+12),'x grows to the south-east, z to the south-west, y upwards.\nThe street bends by 31 degrees in reality, at number 6.\nHere it is straight, so that houses follow the cubes.\nDark edge of a house: its front.\n\nShortened:  station road 1 : 4.4,  street without cars 1 : 3,\nmuseum and stop 1 : 3.  Doors, steps, rails and\nstreet furniture keep their real size.',font=F(19),fill=INK)
  y+=230
  for c,t in((RED,'way on foot, about 575 cubes'),('#141414','tram rails'),('#77756f','streets with cars'),('#d8d3c8','street and squares without cars'),('#a8a196','railway, behind a wall, only to look at'),('#86a26a','valley, not walkable')): d.rectangle((w+28,y+4,w+58,y+20),fill=c);d.text((w+72,y),t,font=F(20),fill=INK);y+=30
  d.line((w+30,y+30,w+30+100*k,y+30),fill=INK,width=5);d.text((w+30,y+38),'100 cubes = 30 m in the game',font=F(20),fill=INK);d.text((w+30,y+76),'Own drawing.',font=F(17),fill=GREY)
  im.save(OUT+'/2-game-plan.png')
def profile():
  pts=[(0,193.5),(22,194),(40,197),(62,200),(90,201.5),(140,201),(165,203.5),(200,203.5),(245,203.5),(290,204),(312,205),(345,205.5),(400,202.5),(425,200.5),(470,199),(510,198.5),(560,199.5),(600,200.5),(636,200)]
  im=Image.new('RGB',(1900,640),BG);d=ImageDraw.Draw(im);X=lambda s:80+s*2.7;Y=lambda h:560-(h-190)*22
  d.polygon([(X(0),560)]+[(X(s),Y(h)) for s,h in pts]+[(X(636),560)],fill='#b9c79a')
  for h in range(190,210,5): d.line((76,Y(h),1820,Y(h)),fill='#d5d0c0');d.text((70,Y(h)),str(h),font=F(17),fill=INK,anchor='rm')
  d.line([(X(s),Y(h)) for s,h in pts],fill=RED,width=6)
  for q in range(0,601,100): d.text((X(q),566),'%d m'%q,font=F(16),fill=INK,anchor='ma')
  for n,s in((1,0),(3,30),(4,90),(6,140),(7,158),(8,240),(9,300),(10,335),(11,425),(13,510),(14,636)): h=interp(s,pts);tag(d,(X(s),Y(h)-26),n,r=15)
  d.text((20,14),'The way from the side: ground in metres above the sea, along the 636 m from the rails to the station (heights 8 times too steep)',font=F(25,1),fill=INK)
  d.text((90,54),'The same numbers as in the plan. 12 m up to the square, then 7 m down. Camera height in Google Street View minus 2.5 m, good to about 2 m.',font=F(19),fill=GREY)
  im.save(OUT+'/3-heights.png')

# Fronts in cubes. Each picture is painted on a small grid, one pixel for one cube of 0.3 m, and enlarged.
def rgb(c): return tuple(int(c[i:i+2],16) for i in(1,3,5))
def shade(c,f): return '#%02x%02x%02x'%tuple(max(0,min(255,int(v*f))) for v in rgb(c))
class Grid:
  def __init__(s,w,h,sky='#cfe0ea'): s.w,s.h=w,h;s.im=Image.new('RGB',(w,h),sky);s.d=ImageDraw.Draw(s.im)
  def b(s,x,y,w,h,c):                             # y counts upwards from the lowest row
    if w>0 and h>0: s.d.rectangle((x,s.h-y-h,x+w-1,s.h-y-1),fill=c)
  def win(s,x,y,w=3,h=5,fr='#f3efe4',gl='#5b6d78',sh=None):
    s.b(x-1,y-1,w+2,h+2,fr);s.b(x,y,w,h,gl);s.b(x+w//2,y,1,h,fr) if w>3 else None
    if sh: s.b(x-2,y,1,h,sh);s.b(x+w+1,y,1,h,sh)
  def door(s,x,y,w=4,h=7,c='#5a4634',fr='#cfc6b4'): s.b(x-1,y,w+2,h+1,fr);s.b(x,y,w,h,c)
  def big(s,k):
    im=s.im.resize((s.w*k,s.h*k),0);d=ImageDraw.Draw(im)
    for x in range(0,s.w,10): d.line((x*k,0,x*k,s.h*k),fill='#00000022' if 0 else '#b9c4c4',width=1) if 0 else None
    return im
ROOF='#b5573a'
STREET=dict(E=[(246,71),(268,71),(287,71),(301,71),(306,71),(318,71),(342,71),(344,71),(363,71),(417,73)])
def front(g,x,y,w,n,fl,c):
  if w<6: return
  H=fl*10;t=shade(c,1.12) if sum(rgb(c))<640 else '#d8d0c0'
  g.b(x,y,w,H,c);g.b(x,y,w,1,'#a9a294')
  for f in range(1,fl): g.b(x,y+f*10,w,1,shade(c,.9))
  m=max(1,(w-3)//7);st=w/m;X=[int(x+st*(i+.5))-1 for i in range(m)]
  for f in range(1,fl):
    for q in X: g.win(q,y+f*10+3)
  for i,q in enumerate(X): g.door(q-1,y+1) if i==m//2 else g.win(q-1,y+2,5,6)
  g.b(x,y+H,w,1,t)
  def roof(h,c=ROOF): 
    for i in range(h): g.b(x-1+i,y+H+1+i,w+2-2*i,1,shade(c,1-.06*(i%2)))
  def arc():
    g.b(x,y+1,w,8,'#4b4741')
    for q in range(x,x+w,7): g.b(q,y+1,2,8,c)
    g.b(x,y+8,w,2,c)
  def awn(c1,c2,a=2,z=None):
    for q in range(x+a,x+w-a): g.b(q,y+8,1,2,c1 if (q-x)//2%2 else c2)
  def balc(f,a,b,c='#3a3d3c'): g.b(x+a,y+f*10+1,b,1,'#c9c1b0');[g.b(q,y+f*10+2,1,2,c) for q in range(x+a,x+a+b,2)];g.b(x+a,y+f*10+4,b,1,c)
  if 'arcade' in n: arc();g.b(x,y+H+1,w,2,t)
  elif 'Pale blue' in n: roof(5);g.b(x+w//2-3,y+13,7,6,'#f1ece0');g.b(x+w//2-2,y+13,2,5,'#5b6d78');g.b(x+w//2+1,y+13,2,5,'#5b6d78');balc(1,1,w-2,'#e9e3d4');g.b(x+w//2-2,y+H+2,4,2,'#3f6fae')
  elif 'Pink houses' in n: roof(5);[g.b(x+q,y+H+2,5,5,c) or g.win(x+q+1,y+H+3,3,3) for q in(4,w-9)]
  elif 'round balconies' in n: g.b(x,y+H+1,w,1,ROOF);balc(1,2,w-4,'#e9dcb8');balc(2,2,w-4,'#e9dcb8');awn('#b8423a','#f2eadb')
  elif 'Pink and white' in n:
    [g.b(q,y,2,H,'#f1ece4') for q in(x,x+w//2-6,x+w//2+4,x+w-2)];g.b(x,y+H+1,w,2,'#f1ece4');g.b(x+2,y+1,w-4,9,c)
    for q in range(x+4,x+w-5,8): g.b(q-1,y+1,6,8,'#f1ece4');g.b(q,y+1,4,6,'#4b4741');g.b(q+1,y+7,2,1,'#4b4741')
    for i in range(5): g.b(x+w//2-5+i,y+H+3+i,10-2*i,1,'#f1ece4')
    for i in range(4): g.b(x+2,y+H+3+i,w//2-9-i,1,ROOF);g.b(x+w//2+6+i,y+H+3+i,w//2-9-i,1,ROOF)
  elif 'wooden lace' in n:
    for i in range(w//2+1): g.b(x+i,y+H+1+i,w-2*i,1,c);g.b(x-1+i,y+H+1+i,1,2,'#6b4a34');g.b(x+w-i,y+H+1+i,1,2,'#6b4a34')
    g.win(x+w//2-1,y+H+3,3,4);balc(1,3,w-6);balc(2,3,w-6)
  elif 'butcher' in n: roof(4);awn('#a83a34','#a83a34');balc(1,3,w-6)
  elif 'tiled house' in n: [g.b(q,y+10+(q%2),1,1,'#dfe6ec') for q in range(x,x+w)];[g.b(q,y+r,1,1,'#dfe6ec') for r in range(11,H) for q in range(x,x+w) if (q+r)%3==0 and g.im.getpixel((q,g.h-y-r-1))==rgb(c)];roof(4)
  elif 'striped' in n: roof(5);awn('#2f9a9c','#f2f2ea');balc(1,3,w-6);g.b(x+w//2-3,y+H+2,6,5,c);g.win(x+w//2-1,y+H+3,3,3)
  elif 'grid' in n:
    g.b(x,y+10,w,H-10,'#5c625f')
    for q in range(x,x+w,4): g.b(q,y+10,1,H-10,c)
    for r in range(10,H,5): g.b(x,y+r,w,1,c)
  elif 'green awning' in n: awn('#4f8a4a','#4f8a4a');g.b(x,y+H+1,w,1,ROOF)
  elif 'palace' in n: g.b(x,y+10,w,2,'#f1eee6');[g.b(q,y+12,1,2,'#e2dccd') for q in range(x,x+w,2)];g.b(x,y+14,w,1,'#f1eee6')
  elif 'garden on the roof' in n: awn('#4f7a5a','#4f7a5a');[g.b(q,y+11,1,3,'#3f6b4d') for q in range(x,x+w,2)];g.b(x,y+14,w,1,'#3f6b4d');[g.b(q,y+11,4,5,'#6f9348') for q in range(x+4,x+w-5,11)]
  elif 'cafés below' in n: g.b(x,y+H+1,w,1,ROOF);balc(1,2,w-4);balc(2,2,w-4);awn('#b8423a','#b8423a')
  elif 'blue doors' in n: roof(5);g.b(x+1,y+1,w-2,9,c);[g.door(q,y+1,3,7,'#3b6ea5') for q in(x+3,x+w-6)]
  elif 'stone rail' in n: [g.b(q,y+H+1,1,2,'#ece8de') for q in range(x,x+w,2)];g.b(x,y+H+3,w,1,'#ece8de')
  else: roof(4)
def fronts():
  k=7;z0,z1=222,488;W0=(z1-z0)*k;im=Image.new('RGB',(W0+40,1230),BG);d=ImageDraw.Draw(im)
  gz=lambda z:round(interp(z,[(222,66),(238,67),(252,71),(338,71),(392,72),(432,74),(488,69)]))
  d.text((20,18),'The street of Estefânia, both sides as one sees them from the middle, in cubes of 0.3 m',font=F(32,1),fill=INK)
  for side,Y,t in(('e',150,'North-west side (x 380), on the right hand when coming from the tram. z runs from right to left here.'),('w',690,'South-east side (x 404), on the left hand when coming from the tram. z runs from left to right here.')):
    g=Grid(z1-z0,64)
    for z in range(z0,z1): g.b(z-z0,0,1,gz(z)-62,'#bdb6a6' if 246<=z<436 else '#8b877f')
    L_=[]
    for n,x0,a,x1,b,fl,c,f in HOUSE:
      if f!=side or b<=z0 or a>=z1 or a<z0 or x1<300 or x0>410 or n in('Museum MU.SA','Theatre'): continue
      front(g,a-z0,gz((a+b)/2)-62,b-a,n,fl,c);L_.append((n,a,b))
    if side=='e':                                 # seen from the street, z grows to the left
      g.im=g.im.transpose(0)
    im.paste(g.big(k),(20,Y));d.text((20,Y-36),t,font=F(21,1),fill=INK)
    for i,(n,a,b) in enumerate(sorted(L_,key=lambda q:q[1])):
      m=(a+b)/2-z0;m=(z1-z0)-m if side=='e' else m;x=20+m*k;y=Y+64*k+8+(i%2)*26;d.line((x,Y+64*k,x,y),fill=GREY,width=2)
      d.text((min(max(x,130),W0-90),y),n.split(',')[0]+' z%d-%d'%(a,b),font=F(14),fill=INK,anchor='ma')
  d.text((20,1194),'Order, colours, floors and special parts as in Google Street View (June to November 2026). Widths are shortened to about a third to a half: a guess that has to look right in the game. Own drawing.',font=F(18),fill=GREY)
  im.save(OUT+'/4-street-fronts.png')
def parts():
  k=9;im=Image.new('RGB',(1900,1500),BG);d=ImageDraw.Draw(im);d.text((20,18),'The parts one recognises, in cubes of 0.3 m',font=F(34,1),fill=INK)
  def put(g,x,y,t,k,sub=''): im.paste(g.big(k),(x,y));d.text((x,y-34),t,font=F(22,1),fill=INK);wrap(d,x,y+g.h*k+8,sub,F(18),g.w*k,dy=23)
  # Museum: 86 wide in the game (160 in reality), five parts: wing 17, bay 17, middle 18, bay 17, wing 17
  g=Grid(100,58);Y='#ead9a6';C='#efece4';D='#cfc8b8';GL='#a9b8c0';g.b(0,0,100,2,'#bbb8b0');o=7
  def arch(x,y,w,h,c):                            # window with a round top
    r=w/2
    for i in range(w):
      t=int(math.sqrt(max(0,r*r-(i+.5-r)**2)));g.b(x+i,y,1,h-int(r)+t,c)
  g.b(o,6,86,29,Y);g.b(o,6,86,12,C)
  for x in(o,o+69):                               # wings
    [g.b(x,r,17,1,D) for r in(9,12,15)];g.b(x,34,17,2,Y);g.b(x-(x==o),36,18,1,C);g.b(x if x>o else x+2,37,15,1,ROOF);g.b(x if x>o else x+5,38,12,1,ROOF);g.b(x+(16 if x>o else 0),6,1,28,C)
    for q in(2,7,12): arch(x+q,6,3,8,GL)
    g.b(x+2,20,13,10,C);[g.b(q,21,2,8,GL) for q in range(x+3,x+14,3)];g.b(x+1,18,15,1,C)
  for x in(o+17,o+52):                            # bays with a large round window and a curved gable
    g.b(x,6,2,33,C);g.b(x+15,6,2,33,C);arch(x+2,20,13,15,C);arch(x+4,20,9,12,GL);g.b(x+6,20,1,10,C);g.b(x+10,20,1,10,C)
    g.b(x+2,35,13,2,C);g.b(x+4,37,9,1,C);g.b(x+6,38,5,2,C);g.b(x+7,34,3,4,D);g.b(x,39,2,3,D);g.b(x+15,39,2,3,D)
    g.b(x+2,18,13,1,C);[g.b(q,19,1,2,C) for q in range(x+2,x+15,2)];[g.b(q,6,2,9,GL) for q in(x+4,x+7,x+11)]
    g.b(x,9,2,24,'#d8407f');g.b(x+15,9,2,24,'#d8407f')
  x=o+34;g.b(x,31,18,5,Y);g.b(x,35,18,1,C)        # middle
  for i in range(9): w_=int(16*math.sqrt(max(0,1-(i/9)**2)));g.b(x+9-w_//2,36+i,w_,1,C)
  for i in range(-4,5): w_=2*int(math.sqrt(20-i*i));g.b(x+9-w_//2,38+i,w_,1,GL)
  g.b(x+8,35,2,5,'#4a4440');g.b(x+6,38,6,1,'#4a4440')
  for q in(1,7,13): arch(x+q,20,4,9,C);arch(x+q+1,20,2,8,GL)
  g.b(x,18,18,1,C);[g.b(q,19,1,2,C) for q in range(x,x+18,2)];g.b(x,6,18,11,'#5a5a55');[g.b(q,6,1,11,D) for q in(x,x+5,x+12,x+17)];g.b(x+7,6,4,8,'#2f3436')
  for i in range(5): g.b(x-3-i,6-i-1,24+i*2,1,'#d9d2c2' if i%2 else '#b9b2a4')
  for a_,w_ in((0,37),(63,37)): g.b(a_,2,w_,2,D);[g.b(q,4,1,2,C) for q in range(a_,a_+w_,2)];g.b(a_,6,w_,1,C)
  for q in(29,68): g.b(q,7,3,2,'#f4f2ec');g.b(q+1,9,1,4,'#6b5f4c');g.b(q-1,12,5,5,'#7e8f62')
  for q in(35,64): g.b(q,7,1,6,'#e9e9e6');g.b(q-1,13,3,3,'#fbfaf3')
  put(g,20,100,'Museum MU.SA, the old casino (front to the south-east)',k,'86 cubes wide (real: 160), top of the wings 37 high (real: 39), round gable 45 (real: 52). Five parts: wing, bay with a round window and curved gable, middle, bay, wing. Four pink banners, balcony along the middle, terrace with stone rail, two olive trees in white boxes, globe lamps, broad steps, a statue in the round window.')
  # Vila Alda, real size
  g=Grid(76,46);W_='#eef0f1';B_='#dfe7ee';S='#c8b9a4';GT='#2f6b4c';g.b(0,0,76,2,'#c9c4b8')
  g.b(14,2,27,22,B_);g.b(14,12,27,1,W_);g.b(14,22,27,2,W_);g.b(12,24,31,1,GT)
  for i in range(5): g.b(14+i*2,25+i,27-4*i,1,ROOF)
  g.b(33,24,5,11,W_);g.b(32,35,7,1,GT);g.b(33,36,5,1,W_)
  g.win(17,14,4,7,S);g.b(27,12,16,1,W_);[g.b(q,13,1,3,W_) for q in range(27,43,2)];g.b(27,16,16,1,W_);g.door(29,13,4,7,'#e8e6df',S);g.b(27,13,1,8,S);g.b(35,13,1,8,S);g.b(25,21,12,1,GT);g.b(26,22,10,1,ROOF)
  for i in range(10): g.b(26-i,2,1,11-i,W_);g.b(26-i,12-i,1,3,W_)
  g.b(42,2,1,10,W_);g.b(28,2,1,10,W_);g.b(31,2,6,8,'#4a5358');g.b(32,2,4,7,'#6e7f88')
  g.b(4,2,9,13,W_);g.b(6,2,5,9,S);g.b(7,2,3,8,'#dfe7ee');g.b(3,15,11,1,GT);g.b(4,16,9,1,GT)
  g.b(43,2,30,4,W_);g.b(43,6,30,1,'#a9b7bd')
  for q,c in((50,'#5b5560'),(58,'#eef0ee'),(66,'#cfe0b8')): g.b(q,2,1,28,'#4a4d50');g.b(q+1,14,4,15,c)
  g.b(45,26-24+5,1,1,GT)
  put(g,960,100,'Vila Alda, house of the tram (front in real size)',12,'27 cubes wide (as real), 46 deep (real: 62). White with a faint blue in the shade #dfe7ee, frames of pink-grey stone #c8b9a4, edge tiles of the roof glazed dark green #2f6b4c. Outside stairs, white lattice balcony, garden gate with green tiles, terrace with glass rail, three flags.')
  # End of the rails in small voxels of 7.5 cm
  g=Grid(120,56);g.b(0,0,120,12,'#a1988f');[g.b(x,y,1,1,'#dfd8cd') for x in range(120) for y in range(12) if (x*7+y*5)%3==0];g.b(0,12,18,8,'#e4dfd2');g.b(0,20,18,7,'#6f9348');g.b(18,12,2,1,'#5b5650')
  for x in(47,65): g.b(x,12,1,2,'#6b4c3c')
  for x in(44,69): g.b(x,12,4,15,'#4b2a26')
  g.b(38,20,42,5,'#fbb201')
  for q in range(38,80,8): [g.b(q+i,20+i,4,1,'#1f1d1a') for i in range(5) if q+i+4<=80]
  for x in(98,112): g.b(x,12,2,13,'#6b2a25')
  g.b(86,12,7,40,'#8a7a62');[g.b(86+(i*5)%6,13+i*3,2,2,'#cfc6ae') for i in range(12)];g.b(76,46,30,10,'#7b9a45')
  g.b(24,12,10,8,'#b5673f');g.b(25,20,8,6,'#5f8a3c')
  put(g,20,850,'End of the rails, in small voxels of 7.5 cm',8,'Rails 1 m apart (13 small voxels), beam 3.2 m wide and 0.4 m high, 0.6 m above the ground, yellow #fbb201 and black. White cobbles between the rails, a low wall with plants, a big pot, a plane tree with patches in the bark, dark red posts along the road.')
  # Garden parapet, lamp, pergola in small voxels
  g=Grid(100,60);W_='#e9e6da';g.b(0,0,100,6,'#8f8b80');g.b(0,6,100,16,W_)
  for x in(0,40,88): g.b(x,6,12,17,W_)
  for a,n in((12,4),(52,5)):
    for q in range(a,a+n*7,7):
      for i in range(5): g.b(q+1+i//2,9+i,5-i//2*2,1,'#8fa86a');g.b(q+1+(4-i)//2,15+i,5-(4-i)//2*2,1,'#8fa86a')
  g.b(43,23,6,3,'#25332c');g.b(45,26,2,30,'#25332c');g.b(38,49,16,1,'#25332c');[g.b(x,y,4,4,'#fbfaf3') for x,y in((36,45),(52,45),(44,56))]
  put(g,1040,850,'Garden Correnteza: rail and lamp, small voxels',8,'Wall 1.2 m high with two rows of triangle holes, posts every 3 m, one can look through into the valley. Black lamp 4 m high with three white globes. Paving: dark and light waves, one wave about every 1.2 m (4 cubes), about 5 waves side by side.')
  d.text((20,1470),'Measured in photos (museum: 24.9 pixels for 1 m) or estimated from doors of 2.1 m. Own drawing.',font=F(17),fill=GREY)
  im.save(OUT+'/5-parts.png')
if __name__=='__main__': real();game();profile();fronts();parts()
