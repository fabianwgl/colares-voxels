# reg.py: drawings of the road and Quinta da Regaleira
from base import *
NUM=[('Road Rua Barbosa du Bocage (N375), one way for cars, from the old town',(-290,-306)),('Waterfall Cascata dos Pisões at the roadside',(-320,-298)),('Loggia dos Pisões, at the town end of the garden wall',(-367,-249)),('Terrace of the gods, Patamar dos Deuses: nine statues and a lion',(-404,-236)),
('Main gate with the footbridge and the vaulted lookout above it (today the exit)',(-448,-168)),('Palace, with the eight-sided tower at its south-west end',(-477,-141)),('Terrace of the chimeras and the palace gate on the road',(-500,-157)),('Casa da Renascença: tower, café, offices',(-520,-166)),
('Cocheiras, the old stables: ticket office, today the entrance',(-575,-216)),('Chapel',(-486,-197)),('Greenhouse, Estufa',(-489,-221)),('Torre da Regaleira, with the cave of Leda below it',(-463,-247)),('Lake and cave Gruta do Labirinto',(-392,-262)),('House of the ibises',(-416,-263)),
('Fountain Fonte da Abundância',(-440,-294)),('Tennis terrace, Patamar do Ténis',(-430,-318)),('Cave Gruta do Oriente, end of the long tunnel',(-436,-337)),('Cave Gruta do Aquário',(-427,-352)),('Lake with the waterfall, Lago da Cascata',(-487,-309)),('Terrace of the celestial worlds, with the ziggurat tower',(-513,-297)),
('Gate of the guardians, Portal dos Guardiães',(-537,-318)),('Unfinished well, Poço Imperfeito',(-500,-340)),('Deep well, Poço Iniciático',(-547,-341)),('Cave Gruta da Virgem',(-518,-406)),('Art workshop, Oficina das Artes',(-577,-256))]
TUNNEL=[138648331,138648321,181198633,138648318,231158078];CH=[138607603,138607602,181198623]
H=[(-388,-236,214),(-341,-257,215),(-289,-304,217),(-196,-285,218),(-441,-163,216),(-462,-121,221),(-510,-155,228),(-586,-184,239),(-492,-196,239),(-460,-245,244),(-480,-300,259),(-419,-223,229),(-484,-327,270),(-545,-295,271),(-544,-308,276),(-531,-350,283),(-562,-343,285),(-518,-383,292)]
def real():
  k=3.6;E0,N0=-640,-88;w,h=int(470*k),int(365*k);im=Image.new('RGB',(w+640,h+90),PAPER);d=ImageDraw.Draw(im);P=lambda e,n:((e-E0)*k,(N0-n)*k+90)
  d.rectangle((0,90,w,h+90),fill='#dfe0cc');plan(d,P,lambda e,n:-650<e<-160 and -460<n<-80,paths=6)
  d.line([P(*q) for q in W[169844121][1]],fill=STONE,width=5)
  for i in TUNNEL: dash(d,[P(*q) for q in W[i][1]],TUN,8)
  for i in CH: dash(d,[P(*q) for q in W[i][1]],'#1f6f9a',7)
  for c,r in(((-547,-340.4),3),((-500.2,-340.3),2.5)): x,y=P(*c);d.ellipse((x-r*k,y-r*k,x+r*k,y+r*k),fill='#2b2b2b',outline='white',width=2)
  for e,n,z in H: x,y=P(e,n);d.rectangle((x-19,y-11,x+19,y+11),fill='#ffffff',outline=INK);d.text((x,y),str(z),font=F(17,1),fill=INK,anchor='mm')
  for i,(t,p) in enumerate(NUM): tag(d,P(*p),i+1,r=13)
  im.paste(PAPER,(w,0,w+640,h+90));im.paste(PAPER,(0,0,w+640,90))
  d.text((20,14),'Quinta da Regaleira and the road from the old town: the real place',font=F(34,1),fill=INK);d.text((20,56),'North is up. White boxes: metres above the sea at the eye of the camera car (about 2 m above the ground).',font=F(19),fill=GREY)
  y=104
  for i,(t,p) in enumerate(NUM): tag(d,(w+36,y+11),i+1,r=13);y=wrap(d,w+60,y,t,560,F(20))+9
  y+=8
  for c,t in((TUN,'tunnels of the wells (dashed)'),('#1f6f9a','tunnel between palace and chapel (dashed)'),('#b0763a','stairs'),(STONE,'walls'),(HOUSE,'buildings')): d.rectangle((w+24,y+4,w+54,y+18),fill=c);d.text((w+62,y),t,font=F(19),fill=INK);y+=27
  d.line((w+24,y+22,w+24+50*k,y+22),fill=INK,width=5);d.text((w+24,y+30),'50 m',font=F(19),fill=INK)
  d.text((w+24,y+60),'Map: OpenStreetMap contributors (ODbL).\nHeights: read from Google Street View. Own drawing.',font=F(16),fill=GREY);im.save(OUT+'/reg-1-real-plan.png')
