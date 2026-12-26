import subprocess,sys;from playwright.sync_api import sync_playwright
subprocess.run(['npx','esbuild','tools/sound.js','--bundle','--format=iife','--outfile=/tmp/snd.js','--log-level=error'],check=True);open('/tmp/snd.html','w').write('<meta charset=utf8><script src="snd.js"></script>')
K='tap back pct pick no send hit die shot take gone other build built star dim sos ready cast ice fire boom bolt wind dark rush win lose lamp go'.split()
with sync_playwright() as p:
    for eng in('chrome','webkit'):
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome') if eng=='chrome' else p.webkit.launch();g=b.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:200]));g.goto('file:///tmp/snd.html');g.wait_for_function('window.ready');r={k:g.evaluate('k=>render(1.6,[{t:.02,k,x:k==="shot"?2:.7}])',k) for k in K};print(eng,'silent:',[k for k in K if r[k]['pk']<.01],'too loud:',[k for k in K if r[k]['pk']>.98],'peaks',{k:r[k]['pk'] for k in K} if eng=='chrome' else '')
        for m in('title','r0','r1','r2','r3','r4'): print('  music',m,g.evaluate('m=>render(12,[{t:.02,m},{t:6,h:1}])',m))
        # the loudest moment of a big battle
        import random;random.seed(4);A=[{'t':.02,'m':'r0'},{'t':.05,'h':1}]+[{'t':.5+i*.05,'k':random.choice(['hit','hit','shot','die','send','take','built']),'x':1} for i in range(110)]+[{'t':3,'k':'boom'},{'t':4,'k':'bolt'},{'t':5,'k':'fire'}];print('  busy battle',g.evaluate('a=>render(7,a)',A),'errors',er);b.close()
