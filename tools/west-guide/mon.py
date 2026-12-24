# mon.py: drawings of Seteais and Monserrate, and the proposal of one place for both
from base import *
SN=[('Road Rua Barbosa du Bocage (N375), from Quinta da Regaleira',(-640,-177)),('Gate and iron fence between old plane trees',(-677,-166)),('Lawn, about 54 x 90 m',(-735,-140)),('West wing',(-808,-100)),('East wing',(-754,-75)),('The arch of 1802',(-772.3,-95.3)),('Cobbled lane between white walls',(-782,-83)),('Lookout over the plain to the sea',(-793,-69)),('Hedge garden, below the lookout',(-802,-58)),('Hedge garden, with round bushes',(-826,-70)),('Second gate, way out',(-733,-203))]
def legend(d,x,y,L,w=560):
  for i,(t,p) in enumerate(L): tag(d,(x+13,y+11),i+1,r=13);y=wrap(d,x+37,y,t,w,F(20))+9
  return y
def rect(d,P,e,n,l,b,a,c,o=INK):
  ca,sa=math.cos(math.radians(a)),math.sin(math.radians(a));d.polygon([P(e+u*ca-v*sa,n+u*sa+v*ca) for u,v in((-l/2,-b/2),(l/2,-b/2),(l/2,b/2),(-l/2,b/2))],fill=c,outline=o)
def arrow(d,a,b,c,w=6):
  d.line((*a,*b),fill=c,width=w);t=math.atan2(b[1]-a[1],b[0]-a[0]);d.polygon([b,*[(b[0]-24*math.cos(t+s),b[1]-24*math.sin(t+s)) for s in(.42,-.42)]],fill=c)
def seteais():
  k=5.4;E0,N0=-880,-20;w,h=int(260*k),int(250*k);im=Image.new('RGB',(w+620,h+90),PAPER);d=ImageDraw.Draw(im);P=lambda e,n:((e-E0)*k,(N0-n)*k+90)
  d.rectangle((0,90,w,h+90),fill='#dfe0cc');plan(d,P,lambda e,n:-880<e<-620 and -270<n<-20,paths=6)
  d.line([P(-782.5,-104.5),P(-740,-72)],fill='#cfc9b8',width=16)
  d.line([P(-773.5,-93.5),P(-789.5,-72.5)],fill=PATH,width=26)
  d.line([P(-776,-95.5),P(-792,-74.5)],fill=STONE,width=4);d.line([P(-771,-91.5),P(-787,-70.5)],fill=STONE,width=4)
  rect(d,P,-772.3,-95.3,12,3,37.9,'#efe6d6')
  a=math.radians(142.5);arrow(d,P(-772.3+6*math.sin(a),-95.3+6*math.cos(a)),P(-772.3+70*math.sin(a),-95.3+70*math.cos(a)),RED);d.text(P(-744,-153),'to the Pena palace,\n142 degrees, 1270 m',font=F(20,1),fill=RED)
  arrow(d,P(-794,-66),P(-794+44*math.sin(a+math.pi),-66+44*math.cos(a+math.pi)),'#1f6f9a');d.text(P(-815,-28),'to the plain and the sea',font=F(20,1),fill='#1f6f9a')
  for i,(t,p) in enumerate(SN): tag(d,P(*p),i+1,r=14)
  im.paste(PAPER,(w,0,w+620,h+90));im.paste(PAPER,(0,0,w+620,90));d.text((20,14),'Seteais: the real place from above',font=F(34,1),fill=INK);d.text((20,56),'North is up.',font=F(19),fill=GREY)
  y=legend(d,w+24,104,SN)+20;d.line((w+24,y,w+24+30*k,y),fill=INK,width=5);d.text((w+24,y+8),'30 m',font=F(19),fill=INK)
  d.text((w+24,y+44),'Map: OpenStreetMap contributors (ODbL).\nArch and lane are not on the map: read from\nthe view from above. Own drawing.',font=F(16),fill=GREY);im.save(OUT+'/set-1-real-plan.png')
