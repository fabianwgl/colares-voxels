from lib import *
for e in W:
  t=e.get('tags',{});p=geo(e)
  if not p or not t.get('highway') : continue
  cx=sum(a[0] for a in p)/len(p);cy=sum(a[1] for a in p)/len(p)
  if cy>-130 or cx<-330 or cx>640 or cy<-1200: continue
  if not t.get('name') and t['highway'] in('service','footway') and cy>-330: continue
  print(e['id'],round(p[0][0]),round(p[0][1]),'>',round(p[-1][0]),round(p[-1][1]),'L%d'%L(p),t['highway'],t.get('name',''),t.get('surface',''),t.get('step_count',''),'tunnel' if t.get('tunnel') else '','bridge' if t.get('bridge') else '',t.get('access',''),t.get('width',''))
for e in R:
  t=e.get('tags',{});print('R',e['id'],{k:v for k,v in t.items() if k in('name','type','building','historic','route','natural','ref','height')},len(e.get('members',[])))
