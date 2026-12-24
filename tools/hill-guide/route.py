from h import *
import heapq
G={}
for e in W:
  t=e.get('tags',{})
  if not t.get('highway') or t.get('access')=='private': continue
  p=[(round(x,1),round(y,1)) for x,y in geo(e)]
  for a,b in zip(p,p[1:]):
    d=math.dist(a,b);w=(t.get('name') or t['highway'])+(' [steps %s]'%t.get('step_count','?') if t['highway']=='steps' else '')
    G.setdefault(a,[]).append((b,d,w,e['id']));G.setdefault(b,[]).append((a,d,w,e['id']))
def near(x,y): return min(G,key=lambda q:math.dist(q,(x,y)))
def route(name,*via,step=50):
  P=[]
  for a,b in zip(via,via[1:]):
    s,t=near(*a),near(*b);D={s:0};pr={};q=[(0,s)]
    while q:
      d,u=heapq.heappop(q)
      if u==t: break
      if d>D[u]: continue
      for v,l,w,i in G[u]:
        if d+l<D.get(v,1e9): D[v]=d+l;pr[v]=(u,l,w,i);heapq.heappush(q,(d+l,v))
    if t not in pr: print(name,'NO ROUTE',b);return
    r=[];u=t
    while u!=s: a0,l,w,i=pr[u];r.append((a0,u,l,w,i));u=a0
    P+=r[::-1]
  print('##',name,round(sum(r[2] for r in P)),'m')
  last=None;seg=[]
  for a,b,l,w,i in P:
    if w!=last: seg.append([w,0,a]);last=w
    seg[-1][1]+=l
  print('  way:',' > '.join('%s %dm from (%d,%d)'%(w,l,*a) for w,l,a in seg if l>=4))
  s=nx=0;o=[]
  for a,b,l,w,i in P:
    while nx<=s+l and l:
      f=(nx-s)/l;x=a[0]+(b[0]-a[0])*f;y=a[1]+(b[1]-a[1])*f;o.append('%d(%d,%d)%d'%(nx,x,y,cop(x,y)));nx+=step
    s+=l
  o.append('end(%d,%d)%d'%(*P[-1][1],cop(*P[-1][1])));print('  prof:',' '.join(o))
route('1 Santa Maria: town > church > castle > S Pedro',(88,-184),(487,-410),(359,-415),(311,-563),(219,-583))
route('2 S Pedro > main gate > keep',(219,-583),(148,-543),(119,-518))
route('3 S Pedro > SW corner tower',(219,-583),(148,-543),(76,-617))
route('4 S Pedro > main park gate',(219,-583),(102,-841),(269,-1071),step=50)
route('5 park gate > palace gate',(269,-1071),(23,-1127),step=50)
route('6 Sassetti: road by lakes > cliff > villa > town',(73,-833),(-59,-597),(-61,-377),(-3,-208))
T={'town palace':(0,0),'castle SW':(75,-608),'castle keep':(181,-509),'Pena':(7,-1127),'Santa Maria':(503,-420),'Vila Sassetti':(-79,-360),'Regaleira':(-443,-171),'Santa Eufemia':(424,-1259)}
for n in ('castle SW','Pena'):
  o=T[n]
  for m,p in T.items():
    dx=p[0]-o[0];dy=p[1]-o[1]
    if m!=n: print(n,'>',m,round(math.hypot(dx,dy)),'m bearing',round(math.degrees(math.atan2(dx,dy))%360))
