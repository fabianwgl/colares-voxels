from lib import *
print(len(W),len(N),len(R))
for e in N:
  t=e['tags'] if 'tags' in e else {}
  x,y=xy(e['lat'],e['lon'])
  if y<-150 and (t.get('name') or t.get('historic') or t.get('natural') not in(None,'tree')): print('N',e['id'],round(x),round(y),{k:v for k,v in t.items() if k in('name','ele','natural','historic','tourism','amenity','information','man_made','barrier')})
