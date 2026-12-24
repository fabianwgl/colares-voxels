# writes ../SOURCES.md from picks.json, photos.json and googlemaps.txt (one place per line: part | what is seen | latitude,longitude,heading | date of the picture)
import json,os
from commons import idx,HERE
picks=json.load(open(os.path.join(HERE,'picks.json')));o=open(os.path.join(HERE,'..','SOURCES.md'),'w')
o.write('''# Sources, coast from Azenhas do Mar to Praia das Maçãs (24 December 2026)
Photos of other people: only for looking. Never into the game, the README, the repository or online.
- data/osm.json: OpenStreetMap contributors, https://www.openstreetmap.org/copyright, licence ODbL, through overpass-api.de (query in q.txt)
- data/cop.tif: Copernicus DEM GLO-30, European Union and ESA, https://copernicus-dem-30m.s3.amazonaws.com/ (free licence of the Copernicus DEM). A surface model: it includes trees and buildings.
- data/photos.json: list of all photos that were looked through, with link, author, licence and position. Scripts: commons.py lists, fetch.py downloads, sources.py writes this file.

| File | Wikimedia Commons | Author | Licence | Date |
|---|---|---|---|---|
''')
for f,k in sorted(picks.items()):
  v=idx[k];o.write('| %s | [%s](%s) | %s | %s | %s |\n'%(f,k[5:].replace('|','/'),v['page'],v['by'].replace('|','/'),v['lic'],v['date'].replace('|','/')))
g=os.path.join(HERE,'googlemaps.txt')
if os.path.exists(g):
  o.write('''
## Google Maps, looked at on 24 December 2026
Only looked at in the browser, nothing downloaded. Open a place: https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=LAT,LON&heading=H (put in the numbers). Pictures: Google Street View and visitors, all rights reserved. From above: Google, Airbus, CNES, Maxar.

| Part | What is seen | Latitude, longitude, heading | Taken |
|---|---|---|---|
''')
  for l in open(g):
    if l.strip(): o.write('| '+' | '.join(x.strip() for x in l.strip().split('|'))+' |\n')
o.close();print(len(picks),'photos')
