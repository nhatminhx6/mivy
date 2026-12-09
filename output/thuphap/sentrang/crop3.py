import json
from PIL import Image
from crop import inner_box
Image.MAX_IMAGE_PIXELS=None
box={}
for s in json.load(open("sel2.json")):
    k=s["id"]; im=Image.open(f"orig/{k}.jpg").convert("RGB"); W,H=im.size
    x0,y0,x1,y1=inner_box(im)
    if (x1-x0)<0.5 or (y1-y0)<0.5: x0,y0,x1,y1=0,0,1,1
    c=im.crop((int(x0*W),int(y0*H),int(x1*W),int(y1*H))); a0,b0,a1,b1=inner_box(c)
    if (a1-a0)>0.75 and (b1-b0)>0.75: w,h=x1-x0,y1-y0; x0,y0,x1,y1=x0+a0*w,y0+b0*h,x0+a1*w,y0+b1*h
    box[k]=[float(v) for v in (x0,y0,x1,y1)]
    t=im.copy(); t.thumbnail((600,600)); W2,H2=t.size
    t.crop((int(x0*W2),int(y0*H2),int(x1*W2),int(y1*H2))).save(f"crop/{k}.jpg")
json.dump(box,open("box2.json","w"))
