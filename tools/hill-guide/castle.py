# castle.py: own drawings of the Moorish castle (walls: OpenStreetMap; ruins and stairs: read by eye from the view from above in Google Maps)
import random
from draw import *
A=[('Main gate',(173,-548),401),('Cistern, well head and old stables',(160,-560),405),('Praça de Armas, the open square',(110,-540),411),('Wall tower with a wooden rail, green flag, iron gate below',(95,-535),411),('Rock steps up to the north wall',(119,-518),414),('Small tower on the wall stairs',(129,-508),420),('Second tower, with a door and two windows',(157,-509),426),('Ruined rooms, Alcáçova',(170,-514),424),('Keep, Torre de menagem: hollow, open to the sky',(182,-509),426),('Porta da Traição, small low gate under a rock',(84,-549),411),('West tower on its rock',(44,-561),422),('Long stairs on the west wall, 170 steps',(57,-594),433),('Royal tower, Torre Real, view of Pena',(86,-622),450),('Winding path back down through the trees',(118,-580),428)]
ROOMS=[[(159,-508),(163,-513)],[(163,-513),(167,-511)],[(163,-513),(162,-518)],[(169,-508),(175,-509)],[(175,-509),(172,-514)],[(172,-514),(177,-513)],[(168,-515),(171,-518)],[(166,-520),(168,-514)],[(171,-518),(175,-515)]]
STAIR=[[(75,-555),(64,-549),(50,-552),(44,-565),(46,-575),(54,-591),(62,-596),(70,-603),(74,-612),(73,-617)],[(120,-512),(131,-508),(150,-505),(157,-509)],[(119,-520),(121,-513)],[(73,-617),(83,-618),(88,-622)]]
ZIG=[(110,-634),(104,-615),(85,-597),(84,-591),(94,-582),(122,-593),(114,-576),(130,-583),(128,-574),(97,-554)]
IN=lambda e:any(20<x<200 and -650<y<-495 for x,y in geo(e))
def base(d,P,k,road=1):
  for b in ROCK:
    if len(b)>2 and max(q[0] for q in b)-min(q[0] for q in b)<130: pass
  for e in W:
    if road and e.get('tags',{}).get('highway') and IN(e): d.line([P(*q) for q in geo(e)],fill='#d8c79c',width=int(2.4*k))
  d.line([P(*q) for q in ZIG],fill='#d8c79c',width=int(2.4*k),joint='curve')
