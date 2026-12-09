import json,subprocess,os,re
from PIL import Image, ImageFilter, ImageStat
import numpy as np
OUT="/Users/minh.nn1/Projects/personal/mivy/web/public/thuphap/m"; os.makedirs(OUT,exist_ok=True)
sel=json.load(open("sel.json")); res=[]
KW=[("mua-dong",r"snow|winter"),("trang",r"moon"),("sen",r"lotus"),("tung-hac",r"pine|crane"),
    ("tu-quy",r"plum|bamboo|orchid|chrysanthemum|narcissus"),
    ("thu-vat",r"horse|tiger|monkey|deer|cat\b|eagle|hawk|falcon|fish|carp|dragon|ox\b|buffalo|rabbit|dog|ape|gibbon|squirrel"),
    ("hoa-dieu",r"bird|sparrow|magpie|goose|geese|duck|egret|heron|swallow|pheasant|rooster|cock|quail|mandarin|kingfisher|crow|owl|parrot|peacock"),
    ("hoa",r"flower|peony|rose|grape|fruit|camellia|hollyhock|morning glor|iris|hibiscus|blossom|poppy|melon|gourd|vegetable|grass|wisteria|cherry"),
    ("thuyen",r"boat|fish(ing|erman)|ferry|river|lake|stream|waterfall|sail")]
def cat_of(o):
    t=(o["title"] or "").lower()
    for c,rx in KW:
        if re.search(rx,t): return c
    return {"mai":"tu-quy","truc":"tu-quy","lan-cuc":"tu-quy","ngua":"thu-vat","ca":"thu-vat","hoa-qua":"hoa"}.get(o["cat"],o["cat"])
def slot(im):
    # năng lượng = cạnh + độ đậm; tìm khung trống ít chi tiết nhất (ưu tiên nửa trên)
    g=im.convert("L"); w=200; h=max(1,round(g.height*w/g.width)); g=g.resize((w,h))
    a=np.asarray(g,dtype=np.float32)
    e=np.asarray(g.filter(ImageFilter.FIND_EDGES),dtype=np.float32)
    bg=np.percentile(a,90)
    en=e*1.0+np.clip(bg-a,0,255)*0.6
    ii=en.cumsum(0).cumsum(1); ii=np.pad(ii,((1,0),(1,0)))
    land=w/h>1.15
    best=None
    for ww,hh in ([(0.16,0.42),(0.2,0.36),(0.13,0.5)] if land else [(0.32,0.3),(0.4,0.24),(0.26,0.38)]):
        bw=max(4,int(ww*w)); bh=max(4,int(hh*h))
        for y in range(int(0.03*h), int(h*0.6)-bh+1 if h*0.6>bh else int(0.03*h)+1, max(1,h//40)):
            for x in range(int(0.03*w), w-int(0.03*w)-bw+1, max(1,w//60)):
                s=(ii[y+bh,x+bw]-ii[y,x+bw]-ii[y+bh,x]+ii[y,x])/(bw*bh)
                s*= 1+ (y/h)*0.6   # ưu tiên trên cao
                s/= (ww*hh/(0.16*0.42))**0.15  # thích khung to hơn chút
                if best is None or s<best[0]: best=(s,x,y,bw,bh)
    s,x,y,bw,bh=best
    return {"x":round((x+bw/2)/w,3),"y":round(y/h,3),"w":round(bw/w,3),"h":round(bh/h,3)}, round(float(s),1)
for i,o in enumerate(sel):
    src=f"orig/{o['objectID']}.jpg"; aid=f"mt{o['objectID']}"
    tmp=f"/tmp/tp_{aid}.png"
    r=subprocess.run(["magick",src,"-fuzz","14%","-trim","+repage","-gravity","center","-crop","98.5x98.5%+0+0","+repage",tmp])
    if r.returncode: print("ERR",aid); continue
    im=Image.open(tmp).convert("RGB")
    if im.width<500 or im.height<500: continue
    sl,score=slot(im)
    for suf,mx,q in [("-hd",2200,70),("",1400,72),("-t",420,68)]:
        k=min(1,mx/max(im.size)); im2=im.resize((round(im.width*k),round(im.height*k)),Image.LANCZOS) if k<1 else im
        im2.save(f"{OUT}/{aid}{suf}.webp",quality=q,method=5)
    hdk=min(1,2200/max(im.size))
    res.append({"id":aid,"name":(o["title"] or "")[:80],"w":round(im.width*hdk),"h":round(im.height*hdk),"cat":o["cat"],
       "culture":o.get("culture") or "","creator":o.get("artist") or "","date":"","full":o["img"],"fw":im.width,"src":"met","slot":sl,"empty":score})
    os.remove(tmp)
    if i%25==0: print(i,flush=True)
json.dump(res,open("arts.json","w"),ensure_ascii=False,indent=0)
from collections import Counter; print(len(res),Counter(r["cat"] for r in res))
