import json,urllib.request,time,os,re
B="https://collectionapi.metmuseum.org/public/collection/"
def get(u):
    for k in range(5):
        try: return json.load(urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":"Mozilla/5.0"}),timeout=40))
        except Exception: time.sleep(15*(k+1))
    return {}
known={o["objectID"] for o in json.load(open("../met/cand.json"))}|{o["objectID"] for o in json.load(open("../met/met.json"))}
out=json.load(open("met2.json")) if os.path.exists("met2.json") else []; done={o["objectID"] for o in out}
ids=[]
for q in ["lotus","moon","moonlight","lotuses","water lily"]:
    r=get(B+f"v1.1/search?departmentId=6&hasImages=true&isPublicDomain=true&limit=2000&medium=Paintings&q={q.replace(' ','%20')}")
    ids+= [i for i in (r.get("objectIDs") or []) if i not in known and i not in ids]
print("todo",len(ids),flush=True)
seen=set(done)
for n,i in enumerate(ids):
    if i in seen: continue
    seen.add(i); time.sleep(1.0)
    o=get(B+f"v1/objects/{i}")
    if not o or not o.get("primaryImage"): continue
    t=(o.get("title") or "")
    if not re.search(r"lotus|moon|water lil",t.lower()): continue
    out.append({"objectID":i,"title":t,"culture":o.get("culture"),"artist":o.get("artistDisplayName"),"img":o["primaryImage"],"small":o.get("primaryImageSmall"),"name":o.get("objectName")})
    json.dump(out,open("met2.json","w"),ensure_ascii=False)
    if n%25==0: print(n,len(out),flush=True)
print("done",len(out))
