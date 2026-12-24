# writes ../SOURCES.md from picks.json and photos.json
import json,os
from commons import idx,HERE
GM=[('Ramp corner in the street, 2019','38.7933087,-9.3852567'),('Calçada dos Clérigos','38.7936678,-9.3849871'),('Church of Santa Maria side','38.7945546,-9.3859959'),
('Forest path, visitors 2015 and 2018','38.7937177,-9.3861628; 38.7940562,-9.3871847; 38.7938007,-9.3873275; 38.7934144,-9.3871492'),('São Pedro de Canaferrim','38.7924228,-9.3879315; 38.79233,-9.388096; 38.7920523,-9.388234'),
('Beside the guard\'s house','38.7915539,-9.3880386; 38.7918459,-9.3879864; 38.7917407,-9.3881626'),('Tower with the way to Pena','38.7911922,-9.3887806; 38.7910356,-9.3889239; 38.7912976,-9.3886949; 38.7907612,-9.3892067'),
('Castle gate, square, cistern, 2014','38.7926005,-9.3883009; 38.7927168,-9.3888726; 38.7926632,-9.3893124; 38.7925839,-9.3888009'),('Castle keep, walls, royal tower','38.7930455,-9.388602; 38.79263,-9.3899615; 38.7922412,-9.3898213; 38.7920481,-9.3896301; 38.7921599,-9.3894919; 38.7930583,-9.3891216; 38.7924896,-9.3896555; 38.7920381,-9.3896147; 38.7928984,-9.3889929'),
('Forest beside the road to Pena, wall with ivy, 2026','38.7901267,-9.3897862, 170'),('Pena, park gate and green buses, 2014','38.7879502,-9.3876209, 230; 38.7878307,-9.3880275, 230'),('Garden behind the park gate','38.788562,-9.387866, 200'),
('Pena, drive: lamp and steps; higher up','38.7871927,-9.3893159, 300; 38.7872561,-9.3895977'),('Pena, forecourt','38.7872149,-9.3900324, 300; 38.7872554,-9.3901461'),('Pena, ramp and hairpin','38.7874503,-9.3900387, 330; 38.787566,-9.3901189; 38.7876091,-9.3901509'),
('Pena, square before the main gate','38.7873496,-9.3904055, 20'),('Porta Férrea, drawbridge, white tunnel','38.7874244,-9.3904139, 10'),('Terrace of the Triton','38.7877068,-9.3901754; 38.7876349,-9.3903364; 38.7875036,-9.3903825; 38.7874987,-9.3902942, 180'),
('Inside the Triton passage','38.7875862,-9.3904456, 290'),('Pátio dos Arcos','38.7877007,-9.3907039, 330; 38.7876977,-9.3906391; 38.7876148,-9.390611'),('Chapel, red part','38.7878561,-9.3905734'),('Queen\'s terrace','38.7877543,-9.3902431, 180; 38.7877839,-9.3902685, 330'),
('Walk around the walls, view of the castle','38.788029,-9.3901453, 10'),('Roof of the old stables, café','38.7871731,-9.390509; 38.7871308,-9.3903361; 38.7872605,-9.3906076'),
('From above','https://www.google.com/maps/@38.79290,-9.38930,95m/data=!3m1!1e3; the same with 38.79215,-9.39000; 38.79150,-9.38815; 38.78765,-9.39060; 38.78715,-9.39035; 38.78765,-9.39035,190m')]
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
o.write('''
## Google Maps, looked at on 24 December 2026
Only looked at in the browser, nothing downloaded. Open a place: https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=LAT,LON&heading=H (put in the numbers). Pictures: Google Street View and visitors, all rights reserved. From above: Google, Airbus, CNES, Maxar.

| What is seen | Latitude, longitude, heading |
|---|---|
''')
for a,b in GM: o.write('| %s | %s |\n'%(a,b))
o.close();print(len(picks),'photos')
