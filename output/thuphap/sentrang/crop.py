import json,os,numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
def inner_box(im):
    W=300; g=im.convert("L"); h=round(g.height*W/g.width); a=np.asarray(g.resize((W,h)),dtype=np.float32)
    def side(prof, lo, hi, inner_last):
        seg=prof[lo:hi]; m=np.median(prof)+1e-3
        if seg.max()<4*m: return None
        idx=np.where(seg>0.5*seg.max())[0]
        return lo+(idx.max() if inner_last else idx.min())
    gx=np.abs(np.diff(a,axis=1))[int(h*.25):int(h*.75)].mean(0)
    gy=np.abs(np.diff(a,axis=0))[:,int(W*.25):int(W*.75)].mean(1)
    l=side(gx,1,int(W*.3),True); r=side(gx,int(W*.7),W-2,False)
    t=side(gy,1,int(h*.35),True); b=side(gy,int(h*.65),h-2,False)
    x0=(l+2)/W if l is not None else 0; x1=(r-1)/W if r is not None else 1
    y0=(t+2)/h if t is not None else 0; y1=(b-1)/h if b is not None else 1
    return x0,y0,x1,y1
if __name__=="__main__":
    out={}
    for s in json.load(open("sel.json")):
        im=Image.open(f"orig/{s['id']}.jpg"); out[s['id']]=inner_box(im); print(s['id'],[round(v,3) for v in out[s['id']]])
    json.dump(out,open("box.json","w"))
    os.makedirs("crop",exist_ok=True)
    for k,(x0,y0,x1,y1) in out.items():
        im=Image.open(f"orig/{k}.jpg"); im.thumbnail((800,800)); W,H=im.size
        im.crop((int(x0*W),int(y0*H),int(x1*W),int(y1*H))).save(f"crop/{k}.jpg")
