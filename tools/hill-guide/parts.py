# parts.py: how the things beside the forest path are built, one square = one cube of 0.3 m. Own drawing.
import random,os
from draw import *
C=12;random.seed(4)
GR=['#888578','#9c9486','#7d766c','#a8a496'];LT='#b6b3ae';DK='#5f5a52';MO=['#6a6a2a','#5c6428','#7d7a34'];MS='#9a9440';LEAF=['#33401d','#536339','#41532a'];HI='#8a9c55';IV=['#24401c','#304b20','#46682c'];SL=['#939089','#a8a499','#827d72'];BARK=['#4a3f33','#5b4d3e'];PALE=['#8f8371','#a39782'];EA=['#5b4632','#6b4a35']
def sheet():
  W0,H0=154,118;im=Image.new('RGB',(W0*C,H0*C),'#f6f3ea');d=ImageDraw.Draw(im)
  def px(x,y,c): d.rectangle((x*C,y*C,x*C+C-1,y*C+C-1),fill=random.choice(c) if isinstance(c,list) else c,outline='#0000001a' if 0 else None)
  def t(x,y,s,b=0,z=19): d.text((x*C,y*C),s,font=F(z,b),fill=INK)
  def box(x,y,w,h,c):
    for j in range(h):
      for i in range(w): px(x+i,y+j,c)
  def rock(x,y,w,h,moss=.35,flat=2.6):       # x,y = left foot; round, wider than high, moss on top
    top={}
    for i in range(w):
      u=abs((i+.5)/w*2-1);k=h*(1-u**flat)**(1/2.2);top[i]=int(round(k))
    for i in range(w):
      for j in range(top[i]):
        c=random.choice(GR[:3]); 
        if j>top[i]*.55 and random.random()<.35: c=LT
        if j<2: c=DK if random.random()<.6 else random.choice(MO)
        if j>=top[i]-1 and random.random()<moss*2: c=random.choice(MO+[MS])
        elif random.random()<moss*.35: c=random.choice(MO)
        px(x+i,y-1-j,c)
  def tree(x,y,h,r,kind):
    if kind=='tall':
      for j in range(h-4): px(x+(j//9%2),y-1-j,IV if j<h*.55 and random.random()<.75 else BARK)
      for j in range(int(h*.5),h-5,5):
        for i in range(1,5): px(x+i,y-1-j-i,BARK);px(x-i,y-3-j-i,BARK)
      for j in range(-r,r+1):
        for i in range(-r,r+1):
          if (i/r)**2+(j/(r*.8))**2<1.05 and random.random()<.72: px(x+i,y-h+j,LEAF+[HI] if j<0 else LEAF)
    if kind=='euca':
      for j in range(h-3): px(x,y-1-j,PALE);px(x+1,y-1-j,PALE if j>3 else BARK)
      for q in range(6):
        cx=x+random.randint(-5,6);cy=y-h+random.randint(-1,16)
        for j in range(-2,3):
          for i in range(-3,4):
            if abs(i)/3.4+abs(j)/2.4<1.1 and random.random()<.75: px(cx+i,cy+j,['#5d7058','#718468','#4c5f49'])
    if kind=='cedar':
      for j in range(h): 
        px(x,y-1-j,BARK);w=int((h-j)*.34*(1 if j%5<3 else .45))+(0 if j>7 else -99)
        for i in range(-w,w+1):
          if random.random()<.85: px(x+i,y-1-j,['#22361f','#2c4428','#385231'])
    if kind=='ivy':
      for j in range(h):
        w=2+(1 if random.random()<.5 else 0)
        for i in range(-w,w+1):
          if random.random()<.9: px(x+i,y-1-j,IV+[HI] if i>0 else IV)
  # 1 cross-section
  t(2,1,'1. Across the path (forest part)',1,22);y=26
  for i in range(48):
    gy_=y-(8 if i<10 else 6 if i<14 else 3 if i<17 else 0 if i<27 else 0)
    if i>=30: gy_=y+min(10,(i-29))
    for j in range(gy_,38): px(2+i,j,EA if j-gy_>0 else (['#6b4a35','#7a4636',IV[1]] if i<17 or i>29 else SL))
  box(29,24,3,4,GR[:3]);box(29,23,3,1,MO+[MS]);rock(3,18,9,9);
  t(18,21.2,'slabs, 9 wide',0,16);t(33,21,'low wall: 3 thick, 3 to 4 high,\nmoss on top, only on the valley side',0,16);t(3,39,'Leaf litter and ivy on both sides. The hill side rises at once, the valley side falls at once.',0,16)
  # 2 gates
  def gate(x,y,w,h,ow,oh,arch,hedge):
    box(x,y-h,w,h,GR+[LT]);
    for i in range(w):
      if random.random()<.6: px(x+i,y-1,MO)
      if hedge: 
        for j in range(random.randint(1,3)): px(x+i,y-h-1-j,IV)
        if random.random()<.4: px(x+i,y-h,IV)
    o=x+(w-ow)//2
    for j in range(oh):
      cut=(1 if arch and j==oh-1 else 0)
      for i in range(cut,ow-cut): px(o+i,y-1-j,'#23211c' if j>1 or 1 else SL)
    for j in range(oh+1): px(o-1,y-1-j,LT);px(o+ow,y-1-j,LT)
    box(o-1+(1 if arch else 0),y-1-oh,ow+2-(2 if arch else 0),1,[LT])
  t(58,1,'2. First gate',1,22);gate(58,26,16,12,5,8,1,1);t(58,27,'16 wide, 12 high, 10 deep.\nOpening 5 x 8, round arch,\nvaulted passage, ivy on top.',0,16)
  t(80,1,'3. Second gate',1,22);gate(80,26,20,12,5,9,1,1);box(100,22,8,4,MO);t(80,27,'In the outer wall. 20 wide, 12 high,\n3 deep. Opening 5 x 9, wedge stones.\nMossy low walls lead up to it.',0,16)
  t(118,1,'4. Tower with a passage',1,22);gate(120,30,20,20,5,8,0,0);px(128,14,'#23211c');box(118,28,2,2,GR);t(118,31,'20 wide, 20 high. Opening 5 x 8 with\na flat stone beam, one small hole above.\nWarm grey-yellow stone. Way to Pena.',0,16)
  # 5 rocks
  t(2,43,'5. Rocks: wide loaves, not balls. They lean on each other and leave dark gaps.',1,22)
  rock(3,68,30,19,.25);rock(27,68,17,11);rock(41,68,9,6);rock(47,68,6,4);t(3,69,'house-sized: 30 x 19',0,16);t(29,69,'17 x 11',0,16);t(42,69,'small: 4 to 9',0,16)
  rock(62,68,16,14);rock(80,68,15,12);box(76,57,8,11,['#17150f']);rock(66,58,24,9,.45);t(62,69,'cap stone on two others, dark hollow below: 8 x 8, one can look in',0,16)
  t(118,43,'6. Seat cut in a rock',1,22);rock(118,68,18,12,.6);box(122,61,10,4,GR);box(121,64,12,1,[LT]);box(122,65,10,3,GR[:3]);t(118,69,'10 wide, seat 3 high, back 4 high.\nYellow-green moss, white lichen.',0,16)
  # 7 trees
  t(2,74,'7. Trees: high trunks without leaves, crowns far above the path',1,22);y=114
  tree(9,y,28,7,'tall');tree(22,y,24,6,'tall');tree(34,y,30,7,'tall');t(3,y+.4,'maple, plane, oak: 24 to 30 high, crown 13 wide, ivy up to the middle',0,16)
  tree(62,y,31,8,'euca');t(56,y+.4,'eucalyptus: pale, 30 to 40',0,16);tree(84,y,31,8,'cedar');t(78,y+.4,'cypress, cedar: 30',0,16);tree(100,y,24,3,'ivy');tree(109,y,28,3,'ivy');t(97,y+.4,'trunk wrapped in ivy',0,16)
  for cx in (122,132,142):
    for j in range(8):
      for i in range(-5,6):
        if (i/5.4)**2+((j-3)/4.6)**2<1 and random.random()<.88: px(cx+i,y-1-j,['#1f3318','#2c4522','#3d5a2c',HI] if j>4 else ['#1f3318','#2c4522'])
  for cx in range(118,150,5):
    for i in range(-2,3): px(cx+i,y-1-abs(abs(i)-1),['#7d9d45','#5f8038'])
  t(116,y+.4,'dark glossy bushes 8 to 10, ferns 2 to 3',0,16)
  im.save(OUT+'/path-4-parts.png')
sheet()
