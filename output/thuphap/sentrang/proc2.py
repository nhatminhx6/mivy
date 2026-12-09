import json,os,re
from PIL import Image, ImageFilter
import numpy as np
Image.MAX_IMAGE_PIXELS=None
src=open("../met/proc.py").read(); exec(src[src.index("def slot"):src.index("for i,o in enumerate(sel)")])
OUT="/Users/minh.nn1/Projects/personal/mivy/web/public/thuphap/m"
box=json.load(open("box2.json"))
skip={"mt41492"}
rel={"mt671056":(0.06,0.13,0.94,0.87),"mt57166":(0.09,0.07,0.91,1.0),"mt45419":(0,0,0.92,1),"mt45418":(0,0,0.92,1),"mt45420":(0,0,0.92,1)}
cma={o['acc']:o for o in json.load(open('../museum/cleveland.json'))}
res=[]
for s in json.load(open("sel2.json")):
    k=s["id"]
    if k in skip: continue
    im=Image.open(f"orig/{k}.jpg").convert("RGB"); W,H=im.size; x0,y0,x1,y1=box[k]
    if k in rel:
        a0,b0,a1,b1=rel[k]; w,h=x1-x0,y1-y0; x0,y0,x1,y1=x0+a0*w,y0+b0*h,x0+a1*w,y0+b1*h
    im=im.crop((int(x0*W),int(y0*H),int(x1*W),int(y1*H)))
    sl,score=slot(im)
    for suf,mx,q in [("-hd",2200,70),("",1400,72),("-t",420,68)]:
        kk=min(1,mx/max(im.size)); im2=im.resize((round(im.width*kk),round(im.height*kk)),Image.LANCZOS) if kk<1 else im
        im2.save(f"{OUT}/{k}{suf}.webp",quality=q,method=5)
    hdk=min(1,2200/max(im.size))
    fw=im.width
    if s["src"]=="cma":
        o=cma[k[1:].replace('-','.',1) if k[1:] in [] else next(a for a in cma if 'm'+a.replace('.','-')==k)]
        if o.get("fw") and o.get("pw"): fw=round(im.width*o["fw"]/o["pw"])
    r={"id":k,"name":s["title"][:80],"w":round(im.width*hdk),"h":round(im.height*hdk),"cat":s["cat"],"culture":s["culture"],
       "creator":s["creator"],"date":s["date"],"full":s["full"],"fw":fw,"slot":sl,"empty":score}
    if s["src"]=="met": r["src"]="met"
    res.append(r); print(k,r["w"],r["h"],sl)
json.dump(res,open("arts2.json","w"),ensure_ascii=False,indent=0)
