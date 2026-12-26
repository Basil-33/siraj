# opens the test build like a phone would and photographs the screens
import sys,json,time
from playwright.sync_api import sync_playwright
W,H,D=393,852,2
def run(fn,eng='chrome',size=(W,H),dpr=D,file='dist/test.html',init=None):
    with sync_playwright() as p:
        if eng=='chrome': b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        else: b=p.webkit.launch()
        c=b.new_context(viewport={'width':size[0],'height':size[1]},device_scale_factor=dpr,has_touch=True,is_mobile=eng=='chrome',locale='ar-SA');g=c.new_page();errs=[]
        g.on('console',lambda m:errs.append(m.text[:300]) if m.type=='error' else None);g.on('pageerror',lambda e:errs.append('PAGE '+str(e)[:500]))
        if init: g.add_init_script(init)
        g.goto('file:///home/claude/siraj/'+file);g.wait_for_function('window.app&&app.state',timeout=60000);g.wait_for_timeout(900)
        try: fn(g)
        finally:
            if errs: print('ERRORS',len(errs),errs[:6])
            b.close()
def shot(g,n): g.screenshot(path=f'/home/claude/siraj/shots/{n}.png')
def sheet(names,out='/tmp/s.jpg',h=1180,cols=None):
    import cv2
    a=[cv2.imread(f'/home/claude/siraj/shots/{n}.png') for n in names];a=[cv2.resize(x,(int(x.shape[1]*h/x.shape[0]),h),interpolation=cv2.INTER_AREA) for x in a];cv2.imwrite(out,cv2.hconcat(a),[1,88])