def plan(game=0):
  if game:
    k=4.4;x0,x1,z0,z1=125,400,340,640;w,h=int((z1-z0)*k),int((x1-x0)*k);Q=lambda x,z:((z1-z)*k,(x-x0)*k+90);P=lambda e,n:Q(*cube(e,n));mm=k*1.62
  else:
    k=7.4;E0,N0=25,-488;w,h=int(200*k),int(165*k);P=lambda e,n:((e-E0)*k,(N0-n)*k+90);mm=k
  im=Image.new('RGB',(w+640,h+90),'#cfdab4');d=ImageDraw.Draw(im);random.seed(2)
  for i in range(900):                                          # quiet texture of trees
    x,y=random.randint(0,w),random.randint(90,h+90);r=random.randint(8,22);d.ellipse((x-r,y-r,x+r,y+r),fill=random.choice(['#c4d1a6','#bccb9c','#cbd6ae']))
  for b in ([(98,-488),(152,-488),(150,-499),(118,-505),(98,-520)],[(26,-540),(40,-548),(38,-578),(50,-596),(26,-600)],[(170,-600),(200,-600),(200,-640),(168,-630)],[(178,-556),(188,-553),(190,-565),(181,-567)],[(92,-606),(98,-603),(101,-611),(95,-615)]):
    d.polygon([P(*q) for q in b],fill='#b3aea1')
    xs=[q[0] for q in b];ys=[q[1] for q in b]
  sq=[(121,-514),(127,-522),(126,-533),(118,-547),(99,-540)];d.polygon([P(*q) for q in sq],fill='#ddd0aa')
  d.polygon([P(*q) for q in [(158,-507),(163,-504),(180,-509),(184,-512),(176,-519),(165,-521),(157,-514)]],fill='#ddd0aa')
  base(d,P,mm)
  for i in (233089371,233089372): d.polygon([P(*q) for q in geo(BY[i])],fill='#b58a63',outline='#6d4c33')
  d.polygon([P(*q) for q in geo(BY[170825486])],fill='#cbb48c',outline='#6d5a3a')
  for a,b in ROOMS: d.line([P(*a),P(*b)],fill='#8b8577',width=int(1.1*mm))
  cut=min(range(20),key=lambda i:math.dist(RING[i],(163,-604)));SEEN=RING[cut:]
  d.line([P(*q) for q in SEEN],fill='#38342e',width=int(2.6*mm),joint='curve');d.line([P(*q) for q in SEEN],fill='#a59e8f',width=int(1.5*mm),joint='curve')
  for a,b in zip(RING[:cut+1],RING[1:cut+1]):                  # only in the map, in no picture
    n=max(1,int(math.dist(a,b)/3))
    for i in range(0,n,2): d.line([P(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n),P(a[0]+(b[0]-a[0])*(i+1)/n,a[1]+(b[1]-a[1])*(i+1)/n)],fill='#7d7768',width=int(mm))
  for s in STAIR: d.line([P(*q) for q in s],fill='#7a1d10',width=int(.8*mm),joint='curve')
  for i in (170825487,170825489,1380449229,1380449230,1380449231,1380604528,1380604529,1380604530,1380604532): d.polygon([P(*q) for q in geo(BY[i])],fill='#5a5348',outline='#201d18')
  off={0:(26,8),6:(-6,-34),8:(30,-12),7:(4,30),10:(-30,8),9:(6,34),3:(-26,-24),5:(0,-34),4:(26,8),12:(8,34)}
  for i,(n,p,m) in enumerate(A):
    x,y=P(*p);a,b=off.get(i,(0,0));
    if (a,b)!=(0,0): d.line((x,y,x+a*1.3,y+b*1.3),fill=RED,width=3)
    tag(d,(x+a*1.3,y+b*1.3),chr(65+i))
  im.paste('#f6f3ea',(w,0,w+640,h+90));im.paste('#f6f3ea',(0,0,w+640,90))
  d.text((20,24),'The castle in the box of the game, x and z in cubes of 0.3 m' if game else 'The Moorish castle, Castelo dos Mouros: the real place from above',font=F(34,1),fill=INK)
  y=110;d.text((w+20,y),'Letter: x, z, and y of the ground' if game else 'Letters, in the order of the walk',font=F(23,1),fill=INK);y+=42
  for i,(n,p,m) in enumerate(A):
    tag(d,(w+38,y+12),chr(65+i),r=15)
    if game: x,z=cube(*p);s='%d, %d, %d   (%s)'%(x,z,gy(m),n.split(',')[0].split(':')[0])
    else: s=n
    l=''
    for q in s.split():
      if d.textlength(l+' '+q,font=F(20))>550: d.text((w+66,y),l.strip(),font=F(20),fill=INK);y+=25;l=''
      l+=' '+q
    d.text((w+66,y),l.strip(),font=F(20),fill=INK);y+=39
  for c,t in (('#a59e8f','wall with a walk on top'),('#7d7768','dashed: wall only in the map, seen in no picture'),('#5a5348','towers'),('#7a1d10','stairs'),('#d8c79c','paths'),('#ddd0aa','open earth'),('#b58a63','café and shop: leave out'),('#b3aea1','bare rock')): d.rectangle((w+26,y+5,w+56,y+21),fill=c);d.text((w+66,y),t,font=F(19),fill=INK);y+=29
  L=100*k if game else 20*k;d.line((w+28,y+26,w+28+L,y+26),fill=INK,width=5);d.text((w+28,y+34),'100 cubes = 30 m in the game' if game else '20 m, north is up',font=F(19),fill=INK)
  d.text((w+28,y+66),'Walls: OpenStreetMap contributors (ODbL).\nRuins and stairs: by eye from pictures from above. Own drawing.',font=F(16),fill=GREY)
  if game:
    for z in range(400,640,50): d.text(((z1-z)*k,h+76),'z%d'%z,font=F(17,1),fill=INK,anchor='mm')
    for x in range(150,400,50): d.text((8,(x-x0)*k+90),'x%d'%x,font=F(17,1),fill=INK,anchor='lm')
  im.save(OUT+('/castle-2-game-plan.png' if game else '/castle-1-real-plan.png'))