# game: one box of 512 x 252 x 640 cubes of 0.3 m. x grows south, z grows west, y up
gx=lambda n:16+(-115-n)/.6
gz=lambda e:205+(-362-e)/.6 if e<=-362 else 205-(e+362)*1.195
gy=lambda h:30+(h-212)/.6
def game():
  k=2.6;w,h=int(640*k),int(512*k);im=Image.new('RGB',(w+600,h+90),PAPER);d=ImageDraw.Draw(im);Q=lambda x,z:(w-z*k,x*k+90);P=lambda e,n:Q(gx(n),gz(e))
  d.rectangle((0,90,w,h+90),fill='#c3cda8');inb=lambda e,n:-625<e<-190 and -400<n<-95
  plan(d,P,inb,paths=8)
  G=[(e,max(n,-395)) for e,n in W[169844121][1]];d.line([P(*q) for q in G],fill=STONE,width=7)
  for i in TUNNEL: dash(d,[P(*q) for q in W[i][1]],TUN,11)
  for i in CH: dash(d,[P(*q) for q in W[i][1]],'#1f6f9a',8)
  def box(e,n,l,b,a,c):                             # centre in metres of the real place, size in cubes, angle against east
    X,Y=P(e,n);ca,sa=math.cos(math.radians(a)),math.sin(math.radians(a));d.polygon([(X+(u*ca-v*sa)*k,Y-(u*sa+v*ca)*k) for u,v in((-l/2,-b/2),(l/2,-b/2),(l/2,b/2),(-l/2,b/2))],fill=c,outline=INK)
  box(-470,-143.5,64,42,36.7,'#e9dcc3');box(-486,-199,28,15,-48.5,'#efe6d6')
  for (e,n),r,c in(((-547,-340.4),11,'#2b2b2b'),((-500.2,-340.3),7,'#2b2b2b'),((-463,-247),8,'#b3a08a')): x,y=P(e,n);d.ellipse((x-r*k,y-r*k,x+r*k,y+r*k),fill=c,outline='white',width=2)
  for i,(t,p) in enumerate(NUM):
    if p[1]>-400: tag(d,P(*p),i+1,r=14)
  d.rectangle((1,91,w-2,h+88),outline=RED,width=3);im.paste(PAPER,(w,0,w+600,h+90));im.paste(PAPER,(0,0,w+600,90))
  d.text((20,14),'Proposal for the game: one place of 512 x 640 cubes',font=F(34,1),fill=INK);d.text((20,56),'Garden at half size. Palace and chapel at two thirds, wells and tunnels as wide as in reality.',font=F(20),fill=GREY)
  y=104
  T=['The numbers are the same as in the drawing of the real place.','x grows to the south: x = 16 + (-115 - north) / 0.6','z grows to the west: z = 205 + (-362 - east) / 0.6 inside the garden, and z = 205 - (east + 362) x 1.195 along the road, which is shortened by a quarter','y grows upwards: y = 30 + (height - 212) / 0.6','(north and east are metres from the town palace, the height is in metres above the sea)','','Road at the lowest point: y 30. Main gate: y 33. Palace court: y 53. Chapel: y 72. Torre da Regaleira, path: y 80. Tennis terrace: about y 105. Terrace of the worlds: y 125. Well, way in: y 147. Upper garden wall: about y 170.','','Well: floor at y 102, 45 cubes below the way in. The same level as the water of the lake.','','Left out: the strip above the cave of the Virgin, 26 m in reality. The garden wall runs at north -395 instead.','','Edge to the old town: z 15, x 295, the road coming from Rua Consiglieri Pedroso.','Edge to Seteais: z 612, x 126, the road at the Cocheiras.']
  for t in T: y=wrap(d,w+24,y,t,555,F(20))+10
  d.line((w+24,y+16,w+24+100*k,y+16),fill=INK,width=5);d.text((w+24,y+24),'100 cubes = 30 m in the game',font=F(19),fill=INK);d.text((w+24,y+56),'Map: OpenStreetMap contributors (ODbL).\nOwn drawing.',font=F(16),fill=GREY);im.save(OUT+'/reg-2-game-plan.png')
