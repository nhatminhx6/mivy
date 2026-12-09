import json,re
from PIL import Image, ImageFilter
import numpy as np
Image.MAX_IMAGE_PIXELS=None
src=open("../met/proc.py").read(); exec(src[src.index("def slot"):src.index("for i,o in enumerate(sel)")])
OUT="/Users/minh.nn1/Projects/personal/mivy/web/public/thuphap/m"
box=json.load(open("box.json"))
drop={"wc027","wc124","wc055","wc091","wc119"}
rel={"wc109":(0.1,0.0,0.9,1.0),"wc158":(0.0,0.13,1.0,1.0)}
res=[]
for s in json.load(open("sel.json")):
    k=s["id"]
    if k in drop: continue
    im=Image.open(f"orig/{k}.jpg").convert("RGB"); W,H=im.size; x0,y0,x1,y1=box[k]
    if k in rel:
        a0,b0,a1,b1=rel[k]; w,h=x1-x0,y1-y0; x0,y0,x1,y1=x0+a0*w,y0+b0*h,x0+a1*w,y0+b1*h
    im=im.crop((int(x0*W),int(y0*H),int(x1*W),int(y1*H)))
    sl,score=slot(im)
    for suf,mx,q in [("-hd",2200,70),("",1400,72),("-t",420,68)]:
        kk=min(1,mx/max(im.size)); im2=im.resize((round(im.width*kk),round(im.height*kk)),Image.LANCZOS) if kk<1 else im
        im2.save(f"{OUT}/{k}{suf}.webp",quality=q,method=5)
    hdk=min(1,2200/max(im.size))
    t=re.sub(r"^File:|\.(jpe?g|tiff?|png)$","",s["t"],flags=re.I)
    txt=(t+" "+s["artist"]).lower()
    cul="Japan" if re.search(r"japan|edo|muromachi|meiji|sesshu|tohaku|hokusai|kano|maruyama|ōkyo|okyo|jakuchu|jakuchū|sotatsu|korin|kōrin|buson|taiga|hiroshige|kuniyoshi",txt) else "Korea" if "korea" in txt or "joseon" in txt else "China"
    res.append({"id":k,"name":t[:80],"w":round(im.width*hdk),"h":round(im.height*hdk),"cat":s["cat"],"culture":cul,"creator":s["artist"],"date":s["date"],
        "full":s["url"],"fw":round(im.width*s["w"]/W),"src":"wc","slot":sl,"empty":score})
    print(k,s["cat"],cul,res[-1]["w"],res[-1]["h"])
json.dump(res,open("arts.json","w"),ensure_ascii=False,indent=0)
