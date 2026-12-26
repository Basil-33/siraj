import sys,subprocess,cv2,numpy as np
from playwright.sync_api import sync_playwright
subprocess.run(['npx','esbuild','tools/powers.js','--bundle','--format=iife','--outfile=/tmp/pw.js','--log-level=error'],check=True)
open('/tmp/pw.html','w').write('<meta charset=utf8><body style="margin:0;background:#000"><canvas id=c style="width:100vw;height:100vh;display:block"></canvas><script src="pw.js"></script>')
a,b=int(sys.argv[1]),int(sys.argv[2]);run=float(sys.argv[3]) if len(sys.argv)>3 else .9
with sync_playwright() as p:
    br=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=br.new_page(viewport={'width':int(sys.argv[5]) if len(sys.argv)>5 else 250,'height':int(sys.argv[5]) if len(sys.argv)>5 else 230},device_scale_factor=1)
    g.on('pageerror',lambda e:print('ERR',str(e)[:400]));g.on('console',lambda m:print('LOG',m.text[:300]) if m.type=='error' else None);g.goto('file:///tmp/pw.html');g.wait_for_function('window.ready',timeout=60000);T=[]
    for k in (range(a,b) if len(sys.argv)<7 else [int(q) for q in sys.argv[6].split(',')]):
        ok=g.evaluate('([k,r])=>show(k,r)',[k,run])
        if not ok: print('not cast',k)
        im=cv2.imdecode(np.frombuffer(g.screenshot(),np.uint8),1);cv2.putText(im,str(k),(6,24),0,.8,(255,255,255),2);T.append(im)
    br.close()
n=6 if len(sys.argv)<5 else int(sys.argv[4])
while len(T)%n: T.append(T[0]*0)
cv2.imwrite('/tmp/pw.jpg',cv2.vconcat([cv2.hconcat(T[i:i+n]) for i in range(0,len(T),n)]),[1,90])
