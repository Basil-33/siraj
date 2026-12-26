# steps the real game picture by picture, so a slow computer can still film it smoothly
import sys;sys.path.insert(0,'/home/claude/siraj/tools')
from playwright.sync_api import sync_playwright
INIT="window.__raf=[];window.requestAnimationFrame=f=>{window.__raf.push(f);return window.__raf.length};window.cancelAnimationFrame=()=>{};window.__now=1000;window.__tick=ms=>{window.__now+=ms;const q=window.__raf.splice(0);for(const f of q)f(window.__now)};"
class Film:
    def __init__(s,w=405,h=720,dpr=2.6666667,store='{"q":"high","snd":0,"mus":0}'):
        s.p=sync_playwright().start();s.b=s.p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);s.c=s.b.new_context(viewport={'width':w,'height':h},device_scale_factor=dpr,has_touch=True);s.g=s.c.new_page();s.errs=[]
        s.g.on('pageerror',lambda e:s.errs.append(str(e)[:300]));s.g.add_init_script(f"localStorage.setItem('siraj-1',JSON.stringify(Object.assign(JSON.parse(localStorage.getItem('siraj-1')||'{{}}'),{store})));"+INIT);s.g.goto('file:///home/claude/siraj/dist/test.html');s.g.wait_for_function('window.app',timeout=60000);s.tick(33,3)
    def tick(s,ms=33.333,n=1):
        for _ in range(n): s.g.evaluate('m=>__tick(m)',ms)
    def shot(s,path,q=90): s.g.screenshot(path=path,type='jpeg',quality=q)
    def end(s): print('errors',s.errs[:3]) if s.errs else None;s.b.close();s.p.stop()
