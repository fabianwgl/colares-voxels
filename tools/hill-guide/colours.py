# colours.py <photo> x0 y0 x1 y1 (fractions of the picture) [...]: dark, middle and light colour of each patch
import sys,os
from PIL import Image,ImageOps
import numpy as np
f=sys.argv[1];im=np.asarray(ImageOps.exif_transpose(Image.open(f)).convert('RGB')).astype(float);h,w=im.shape[:2]
v=list(map(float,sys.argv[2:]))
for i in range(0,len(v),4):
  a,b,c,d=v[i:i+4];p=im[int(b*h):int(d*h),int(a*w):int(c*w)].reshape(-1,3);l=p[:,0]*.3+p[:,1]*.59+p[:,2]*.11;o=[]
  for q0,q1 in((10,25),(40,60),(75,90)):
    s=p[(l>=np.percentile(l,q0))&(l<=np.percentile(l,q1))].mean(0);o.append('#%02x%02x%02x'%tuple(int(round(k)) for k in s))
  print(os.path.basename(f),v[i:i+4],*o)
