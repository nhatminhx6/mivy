import json,urllib.request,time,os,re
UA={"User-Agent":"thuphap-collector/0.1 (personal research)"}
d=json.load(open("cand.json"))
SEN=[0,7,8,9,14,19,27,28,35,41,42,44,45,51,53,55,60,65,68,69,70,71]
TR=[82,91,92,95,101,103,109,115,118,119,120,124,130,134,135,136,137,138,144,146,149,158,160,162]
sel=[]
for i in SEN+TR:
    o=d[i]; o["cat"]="sen" if i in SEN else "trang"; o["n"]=i; o["id"]=f"wc{i:03d}"
    W=min(o["w"]-1, round(3400*o["w"]/max(o["w"],o["h"])))
    o["dl"]=re.sub(r"/400px-",f"/{W}px-",o["thumb"]); sel.append(o)
    f=f"orig/{o['id']}.jpg"
    if os.path.exists(f) and os.path.getsize(f)>20000: continue
    for k in range(4):
        try:
            data=urllib.request.urlopen(urllib.request.Request(o["dl"],headers=UA),timeout=120).read(); open(f,"wb").write(data); break
        except Exception as e: print("retry",i,e,flush=True); time.sleep(20)
    time.sleep(1.5)
json.dump(sel,open("sel.json","w"),ensure_ascii=False,indent=0)
print("ok",len(sel))
