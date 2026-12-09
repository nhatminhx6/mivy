import json,urllib.request,urllib.parse,re,time
UA={"User-Agent":"thuphap-collector/0.1 (personal research)"}
def api(p):
    u="https://commons.wikimedia.org/w/api.php?"+urllib.parse.urlencode({**p,"format":"json"})
    return json.load(urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=60))
Q=[("sen",'lotus "hanging scroll"'),("sen",'lotus ink silk Song dynasty'),("sen",'lotus Ming painting ink'),("sen",'lotus Qing painting ink'),("sen",'lotus Bada Shanren'),("sen",'lotus Japanese ink painting Edo'),("sen",'lotus album leaf'),("sen",'lotus pond painting Chinese'),
   ("trang",'moon "hanging scroll"'),("trang",'moonlight Chinese painting ink'),("trang",'moon Japanese ink painting'),("trang",'full moon Ming painting'),("trang",'moon album leaf ink'),("trang",'moon landscape Song dynasty painting'),("trang",'moon Ma Yuan'),("trang",'moon plum blossom painting Chinese')]
out={}
for cat,q in Q:
    try: d=api({"action":"query","generator":"search","gsrsearch":q+" filetype:bitmap","gsrnamespace":6,"gsrlimit":50,
           "prop":"imageinfo","iiprop":"url|size|extmetadata","iiurlwidth":400})
    except Exception as e: print("ERR",q,e); time.sleep(60); continue
    for p in (d.get("query",{}).get("pages") or {}).values():
        ii=(p.get("imageinfo") or [{}])[0]; md=ii.get("extmetadata",{})
        lic=(md.get("LicenseShortName",{}).get("value") or "")
        t=p["title"]
        kw="lotus" if cat=="sen" else "moon"
        if kw not in t.lower() and kw not in (md.get("ImageDescription",{}).get("value") or "").lower()[:400]: continue
        if not re.search(r"public domain|PD|CC0",lic,re.I): continue
        if ii.get("width",0)<1500 and ii.get("height",0)<1500: continue
        if t not in out: out[t]={"t":t,"cat":cat,"url":ii["url"],"thumb":ii.get("thumburl"),"w":ii["width"],"h":ii["height"],"lic":lic,
            "artist":re.sub("<[^>]+>","",md.get("Artist",{}).get("value") or "")[:100],"date":re.sub("<[^>]+>","",md.get("DateTimeOriginal",{}).get("value") or "")[:40],
            "page":ii.get("descriptionurl")}
    print(q,len(out),flush=True); time.sleep(8)
json.dump(list(out.values()),open("cand.json","w"),ensure_ascii=False,indent=0)
