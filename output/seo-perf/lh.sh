#!/bin/bash
# usage: lh.sh <tag> — chạy next start (.next-seo) cổng 3019, đo 5 trang × 2 lần (mobile), ghi summary
O=$(cd "$(dirname "$0")" && pwd); TAG=$1; WEB=/Users/minh.nn1/Projects/personal/mivy/.claude/worktrees/keen-meninsky-f1270f/web
mkdir -p $O/lh-$TAG
cd $WEB && (NEXT_DIST_DIR=.next-seo npx next start -p 3019 > $O/server-$TAG.log 2>&1 &)
for i in $(seq 1 60); do curl -s -o /dev/null localhost:3019/ && break; sleep 1; done
for p in / /in /studio/sticker /studio/invitation /studio/mug; do
  n=$(echo $p | tr / _); [ "$n" = "_" ] && n=_home
  curl -s -o /dev/null localhost:3019$p
  for r in 1 2; do
    CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" $O/lh/node_modules/.bin/lighthouse "http://localhost:3019$p" --only-categories=performance --chrome-flags="--headless=new" --output=json --output-path=$O/lh-$TAG/$n-$r.json --quiet >/dev/null 2>&1
  done
done
kill $(lsof -ti:3019) 2>/dev/null
node -e '
const fs=require("fs"),d=process.argv[1];const by={};
for(const f of fs.readdirSync(d)){const j=JSON.parse(fs.readFileSync(d+"/"+f));const k=f.replace(/-\d\.json$/,"");(by[k]=by[k]||[]).push(j);}
for(const [k,js] of Object.entries(by)){const m=a=>Math.round(a.reduce((x,y)=>x+y,0)/a.length);
const g=id=>m(js.map(j=>j.audits[id].numericValue));
console.log(k.padEnd(20),"score",m(js.map(j=>j.categories.performance.score*100)),"FCP",g("first-contentful-paint"),"LCP",g("largest-contentful-paint"),"TBT",g("total-blocking-time"),"CLS",(js.map(j=>j.audits["cumulative-layout-shift"].numericValue).reduce((a,b)=>a+b)/js.length).toFixed(3),"SI",g("speed-index"),"bytes",Math.round(js[0].audits["total-byte-weight"].numericValue/1024)+"KB");}
' $O/lh-$TAG | tee $O/summary-$TAG.txt
