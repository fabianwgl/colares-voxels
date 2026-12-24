# writes ../SOURCES.md from picks.json and photos.json
import json,os
from commons import idx,HERE
picks=json.load(open(os.path.join(HERE,'picks.json')))
o=open(os.path.join(HERE,'..','SOURCES.md'),'w')
o.write('''# Sources, hill of Sintra (24 December 2026)
Photos of other people: only for looking. Never into the game, the README, the repository or online.
- data/osm.json: OpenStreetMap contributors, https://www.openstreetmap.org/copyright, licence ODbL, through overpass-api.de (query in q.txt)
- data/cop.tif: Copernicus DEM GLO-30, European Union and ESA, https://copernicus-dem-30m.s3.amazonaws.com/ (free licence of the Copernicus DEM). A surface model: it includes trees and buildings.
- castle/officialmap01.png: visitor map of the castle, Parques de Sintra - Monte da Lua, drawing Anyforms, https://parquesdesintra.pt/media/k32p00j4/mouros_pt.pdf, all rights reserved
- data/photos.json: list of all photos that were looked through, with link, author, licence and position. Scripts: commons.py lists, fetch.py downloads, colours.py measures colours, plan.py and draw.py make the drawings.

| File | Wikimedia Commons | Author | Licence |
|---|---|---|---|
''')
for f,k in sorted(picks.items()):
  v=idx[k];o.write('| %s | [%s](%s) | %s | %s |\n'%(f,k[5:].replace('|','/'),v['page'],v['by'].replace('|','/'),v['lic']))
o.close();print(len(picks),'photos')
