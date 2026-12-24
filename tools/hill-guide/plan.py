# plan.py: the real plan and the proposal for the game (box castle hill), as numbers. Drawings are in draw.py.
from h import *
import heapq
G={}
for e in W:
  t=e.get('tags',{})
  if not t.get('highway') or t.get('access')=='private': continue
  p=[(round(x,1),round(y,1)) for x,y in geo(e)]
  for a,b in zip(p,p[1:]):
    d=math.dist(a,b);G.setdefault(a,[]).append((b,d,t['highway']));G.setdefault(b,[]).append((a,d,t['highway']))
near=lambda x,y:min(G,key=lambda q:math.dist(q,(x,y)))
def way(*via):
  P=[]
  for a,b in zip(via,via[1:]):
    s,t=near(*a),near(*b);D={s:0};pr={};q=[(0,s)]
    while q:
      d,u=heapq.heappop(q)
      if u==t: break
      if d>D[u]: continue
      for v,l,w in G[u]:
        if d+l<D.get(v,1e9): D[v]=d+l;pr[v]=(u,w);heapq.heappush(q,(d+l,v))
    r=[];u=t
    while u!=s: a0,w=pr[u];r.append((a0,u,w));u=a0
    P+=r[::-1]
  return P                                        # [(from, to, kind)]
line=lambda P:[P[0][0]]+[b for a,b,w in P]
def interp(v,K):
  for (a,x),(b,y) in zip(K,K[1:]):
    if v<=b or b==K[-1][0]: return x+(y-x)*(v-a)/(b-a)
# castle hill: x grows south, z grows west, y up, in cubes of 0.3 m, as in the town (there x is roughly south, z roughly west)
KN=[(-v,g/.3) for v,g in ((375,3),(500,46),(650,119),(740,150))]          # north -> x
KE=[(520,3/.3),(360,51/.3),(190,112/.3),(30,189/.3)]                      # east -> z
def gx(n): return interp(-n,[(375,10),(500,153),(650,397),(740,500)])
def gz(e): return interp(-e,[(-520,12),(-360,170),(-190,373),(-30,630)])
def gy(h): return 30+(h-262)*276/187
def cube(e,n): return gx(n),gz(e)
if __name__=='__main__':
  P=line(way((424,-363),(487,-410),(401,-441),(359,-415),(311,-563),(219,-583)))
  s=g=0;pr=None;o=[]
  hs=[]
  for a,b in zip(P,P[1:]):
    s+=math.dist(a,b);A,B=cube(*a),cube(*b);g+=math.dist(A,B)
  print('real',round(s),'m; in the game',round(g),'cubes =',round(g*.3),'m')
  # table every 40 real metres, heights made monotone by hand below
  d=0;gg=0;nx=0
  for a,b in zip(P,P[1:]):
    l=math.dist(a,b);A,B=cube(*a),cube(*b);G1=math.dist(A,B)
    while nx<=d+l and l:
      f=(nx-d)/l;x=a[0]+(b[0]-a[0])*f;y=a[1]+(b[1]-a[1])*f;print('%4d real(%d,%d) h%d  game x%d z%d y%d  at %d cubes'%(nx,x,y,cop(x,y),*cube(x,y),gy(cop(x,y)),gg+G1*f));nx+=25
    d+=l;gg+=G1
