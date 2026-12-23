import land from './rideland.mjs'; // inside the car at one place: look ahead, back, to both sides, up, down, from the platforms
export default async p => { process.env.AT = process.env.AT || '1:0:0:-.04:0:-8,1:0:3.14:-.05:0:8,1:0:.6:.1:0:-2,1:0:0:-.9:0:-4,1:0:0:.9:0:0,1:0:.4:-.5:.2:9.6,1:0:0:-.02:-1.2:9.4,1:0:3.4:-.2:0:10'; await land(p); };
