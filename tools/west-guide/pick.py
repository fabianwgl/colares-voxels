# pick.py <folder> <prefix> <category> <number> ...  downloads pictures by their number in the gallery
import sys,json,os
from commons import HERE
from fetch import fetch
O=json.load(open(os.path.join(HERE,'order.json')))
f,p,c=sys.argv[1:4];fetch(f,p,[O[c][int(i)] for i in sys.argv[4:]])