class Grid:
  def __init__(s,n,m,k,T,S,foot):
    s.k=k;s.m=m;s.im=Image.new('RGB',(n*k+80,m*k+190),PAPER);s.d=ImageDraw.Draw(s.im);s.d.rectangle((40,90,40+n*k,90+m*k),fill='#cfdfe8');s.d.text((40,14),T,font=F(30,1),fill=INK);s.d.text((40,54),S,font=F(18),fill=GREY);s.d.text((40,m*k+150),foot,font=F(17),fill=GREY);s.n=n
  def b(s,x,y,w,h,c): k=s.k;X=40+x*k;Y=90+(s.m-y-h)*k;s.d.rectangle((X,Y,X+w*k-1,Y+h*k-1),fill=c)         # x from the left, y from the ground
  def arch(s,x,y,w,h,c,pt=0):                                                                                       # opening with a stepped round or pointed top
    r=w/2
    for i in range(int(w)):
      q=abs(i+.5-r)/r;t=h-(r*(1-math.sqrt(max(0,1-q*q))) if not pt else w*.8*q*.9);s.b(x+i,y,1,max(1,round(t)),c)
  def dome(s,cx,y,w,h,c,rib=None):
    for j in range(h):
      hw=max(1,round(w/2*math.sqrt(max(0,1-(j/h)**2))));s.b(cx-hw,y+j,2*hw,1,c)
      if rib: [s.b(round(cx+hw*f-.5),y+j,1,1,rib) for f in(-.62,0,.62)]
  def lines(s):
    k=s.k
    for i in range(s.n+1): s.d.line((40+i*k,90,40+i*k,90+s.m*k),fill='#b9c6c6' if i%10 else '#8fa0a0',width=1) if i%10==0 else None
    for j in range(0,s.m+1,10): s.d.line((40,90+(s.m-j)*k,40+s.n*k,90+(s.m-j)*k),fill='#8fa0a0',width=1);s.d.text((8,82+(s.m-j)*k),str(j),font=F(15),fill=GREY)
  def note(s,x,y,t,c=INK): s.d.text((40+x*s.k,90+(s.m-y)*s.k),t,font=F(18,1),fill=c)
