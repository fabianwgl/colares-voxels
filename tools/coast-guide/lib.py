import json,math
D=json.load(open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'osm.json')))['elements']
LA0,LO0=38.82592,-9.46867
KX=111320*math.cos(math.radians(LA0));KY=111133
def xy(la,lo): return ((lo-LO0)*KX,(la-LA0)*KY)
def ll(x,y): return (LA0+y/KY,LO0+x/KX)
def geo(e): return [xy(p['lat'],p['lon']) for p in e.get('geometry',[]) if p]
def L(p): return sum(math.dist(a,b) for a,b in zip(p,p[1:]))
def area(p): return abs(sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(p,p[1:]+p[:1])))/2
W=[e for e in D if e['type']=='way'];N=[e for e in D if e['type']=='node'];R=[e for e in D if e['type']=='relation']
BY={e['id']:e for e in W}
