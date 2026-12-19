from playwright.sync_api import sync_playwright
from pathlib import Path
import re, os
root=Path(__file__).resolve().parent.parent
html=re.sub(r'<script src="[^"]+" defer></script>','',(root/'index.html').read_text());html=re.sub(r'<link[^>]+rel="stylesheet"[^>]*>','',html)
base=dict(format=2,room='quay',x=15.12,z=-6.3,face=0,yaw=0,entries=['arrival','signalDiscovery'],items=['keepsake','serviceKey'],rooms=['shop','quay'],best=3,keeperHintHeard=True,serviceGateUnlocked=True,signalIntroduced=True,receiverExamined=True,receiverInteractionUnlocked=True,receiverIntroPlayed=True,transmissionCaptured=True,weatherCleared=True,firstSignalEncounterComplete=True,hasLeftSignalEncounterArea=True)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swshader']);errors=[]
 page=b.new_page(viewport={'width':1000,'height':700});page.set_default_timeout(5000);page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content(html,wait_until='domcontentloaded');page.add_style_tag(content=(root/'disc.css').read_text());page.evaluate('''s=>{const m=new Map();Object.defineProperty(window,'localStorage',{value:{getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v)}});localStorage.setItem('angelmech.fiji.disc01.preferences',JSON.stringify({motion:'still',resolution:320}));localStorage.setItem('angelmech.fiji.disc01.card',JSON.stringify(s));}''',base)
 for f in ['data/disc.js','data/quiet-after.js','expansion.js','engine.js','models.js','environments.js','memory.js','sound.js','keeper.js','explorer.js','fieldmap.js','interface.js']:page.add_script_tag(content=(root/f).read_text())
 # Actual quay geometry, diagnostic camera. Compare full and fading puddle.
 page.evaluate('''()=>{const G=Tuesday3D,root=G.group(),e=TuesdayPlaces.build(G,root,'quay');const c=document.createElement('canvas');c.id='diagnostic';c.width=700;c.height=450;c.style='position:fixed;top:0;left:0;z-index:10000;background:#3b2856';document.body.append(c);const render=G.renderer(c);render.setRoot(root);window.diag={render,e};window.puddleDraw=(t,wet,still=false)=>{e.animate(t,still,wet===1,wet);render.draw([.1,1.8,-1.5],[1.1,.02,-3.2],{fov:.75,density:0,exterior:true,time:t});};puddleDraw(1,1);}''')
 mode=page.evaluate('diag.render.mode');print('Renderer:',mode,flush=True);page.locator('#diagnostic').screenshot(path='/tmp/rc13-wet.png');page.evaluate('puddleDraw(3,.4)');page.locator('#diagnostic').screenshot(path='/tmp/rc13-fade.png');page.evaluate('puddleDraw(3,0)');page.locator('#diagnostic').screenshot(path='/tmp/rc13-dry.png');assert not errors,errors;print('PASS diagnostic wet/fading/dry renders',flush=True);b.close()
