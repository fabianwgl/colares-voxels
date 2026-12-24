# sources.py: writes refs/sintra-west/SOURCES.md from picks.json (chosen photos) and photos.json (author, licence)
import json,os
from commons import idx,HERE
picks=json.load(open(os.path.join(HERE,'picks.json')));GM=json.load(open(os.path.join(HERE,'gmaps.json')))
o=open(os.path.join(HERE,'..','SOURCES.md'),'w')
o.write('''# Sources, west side of Sintra: road, Quinta da Regaleira, Seteais, Monserrate (24 December 2026)
Photos of other people: only for looking. Never into the game, the README, the repository or online.
- map/: OpenStreetMap contributors, https://www.openstreetmap.org/copyright, licence ODbL. Heights: EU-DEM 25 m and SRTM 30 m through api.opentopodata.org (they include trees and roofs)
- survey/corniello2021.pdf: L. Corniello, 3D modeling and visualization of architecture and landscape, ISPRS Archives XLVI-4/W5-2021, pages 159 ff., https://doi.org/10.5194/isprs-archives-XLVI-4-W5-2021-159-2021, licence CC BY 4.0. Measured drawings of well, tower, gate, lake.
- officialmap/regaleira_mapa.pdf: visitor map of the owner, drawing signed "Rui 05", https://www.regaleira.pt/media/9326/regaleira_mapa.pdf, all rights reserved
- data/photos.json: list of all photos that were listed, with link, author, licence. data/order.json: order of the galleries. Scripts: tools/west-guide.
- Photos are 1280 pixels wide at most, as delivered by Wikimedia Commons.
- road/gate01.jpg shows the Loggia, not the gate (it stands in the wrong group on Wikimedia Commons).

| File | Wikimedia Commons | Author | Licence |
|---|---|---|---|
''')
for f,k in sorted(picks.items()):
  v=idx[k];o.write('| %s | [%s](%s) | %s | %s |\n'%(f,k[5:].replace('|','/'),v['page'],v['by'].replace('|','/').replace('\n',' '),v['lic']))
o.write('''
## Google Maps, looked at on 24 December 2026
Only looked at in the browser, nothing downloaded. Open a place: https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=LAT,LON&heading=H (put in the numbers). Pictures: Google Street View and visitors, all rights reserved. From above: Google, Airbus, CNES, Maxar.

| What is seen | Latitude, longitude, heading |
|---|---|
''')
for a,b in GM: o.write('| %s | %s |\n'%(a,b))
o.close();print(len(picks),'photos')
