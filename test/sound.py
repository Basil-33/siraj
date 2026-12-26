import subprocess,sys;from playwright.sync_api import sync_playwright
subprocess.run(['npx','esbuild','tools/sound.js','--bundle','--format=iife','--outfile=/tmp/snd.js','--log-level=error'],check=True);import base64;open('/tmp/snd.html','w').write('<meta charset=utf8><script>const SONG="data:audio/mp4;base64,'+base64.b64encode(open('pub/music.m4a','rb').read()).decode()+'"</script><script src="snd.js"></script>')
K='tap back pct pick no send hit die shot take gone other build built star dim sos ready cast ice fire boom bolt wind dark rush win lose lamp go'.split()
with sync_playwright() as p:
    for eng in('chrome','webkit'):
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome') if eng=='chrome' else p.webkit.launch();g=b.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:200]));
        g.goto('file:///tmp/snd.html');g.wait_for_function('window.ready');r={k:g.evaluate('k=>render(1.6,[{t:.02,k,x:k==="shot"?2:.7}])',k) for k in K};print(eng,'silent:',[k for k in K if r[k]['pk']<.01],'too loud:',[k for k in K if r[k]['pk']>.98],'peaks',{k:r[k]['pk'] for k in K} if eng=='chrome' else '')
        # this Linux build of WebKit cannot unpack any sound file (tools check: not even plain samples), so the track is measured in Chrome only
        if eng=='chrome':
            for m,h in(('title',0),('r0',0),('r0',1)): print('  music',m,'heat',h,g.evaluate('([m,h])=>render(14,[{t:.02,m},...[1,2,3,4,5,6].map(t=>({t,h}))])',[m,h]))
            # the seam: play for 100 s and look at the instant where the track starts over
            r=g.evaluate('''async()=>{const r=await render(100,[{t:.02,m:'r0'}]);const p=window._pcm,n=p.length/2,x=new Float32Array(n);for(let i=0;i<n;i++)x[i]=(p[i*2]+p[i*2+1])/65534;const at=Math.round((85.28469+.02)*44100);let big=0;for(let i=at-4000;i<at+4000;i++)big=Math.max(big,Math.abs(x[i]-x[i-1]));let all=0;for(let i=44100*30;i<44100*60;i++)all=Math.max(all,Math.abs(x[i]-x[i-1]));const e=(a,b)=>{let s=0;for(let i=a;i<b;i++)s+=x[i]*x[i];return Math.sqrt(s/(b-a))};let hole=1;for(let k=-10;k<10;k++)hole=Math.min(hole,e(at+k*2205,at+k*2205+2205));return{jump:+big.toFixed(3),usual:+all.toFixed(3),quietest:+hole.toFixed(4),before:+e(at-44100,at).toFixed(4),after:+e(at,at+44100).toFixed(4)}}''');print('  seam',r)
        # the loudest moment of a big battle
        import random;random.seed(4);A=([{'t':.02,'m':'r0'},{'t':.05,'h':1}] if eng=='chrome' else [])+[{'t':.5+i*.05,'k':random.choice(['hit','hit','shot','die','send','take','built']),'x':1} for i in range(110)]+[{'t':3,'k':'boom'},{'t':4,'k':'bolt'},{'t':5,'k':'fire'}];print('  busy battle',g.evaluate('a=>render(7,a)',A),'errors',er);b.close()
