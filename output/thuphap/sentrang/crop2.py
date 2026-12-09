import json,os
from PIL import Image
from crop import inner_box
Image.MAX_IMAGE_PIXELS=None
box=json.load(open("box.json"))
box["mt45648"]=[0.08,0.05,0.92,0.95]; box["mt829409"]=[0.15,0.04,0.85,0.95]
fixed={"mt45648","mt829409","m1978-49","m1985-18","m1981-34","mt57204","m2015-478"}
for k,(x0,y0,x1,y1) in list(box.items()):
    if k in fixed: continue
    im=Image.open(f"orig/{k}.jpg"); W,H=im.size
    c=im.crop((int(x0*W),int(y0*H),int(x1*W),int(y1*H)))
    a0,b0,a1,b1=inner_box(c)
    if (a1-a0)<0.7 or (b1-b0)<0.7: continue
    w,h=x1-x0,y1-y0
    box[k]=[x0+a0*w,y0+b0*h,x0+a1*w,y0+b1*h]; print(k,[round(float(v),3) for v in box[k]])
json.dump({k:[float(v) for v in b] for k,b in box.items()},open("box.json","w"))
for k,(x0,y0,x1,y1) in box.items():
    im=Image.open(f"orig/{k}.jpg"); im.thumbnail((800,800)); W,H=im.size
    im.crop((int(x0*W),int(y0*H),int(x1*W),int(y1*H))).save(f"crop/{k}.jpg")
