import json,os,re
from PIL import Image, ImageFilter
import numpy as np
Image.MAX_IMAGE_PIXELS=None
src=open("../met/proc.py").read(); exec(src[src.index("def slot"):src.index("for i,o in enumerate(sel)")])
OUT="/Users/minh.nn1/Projects/personal/mivy/web/public/thuphap/m"
box=json.load(open("box.json"))
box["mt45648"]=[0.165,0.05,0.835,0.95]; box["mt53408"]=[0.172,0.072,0.824,0.943]
skip={"m1978-49"}
cma={o['acc']:o for o in json.load(open('../museum/cleveland.json'))}
res=[]
for s in json.load(open("sel.json")):
    k=s["id"]
    if k in skip: continue
    im=Image.open(f"orig/{k}.jpg").convert("RGB"); W,H=im.size; x0,y0,x1,y1=box[k]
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
json.dump(res,open("arts.json","w"),ensure_ascii=False,indent=0)
