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
 # Actual geometry rendered with diagnostic cameras; not ordinary player-camera framing.
 page.evaluate('''()=>{const G=Tuesday3D,root=G.group(),e=TuesdayPlaces.build(G,root,'quay');e.animate(0,false,true,1);const c=document.createElement('canvas');c.id='diagnostic';c.width=700;c.height=450;c.style='position:fixed;top:0;left:0;z-index:10000;background:#3b2856';document.body.append(c);const render=G.renderer(c);render.setRoot(root);window.diag={render,e};render.draw([2.1,3,-4.5],[2.61,2.85,-2.548],{fov:.65,density:0,exterior:true,time:1});}''')
 page.locator('#diagnostic').screenshot(path='/tmp/rc11-sign-north.png');page.evaluate("diag.render.draw([2.1,3,-.5],[2.61,2.85,-2.365],{fov:.65,density:0,exterior:true,time:1})");page.locator('#diagnostic').screenshot(path='/tmp/rc11-sign-south.png');page.evaluate("diag.render.draw([.1,1.8,-1.5],[1.1,.02,-3.2],{fov:.75,density:0,exterior:true,time:1})");page.locator('#diagnostic').screenshot(path='/tmp/rc11-puddle.png');page.evaluate("document.querySelector('#diagnostic').remove()")
 page.locator('#load-game').click()
 for _ in range(10):
  if 'Talk to the Signal ghost' in page.locator('#interact').inner_text():break
  page.keyboard.press('q')
 page.locator('#interact').click()
 for _ in range(4):page.keyboard.press('e')
 toast=page.locator('#toast');assert 'FAMILIAR' in toast.inner_text();assert 'friendship-burst' in toast.get_attribute('class');assert page.locator('#line').inner_text()=='I have decided.'
 for _ in range(4):page.keyboard.press('e')
 assert 'N U L L O' in toast.inner_text();assert 'friendship-burst' in toast.get_attribute('class');s=page.evaluate("JSON.parse(localStorage.getItem('angelmech.fiji.disc01.card'))");assert s['friendshipStage']=='Trusting' and s['nulloNameRevealed'] and s['familiarAcknowledged'];assert not errors,errors
 print('PASS actual Familiar and name reveal use bloom; persistent identity and stage; diagnostic geometry screenshots',flush=True);b.close()
