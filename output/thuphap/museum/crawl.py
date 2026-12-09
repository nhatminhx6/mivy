import json,urllib.request,urllib.parse,os,concurrent.futures as cf
API="https://openaccess-api.clevelandart.org/api/artworks/"
CATS=[
 ("son-thuy",["landscape","mountains","river landscape","shanshui","waterfall"]),
 ("mua-dong",["snow","winter"]),
 ("thuyen",["boat","fishing","fisherman","ferry"]),
 ("hoa-dieu",["birds and flowers","bird","magpie","sparrow","peony"]),
 ("mai",["plum blossom","plum"]),
 ("truc",["bamboo"]),
 ("lan-cuc",["orchid","chrysanthemum"]),
 ("sen",["lotus"]),
 ("tung-hac",["pine","crane"]),
 ("ngua",["horse","horses"]),
 ("ca",["fish","carp"]),
 ("thu-vat",["tiger","monkey","deer","cat","eagle","hawk"]),
 ("trang",["moon"]),
 ("hoa-qua",["fruit","grapes","flowers"]),
]
def get(params):
    u=API+"?"+urllib.parse.urlencode(params)
    return json.load(urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":"Mozilla/5.0"}),timeout=60))
seen={}; out=[]
for cat,qs in CATS:
    for q in qs:
        for cul in ["China","Japan","Korea"]:
            try: d=get({"q":q,"type":"Painting","culture":cul,"cc0":1,"has_image":1,"limit":100})
            except Exception as e: print("ERR",q,cul,e); continue
            for o in d["data"]:
                im=o.get("images") or {}; w=(im.get("web") or {}); p=(im.get("print") or {})
                if not w.get("url") or not p.get("url"): continue
                if o["id"] in seen: continue
                seen[o["id"]]=1
                out.append({"id":o["id"],"acc":o["accession_number"],"cat":cat,"q":q,"culture":cul,"title":o["title"],
                  "creator":", ".join(c.get("description","") for c in (o.get("creators") or []))[:120],
                  "date":o.get("creation_date"),"web":w["url"],"print":p["url"],"pw":int(p.get("width") or 0),"ph":int(p.get("height") or 0),
                  "full":(im.get("full") or {}).get("url"),"fw":int((im.get("full") or {}).get("width") or 0)})
    print(cat, sum(1 for x in out if x["cat"]==cat), flush=True)
json.dump(out,open("cleveland.json","w"),ensure_ascii=False,indent=0)
os.makedirs("web",exist_ok=True)
def dl(o):
    f=f"web/{o['acc']}.jpg"
    if not os.path.exists(f):
        try: urllib.request.urlretrieve(o["web"],f)
        except Exception as e: return str(e)
with cf.ThreadPoolExecutor(6) as ex: list(ex.map(dl,out))
print("total",len(out))
