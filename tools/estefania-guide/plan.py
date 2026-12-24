# plan.py: Estefânia, the real plan and the proposal for one box of the game (512 x 176 x 640 cubes), as numbers. Drawings are in draw.py.
# Real places are (metres east, metres north) of the middle of the town palace, as in the guides for the hill. Needs lib.py, h.py, osm.json and cop.tif beside it.
from h import *
def interp(v,K):
  for (a,x),(b,y) in zip(K,K[1:]):
    if v<=b or b==K[-1][0]: return x+(y-x)*(v-a)/(b-a)
# The way on foot, from the end of the rails to the door of the station
WALK=[(766,698),(772,684),(784,661),(785,650),(779,625),(773,594),(767,560),(769,551),(767,542),(746,514),(711,484),(673,455),(666,446),(657,432),(633,416),(612,394),(605,386),(591,368),(583,355),(570,339),(534,300),(506,280),(477,250),(457,227),(437,207)]
RAIL=geo(BY[137571329]);OLD=geo(BY[1313735092])
# Places: name, real place, ground in metres above the sea (camera of Street View minus 2.5 m)
SPOT=[('Last stop: rails end at a yellow and black beam',(766,698),193.5),('Vila Alda, house of the tram',(746,678),196.5),('Largo Dr. António José de Almeida: oval island, tall pine',(788,696),194),('Museum MU.SA, the old casino',(748,632),201.5),('Theatre Olga Cadaval, seen from the lane',(688,640),199.5),('Corner with the road to the market',(772,556),201),('Street without cars, north end',(767,542),203.5),('Tiled house, pink houses, cafés',(711,484),203.5),('Pink and white corner building',(668,452),204),('Largo Afonso de Albuquerque, highest point',(645,424),205.5),('Fork: garden to the right, station straight on',(583,355),200.5),('Garden Correnteza: wave paving, view of the palace',(533,392),200.5),('Straight street, railway behind the wall',(523,292),198.5),('Station',(437,207),200)]
# Two straight axes: A along the street from the station to the market corner (bearing 43 degrees), B along the museum (12 degrees). The game makes one straight line of both.
def ax(b,o,p):
  a=math.radians(b);d=(p[0]-o[0],p[1]-o[1]);return d[0]*math.sin(a)+d[1]*math.cos(a),d[0]*math.cos(a)-d[1]*math.sin(a)
A=lambda p:ax(43,(437,207),p);B=lambda p:ax(12,(777,554),p)
ZA=[(50,639),(207,520),(286,452),(342,392),(485,236)];XA=[(-272,40),(-103,258),(-18,360),(0,380),(15,404),(90,490)]
ZB=[(0,236),(139,83),(187,34),(215,0)];XB=[(-330,0),(-276,60),(-203,150),(-124,240),(-97,272),(-41,345),(-33,356),(0,402),(90,500)]
def cube(p,part=None):                            # real place -> (x, z) in the box
  u,v=A(p)
  if part=='B' or (part is None and B(p)[0]>0 and u>440): u,v=B(p);return interp(v,XB),interp(u,ZB)
  return interp(v,XA),interp(u,ZA)
gy=lambda h:92+(h-216)/.6                         # the same heights as in the old town
if __name__=='__main__':
  s=g=0;k=0
  Q=[cube(p) for p in WALK]
  print('real',round(L(WALK)),'m; in the box',round(L([q for q in Q if q[1]<=639])),'cubes')
  for n,p,h in SPOT: x,z=cube(p);print('%-58s real %s  h %.1f  x %d z %d y %d'%(n,p,h,x,z,gy(h)))
  r=0
  for a,b in zip([RAIL[0]]+RAIL,RAIL):
    r+=math.dist(a,b)
    if r<420 and (r>=k): x,z=cube(b,'B');print('rail %d m (%d,%d) dem %d  x %d z %d'%(r,*b,cop(*b),x,z));k+=40