def front():
  g=Grid(160,48,11,'Seteais: the front in cubes, seen from the lawn','Arch and heights at two thirds of the real size, each wing with seven of its ten windows. Lines every 10 cubes.','Own drawing, measured in photos and in the view from above. Cubes of 0.3 m.')
  W1,W2,TR,ST,ST2,DO,GL='#ece8dc','#dcd8cb','#a59e95','#d6cbbd','#bcb1a4','#1f3a40','#4d5a60'
  g.b(0,0,160,1,'#8a8d8c')
  for x0 in(5,110):
    g.b(x0,1,45,20,W1);g.b(x0-1,20,47,1,TR);g.b(x0,21,45,3,W2);g.b(x0-1,24,47,1,TR);g.b(x0,1,45,1,TR)
    for x in(x0,x0+44): g.b(x,1,1,19,TR)
    for x in(x0+1,x0+15,x0+29,x0+43): g.b(x,25,1,2,ST2);g.b(x,27,1,1,'#7fa0a0')
    for i in range(7):
      x=x0+3+i*6
      if i==3: g.b(x-1,1,5,9,TR);g.b(x,1,3,7,DO);g.b(x-1,10,5,1,TR);g.b(x,11,3,1,TR)
      else: g.b(x-1,2,5,8,TR);g.b(x,3,3,6,GL);g.b(x+1,3,1,6,W1)
      g.b(x-1,13,5,5,TR);g.b(x,14,3,3,GL);g.b(x+1,14,1,3,W1)
  for x0 in(50,94):                                   # low walls beside the arch
    g.b(x0,1,16,10,W1);g.b(x0,11,16,1,TR);[g.b(x0+i,12,1,2,ST) for i in range(0,16,2)];g.b(x0,14,16,1,TR);g.arch(x0+5,1,6,9,TR);g.arch(x0+6,1,4,8,DO)
  g.b(66,1,28,22,ST);g.b(67,1,3,20,ST2);g.b(90,1,3,20,ST2);g.b(65,21,30,2,ST2);g.b(67,23,26,4,ST);g.b(67,26,26,1,ST2)
  g.arch(75,1,10,18,ST2);g.arch(76,1,8,17,'#cfdfe8');g.b(76,1,8,5,'#8a8d8c');g.b(78,6,1,6,ST);g.b(81,6,1,6,ST)
  g.b(71,27,18,6,ST);g.b(70,27,1,3,ST);g.b(89,27,1,3,ST);g.b(69,27,1,1,ST);g.b(90,27,1,1,ST);g.b(73,28,14,4,'#c8bcae');g.b(70,33,20,1,ST2)
  g.b(73,34,14,1,ST2);g.b(74,35,12,1,ST);g.b(76,36,8,1,ST);g.dome(80,34,6,4,ST2);g.b(79,35,2,2,'#8a5c40');g.b(78,38,4,1,'#6b645a');g.b(79,39,2,1,'#6b645a')
  for x in(67,91): g.b(x,27,2,2,ST2);g.b(x,29,2,2,'#7fa0a0')
  for x in(62,91):                                    # cypresses, two metres in front
    for j in range(20): q=round(3.6*math.sin(math.pi*min(1,(j+2.5)/22))**.6);g.b(x+3-q,1+j,2*q,1,'#1c2f27' if (j//2)%2 else '#24392e')
  g.lines();g.im.save(OUT+'/set-2-front.png')
def palace():
  g=Grid(150,62,11,'Monserrate: the palace in cubes, seen from the lawn','Two thirds of the real size: 2.2 cubes for each metre. Lines every 10 cubes.','Own drawing, measured in photos and in the view from above, good to about 15 percent. Cubes of 0.3 m.')
  S1,S2,PK,PK2,RF,DM,RB,LG,LG2,DK='#c9ae93','#b99c82','#e6bfa3','#cf9f80','#cf7459','#a8404a','#f0e6da','#b9b4ab','#99958d','#3b2a26'
  B=6;g.b(0,0,150,B-3,'#7f9a45');g.b(6,B-3,138,3,'#9b9384')
  def tower(cx):
    g.b(cx-13,B,26,20,S1);g.b(cx-13,B+10,26,1,PK);g.b(cx-13,B+17,26,3,PK);g.b(cx-14,B+20,28,1,PK2);g.b(cx-15,B+21,30,2,PK);g.b(cx-16,B+23,32,1,RB)
    for j in range(4): g.b(cx-15+3*j,B+24+j//2 if j>1 else B+24,30-6*j,1 if j<2 else 1,RF)
    g.b(cx-10,B+25,20,1,RF);g.b(cx-7,B+26,14,1,RF);g.b(cx-5,B+27,10,1,RB);g.dome(cx,B+28,12,5,DM);g.b(cx-1,B+33,2,3,RB)
    for x in(-9,-2,5): g.arch(cx+x-1,B+1,6,9,PK,1);g.arch(cx+x,B+1,4,7,DK,1);g.arch(cx+x-1,B+11,6,6,PK,1);g.arch(cx+x,B+12,4,4,DK,1)
  for x0,w in((36,20),(94,20)):
    g.b(x0,B,w,12,S1);g.b(x0,B+10,w,2,PK);g.b(x0-1,B+12,w+2,1,RB);g.b(x0,B+13,w,2,RF)
    for i in range(3): g.arch(x0+1+i*6,B+1,6,9,PK,1);g.arch(x0+2+i*6,B+1,4,7,DK,1)
  tower(25);tower(125)
  g.b(56,B,38,26,S1);g.b(56,B+22,38,4,PK);[g.b(57+i,B+24,1,2,PK2) for i in range(0,37,3)];g.b(54,B+26,42,2,PK);g.b(53,B+28,44,1,RB);g.b(54,B+29,42,1,RF)
  for x in(60,72,84): g.arch(x,B+16,6,6,PK,1);g.arch(x+1,B+17,4,3,DK,1)
  g.b(56,B,38,14,LG);g.b(54,B+14,42,2,LG2)
  for i in range(6): g.arch(57+i*6,B+1,6,11,LG2,1);g.arch(57+i*6+1,B+1,4,9,DK,1)
  g.b(56,B,38,2,LG)
  for x in(56,92): g.b(x,B+30,3,5,LG);g.b(x-1,B+34,5,1,RB);g.b(x+1,B+35,1,2,RB)
  g.b(63,B+30,24,1,RB);[g.b(63+i,B+31,2,2,DK) for i in range(0,24,3)];g.b(62,B+33,26,1,RB);g.dome(75,B+34,24,10,DM,RB);g.b(71,B+43,8,3,RB);g.dome(75,B+46,10,4,DM);g.b(74,B+50,2,3,RB)
  g.lines();g.note(8,60,'north-west tower');g.note(60,61.5,'hall with the big dome');g.note(113,60,'south-east tower, main door');g.im.save(OUT+'/mon-3-palace.png')
MN=[('Gate of the park, on the road',(-2482,-630)),('Waterfall, Cascata de Beckford',(-2541,-606)),('Arch of Vathek, big boulders',(-2530,-592)),('Lake Hipocrene',(-2546,-592)),('Valley of ferns, Vale dos Fetos',(-2581,-548)),('Ruined chapel, in the roots of a big tree',(-2618,-529)),('Pond and lower lawn',(-2652,-487)),('Mexican garden',(-2742,-478)),('Rose garden',(-2716,-400)),('Big lawn',(-2665,-432)),('Palace',(-2609,-372)),
('Terrace with fountain, main door',(-2582,-401)),('Indian arch',(-2550,-466)),('Tea house and ticket yard',(-2480,-492)),('Farm building, Casa de Pedra',(-2456,-484)),('Japanese garden',(-2612,-474))]
A=math.radians(140);B2=math.radians(230)
uv=lambda e,n:((e+2609)*math.sin(A)+(n+372)*math.cos(A),(e+2609)*math.sin(B2)+(n+372)*math.cos(B2))
gx=lambda e,n:80+uv(e,n)[0]/.70
gz=lambda e,n:300+uv(e,n)[1]/.60
gy=lambda h:20+(h-143)/.6
MH=[(-2476,-638,198),(-2620,-529,153),(-2654,-511,145),(-2712,-474,144),(-2674,-398,149),(-2614,-320,156)]
def back(x,z):                                         # from cubes to metres, for the frame in the real plan
  u=(x-80)*.70;v=(z-300)*.60;return(-2609+u*math.sin(A)+v*math.sin(B2),-372+u*math.cos(A)+v*math.cos(B2))
def real():
  k=3.9;E0,N0=-2830,-270;w,h=int(440*k),int(440*k);im=Image.new('RGB',(w+620,h+90),PAPER);d=ImageDraw.Draw(im);P=lambda e,n:((e-E0)*k,(N0-n)*k+90)
  d.rectangle((0,90,w,h+90),fill=WOOD);plan(d,P,lambda e,n:-2835<e<-2385 and -715<n<-265,paths=5)
  d.polygon([P(*q) for q in W[175811898][1]],fill='#c6d29a')
  for i in(175813167,175811111,175811113): d.polygon([P(*q) for q in W[i][1]],fill=BLUE)
  d.polygon([P(*q) for q in W[146132549][1]],fill=HOUSE,outline='#8c5a45')
  for i in(175811091,175811093,175811095): d.polygon([P(*q) for q in W[i][1]],fill='#a8404a')
  d.rectangle((*P(-2624,-522),*P(-2612,-535)),outline=INK,width=3)
  F4=[P(*back(*q)) for q in((2,200),(2,632),(510,632),(510,200))];dash(d,F4+F4[:1],RED,5,22,12)
  for e,n,z in MH: x,y=P(e,n);d.rectangle((x-19,y-32,x+19,y-10),fill='#ffffff',outline=INK);d.text((x,y-21),str(z),font=F(17,1),fill=INK,anchor='mm')
  for i,(t,p) in enumerate(MN): tag(d,P(*p),i+1,r=13)
  im.paste(PAPER,(w,0,w+620,h+90));im.paste(PAPER,(0,0,w+620,90));d.text((20,14),'Monserrate: the part of the real park around the palace',font=F(34,1),fill=INK);d.text((20,56),'North is up. White boxes: height of the ground in metres above the sea. Dashed: the part for the game.',font=F(19),fill=GREY)
  y=legend(d,w+24,104,MN)+20;d.line((w+24,y,w+24+50*k,y),fill=INK,width=5);d.text((w+24,y+8),'50 m',font=F(19),fill=INK);d.text((w+24,y+44),'Map: OpenStreetMap contributors (ODbL).\nHeights: Google Street View. Own drawing.',font=F(16),fill=GREY);im.save(OUT+'/mon-1-real-plan.png')
def game():
  k=2.6;w,h=int(640*k),int(512*k);im=Image.new('RGB',(w+600,h+90),PAPER);d=ImageDraw.Draw(im);Q=lambda x,z:(w-z*k,x*k+90);P=lambda e,n:Q(gx(e,n),gz(e,n))
  d.rectangle((0,90,w,h+90),fill=WOOD);inb=lambda e,n:gz(e,n)>205 and gz(e,n)<640 and -5<gx(e,n)<484 and n>-634;plan(d,P,inb,paths=8)
  d.polygon([P(*q) for q in W[175811898][1]],fill='#c6d29a')
  for i in(175811111,175811113): d.polygon([P(*q) for q in W[i][1]],fill=BLUE)
  d.rectangle((*Q(0,200),*Q(512,0)),fill=WOOD)
  # palace, two thirds of the real size, long side along x
  c=Q(80,300);R=lambda x0,x1,z0,z1,f:d.rectangle((*Q(x0,z1),*Q(x1,z0)),fill=f,outline=INK)
  R(14,146,276,340,'#e8dcc0');R(30,130,287,313,HOUSE);R(61,99,280,320,HOUSE);R(140,160,284,316,'#e8dcc0')
  for x,r in((30,13),(130,13),(80,12)): X,Y=Q(x,300);d.ellipse((X-r*k,Y-r*k,X+r*k,Y+r*k),fill='#a8404a' if r==12 else '#cf7459',outline=INK)
  R(228,272,467,489,'#8d867c')
  # Seteais
  R(8,40,38,150,'#8fa86a');R(46,94,92,108,PATH);R(94,99,86,114,'#efe6d6');R(94,98,70,86,'#efe6d6');R(94,98,114,130,'#efe6d6');R(72,96,130,175,HOUSE);R(72,96,25,70,HOUSE);R(99,110,30,170,'#cfc9b8');R(110,176,58,142,'#c6d29a')
  RD=[Q(*q) for q in((190,0),(190,60),(190,150),(200,180),(226,192),(262,186),(300,160),(334,132),(366,122),(398,132),(424,164),(446,210),(470,270),(488,340),(492,400),(490,425))];d.line(RD,fill=ROAD,width=24,joint='curve')
  L=[('Road from Quinta da Regaleira',(190,14)),('Seteais: lawn',(150,76)),('Seteais: arch between the two wings',(96,100)),('Lookout and hedge garden',(40,100)),('One bend through old forest',(366,124)),('Gate of the park',(gx(-2482,-630)+4,gz(-2482,-630))),('Waterfall and arch of Vathek',P(-2541,-603)),('Valley of ferns',P(-2581,-548)),('Ruined chapel',(250,478)),('Pond',P(-2652,-487)),('Mexican garden',P(-2735,-480)),('Big lawn',P(-2665,-432)),('Palace',(80,300)),('Indian arch',P(-2550,-466)),('Tea house',P(-2480,-492))]
  for i,(t,p) in enumerate(L): tag(d,p if i in(6,7,9,10,11,13,14) else Q(*p),i+1,r=14)
  a=Q(112,100);arrow(d,a,(a[0],a[1]+58*k),RED)
  d.rectangle((1,91,w-2,h+88),outline=RED,width=3);im.paste(PAPER,(w,0,w+600,h+90));im.paste(PAPER,(0,0,w+600,90))
  d.text((20,14),'Proposal for the game: Seteais and Monserrate in one place of 512 x 640 cubes',font=F(32,1),fill=INK);d.text((20,56),'Turned by 40 degrees, so that both palaces stand straight. Up in the picture is north-west.',font=F(20),fill=GREY)
  y=legend(d,w+24,104,L,540)+12
  for t in('x grows downwards here (to the south-east), z to the left (to the south-west).','Red arrow: the view through the arch to the Pena palace, straight along x.','Ground heights: road at the edge 122, Seteais 118, gate 112, palace terrace 50, chapel 37, pond 23.','Park a little less than half its real size, palace two thirds, chapel at real size.','The road from Seteais to 6 is 2.3 km long in reality and about 570 cubes here.'): y=wrap(d,w+24,y,t,555,F(19))+9
  d.line((w+24,y+14,w+24+100*k,y+14),fill=INK,width=5);d.text((w+24,y+22),'100 cubes = 30 m in the game',font=F(19),fill=INK);d.text((w+24,y+54),'Map: OpenStreetMap contributors (ODbL). Own drawing.',font=F(16),fill=GREY);im.save(OUT+'/mon-2-game-plan.png')
  s=0
  for p,q in zip(RD,RD[1:]): s+=math.dist(p,q)/k
  print('road',round(s),'cubes; positions',[(t,round(gx(*p)),round(gz(*p))) for t,p in MN])
if __name__=='__main__': seteais();front();palace();real();game()
