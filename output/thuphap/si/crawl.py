import json,urllib.request,urllib.parse,time
import os
K="DEMO_KEY"; out={o["id"]:o for o in json.load(open("si.json"))} if os.path.exists("si.json") else {}
for q in ["lotus pond","moon","moonlight","moonlit","full moon","autumn moon"]:
  for start in range(0,400,100):
    u="https://api.si.edu/openaccess/api/v1.0/search?"+urllib.parse.urlencode({"q":f"{q} AND unit_code:NMAA","rows":100,"start":start,"api_key":K})
    try: d=json.load(urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":"Mozilla/5.0"}),timeout=60))["response"]
    except Exception as e:
      print("ERR",q,e,flush=True); time.sleep(300)
      try: d=json.load(urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":"Mozilla/5.0"}),timeout=60))["response"]
      except Exception as e: print("ERR2",q,e); break
    for r in d["rows"]:
      c=r["content"]; ff=c.get("freetext",{}); dn=c.get("descriptiveNonRepeating",{})
      media=(dn.get("online_media") or {}).get("media") or []
      if not media: continue
      m=media[0]
      if (m.get("usage") or {}).get("access")!="CC0": continue
      typ=" ".join(x.get("content","") for x in ff.get("objectType",[])+ff.get("physicalDescription",[])).lower()
      cult=" ".join(x.get("content","") for x in ff.get("place",[])+ff.get("culture",[]) if True)
      t=r["title"]; tl=t.lower()
      if q.startswith("lotus") and "lotus" not in tl: continue
      if "moon" in q and "moon" not in tl: continue
      if not any(k in typ for k in ["painting","ink"]): continue
      big=[x for x in m.get("resources",[]) if x.get("label","").lower().startswith(("high-resolution jpeg","high-resolution"))]
      out[r["id"]]={"id":r["id"],"cat":"sen" if "lotus" in tl else "trang","title":t,"typ":typ[:80],"place":cult[:80],
        "img":m.get("content"),"res":[(x.get("label"),x.get("url")) for x in m.get("resources",[])],
        "artist":" ".join(x.get("content","") for x in ff.get("name",[]))[:100],"date":" ".join(x.get("content","") for x in ff.get("date",[]))[:40]}
    print(q,start,d.get("rowCount"),len(out),flush=True)
    if start+100>=d.get("rowCount",0): break
    time.sleep(20)
  json.dump(list(out.values()),open("si.json","w"),ensure_ascii=False,indent=0)
json.dump(list(out.values()),open("si.json","w"),ensure_ascii=False,indent=0)
