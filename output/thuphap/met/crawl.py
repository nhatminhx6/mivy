import json,urllib.request,time,os
B="https://collectionapi.metmuseum.org/public/collection/"
def get(u):
    for k in range(5):
        try: return json.load(urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":"Mozilla/5.0"}),timeout=40))
        except Exception as e:
            time.sleep(15*(k+1))
    return {}
CATS=[("sen","lotus"),("tung-hac","crane"),("tung-hac","pine"),("trang","moon"),("thu-vat","horse"),("thu-vat","fish"),("thu-vat","tiger"),("thu-vat","monkey"),("hoa-dieu","birds"),("tu-quy","plum blossom"),("tu-quy","bamboo"),("tu-quy","orchid"),("mua-dong","snow"),("thuyen","boat"),("son-thuy","landscape")]
out=json.load(open("met.json")) if os.path.exists("met.json") else []; seen={o["objectID"] for o in out}; tried=set()
for cat,q in CATS:
    r=get(B+f"v1.1/search?departmentId=6&hasImages=true&isPublicDomain=true&limit=120&q={q.replace(' ','%20')}")
    for i in (r.get("objectIDs") or []):
        if i in seen or i in tried: continue
        tried.add(i); time.sleep(1.2)
        o=get(B+f"v1/objects/{i}")
        if not o or not o.get("isPublicDomain") or not o.get("primaryImage"): continue
        if o.get("classification")!="Paintings": continue
        out.append({"objectID":i,"cat":cat,"title":o.get("title"),"culture":o.get("culture"),"artist":o.get("artistDisplayName"),"img":o["primaryImage"]}); seen.add(i)
        json.dump(out,open("met.json","w"),ensure_ascii=False)
    print(cat,q,len(out),flush=True)