def well():
  im=Image.new('RGB',(2200,1330),PAPER);d=ImageDraw.Draw(im);d.text((30,16),'The deep well, Poço Iniciático: cut through the middle, looking south',font=F(34,1),fill=INK)
  d.text((30,60),'Left: the real well in metres. Right: proposal for the game in cubes of 0.3 m.',font=F(20),fill=GREY)
  def cut(x0,yb,k,D,wall,cor,turns,H,crown,name,u,head,shaft=0):   # k pixels per unit; yb pixel of the floor
    Y=lambda v:yb-v*k;ro=D/2+wall+cor;Rr=ro+(1.2 if u=='m' else 3)
    d.rectangle((x0-Rr*k-150,Y(H),x0+Rr*k+150,Y(0)+60),fill='#b9a27f');d.rectangle((x0-Rr*k-150,Y(H)-8,x0+Rr*k+150,Y(H)),fill='#7f9a55')
    d.rectangle((x0-Rr*k,Y(H+crown*.75),x0+Rr*k,Y(0)+22),fill='#8f897c')
    d.rectangle((x0-D/2*k,Y(H+crown+2),x0+D/2*k,Y(0)),fill='#cfd3cc')
    for i,(a,b,h) in enumerate([(-ro,-.62,1),(-ro*.8,-.45,.8),(ro*.98,.6,1.05),(ro*.75,.4,.75)]):
      xx=x0+a*k;ww=(1.3 if u=='m' else 4)*k;d.polygon([(xx-ww,Y(H+crown*.6)),(xx-ww*.5,Y(H+crown*h)),(xx+ww*.5,Y(H+crown*(h-.05))),(xx+ww,Y(H+crown*.55))],fill='#7c7a68',outline='#55543f')
    p=H/turns;n=int(turns*3)                         # three flights per turn
    for j in range(-1,int(turns)+2):
      for side,f in((1,.5),(-1,0)):                 # floor of the walk where the cut goes through it
        v=(j+f)*p
        if v<0 or v>H+.1+crown*.4: continue
        a=x0+side*(D/2+wall)*k;b=x0+side*ro*k;x1,x2=min(a,b),max(a,b);d.rectangle((x1,Y(v+head),x2,Y(v)),fill='#3b3832');d.rectangle((x1,Y(v),x2,Y(v)+max(3,.18*k if u=='m' else k)),fill='#cbbfa8')
        pa=.7 if u=='m' else 3;xi=x0+side*D/2*k;xj=x0+side*(D/2+wall)*k;d.rectangle((min(xi,xj),Y(v+pa+(1.2 if u=='m' else 5)),max(xi,xj),Y(v+pa)),fill='#cfd3cc');d.line(((xi+xj)/2,Y(v+pa+(1.2 if u=='m' else 5)),(xi+xj)/2,Y(v+pa)),fill='#efe9dc',width=5)
    m=[]                                             # the ramp of the walk on the far wall, going down clockwise seen from above
    for i in range(0,int(turns*2)+1):
      v=H-i*p/2
      if i%2==0 and v-p/2>=-.01: d.line((x0-D/2*k,Y(v),x0+D/2*k,Y(v-p/2)),fill='#6d6a5f',width=6);[d.arc((x0-D/2*k+q*D*k/5+4,Y(v-(q+.5)/5*p/2+(1.9 if u=='m' else 8))-6,x0-D/2*k+(q+1)*D*k/5-4,Y(v-(q+.5)/5*p/2)),180,360,fill='#6d6a5f',width=4) for q in range(5)]
    d.rectangle((x0-D/2*k,Y(0),x0+D/2*k,Y(0)+8),fill='#c9563c')
    return Y,ro
  Y,ro=cut(520,1200,38,3.9,.2,.8,3,20.8,5.7,'real','m',2.5)
  t=lambda x,y,s,c=INK,b=0:d.text((x,y),s,font=F(19,b),fill=c)
  def dim(x,a,b,s): d.line((x,a,x,b),fill=RED,width=3);[d.line((x-8,q,x+8,q),fill=RED,width=3) for q in(a,b)];wrap(d,x+14,(a+b)/2-22,s,215,F(19,1),RED)
  dim(790,Y(20.8),Y(0),'20.8 m from the way in to the floor: 3 turns, 139 steps');dim(790,Y(26.5),Y(20.8)-4,'5.7 m crown of rough stones: 27 m in all')
  d.rectangle((215,Y(2.7),520-(ro-.9)*38,Y(0)),fill='#3b3832');wrap(d,225,Y(0)+12,'tunnel to the lake, 2.7 m high, to the east',150,F(18))
  d.rectangle((520+ro*38,Y(13),520+ro*38+75,Y(10.4)),fill='#3b3832');wrap(d,60,Y(12.6),'dark room at the right: door to the tunnel that leads north to the gate of the guardians, 10 to 13 m above the floor',145,F(18))
  t(440,Y(0)+30,'shaft 3.9 m',INK,1);t(385,Y(0)+56,'with the walk 5.9 m',INK);wrap(d,60,Y(22.6),'way in between the stones, on the level of the path',200,F(19))
  Y,ro=cut(1500,1200,17.6,13,1,4,3,45,14,'game','c',9)
  dim(1790,Y(45),Y(0),'45 cubes, 13.5 m: 3 turns, 9 flights of 10 steps, each step 15 cm (2 small cubes) high');dim(1790,Y(59),Y(45)-4,'14 cubes of rough stones')
  d.rectangle((1100,Y(9),1500-(ro-4.4)*17.6,Y(0)),fill='#3b3832');wrap(d,1105,Y(0)+12,'tunnel to the lake, 9 high, 5 wide',170,F(18))
  d.rectangle((1500+ro*17.6,Y(39),1500+ro*17.6+75,Y(30)),fill='#3b3832');wrap(d,945,Y(38),'dark room at the right: door to the gate of the guardians at y 132, one turn below the way in',145,F(18))
  t(1420,Y(0)+30,'shaft 13 cubes',INK,1);t(1350,Y(0)+56,'walk 4 wide, wall 1: 23 in all');t(1110,Y(46.5)-24,'y 147, way in');t(1420,Y(0)-34,'y 102, floor')
  d.text((30,1296),'After the survey of L. Corniello, 2021, doi.org/10.5194/isprs-archives-XLVI-4-W5-2021-159-2021, measured in its cross section. Own drawing. Going down one turns clockwise, seen from above.',font=F(17),fill=GREY)
  im.save(OUT+'/reg-3-well.png')
