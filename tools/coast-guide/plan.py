# plan.py: the coast from Azenhas do Mar to Praia das Maçãs, the real way and the proposal for one box of the game, as numbers. Drawings are in draw.py.
# Real places are (metres east, metres north) of the end of the rails in Praia das Maçãs. Needs lib.py, h.py, osm.json and cop.tif beside it.
from h import *
def join(ids,first=None):
  pts=[]
  for k,i in enumerate(ids):
    p=geo(BY[i]);q=pts[-1] if pts else (first or p[0])
    if math.dist(q,p[0])>math.dist(q,p[-1]): p=p[::-1]
    pts+=p[1:] if pts and math.dist(pts[-1],p[0])<.5 else p
  return pts
LOOK=(493,1509)                                                   # where the village path meets the road at the lookout
WAY=join([910479274,36952754,1425512374,526529146,302782463,181854283,364157116],LOOK)
BEACH=join([238787955,526529153,526529156],WAY[-1])               # down to the beach
OLD=geo(BY[1313735093]);RAILS=[geo(BY[i]) for i in (137551511,137551509,1185254181)]
i0=min(range(len(OLD)),key=lambda i:math.dist(OLD[i],WAY[-1]))
TOSTOP=OLD[:i0+1][::-1]                                           # the last stretch runs in the street, as the old rails did
WALK=WAY+TOSTOP
COAST=geo(BY[1418923922]);CLIFF=[geo(BY[i]) for i in (502749051,1023897545)]
def along(p,step):                                                # points every `step` metres
  s=0;nx=0;o=[]
  for a,b in zip(p,p[1:]):
    d=math.dist(a,b)
    while d and nx<=s+d: f=(nx-s)/d;o.append((nx,a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f));nx+=step
    s+=d
  return o
def interp(v,K):
  for (a,x),(b,y) in zip(K,K[1:]):
    if v<=b or b==K[-1][0]: return x+(y-x)*(v-a)/(b-a)
# Places on the way: name, metres from the lookout, ground in metres above the sea, how it is known
SPOT=[('Lookout: paved walk, wall with stone seats',0,40.5,'p'),('Road with a stone wall on one side, shrubs and the sea on the other',110,39.5,'p'),('School with the round porch, fork of two roads',209,38.5,'p'),('White house: the path leaves the road beside its garden wall',288,35.5,'p'),
('Corner of the cliff: rock ledges, first view back',420,28,'g'),('Pale rock like bones, blocks at the edge',650,26,'g'),('Path in carpets of ice plant and giant reeds',800,24,'g'),('Row of white houses, the villa with towers and terraces',1010,22,'g'),('Terrace: stone wall, wooden posts with ropes, sign, steps',1208,21,'g'),('Back at the road: wooden fence, first view of the beach',1297,26.5,'p'),('Car park with wooden pergola, open view',1530,22.5,'p'),('Chapel at the bend of the road',1590,20.5,'p'),('Street between white houses, cafés, fountain wall',1708,18.5,'p'),('Tram stop: rails end, small white house with a blue door',1833,14.5,'p')]
# The way in the box: metres on the real way -> cube along the long side
Z=[(0,24),(209,112),(288,150),(1208,620),(1297,668),(1530,752),(1590,776),(1708,830),(1833,880)]
gy=lambda h:38+2.115*(h-14.5)                                     # height in cubes: 93 at the lookout as in the village, 38 at the rails as in the tram ride, sea 14
U=(-LOOK[0]/math.hypot(*LOOK),-LOOK[1]/math.hypot(*LOOK))          # the box is turned by 18 degrees, so that the coast runs along its long side
def side(p): return -(p[0]-LOOK[0])*U[1]+(p[1]-LOOK[1])*U[0]        # metres to the land side of the straight line from the lookout to the rails
def waybox():                                                     # the way in cubes (x, z): bends as in reality, as much smaller as the length, the last street made straight
  o=[(230+.62*side((x,y)),interp(s,Z)) for s,x,y in along(WALK,10) if s<=1708]
  o=[tuple(sum(q[k] for q in o[max(0,i-3):i+4])/len(o[max(0,i-3):i+4]) for k in(0,1)) for i in range(len(o))]
  return o+[(180,846),(190,864),(200,882)]
RAIL_A=[(214,884),(220,908),(230,950),(243,1000),(249,1024)];RAIL_B=[(232,878),(237,902),(245,944),(255,985),(265,1024)] # end of the rails: road side, wall side; they become one track beyond the southern edge
if __name__=='__main__':
  print('way',round(L(WALK)),'of it cliff path',round(L(geo(BY[302782463]))),'last street',round(L(TOSTOP)),'beach',round(L(BEACH)))
  P=along(WALK,50);ax=math.atan2(-LOOK[0],-LOOK[1])
  a=(-LOOK[0]/math.hypot(*LOOK),-LOOK[1]/math.hypot(*LOOK))
  def seg(p,l): return min((math.dist(p,(x,y)) for _,x,y in along(l,1)))
  for s,x,y in P:
    u=(x-LOOK[0])*a[0]+(y-LOOK[1])*a[1];v=-(x-LOOK[0])*a[1]+(y-LOOK[1])*a[0]
    print(s,round(x),round(y),'along',round(u),'to the east',round(v),'| edge of the cliff',round(min(seg((x,y),c) for c in CLIFF)),'water',round(seg((x,y),COAST)),'old line',round(seg((x,y),OLD)),'dem',round(float(cop(x,y))))
  B=waybox();print('way in the box',round(L(B)),'cubes =',round(L(B)*.3),'m,',round(L(B)/13),'seconds')
  for n,m,h,_ in SPOT: print('%-70s %5d m  h %.1f  x %d z %d y %d'%(n,m,h,min(B,key=lambda q:abs(q[1]-interp(m,Z)))[0],interp(m,Z),gy(h)))
