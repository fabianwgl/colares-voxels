# writes ../SOURCES.md from picks.json and photos.json
import json,os
from commons import idx,HERE
GM=[('Last stop: end of the rails, yellow and black beam (November 2026)', '38.8038501,-9.3814752; 38.80380,-9.38165'),
('Track before the stop, posts, plane trees', '38.8039662,-9.3817856; 38.8040369,-9.3818575; 38.8043248,-9.3821393'),
('Rails with the blue tram on the road', '38.8057642,-9.3862558'),
('Monte Santos, shelter', '38.8052749,-9.3887439'),
('Ribeira de Sintra, depot', '38.8022683,-9.3952181'),
('Vila Alda, front with balcony (visitor, December 2026)', '38.80365,-9.38180, 300'),
('Vila Alda, long side (July 2026)', '38.80362,-9.38201, 20; 38.8036224,-9.3820084'),
('Vila Alda seen from the oval island (November 2026)', '38.8036744,-9.3814589, 285'),
('Museum MU.SA from the avenue', '38.80325,-9.38160'),
('South corner, white round house with arcade', '38.8026759,-9.3816777'),
('Avenida Heliodoro Salgado, part without cars, north to south', '38.8024357,-9.3817578; 38.8023739,-9.381842; 38.8022479,-9.3820059; 38.8021284,-9.3821789; 38.8019653,-9.3824556; 38.8018622,-9.3826452; 38.8016929,-9.3829124'),
('Largo Afonso de Albuquerque', '38.8015494,-9.3830514; 38.8013417,-9.3832889'),
('White house with blue doors, fountain', '38.8010892,-9.3837442'),
('Fork and garden Correnteza', '38.8008225,-9.3840576; 38.8010456,-9.3842315; 38.8011704,-9.3844062'),
('Avenida Doutor Miguel Bombarda, railway behind the wall', '38.8006233,-9.3840615; 38.8002338,-9.3845628; 38.7998777,-9.3850816'),
('Front of the station', '38.7995183,-9.3855008; 38.7993382,-9.3857393'),
('South of the station: no rails', '38.798631,-9.386443'),
('Volta do Duche: no rails (July 2026)', '38.7964945,-9.387338; 38.7965782,-9.389069; 38.7965031,-9.3898144'),
('Old town, square by the clock tower: no rails (July 2024)', '38.796865,-9.3906607')]
picks=json.load(open(os.path.join(HERE,'picks.json')))
o=open(os.path.join(HERE,'..','SOURCES.md'),'w')
o.write('''# Sources, Estefânia in Sintra: last tram stop and way to the station (24 December 2026)
Photos of other people: only for looking. Never into the game, the README, the repository or online.
- data/osm.json: OpenStreetMap contributors, https://www.openstreetmap.org/copyright, licence ODbL, through overpass-api.de (all ways and stops around the end of the line)
- data/cop.tif: Copernicus DEM GLO-30, European Union and ESA, https://copernicus-dem-30m.s3.amazonaws.com/ (free licence of the Copernicus DEM). A surface model: it includes trees and buildings.
- data/photos.json: list of all photos that were looked through, with link, author, licence and position. Scripts: commons.py lists, fetch.py downloads, geo.py lists photos near a place, plan.py and draw.py make the drawings.

| File | Wikimedia Commons | Author | Licence |
|---|---|---|---|
''')
for f,k in sorted(picks.items()):
  v=idx[k];o.write('| %s | [%s](%s) | %s | %s |\n'%(f,k[5:].replace('|','/'),v['page'],v['by'].replace('|','/'),v['lic']))
o.write('''
## Google Maps, looked at on 24 December 2026
Only looked at in the browser, nothing downloaded. Open a place: https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=LAT,LON&heading=H (put in the numbers). Pictures: Google Street View and visitors, all rights reserved. From above: Google, Airbus, CNES, Maxar.

Pages used for the facts:
- Line, stop, history: https://visitsintra.travel/en/discover/sintra-tram and https://visitsintra.travel/sintra-antiga/14-eletrico, https://www.ernstkers.nl/blog/sintra-trams/, https://www.timeout.pt/lisboa/pt/noticias/electrico-de-sintra-retoma-circulacao-ate-a-praia-das-macas-a-23-de-maio-052226
- Stops: https://moovitapp.com/index/en/public_transit-lines-Lisboa-2460-1380943, OpenStreetMap relation 3058709
- Travesseiros: https://visitsintra.travel/en/eat-drink/regional-flavours/travesseiros, https://www.timeout.com/lisbon/restaurants/piriquita, https://www.timeout.pt/lisboa/pt/noticias/esta-e-a-primeira-casa-de-queijadas-e-travesseiros-de-sintra-com-fabrico-a-vista-020420, https://lifecooler.com/artigo/atividades/dona-estefnia/519950


| What is seen | Latitude, longitude, heading |
|---|---|
''')
for a,b in GM: o.write('| %s | %s |\n'%(a,b))
o.close();print(len(picks),'photos')
