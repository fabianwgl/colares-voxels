from lib import *
drop=('source','wikidata','wikipedia','lit','wikimedia_commons','website','religion','denomination','operator','opening_hours','phone','check_date','addr:street')
keep=('name','building','historic','natural','barrier','height','ele','building:levels','man_made','wall','castle_type','tourism','leisure','building:part','roof:shape','roof:colour','building:colour','water','start_date','width')
for e in W:
  t=e.get('tags',{})
  p=geo(e)
  if not p or t.get('highway'): continue
  cx=sum(a[0] for a in p)/len(p);cy=sum(a[1] for a in p)/len(p)
  k={a:b for a,b in t.items() if a in keep}
  if cy>-150 or cx<-330 or cx>620: continue
  if set(k)=={'building'} and cy>-450: continue
  if k.get('barrier') in('fence','hedge') and 'name' not in k: continue
  print(e['id'],round(cx),round(cy),'L%d'%L(p),'A%d'%(area(p) if p[0]==p[-1] else 0),str(k)[1:-1].replace("'",""))
