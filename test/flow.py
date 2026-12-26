# plays the game with a finger, the way a person would, and checks that the battle did what the finger said
import sys,json,time,threading,functools,http.server;sys.path.insert(0,'/home/claude/siraj/tools')
from playwright.sync_api import sync_playwright
ENG=sys.argv[1] if len(sys.argv)>1 else 'chrome';SIZE=tuple(int(v) for v in (sys.argv[2] if len(sys.argv)>2 else '393x852').split('x'));ok=[];bad=[]
# over http, as on the real site: Chrome sometimes forgets the saved game of a page opened as a local file
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
SRV=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='/home/claude/siraj/dist'));threading.Thread(target=SRV.serve_forever,daemon=True).start();URL=f'http://127.0.0.1:{SRV.server_port}/test.html'
def chk(n,c,x=''):
    (ok if c else bad).append(n);print(('  ok   ' if c else '  BAD  ')+n,x if x!='' and not c else '')
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']) if ENG=='chrome' else p.webkit.launch()
    kw=dict(viewport={'width':SIZE[0],'height':SIZE[1]},device_scale_factor=1,has_touch=True,locale='ar-SA')
    if ENG=='chrome': kw['is_mobile']=True
    c=b.new_context(**kw);g=c.new_page();errs=[];net=[]
    g.on('console',lambda m:errs.append(m.text[:300]) if m.type=='error' else None);g.on('pageerror',lambda e:errs.append('PAGE '+str(e)[:400]));g.on('request',lambda r:net.append(r.url[:80]) if not r.url.startswith(('data:','blob:',URL)) else None)
    g.add_init_script("if(!localStorage.getItem('siraj-1'))localStorage.setItem('siraj-1',JSON.stringify({q:'low'}))")
    t0=time.time();g.goto(URL);g.wait_for_function('window.app&&app.state',timeout=60000);chk('opens',True);print('     first screen after',round(time.time()-t0,2),'s');g.wait_for_timeout(600)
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
        g.get_by_role('button',name=f"أرسل {t[:-1]} بالمية").dispatch_event('pointerdown');u=E("Math.floor(app.S.free(0))");drag([at(0),at(1+k)]);o=E(orders);f=float(t[:-1])/100;chk(f'percent {t}',len(o)==1 and 0<=o[0][3]-int(u*f+1e-6)<=3,(o,u))
    # ---- menu and upgrade
    E("()=>{app.pick(9)}");g.wait_for_timeout(250);g.get_by_text('ابدأ المعركة').click();g.wait_for_timeout(400);hold();E(orders);tap(*at(0));g.wait_for_timeout(120);chk('tap opens the menu',E("app.hud.mn")==0 and g.locator('.menu button').count()==3,g.locator('.menu button').count());g.locator('.menu button').first.click();g.wait_for_timeout(120);chk('upgrade starts',E("!!app.S.nodes[0].work&&app.S.nodes[0].work.lv")==4);chk('upgrade took 20 soldiers',E("Math.floor(app.S.nodes[0].units)") in(30,31,32),E("app.S.nodes[0].units"))
    tap(*at(1));g.wait_for_timeout(120);g.locator('.menu button').nth(1).click();g.wait_for_timeout(120);chk('house turns into a tower',E("app.S.nodes[1].work&&app.S.nodes[1].work.type")==1)
    E("()=>{for(let k=0;k<30*6;k++)app.S.step();app.S.nodes[1].units=60}");g.wait_for_timeout(300);chk('tower stands',E("app.S.nodes[1].type")==1 and E("app.view.stage.nodes[1].gl")==1)
    tap(*at(1));g.wait_for_timeout(120);g.locator('.menu button').first.click();E("()=>{for(let k=0;k<30*6;k++)app.S.step()}");g.wait_for_timeout(300);chk('tower upgraded to a gun',E("app.S.nodes[1].lv")==2 and E("app.view.stage.nodes[1].gl")==2)
    # ---- tap a house then tap the target
    E("()=>{app.S.nodes[0].units=60}");g.wait_for_timeout(120);E(orders);tap(*at(0));g.wait_for_timeout(100);tg=E("()=>app.S.nodes.filter(n=>n.own!==1&&document.elementFromPoint(app.hud.pl[n.i].cx,app.hud.pl[n.i].cy)===app.canvas).map(n=>n.i)[0]");tap(*at(tg));o=E(orders);chk('tap then tap sends',len(o)==1 and o[0][:2]==[0,tg],(tg,o))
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
    # ---- the bar on top, numbers on the road, the red mist
    E("()=>{app.pick(9);app.start(app.S.L,'medium',{hero:0});app.minds=[];app.S.send(1,0,3,.5);app.S.send(2,app.S.nodes.findIndex(n=>n.own===2),4,1)}");g.wait_for_timeout(1500)
    v=E("()=>{const S=app.S,q=k=>[+app.hud.cnt[k].n.textContent,Math.round(S.total[k])];return[...q(1),...q(2),document.querySelectorAll('.sc>div').length,+app.hud.cnt[1].h.textContent,S.houses[1]]}");chk('soldiers of both sides on top',abs(v[0]-v[1])<=2 and abs(v[2]-v[3])<=2 and v[4]==2 and v[5]==v[6],v)
    v=E("()=>{const S=app.S;let c=0;for(let i=0;i<S.n;i++)if(S.own[i]===1)c++;return[c,[...document.querySelectorAll('.sq:not(.hid)')].map(e=>+e.textContent),app.o&&0,app.hud.o.show]}");chk('number over my group only, theirs is hidden',len(v[1])==1 and abs(v[1][0]-v[0])<=2 and v[0]>5,v)
    v=E("()=>{const f=()=>app.view.hurt,a=f(),S=app.S,n=S.nodes[0];app.hud.ev({t:'hit',i:0,own:2,n:4,x:n.x,z:n.z});const b=f();app.hud.ev({t:'take',i:0,own:2,from:1});const c=f();for(let i=0;i<40;i++)app.hud.ev({t:'hit',i:0,own:2,n:9,x:n.x,z:n.z});const d=f();for(let i=0;i<30*5;i++)app.view.calmDown(1/30);return[a,b,c,d,f()]}");chk('a hit reddens the edges, then it clears',v[0]<.02 and .02<v[1]<.2 and v[2]>v[1] and v[3]<=.8 and v[4]<.02,v)
    # ---- the kit
    E("()=>{const K=app.store.kit;K.items=[];K.eq={};K.gold=9000;K.sh=[0,60,0,0];K.xp=0;app.testKit();app.menu.heroes()}");g.wait_for_timeout(200);g.locator('.hv').first.click();g.wait_for_timeout(200);chk('commander page has four places',g.locator('.kit4 .it').count()==4 and g.locator('.pwl>div').count()==6,(g.locator('.kit4 .it').count(),g.locator('.pwl>div').count()))
    n0=E("app.store.kit.eq[0].filter(Boolean).length");g.locator('.kit4 .it').first.click();g.wait_for_timeout(120);g.get_by_text('اخلعه').click();g.wait_for_timeout(120);chk('take a piece off',E("app.store.kit.eq[0].filter(Boolean).length")==n0-1);g.locator('.bag .it').first.click();g.wait_for_timeout(120);g.locator('.icd .sec').click();g.wait_for_timeout(120);chk('put it on again',E("app.store.kit.eq[0].filter(Boolean).length")==n0)
    g.get_by_text('الورشة').first.click();g.wait_for_timeout(200);v=E("[app.store.kit.items.length,app.store.kit.gold,app.store.kit.sh[1]]");g.locator('.big').first.click();g.wait_for_timeout(150);w=E("[app.store.kit.items.length,app.store.kit.gold,app.store.kit.sh[1]]");chk('workshop makes a piece',w[0]==v[0]+1 and v[1]-w[1]==3000 and v[2]-w[2]==25,(v,w))
    v=E("[app.store.kit.items.length,app.store.kit.sh.reduce((a,b)=>a+b)]");g.locator('.bag .it').last.click();g.wait_for_timeout(120);g.get_by_text('كسّره').first.click();g.wait_for_timeout(120);w=E("[app.store.kit.items.length,app.store.kit.sh.reduce((a,b)=>a+b)]");chk('breaking gives shards',w[0]==v[0]-1 and w[1]>v[1],(v,w))
    E("()=>{app.pick(107);app.start(app.S.L,'easy',{hero:0,rival:3});app.minds=[];app.S.P[1].energy=500}");g.wait_for_timeout(400);chk('two more powers in the battle',g.locator('.xb .pb').count()==2 and E("app.S.P[1].x.length")==2 and E("app.S.P[1].pass.att")>1.05,g.locator('.xb .pb').count());k=E("app.S.powerOf(1,4)");E("()=>{app.S.P[1].energy=500}");g.wait_for_timeout(120);r=g.locator('.xb .pb').first.bounding_box();tap(r['x']+r['width']/2,r['y']+r['height']/2);g.wait_for_timeout(100);a5=E("app.hud.aim&&app.hud.aim.a")
    if a5=='mine': tap(*at(0))
    elif a5 in('foe','out'): tap(*at(E("app.S.nodes.findIndex(n=>n.own===2)")))
    elif a5=='spot': tap(*at(8))
    g.wait_for_timeout(120);chk('the mythical power fires',E("app.S.P[1].cd[4]")>80,(k,a5,E("app.S.P[1].cd")))
    E("()=>{app.pick(20);app.start(app.S.L,'medium',{hero:0});app.minds=[];for(const n of app.S.nodes)if(n.own===2){n.own=1}}");n0=E("app.store.kit.items.length");g0=E("app.store.kit.gold");g.wait_for_function("app.state==='end'",timeout=20000);g.wait_for_timeout(500);chk('a boss gives gold and a legendary piece',E("app.store.kit.gold")>=g0+900 and E("app.store.kit.items.slice(-2).some(q=>q.q===4)") and g.locator('.loot .it').count()>=1,(n0,E("app.store.kit.items.length"),g.locator('.loot .it').count()))
    v=E("JSON.stringify(app.store.kit)");g.reload();g.wait_for_function('window.app&&app.state',timeout=60000);g.wait_for_timeout(300);w=E("JSON.stringify(app.store.kit)");chk('the bag is there after closing the game',w==v,next(((i,v[max(0,i-60):i+60],w[max(0,i-60):i+60]) for i in range(min(len(v),len(w))) if v[i]!=w[i]),(len(v),len(w))))
    # ---- the track
    if ENG=='chrome':
        E("()=>{app.store.mus=1;app.sound.setMus(true);app.sound.wake()}");g.mouse.move(5,5);g.mouse.down();g.mouse.up();g.wait_for_function("app.sound.tr",timeout=20000);g.wait_for_timeout(300);v=E("[app.sound.mood,app.sound.src.s.loop,app.sound.src.s.loopStart,app.sound.src.s.loopEnd,app.sound.tr.duration]");chk('the track is loaded and loops',v[0]=='title' and v[1] and v[2]<v[3]<v[4],v);E("()=>{app.pick(5);app.start(app.S.L,'easy',{hero:0})}");g.wait_for_timeout(1800);a1=E("[app.sound.mood,app.sound.M.gain.value,app.sound.tf.frequency.value]");E("()=>app.pause()");g.wait_for_timeout(1500);a2=E("app.sound.M.gain.value");E("()=>{app.sound.setMus(false)}");g.wait_for_timeout(900);a3=E("app.sound.M.gain.value");E("()=>{app.sound.setMus(true);app.resume()}");chk('louder in battle, low in pause, silent when off',a1[0]=='r0' and a1[1]>.35 and a1[2]>5000 and a2<a1[1]*.5 and a3<.02,(a1,a2,a3))
    # ---- lanterns and the hill
    E("()=>{app.pick(10);app.start(app.S.L,'medium',{hero:0});app.minds=[]}");g.wait_for_timeout(300);chk('lantern counter is shown','/ 3' in g.locator('.goal').inner_text(),g.locator('.goal').inner_text());E("()=>{for(const n of app.S.nodes)if(n.type===3){n.own=1;n.units=50}}");g.wait_for_function("app.state==='end'",timeout=20000);chk('all lanterns win',E("app.S.why")=='crown' and E("app.S.won"))
    E("()=>{app.pick(15);app.start(app.S.L,'medium',{hero:0});app.minds=[]}");g.wait_for_timeout(300);chk('hill counters are shown',g.locator('.goal span').count()==2);E("()=>{for(const n of app.S.nodes)if(n.type===4){n.own=1;n.units=200}app.S.P[1].points=1.2}");g.wait_for_function("app.state==='end'",timeout=20000);chk('holding the hill wins',E("app.S.why")=='hill' and E("app.S.won"))
    # ---- turning the phone, hiding the app
    g.set_viewport_size({'width':SIZE[1],'height':SIZE[0]});g.wait_for_timeout(500);chk('sideways still draws',E("app.w")==SIZE[1]);g.set_viewport_size({'width':SIZE[0],'height':SIZE[1]});g.wait_for_timeout(500);q=E("()=>{const w=innerWidth,h=innerHeight;return app.hud.pl.filter(q=>q.x<8||q.x>w-8||q.y<40||q.y>h-60).length}");chk('all houses on the screen after turning back',q==0,q)
    chk('no errors',not errs,errs[:4]);chk('no network at all',not net,net[:4]);b.close()
print(f'{len(ok)} passed, {len(bad)} failed',bad)
