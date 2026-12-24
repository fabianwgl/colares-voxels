import tifffile,numpy as np
from lib import *
A=tifffile.imread(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'cop.tif'))
def cop(x,y):
  la,lo=ll(x,y); r=(39-la)*3600; c=(lo+10)*3600
  r0=int(r);c0=int(c);fr=r-r0;fc=c-c0
  return A[r0,c0]*(1-fr)*(1-fc)+A[r0+1,c0]*fr*(1-fc)+A[r0,c0+1]*(1-fr)*fc+A[r0+1,c0+1]*fr*fc
if __name__=='__main__':
  for n,x,y in [('town palace',0,0),('castle peak node',92,-624),('SW corner of wall',75,-608),('menagem',181,-509),('S Pedro church',207,-581),('Casa do Guarda',206,-673),('Pena',7,-1127),('Portao Principal',255,-1077),('Lagos gate',-138,-934),('Vila Sassetti',-79,-360),('road junction',102,-841),('Penedo da Amizade',-59,-590),('Santa Maria church',503,-420)]:
    print(n,x,y,round(float(cop(x,y))))
  def prof(name,ids):
    pts=[]
    for i in ids:
      p=geo(BY[i])
      if pts and math.dist(pts[-1],p[0])>math.dist(pts[-1],p[-1]): p=p[::-1]
      if pts and math.dist(pts[-1],p[0])>3: print('  gap',round(math.dist(pts[-1],p[0])),'before',i)
      pts+=p
    T=L(pts);print(name,'total',round(T),'m')
    s=0;nx=0;out=[]
    for a,b in zip(pts,pts[1:]):
      d=math.dist(a,b)
      while d and nx<=s+d:
        f=(nx-s)/d;x=a[0]+(b[0]-a[0])*f;y=a[1]+(b[1]-a[1])*f
        out.append('%d:(%d,%d) %d'%(nx,x,y,cop(x,y)));nx+=50
      s+=d
    out.append('end:(%d,%d) %d'%(*pts[-1],cop(*pts[-1])))
    print('  '+' | '.join(out))
  prof('A Santa Maria',[169733099,30798922,169733092,49803239])
  prof('A2 Caminho de Santa Maria',[170825493,169733105])
  prof('A3 lower wall to guard house',[169733110,45451648])
  prof('A4 Caminho past S Pedro to road',[169733107])
  prof('B road Calcada da Pena to gate',[169733088])
  prof('C gate to palace',[96516380,172209902])
  prof('C2 palace ramp',[145815167])
  prof('D Sassetti lower',[169844125,172209935,172209919])
  prof('D2 Sassetti villa',[1177397447])
  prof('W castle wall ring',[169389713])
  prof('W2 outer wall',[199880120])
