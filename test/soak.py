# every map, in the real page: are all houses inside the screen and apart, and does a whole battle run without an error
import sys;sys.path.insert(0,'/home/claude/siraj/tools')
from playwright.sync_api import sync_playwright
ENG=sys.argv[1] if len(sys.argv)>1 else 'chrome';SIZES=[(320,568),(375,667),(393,852),(430,932),(820,1180)]
LAY="""()=>{const out=[];const ids=[...Array(50)].map((_,i)=>i+1).concat([...Array(15)].map((_,i)=>101+i));for(const id of ids){app.pick(id);const L=app.S.L;app.start(L,'medium',{hero:5,rival:9});const r=app.hud.room(),w=innerWidth,h=innerHeight,P=app.hud.pl;let edge=0,over=0,close=99,small=99,top=1e9;P.forEach((q,i)=>{if(q.x<20||q.x>w-20)edge++;if(q.ty<r.top-14)over++;if(q.y>h-r.bot+2)over++;top=Math.min(top,q.ty);small=Math.min(small,q.r*2);for(let j=0;j<i;j++)close=Math.min(close,Math.hypot(q.x-P[j].x,q.y-P[j].y))});const ys=P.map(q=>q.y);out.push([id,edge,over,+close.toFixed(0),+small.toFixed(0),+(100*(h-r.top-r.bot)/h).toFixed(0)])}app.home();return out}"""
SOAK="""([a,b,sec])=>{const out=[];const M0=app;const Mind=null;for(let id=a;id<=b;id++){app.pick(id);const L=app.S.L;app.start(L,'hard',{hero:(id*5)%24,rival:(id*7)%24});const S=app.S,me=new app.minds[0].constructor(1,3,id);let n=0,p=0,mx=0;while(S.time<sec&&S.phase==='play'){me.step(S);for(const m of app.minds)m.step(S);S.step();for(const e of S.log){app.view.fx.event(e,S);app.hud.ev(e);if(e.t==='power')p++}S.log.length=0;if(n++%2===0){const k=app.hud.look();app.view.stage.frame(S,1/15,k);app.view.army.frame(S,.5,1/15,{});app.view.fx.frame(S,1/15,k);app.hud.frame(1/15)}if(n%450===0)app.view.render(S.time);mx=Math.max(mx,S.n)}out.push([id,S.time|0,S.phase,p,mx,app.view.fx.pn])}return out}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']) if ENG=='chrome' else p.webkit.launch();errs=[]
    def page(sz):
        c=b.new_context(viewport={'width':sz[0],'height':sz[1]},device_scale_factor=1,has_touch=True);g=c.new_page();g.on('console',lambda m:errs.append(m.text[:300]) if m.type=='error' else None);g.on('pageerror',lambda e:errs.append('PAGE '+str(e)[:600]));g.add_init_script("localStorage.setItem('siraj-1',JSON.stringify({q:'low'}))");g.goto('file:///home/claude/siraj/dist/test.html');g.wait_for_function('window.app&&app.state',timeout=60000);g.set_default_timeout(600000);return g
    for sz in SIZES:
        g=page(sz);r=g.evaluate(LAY);bad=[q for q in r if q[1] or q[2] or q[3]<26];print(f'{sz[0]}x{sz[1]}: {len(r)} maps, outside or under a bar: {sum(1 for q in r if q[1] or q[2])}, closest numbers {min(q[3] for q in r)}pt, smallest touch circle {min(q[4] for q in r)}pt, map height {min(q[5] for q in r)}% of the screen',bad[:8]);g.context.close()
    if len(sys.argv)>2: b.close();sys.exit()
    g=page((393,852));tot=[]
    for a in range(1,51,10): tot+=g.evaluate(SOAK,[a,a+9,240])
    tot+=g.evaluate(SOAK,[101,115,240]);print('battles',len(tot),'finished',sum(1 for q in tot if q[2]=='over'),'powers cast',sum(q[3] for q in tot),'most soldiers',max(q[4] for q in tot));print('errors',len(errs),errs[:5]);b.close()
