# plays the game with a finger, the way a person would, and checks that the battle did what the finger said
import sys,json,time;sys.path.insert(0,'/home/claude/siraj/tools')
from playwright.sync_api import sync_playwright
ENG=sys.argv[1] if len(sys.argv)>1 else 'chrome';SIZE=tuple(int(v) for v in (sys.argv[2] if len(sys.argv)>2 else '393x852').split('x'));ok=[];bad=[]
def chk(n,c,x=''):
    (ok if c else bad).append(n);print(('  ok   ' if c else '  BAD  ')+n,x if x!='' and not c else '')
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']) if ENG=='chrome' else p.webkit.launch()
    kw=dict(viewport={'width':SIZE[0],'height':SIZE[1]},device_scale_factor=1,has_touch=True,locale='ar-SA')
    if ENG=='chrome': kw['is_mobile']=True
    c=b.new_context(**kw);g=c.new_page();errs=[];net=[]
    g.on('console',lambda m:errs.append(m.text[:300]) if m.type=='error' else None);g.on('pageerror',lambda e:errs.append('PAGE '+str(e)[:400]));g.on('request',lambda r:net.append(r.url[:80]) if not r.url.startswith(('data:','blob:','file:')) else None)
    g.add_init_script("if(!sessionStorage.t){sessionStorage.t=1;localStorage.setItem('siraj-1',JSON.stringify({q:'low'}))}")
    t0=time.time();g.goto('file:///home/claude/siraj/dist/test.html');g.wait_for_function('window.app&&app.state',timeout=60000);chk('opens',True);print('     first screen after',round(time.time()-t0,2),'s');g.wait_for_timeout(600)
    E=g.evaluate
    def at(i): return E('i=>{const q=app.hud.pl[i];return[q.cx,q.cy]}',i)
    def drag(pts,steps=6):
        g.mouse.move(*pts[0]);g.mouse.down()
        for q in pts[1:]: g.mouse.move(*q,steps=steps)
        g.mouse.up()
    def tap(x,y): g.mouse.move(x,y);g.mouse.down();g.mouse.up()
    orders="()=>{const s=app.S;if(!s._o){s._o=[];const f=s.send;s.send=function(o,a,b,q){const r=f.call(this,o,a,b,q);if(o===1&&r)s._o.push([a,b,q,r.count]);return r}}return s._o.splice(0)}"
    def hold(): E("()=>{app.minds=[];}")
    # ---- first mission from the first screen
    g.get_by_text('العب',exact=True).click();g.wait_for_timeout(300);chk('mission sheet',E("app.state")=='sheet' and E("app.S.L.id")==1);g.get_by_text('ابدأ المعركة').click();g.wait_for_timeout(500);chk('battle starts',E("app.state")=='battle');hold();E(orders)
    A,N=at(0),at(1);drag([A,N]);o=E(orders);chk('drag sends half',len(o)==1 and o[0][:3]==[0,1,.5] and o[0][3] in(15,16),o)
    g.wait_for_timeout(300);chk('first lesson done',E("!app.hud.lessons||app.hud.li>0"))
    # ---- percentages
    E("()=>{app.pick(3)}");g.wait_for_timeout(250);g.get_by_text('ابدأ المعركة').click();g.wait_for_timeout(400);hold();E(orders)
    for k,(t,want) in enumerate([('25%',17),('100%',53),]):
        g.get_by_role('button',name=f"أرسل {t[:-1]} بالمية").dispatch_event('pointerdown');u=E("Math.floor(app.S.free(0))");drag([at(0),at(1+k)]);o=E(orders);f=float(t[:-1])/100;chk(f'percent {t}',len(o)==1 and 0<=o[0][3]-int(u*f+1e-6)<=1,(o,u))
    # ---- menu and upgrade
    E("()=>{app.pick(9)}");g.wait_for_timeout(250);g.get_by_text('ابدأ المعركة').click();g.wait_for_timeout(400);hold();E(orders);tap(*at(0));g.wait_for_timeout(120);chk('tap opens the menu',E("app.hud.mn")==0 and g.locator('.menu button').count()==3,g.locator('.menu button').count());g.locator('.menu button').first.click();g.wait_for_timeout(120);chk('upgrade starts',E("!!app.S.nodes[0].work&&app.S.nodes[0].work.lv")==4);chk('upgrade took 20 soldiers',E("Math.floor(app.S.nodes[0].units)") in(30,31,32),E("app.S.nodes[0].units"))
    tap(*at(1));g.wait_for_timeout(120);g.locator('.menu button').nth(1).click();g.wait_for_timeout(120);chk('house turns into a tower',E("app.S.nodes[1].work&&app.S.nodes[1].work.type")==1)
    E("()=>{for(let k=0;k<30*6;k++)app.S.step();app.S.nodes[1].units=60}");g.wait_for_timeout(300);chk('tower stands',E("app.S.nodes[1].type")==1 and E("app.view.stage.nodes[1].gl")==1)
    tap(*at(1));g.wait_for_timeout(120);g.locator('.menu button').first.click();E("()=>{for(let k=0;k<30*6;k++)app.S.step()}");g.wait_for_timeout(300);chk('tower upgraded to a gun',E("app.S.nodes[1].lv")==2 and E("app.view.stage.nodes[1].gl")==2)
    # ---- tap a house then tap the target
    E("()=>{app.S.nodes[0].units=60}");g.wait_for_timeout(120);E(orders);tap(*at(0));g.wait_for_timeout(100);tap(*at(3));o=E(orders);chk('tap then tap sends',len(o)==1 and o[0][:2]==[0,3],o)
    # ---- several houses in one swipe
    E("()=>{app.S.streams.length=0;app.S.nodes[0].units=60;app.S.nodes[1].units=60}");drag([at(0),at(1),at(4)],14);o=E(orders);chk('one swipe, two houses',sorted(q[0] for q in o)==[0,1] and all(q[1]==4 for q in o),o)
    E("()=>{app.S.streams.length=0;app.S.nodes[0].units=60}");drag([at(0),at(1)],10);o=E(orders);chk('reinforce your own house',len(o)==1 and o[0][:2]==[0,1],o)
    a=at(0);drag([a,(a[0]+8,a[1]+90)]);o=E(orders);chk('let go on empty ground does nothing',o==[],o)
    # ---- two fingers: hold one house, tap targets
    E("()=>{app.S.streams.length=0;app.S.nodes[0].units=60;app.hud.setPct(0)}");E("""()=>{const c=app.canvas,q=app.hud.pl,f=(t,id,i,el)=>(el||window).dispatchEvent(new PointerEvent(t,{pointerId:id,pointerType:'touch',clientX:q[i].cx,clientY:q[i].cy,bubbles:true,cancelable:true}));f('pointerdown',11,0,c);for(const i of[3,5,3]){f('pointerdown',12,i,c);f('pointerup',12,i)}f('pointerup',11,0)}""");o=E(orders);chk('hold and tap three times',[q[1] for q in o]==[3,5,3] and all(q[0]==0 for q in o),o);chk('fingers are forgotten after',E("app.hud.drag===null&&app.hud.ptr.size===0"))
    # ---- powers
    E("()=>{app.pick(107);app.start(app.S.L,'easy',{hero:0,rival:3});app.minds=[]}");g.wait_for_timeout(400);E("()=>{app.S.P[1].energy=500}");g.wait_for_timeout(200)
    def pb(s): r=g.locator('.pb').nth(s).bounding_box();return(r['x']+r['width']/2,r['y']+r['height']/2)
    tap(*pb(0));g.wait_for_timeout(80);chk('power asks for a house',E("app.hud.aim&&app.hud.aim.a")=='mine');tap(*at(5));g.wait_for_timeout(80);chk('wrong house is refused',E("app.S.P[1].energy")>490 and E("!!app.hud.aim"));tap(*at(0));g.wait_for_timeout(80);chk('wall power works',E("!!app.S.nodes[0].fx.wall") and E("app.S.P[1].energy")<410)
    E("()=>{app.S.P[1].energy=500}");g.wait_for_timeout(100);tap(*pb(2));g.wait_for_timeout(80);chk('instant power',E("app.S.P[1].morale")>=500)
    E("()=>{app.S.P[1].energy=500;app.S.nodes[0].units=60;app.S.send(1,0,3,1);for(let k=0;k<30;k++)app.S.step()}");g.wait_for_timeout(100);m=E("()=>{const v=app.view.project(app.S.x[0],0,app.S.z[0]);return[v.x,v.y]}");a=pb(1);g.mouse.move(*a);g.mouse.down();g.mouse.move(m[0],m[1],steps=8);g.wait_for_timeout(60);chk('dragging a power shows its circle',E("!!(app.hud.aim&&app.hud.aim.spot)"));g.mouse.up();g.wait_for_timeout(80);chk('spot power works',E("Math.max(...app.S.spd.slice(0,app.S.n))")>1.5)
    E("()=>{app.S.P[1].energy=500;app.S.P[1].cd=[0,0,0,0]}");g.wait_for_timeout(100);tap(*pb(0));g.wait_for_timeout(60);tap(*pb(0));g.wait_for_timeout(60);chk('tap again cancels',E("app.hud.aim===null") and E("app.S.P[1].energy")>490)
    E("()=>{app.S.P[1].energy=20}");g.wait_for_timeout(100);tap(*pb(3));g.wait_for_timeout(60);chk('no energy, no power',E("app.S.P[1].energy")<40)
    # ---- pause, resume, again
    g.get_by_label('إيقاف').click();g.wait_for_timeout(150);t=E("app.S.time");g.wait_for_timeout(400);chk('pause stops the clock',E("app.state")=='pause' and E("app.S.time")==t);g.get_by_text('كمّل المعركة').click();g.wait_for_timeout(300);chk('resume goes on',E("app.S.time")>t)
    g.get_by_label('إيقاف').click();g.wait_for_timeout(120);t0=E("()=>{const t=performance.now();[...document.querySelectorAll('.sec')].find(b=>b.textContent.includes('أعد')).click();return performance.now()-t}");chk('again in under a second',t0<1000 and E("app.state")=='battle' and E("app.S.time")<1.5,t0);print('     again takes',round(t0),'ms')
    # ---- win and lose
    E("()=>{app.pick(2);app.start(app.S.L,'medium',{hero:0});app.minds=[];for(const n of app.S.nodes)if(n.own===2){n.own=1}}");g.wait_for_function("app.state==='end'",timeout=20000);g.wait_for_timeout(500);chk('win is recorded',E("JSON.parse(localStorage.getItem('siraj-1')).done[2]")==2 and g.locator('.newh').count()==1);g.get_by_text('المرحلة الجاية').click();g.wait_for_timeout(300);chk('next mission',E("app.S.L.id")==3)
    E("()=>{app.start(app.S.L,'hard',{hero:0});app.minds=[];for(const n of app.S.nodes)if(n.own===1){n.own=2}}");g.wait_for_function("app.state==='end'",timeout=20000);g.wait_for_timeout(400);chk('loss shows a tip',g.locator('.tipb').count()==1 and E("!app.S.won"));g.get_by_text('أعد المعركة').click();g.wait_for_timeout(300);chk('retry after a loss',E("app.state")=='battle' and E("app.S.time")<2)
    # ---- turning the phone, hiding the app
    g.set_viewport_size({'width':SIZE[1],'height':SIZE[0]});g.wait_for_timeout(500);chk('sideways still draws',E("app.w")==SIZE[1]);g.set_viewport_size({'width':SIZE[0],'height':SIZE[1]});g.wait_for_timeout(500);q=E("()=>{const w=innerWidth,h=innerHeight;return app.hud.pl.filter(q=>q.x<8||q.x>w-8||q.y<40||q.y>h-60).length}");chk('all houses on the screen after turning back',q==0,q)
    chk('no errors',not errs,errs[:4]);chk('no network at all',not net,net[:4]);b.close()
print(f'{len(ok)} passed, {len(bad)} failed',bad)