def houses():
  k=21;im=Image.new('RGB',(2200,1560),PAPER);d=ImageDraw.Draw(im);d.text((30,16),'Quinta da Regaleira: the buildings with their heights in metres',font=F(34,1),fill=INK)
  d.text((30,60),'Simple own drawings, all in the same scale. The figure is 1.65 m tall. Marks beside the drawings: height above the ground line of each drawing.',font=F(20),fill=GREY)
  C,D,L,SH,DK='#e6d8bf','#8d8a82','#f0e6d2','#814c2c','#55524c'
  def fig(x,y): d.rectangle((x-4,y-1.3*k,x+4,y),fill=BLUE);d.ellipse((x-4,y-1.65*k,x+4,y-1.3*k),fill='#b98d6a')
  def mk(x,y0,hs):
    for h,t in hs: d.line((x,y0-h*k,x+14,y0-h*k),fill=RED,width=3);d.text((x+20,y0-h*k),t,font=F(17),fill=RED,anchor='lm')
  def pin(x,y,h,w=.45,c=DK): d.polygon([(x-w*k/2,y),(x+w*k/2,y),(x+w*k/4,y-h*k*.6),(x,y-h*k),(x-w*k/4,y-h*k*.6)],fill=c)
  def win(x,y,w,h,c=SH,fr=DK,arch=1):
    d.rectangle((x-w*k/2-5,y-h*k-5,x+w*k/2+5,y+5),fill=fr);d.rectangle((x-w*k/2,y-h*k+(w*k/2 if arch else 0),x+w*k/2,y),fill=c)
    if arch: d.pieslice((x-w*k/2,y-h*k,x+w*k/2,y-h*k+w*k),180,360,fill=c)
  def rail(x1,x2,y,h=.9,c=DK):
    d.rectangle((x1,y-h*k,x2,y),fill=c);q=x1+5
    while q<x2-6: d.rectangle((q,y-h*k+5,q+5,y-4),fill=C);q+=11
  def stones(x1,y1,x2,y2):
    y=y1;i=0
    while y<y2: d.line((x1,y,x2,y),fill='#b9ab92');[d.line((x,y,x,min(y+12,y2)),fill='#b9ab92') for x in range(int(x1)+(i%2)*11,int(x2),22)];y+=12;i+=1
  # palace, front to the court (south-west)
  g=760;x0=90;d.text((x0-50,g+30),'Palace, court side (looking north-east)',font=F(22,1),fill=INK)
  X=lambda m:x0+m*k
  d.rectangle((X(0),g-6.2*k,X(3),g),fill=C);stones(X(0),g-6.2*k,X(3),g);d.rectangle((X(3),g-7*k,X(17.6),g),fill=L);d.rectangle((X(6.4),g-12.2*k,X(17.6),g-7*k),fill=C);stones(X(6.4),g-12.2*k,X(17.6),g-7*k)
  for m in(3,6.4,14.2,17.6): d.rectangle((X(m)-9,g-7.6*k,X(m)+9,g),fill='#f7efdf',outline=D);pin(X(m),g-7.6*k,2.8)
  win(X(4.7),g-3*k,2,2.9,'#4a4038','#d9c8a8');win(X(10.2),g-3*k,2.4,2.7,'#38404a','#d9c8a8');win(X(16),g-3*k,1.2,2.5,'#38404a');win(X(10.2),g-8*k,1.4,2.8);win(X(16),g-8*k,1.1,2.6);win(X(1.5),g-2.6*k,1,2,SH)
  rail(X(3),X(6.4),g-7*k);rail(X(6.2),X(17.8),g-12.2*k)
  for m in(6.4,17.6): pin(X(m),g-13*k,2)
  d.rectangle((X(8.3),g-17.1*k,X(16),g-12.6*k),fill=D);[win(X(m),g-13.2*k,1.3,2.2,'#3a3230') for m in(10,12.2,14.4)];rail(X(8.1),X(16.2),g-17.1*k)
  for m in(8.3,10.2,14.1,16): pin(X(m),g-18*k,2.5)
  d.rectangle((X(15.6),g-20*k,X(17.4),g-13*k),fill='#cfc4ae');d.pieslice((X(15.6),g-21.4*k,X(17.4),g-18.6*k),180,360,fill='#cfc4ae');pin(X(16.5),g-21.2*k,1.8)
  for i in range(6): d.rectangle((X(-1.2)+i*4,g-(i+1)*3.6,X(3),g-i*3.6),fill='#cdbfa6',outline=D)
  fig(X(8.2),g);d.line((X(-2),g,X(19),g),fill=INK,width=3);mk(X(19),g,((1.1,'1.1 main floor'),(7,'7 first ledge'),(13,'13 railing of the roof'),(18,'18 railing of the eight-sided tower'),(20.5,'20.5 points'),(23,'23 round stair turret')))
  # palace, garden side (south-east)
  g=760;x0=940;d.text((x0-10,g+30),'Palace, garden side (looking north-west)',font=F(22,1),fill=INK);z=g-3.6*k       # z: level of the court
  d.rectangle((X(0),z-12.2*k,X(28.7),g),fill=C);stones(X(8.5),z-12.2*k,X(28.7),z-1*k);d.rectangle((X(0),z+1*k,X(28.7),g),fill='#b5a88f')
  for a in(1.3,4.2,7.1): win(X(a),z-7.9*k,1.2,2.6);win(X(a),z-2.6*k,1.3,2.7,'#38404a')
  for a in(11,15,19): win(X(a),z-7.9*k,1.1,2.3,SH,DK,0);win(X(a),z-2.4*k,1.1,2.2,SH,DK,0)
  d.rectangle((X(13.2),z-15.2*k,X(16.8),z-12*k),fill=C);win(X(15),z-12.6*k,1.1,1.8);rail(X(13),X(17),z-15*k,.8);d.rectangle((X(13.4),z-7.2*k,X(16.6),z-6.6*k),fill=DK);d.polygon([(X(14),z-6.6*k),(X(16),z-6.6*k),(X(15),z-3.4*k)],fill='#cfc4ae')
  rail(X(-.2),X(8.7),z-12.2*k);rail(X(8.7),X(13),z-12*k,.8);rail(X(17),X(23),z-12*k,.8)
  d.rectangle((X(9),z-.6*k,X(22),z-.2*k),fill=D);rail(X(5),X(22),z-.6*k)
  for i in range(6): a=9+i*2.17;d.rectangle((X(a),z-.2*k,X(a+2.17),z+2.4*k),fill='#4a4038');d.rectangle((X(a)-4,z-.2*k,X(a)+4,z+2.4*k),fill=L)
  rail(X(9),X(22),z+2.4*k,.8)
  d.rectangle((X(1.2),z-17.1*k,X(8),z-12.4*k),fill=D);[win(X(m),z-13.2*k,1.3,2.2,SH) for m in(2.6,4.6,6.6)];rail(X(1),X(8.2),z-17.1*k);[pin(X(m),z-18*k,2.5) for m in(1.2,3.4,5.8,8)]
  d.rectangle((X(8.2),z-20*k,X(10),z-12*k),fill='#cfc4ae');d.pieslice((X(8.2),z-21.4*k,X(10),z-18.6*k),180,360,fill='#cfc4ae');pin(X(9.1),z-21.2*k,1.8)
  for a,h in((12.3,17.6),(20,20),(22.5,18.5)): d.rectangle((X(a)-11,z-(h-3)*k,X(a)+11,z-12*k),fill='#cfc4ae');pin(X(a),z-(h-3)*k,3,.9)
  d.rectangle((X(23.4),z-13.4*k,X(28.7),z-12*k),fill=C);[d.rectangle((X(23.4+i*.9),z-13.9*k,X(23.9+i*.9),z-13.4*k),fill=C) for i in range(6)]
  d.rectangle((X(26.9),z-21*k,X(28.7),z-6*k),fill='#cfc4ae');d.rectangle((X(26.6),z-21.4*k,X(29),z-21*k),fill=DK);d.rectangle((X(27.1),z-23.5*k,X(28.5),z-21.4*k),fill='#6d6a5f');pin(X(27.8),z-23.5*k,3.8,1.5,'#cfc4ae')
  for a in(24.2,25.3,26.3): win(X(a),z-7.4*k,.7,1.8,'#4a4038')
  win(X(25.2),z-2*k,2.6,3.4,'#4a4a4a','#efe6d2')
  fig(X(12),g);d.line((X(-1),g,X(30.5),g),fill=INK,width=3);mk(X(30),g,((3.6,'3.6 level of the court'),(4.7,'4.7 terrace'),(16.6,'16.6 railing of the roof'),(21.6,'21.6 eight-sided tower'),(26.6,'26.6 turret'),(31,'31 weather vane, about 2 m unsure')))
  d.text((X(0),g+60),'length 28.7 m, court side 18.6 m. All sides are carved.',font=F(18),fill=GREY)
  # chapel
  g=1400;x0=120;d.text((x0-80,g+20),'Chapel, front and side',font=F(22,1),fill=INK)
  d.rectangle((X(0),g-5*k,X(6.5),g),fill=L,outline=D);[d.rectangle((X(a),g-5*k,X(a+.6),g),fill='#e0d3bb',outline=D) for a in(0,5.9,1.7,4.2)];[pin(X(a),g-5.4*k,3) for a in(.3,6.2)];rail(X(0),X(6.5),g-5*k,.5)
  win(X(3.25),g,.9,2.2,'#2f2a26','#fff6e4');d.ellipse((X(2.75),g-3.6*k,X(3.75),g-2.6*k),fill='#3d4b52');d.rectangle((X(3.15),g-7*k,X(3.35),g-5.4*k),fill=D);d.rectangle((X(2.8),g-6.6*k,X(3.7),g-6.3*k),fill=D);[win(X(a),g-1.6*k,.6,1.5,'#fffaf0') for a in(1.2,5.3)]
  x0=330;d.rectangle((X(0),g-5*k,X(3.4),g),fill=L,outline=D);d.rectangle((X(3.4),g-3.7*k,X(10.3),g),fill=L,outline=D);d.rectangle((X(10.3),g-3.4*k,X(12.7),g),fill=L,outline=D);rail(X(0),X(3.4),g-5*k,.5);rail(X(3.4),X(10.3),g-3.7*k,.5)
  win(X(1.7),g-1.4*k,.7,2.2,'#34526a','#fff6e4');win(X(6.4),g-1.4*k,1.3,1.5,'#34526a','#fff6e4');[win(X(a),g-1.4*k,.4,1.2,'#34526a','#fff6e4') for a in(4.7,8.1)]
  d.rectangle((X(9),g-7*k,X(10.8),g),fill='#e0d3bb',outline=D);d.rectangle((X(9.4),g-6.6*k,X(10.4),g-4.4*k),fill='#cfe0ea');pin(X(9.9),g-7*k,5.2,1.7,'#d8cbb2');[pin(X(a),g-7*k,1.6) for a in(9.1,10.7)]
  fig(X(5.4),g);d.line((50,g,X(14),g),fill=INK,width=3);mk(X(14),g,((5.3,'5.3'),(8.5,'8.5 points'),(12.2,'12 bell tower')))
  # tower of Regaleira
  x0=930;d.text((x0-60,g+20),'Torre da Regaleira',font=F(22,1),fill=INK);T='#a08f78'
  d.rectangle((X(0),g-6*k,X(4.4),g),fill=T);d.rectangle((X(-.4),g-6.5*k,X(4.8),g-5.7*k),fill=DK);[d.rectangle((X(-.4+i*.9),g-7.1*k,X(.1+i*.9),g-6.5*k),fill=DK) for i in range(6)]
  d.rectangle((X(.75),g-9*k,X(3.65),g-6*k),fill=T);d.rectangle((X(.75),g-10.4*k,X(3.65),g-9*k),fill='#33302b');[d.rectangle((X(.75+i*.55),g-10.4*k,X(.88+i*.55),g-9*k),fill=L) for i in range(6)]
  d.rectangle((X(.5),g-11.6*k,X(3.9),g-10.4*k),fill=T);[d.rectangle((X(.5+i*.75),g-12.2*k,X(.95+i*.75),g-11.6*k),fill=T) for i in range(5)];win(X(1.2),g,.9,2.3,'#33302b',DK);d.polygon([(X(4.4),g),(X(6),g),(X(4.4),g-4.8*k)],fill='#8a7a64')
  d.rectangle((X(-3.4),g-2.9*k,X(0),g),fill=T);d.rectangle((X(-2.9),g-2.3*k,X(-.5),g-1*k),fill='#cfe0ea');fig(X(2.8),g);d.line((X(-4),g,X(7),g),fill=INK,width=3);mk(X(6.6),g,((7.1,'7 ring walk'),(12.2,'12.2 top')));d.text((X(-3),g+50),'below the path: 6 m of wall with the cave of Leda',font=F(17),fill=GREY)
  # ziggurat
  x0=1290;d.text((x0-20,g+20),'Ziggurat tower',font=F(22,1),fill=INK)
  d.rectangle((X(0),g-3.2*k,X(4.6),g),fill=T);[d.rectangle((X(i*.7),g-3.9*k,X(.45+i*.7),g-3.2*k),fill=T) for i in range(7)];d.rectangle((X(1.2),g-7*k,X(4.4),g-3.2*k),fill=T);d.rectangle((X(2.1),g-9.3*k,X(3.6),g-7*k),fill=T);win(X(.9),g,1,2,'#33302b',DK);d.rectangle((X(1.9),g-5.4*k,X(3.6),g-4*k),fill='#33302b');d.polygon([(X(0),g-3.2*k),(X(-3.6),g),(X(0),g)],fill='#8a7a64')
  fig(X(5.4),g);d.line((X(-4),g,X(7),g),fill=INK,width=3);mk(X(6),g,((3.2,'3.2'),(7,'7'),(9.3,'9.3')))
  # gate of the guardians
  x0=1600;d.text((x0,g+20),'Gate of the guardians, 24 m wide, bent inwards',font=F(22,1),fill=INK)
  d.rectangle((X(1),g-4.3*k,X(23),g),fill='#b3a591');[d.rectangle((X(1+i*.9),g-4.9*k,X(1.5+i*.9),g-4.3*k),fill='#b3a591') for i in range(25)]
  for a in(1.2,22.8): d.rectangle((X(a-1.2),g-5.8*k,X(a+1.2),g),fill=T);d.rectangle((X(a-1.4),g-6.4*k,X(a+1.4),g-5.6*k),fill=DK);d.rectangle((X(a-.8),g-8*k,X(a+.8),g-6.4*k),fill=T)
  d.pieslice((X(9.9),g-3*k,X(14.1),g+1.2*k),180,360,fill='#f0ead9');d.pieslice((X(10.4),g-2.5*k,X(13.6),g+.7*k),180,360,fill='#2b2925');d.ellipse((X(11.4),g-1.7*k,X(12.6),g-.5*k),fill='#f4efe2');d.rectangle((X(10.9),g-.5*k,X(13.1),g),fill='#e4dcc8')
  d.rectangle((X(10.8),g-5.4*k,X(13.2),g-4.5*k),fill='#d5c8b0');[d.rectangle((X(a),g-7.4*k,X(a+.15),g-5.4*k),fill='#e4dcc8') for a in(11.1,11.7,12.2,12.8)];d.rectangle((X(10.9),g-7.8*k,X(13.1),g-7.4*k),fill='#d5c8b0');d.pieslice((X(11.2),g-8.7*k,X(12.8),g-7*k),180,360,fill='#d5c8b0');[win(X(a),g,.8,2.1,'#33302b',DK) for a in(6,18)]
  fig(X(8),g);d.line((X(-.6),g,X(24.6),g),fill=INK,width=3);d.text((X(0),g+50),'wall 4.3, side towers 8, lookout in the middle 8.7',font=F(18),fill=RED)
  d.text((30,1520),'Sizes: plan of OpenStreetMap, survey of L. Corniello 2021 (tower, ziggurat, gate), and measured in photos (palace, chapel: plus or minus one metre). Details are simplified.',font=F(17),fill=GREY)
  im.save(OUT+'/reg-4-buildings.png')
if __name__=='__main__': real();game();well();houses()
