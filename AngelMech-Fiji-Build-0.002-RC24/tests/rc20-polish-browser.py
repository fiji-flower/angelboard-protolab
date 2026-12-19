"""Actual browser gate crossing, R recovery, and animated microterminal star."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import re
root=Path(__file__).resolve().parent.parent
html=re.sub(r'<script src="[^"]+" defer></script>','',(root/'index.html').read_text());html=re.sub(r'<link[^>]+rel="stylesheet"[^>]*>','',html)
base=dict(format=2,room='quay',x=2.60,z=-10.09,face=0,yaw=0,entries=['arrival'],items=['keepsake','serviceKey'],rooms=['shop','quay'],best=3,keeperHintHeard=True,serviceGateUnlocked=True)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-webgl']);page=b.new_page(viewport={'width':1000,'height':720});page.set_default_timeout(8000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content(html,wait_until='domcontentloaded');page.add_style_tag(content=(root/'disc.css').read_text());page.evaluate('''s=>{const m=new Map();Object.defineProperty(window,'localStorage',{value:{getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v)}});localStorage.setItem('angelmech.fiji.disc01.preferences',JSON.stringify({motion:'still',resolution:320,audioEnabled:false}));localStorage.setItem('angelmech.fiji.disc01.card',JSON.stringify(s));}''',base)
 for f in ['data/disc.js','data/quiet-after.js','expansion.js','engine.js','models.js','environments.js','memory.js','sound.js','keeper.js','explorer.js','fieldmap.js','interface.js','cursor.js']:page.add_script_tag(content=(root/f).read_text())
 page.locator('#load-game').click();page.wait_for_timeout(450)
 hint=page.locator('#gate-control-hint');assert not hint.is_visible()
 page.keyboard.down('d');hint.wait_for(state='visible');page.keyboard.press('r');page.wait_for_timeout(600)
 card=lambda:page.evaluate('TuesdayMemory.readCard()');first=card();assert first['gateControlHintSeen'] and first['x']>2.83,first
 page.wait_for_timeout(500);second=card();assert abs(first['x']-second['x'])<.001 and abs(first['z']-second['z'])<.001,(first,second)
 page.keyboard.up('d');assert hint.inner_text().endswith('Tap R if the controls get stuck.')
 page.screenshot(path='/tmp/rc20-gate-tip.png');hint.wait_for(state='hidden',timeout=10000)
 # Re-entry with the same save must not display the hint again; check restored flag.
 assert card()['gateControlHintSeen']
 print('PASS gate entry, persisted one-time hint, timed dismissal, R clears held movement',flush=True)
 page.evaluate("document.getElementById('frame').classList.remove('still')");page.mouse.move(500,300);page.wait_for_timeout(200)
 assert page.locator('#frame').evaluate("e=>e.classList.contains('chromatic-pointer-active')")
 sample="(()=>{const c=document.getElementById('chromatic-trail');return Array.from(c.getContext('2d').getImageData(511,301,5,5).data)})()"
 a=page.evaluate(sample);page.wait_for_timeout(420);bb=page.evaluate(sample);assert a!=bb and any(a) and any(bb)
 page.screenshot(path='/tmp/rc20-cursor.png');assert page.locator('#chromatic-trail').evaluate("e=>getComputedStyle(e).pointerEvents")=='none'
 page.evaluate("document.getElementById('frame').classList.add('still')");page.wait_for_timeout(150);assert not page.locator('#frame').evaluate("e=>e.classList.contains('chromatic-pointer-active')")
 assert 'chromatic-cursor.svg' in page.locator('#world').evaluate('e=>getComputedStyle(e).cursor')
 assert not errors,errors
 print('PASS animated star region, pointer click-through and reduced-motion fallback',flush=True);b.close()
