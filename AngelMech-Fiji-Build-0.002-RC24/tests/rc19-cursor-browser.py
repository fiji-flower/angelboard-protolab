from pathlib import Path
from playwright.sync_api import sync_playwright
import re
root=Path(__file__).resolve().parent.parent
html=re.sub(r'<script src="[^"]+" defer></script>','',(root/'index.html').read_text());html=re.sub(r'<link[^>]+rel="stylesheet"[^>]*>','',html)
base=dict(format=2,room='quay',x=15.12,z=-6.3,face=0,yaw=0,entries=['arrival'],items=['keepsake','serviceKey'],rooms=['shop','quay'],best=3,keeperHintHeard=True,serviceGateUnlocked=True,signalIntroduced=True,receiverExamined=True,receiverInteractionUnlocked=True,receiverIntroPlayed=False)
with sync_playwright() as p:
 for mode,flags in [('software',['--disable-webgl'])]:
  b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage']+flags);page=b.new_page(viewport={'width':800,'height':600});page.set_default_timeout(6000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content(html,wait_until='domcontentloaded');page.add_style_tag(content=(root/'disc.css').read_text());page.evaluate('''s=>{const m=new Map();Object.defineProperty(window,'localStorage',{value:{getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v)}});localStorage.setItem('angelmech.fiji.disc01.preferences',JSON.stringify({motion:'still',resolution:320,audioEnabled:false}));localStorage.setItem('angelmech.fiji.disc01.card',JSON.stringify(s));}''',base)
  for f in ['data/disc.js','data/quiet-after.js','expansion.js','engine.js','models.js','environments.js','memory.js','sound.js','keeper.js','explorer.js','fieldmap.js','interface.js','cursor.js']:page.add_script_tag(content=(root/f).read_text())
  page.locator('#load-game').click();page.wait_for_timeout(350);render=page.locator('#world').get_attribute('data-renderer');print(mode,render,flush=True);assert page.locator('#frame').evaluate("e=>e.classList.contains('signal-storm')")
  page.screenshot(path=f'/tmp/rc19-{mode}-storm.png');assert not errors,errors
  if mode=='software':
   assert 'radial-gradient' in page.locator('#play').evaluate('e=>getComputedStyle(e).backgroundImage');page.evaluate("document.getElementById('frame').classList.remove('still')");page.mouse.move(110,120);page.mouse.move(220,140,steps=5);page.wait_for_timeout(100)
   assert page.locator('#frame').evaluate("e=>e.classList.contains('chromatic-pointer-active')");assert page.locator('#world').evaluate('e=>getComputedStyle(e).cursor')=='none'
   sample="(()=>{const c=document.getElementById('chromatic-trail'),ctx=c.getContext('2d');return Array.from(ctx.getImageData(220,140,24,26).data)})()";a=page.evaluate(sample);page.wait_for_timeout(350);bb=page.evaluate(sample);assert a!=bb and any(a), 'gradient not animated';page.screenshot(path='/tmp/rc19-cursor.png');page.evaluate("document.getElementById('frame').classList.add('still')");page.wait_for_timeout(100);assert not page.locator('#frame').evaluate("e=>e.classList.contains('chromatic-pointer-active')");assert 'chromatic-cursor.svg' in page.locator('#world').evaluate('e=>getComputedStyle(e).cursor')
   print('PASS animated cursor, native reduced-motion fallback',flush=True)
   page.evaluate("document.getElementById('frame').classList.remove('still')");page.mouse.move(300,200);page.wait_for_timeout(100)
   assert page.locator('#frame').evaluate("e=>e.classList.contains('chromatic-pointer-active')")
   # A few interior pixels, not sparkles: gradient must scroll even while pointer stays still.
   sample="(()=>{const c=document.getElementById('chromatic-trail');return Array.from(c.getContext('2d').getImageData(302,207,3,4).data)})()"
   a=page.evaluate(sample);page.wait_for_timeout(450);bb=page.evaluate(sample);assert a!=bb and any(a) and any(bb)
   page.wait_for_timeout(150);page.screenshot(path='/tmp/rc19-cursor.png')
   assert page.locator('#chromatic-trail').evaluate('e=>getComputedStyle(e).pointerEvents')=='none'
   page.evaluate("window.dispatchEvent(new Event('blur'))");assert not page.locator('#frame').evaluate("e=>e.classList.contains('chromatic-pointer-active')")
   assert 'chromatic-cursor.svg' in page.locator('#world').evaluate('e=>getComputedStyle(e).cursor')
   print('PASS stationary internal color movement, overlay click-through and blur cleanup',flush=True)
  assert not errors,errors;b.close()
