import json,urllib.request,time,os,re
from PIL import Image
UA={"User-Agent":"thuphap-collector/0.1 (personal research)"}
sel=json.load(open("sel.json"))
for o in sel:
    f=f"orig/{o['id']}.jpg"
    try:
        if Image.open(f).size[0]>=min(o["w"],1200)-5: continue
    except Exception: pass
    step=max([s for s in (960,1280,1920,3840) if s<o["w"]] or [960])
    u=re.sub(r"/\d+px-",f"/{step}px-",o["thumb"].split("?")[0]) if step<o["w"] else o["url"].split("?")[0]
    for k in range(5):
        try: open(f,"wb").write(urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=180).read()); print("ok",o["id"],step,flush=True); break
        except Exception as e: print("retry",o["id"],str(e)[:40],flush=True); time.sleep(60*(k+1))
    time.sleep(6)