ST=['#a3947c','#94897a','#b3a68f','#8a7f6e','#a89c88'];LI='#d2c9b6';SH=['#6f6656','#7c7261'];OR='#b98a4a';MO=['#6a6a2a','#7d7a34'];DARK='#211f1a';C=11
def parts():
  random.seed(7);W0,H0=172,132;im=Image.new('RGB',(W0*C,H0*C),'#f6f3ea');d=ImageDraw.Draw(im)
  px=lambda x,y,c:d.rectangle((x*C,y*C,x*C+C-1,y*C+C-1),fill=random.choice(c) if isinstance(c,list) else c)
  t=lambda x,y,s,b=0,z=17:d.text((x*C,y*C),s,font=F(z,b),fill=INK)
  def wall(x,y,w,h,mo=.4,c=ST):                                # x,y = left foot
    for j in range(h):
      for i in range(w):
        q=random.random();k=c
        if q<.12: k=LI
        elif q<.135: k=OR
        elif j<3 and mo and q<mo: k=MO
        px(x+i,y-1-j,k)
  def teeth(x,y,w,step=5,h=3):                                 # y = top of the parapet; small gable on each tooth
    for i in range(0,w-2,step):
      wall(x+i,y,3,h,0);d.polygon([((x+i)*C,(y-h)*C),((x+i+1.5)*C,(y-h-.75)*C),((x+i+3)*C-1,(y-h)*C)],fill=LI)
  def flag(x,y,h,a,b):
    for j in range(h): px(x,y-1-j,'#d9d6cc')
    d.rectangle(((x+1)*C,(y-h)*C,(x+7)*C-1,(y-h+4)*C-1),fill=a)
    if b=='PT': d.rectangle(((x+3.4)*C,(y-h)*C,(x+7)*C-1,(y-h+4)*C-1),fill='#c8402a');d.ellipse(((x+2.8)*C,(y-h+1.3)*C,(x+4.2)*C,(y-h+2.7)*C),fill='#e8c23a');return
    if not b: return
    d.rectangle(((x+3)*C,(y-h)*C,(x+4)*C-1,(y-h+4)*C-1),fill=b);d.rectangle(((x+1)*C,(y-h+1.5)*C,(x+7)*C-1,(y-h+2.5)*C-1),fill=b)
  t(2,1,'1. Cut through the wall',1,21);y=36
  wall(4,y,10,14);wall(4,y-14,2,3);teeth(4,y-17,3);wall(13,y-14,1,2)
  for i in range(7): px(6+i,y-14,['#a8a297','#8f8a82'])
  t(3,36.5,'10 thick at the top, walk 7 wide.\nOuter parapet 2 thick, 3 high, then teeth 3 high.\nInner edge 1 thick, 2 high: nobody falls.\nWall 14 high outside, inside 4 to 14.')
  t(38,1,'2. Teeth from outside',1,21);wall(38,y,33,17);teeth(38,y-17,33);t(38,36.5,'3 wide, gap 2, 3 high, with a small pointed cap\nof fine cubes. Bright lichen on the caps,\nmoss only at the foot.')
  t(80,1,'3. Main gate (A)',1,21);wall(80,y,30,22);teeth(80,y-22,30)
  for i in range(30): px(80+i,y-20,SH)
  for j in range(9):
    for i in range(6):
      if not(j==8 and i in(0,5)): px(92+i,y-1-j,DARK)
  for j in range(9): px(91,y-1-j,LI);px(98,y-1-j,LI)
  for i in range(6): px(92+i,y-10,LI)
  for i in range(13):
    for j in range(int(11*(1-((i-6)/7)**2)**.5)): px(106+i,y-1-j,['#9c9486','#888578','#b6b3ae'])
  t(80,36.5,'22 high plus teeth, 7 deep. Round arch 6 x 9\nin larger, paler blocks. A thin ledge 2 below\nthe top. Huge rock on the right.')
  t(128,1,'4. Tower with a wooden rail (D)',1,21);wall(126,y,40,14);teeth(126,y-14,12);teeth(153,y-14,13);wall(139,y,13,19);wall(139,y-19,3,4);wall(149,y-19,3,4)
  for i in range(7):
    for j in range(4+i%2): px(142+i,y-20-j,['#6b5a48','#857664'])
  for j in range(9):
    for i in range(5):
      if not(j==8 and i in(0,4)): px(143+i,y-1-j,DARK)
  flag(145,y-19,12,'#1c8a4a','');t(128,36.5,'Seen from the square. 13 wide, 5 higher than the wall.\nRail of upright poles. Iron gate 5 x 9 below.\nGreen flag of Sintra (in reality with Arabic letters).')
  y=92
  t(2,47,'5. Second tower (G), from the ruined rooms',1,21);wall(2,y,50,16);teeth(26,y-16,26);wall(8,y,17,32);teeth(8,y-32,17,5,2)
  for a in (12,18):
    for j in range(2):
      for i in range(2): px(a+i,y-28-j,DARK)
  for j in range(7):
    for i in range(4): px(20+i,y-17-j,DARK)
  flag(16,y-34,8,'#ece8dc','#2f5fa8');wall(28,y,3,9);wall(34,y,2,7);wall(41,y,8,8);t(2,92.5,'17 wide with rounded corners, 32 high from the rooms,\n16 above the walk. Door 4 x 7 at the walk, two square\nwindows 2 x 2. Broken room walls 6 to 9 high in front.')
  t(60,47,'6. Keep (I)',1,21);wall(60,y,8,16);wall(68,y,15,22);teeth(68,y-22,15,5,2);wall(83,y,6,14);flag(75,y-22,14,'#2f7a3c','PT')
  t(60,92.5,'15 x 13, hollow, no roof: one\nstands inside and sees only\nsky and the flag.')
  t(98,47,'7. Royal tower (M) on its rocks',1,21)
  def rock(x,y,w,h):
    for i in range(w):
      for j in range(int(round(h*(1-abs((i+.5)/w*2-1)**2.6)**.45))): px(x+i,y-1-j,[ '#9c9486','#888578','#b6b3ae','#a8a496'] if j>1 else SH)
  wall(106,y-10,22,16);rock(97,y,33,13);teeth(106,y-26,22,5,3)
  for j in range(6):
    for i in range(4): px(110+i,y-18-j,DARK)
  wall(128,y-2,20,11);rock(126,y,24,4);teeth(128,y-13,20);flag(124,y-26,14,'#ece8dc','#2f5fa8');t(98,92.5,'22 x 20, open on top, stands on boulders of 26 x 13.\nDoor 4 x 7 up four steps, one square window.\nTeeth 3 high. Floor of slabs, view of Pena to the south.')
  t(2,102,'8. Stairs on the wall, from the side',1,21)
  for i in range(44):
    g=128-int(i*.45)
    for j in range(g,130): px(2+i,j,ST)
    if i%5<3: px(2+i,g-5,ST);px(2+i,g-6,ST)
    for j in range(4): px(2+i,g-1-j,ST if random.random()>.1 else LI)
    for j in range(2): px(2+i,g+j,SH) if i%2==0 else None
  t(50,110,'The wall climbs with the hill, never in one straight ramp:\nsteps of 1 cube, a flat piece of 6 to 10 every 12 to 16 steps,\na flagpole at each corner. Walk 5 wide on the stairs.',0,17)
  t(112,102,'9. Stone colours',1,21)
  for i,(c,n) in enumerate(((ST,'mixed stones'),([LI],'lichen, every 8th'),([OR],'orange lichen, 1 in 60'),(MO,'moss at the foot'),(SH,'joints, shade'))):
    for j in range(3):
      for q in range(9): px(112+q,106+i*4+j,c)
    t(122,106.7+i*4,n)
  im.save(OUT+'/castle-3-parts.png')
if __name__=='__main__': plan();plan(1);parts()
