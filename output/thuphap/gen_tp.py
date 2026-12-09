import sys,shutil,json
from gradio_client import Client
c=Client('Tongyi-MAI/Z-Image-Turbo',verbose=False)
jobs=json.load(open(sys.argv[1]))
for j in jobs:
    try:
        r=c.predict(prompt=j["p"],resolution=j.get("res","2016x864 ( 21:9 )"),seed=j.get("seed",11),steps=9,shift=3.0,random_seed=False,gallery_images=[],api_name="/generate")
        g=r[0][0]["image"]; src=g.get("path") if isinstance(g,dict) else g
        shutil.copy(src,f"/Users/minh.nn1/Projects/personal/mivy/output/thuphap/raw/{j['id']}.png"); print("ok",j["id"],flush=True)
    except Exception as e: print("ERR",j["id"],str(e)[:200],flush=True)
