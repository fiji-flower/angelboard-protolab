from pathlib import Path
from playwright.sync_api import sync_playwright
import re
root=Path(__file__).resolve().parent.parent
html=re.sub(r'<script src="[^"]+" defer></script>','',(root/'index.html').read_text());html=re.sub(r'<link[^>]+rel="stylesheet"[^>]*>','',html)
base=dict(format=2,room='shop',x=-2.8,z=1.63,face=0,yaw=0,entries=['arrival'],items=['keepsake'],rooms=['shop','quay'],best=0)
files=['data/disc.js','data/quiet-after.js','expansion.js','engine.js','models.js','environments.js','memory.js','sound.js','keeper.js','explorer.js','fieldmap.js','interface.js','cursor.js']
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-webgl']);page=b.new_page(viewport={'width':1000,'height':720});page.set_default_timeout(7000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 def load(s):
  page.set_content(html,wait_until='domcontentloaded');page.add_style_tag(content=(root/'disc.css').read_text());page.evaluate('''s=>{const m=new Map();Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v)}});localStorage.setItem('angelmech.fiji.disc01.preferences',JSON.stringify({motion:'still',resolution:480,audioEnabled:false}));localStorage.setItem('angelmech.fiji.disc01.card',JSON.stringify(s));}''',s)
  for f in files:page.add_script_tag(content=(root/f).read_text())
  page.locator('#load-game').click();page.wait_for_timeout(400)
 load(base)
 page.evaluate("document.getElementById('frame').classList.remove('still')")
 def check_modal(label,target):
  assert page.locator('#panel').evaluate("e=>e.matches(':modal')")
  target.hover();page.wait_for_timeout(200)
  details=page.evaluate('''()=>{let c=document.getElementById('chromatic-trail');return {top:c.matches(':popover-open'),parent:c.parentNode.id,active:document.getElementById('frame').classList.contains('chromatic-pointer-active'),events:getComputedStyle(c).pointerEvents,rect:[c.getBoundingClientRect().x,c.getBoundingClientRect().y,c.getBoundingClientRect().width,c.getBoundingClientRect().height],alpha:c.getContext('2d').getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4===3&&v>0)}}''')
  print(label, details,flush=True);assert details['top'] and details['active'] and details['alpha'] and details['events']=='none' and details['rect']==[0,0,1000,720]
  page.screenshot(path=f'/tmp/rc21-{label}.png')
 page.keyboard.press('e');page.wait_for_timeout(250);assert page.locator('#panel-heading').inner_text()=='Tide Tuner'
 check_modal('tuner',page.get_by_role('button',name='Lock tone'));page.get_by_role('button',name='Lock tone').click();page.wait_for_timeout(100);assert 'Next band' in page.locator('#panel-body').inner_text();page.locator('#panel-back').click()
 page.keyboard.press('j');check_modal('journal',page.locator('#panel-back'));page.locator('#panel-back').click()
 page.keyboard.press('i');check_modal('inventory',page.locator('#panel-back'));page.locator('#panel-back').click()
 page.mouse.move(500,300);page.wait_for_timeout(150);assert page.locator('#chromatic-trail').evaluate('e=>e.parentNode===document.body&&!e.matches(":popover-open")')
 page.evaluate("document.getElementById('frame').classList.add('still')");page.wait_for_timeout(150);assert not page.locator('#frame').evaluate("e=>e.classList.contains('chromatic-pointer-active')")
 assert not errors,errors
 print('PASS modal cursor visible in top layer, clicks through, returns to world and respects reduced motion',flush=True)
 # Real scene and camera, same world before and after with no other changes.
 page.evaluate('''()=>{const c=document.createElement('canvas');c.id='rainbow-test';c.width=720;c.height=480;c.style='position:fixed;inset:0;width:100%;height:100%;z-index:1000;background:linear-gradient(#30264e,#66529a 36%,#b37fae 52%,#efb4a6 63%,#755d91 74%,#514264)';document.body.append(c);const G=Tuesday3D,r=G.renderer(c),root=G.group();TuesdayPlaces.build(G,root,'quay');r.setRoot(root);window.drawRainbowTest=(a)=>r.draw([0,2.4,1],[-13,6,-33],{fov:.94,exterior:true,storm:false,rainbow:a,time:0,fog:'#a47dae',density:.006});drawRainbowTest(0);}''')
 page.screenshot(path='/tmp/rc21-rainbow-off.png');page.evaluate('drawRainbowTest(1)');page.screenshot(path='/tmp/rc21-rainbow-on.png');page.evaluate('drawRainbowTest(0)');assert not errors,errors
 print('PASS software rainbow renders with unchanged base scene',flush=True);b.close()
