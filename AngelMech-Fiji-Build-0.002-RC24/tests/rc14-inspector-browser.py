"""Browser interaction test with inline local source, no server navigation.
Uses in-memory localStorage shim; images not loaded, no audio enabled.
Run: python tests/rc2-inline-browser.py (Python playwright + Chromium).
"""
from playwright.sync_api import sync_playwright
from pathlib import Path
import re, os
root=Path(__file__).resolve().parent.parent
html=re.sub(r'<script src="[^"]+" defer></script>','',(root/'index.html').read_text());html=re.sub(r'<link[^>]+rel="stylesheet"[^>]*>','',html)
key='angelmech.fiji.disc01.card'
base={'format':2,'room':'shop','x':2.46,'z':-.25,'face':0,'yaw':0,'entries':['arrival'],'items':['keepsake'],'rooms':['shop','quay'],'best':0}
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swshader']); errors=[]
 def load(s):
  page=b.new_page(viewport={'width':1000,'height':700});page.set_default_timeout(4000);page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content(html,wait_until='domcontentloaded');page.add_style_tag(content=(root/'disc.css').read_text());page.evaluate('''s=>{const m=new Map();Object.defineProperty(window,'localStorage',{value:{getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v)}});localStorage.setItem('angelmech.fiji.disc01.preferences',JSON.stringify({motion:'still',resolution:320}));localStorage.setItem('angelmech.fiji.disc01.card',JSON.stringify(s));}''',s)
  for f in ['data/disc.js','data/quiet-after.js','expansion.js','engine.js','models.js','environments.js','memory.js','sound.js','keeper.js','explorer.js','fieldmap.js','interface.js']:page.add_script_tag(content=(root/f).read_text())
  page.locator('#load-game').click();return page
 def state(page):return page.evaluate("JSON.parse(localStorage.getItem('angelmech.fiji.disc01.card'))")
 def move(page,**kwargs):
  s=state(page);s.update(kwargs);page.close();return load(s)
 def interact(page,name):
  for _ in range(10):
   if name in page.locator('#interact').inner_text():break
   page.keyboard.press('q')
  assert name in page.locator('#interact').inner_text(),page.locator('#interact').inner_text();page.locator('#interact').click()
 def finish(page):
  lines=[]
  for _ in range(35):
   if not page.locator('#speech').is_visible():return lines
   lines.append(page.locator('#line').inner_text());button=page.locator('#responses button').first
   if not (button.inner_text().startswith('Next') or button.inner_text()=='Continue'):return lines
   button.click()
  raise Exception('too many lines')
 def win(page,vals):
  interact(page,'Tide Tuner')
  for n in vals:page.locator('#tuning-dial').fill(str(n));page.get_by_role('button',name='Lock tone').click()
 def rotate(page):
  cv=page.locator('.item-stage canvas');initial=cv.get_attribute('data-angle');pitch=float(cv.get_attribute('data-pitch'));before=state(page)
  page.keyboard.press('a');assert cv.get_attribute('data-angle')!=initial;page.keyboard.press('d');assert cv.get_attribute('data-angle')==initial
  page.keyboard.press('w');assert float(cv.get_attribute('data-pitch'))>pitch;page.keyboard.press('s');assert abs(float(cv.get_attribute('data-pitch'))-pitch)<1e-8
  # Holding one key (no OS autorepeat events) must cross a whole revolution.
  for key,axis in [('d','data-angle'),('w','data-pitch')]:
   page.get_by_role('button',name='Reset preview').click();start=float(cv.get_attribute(axis));page.keyboard.down(key);last=start;total=0
   for _ in range(13):
    page.wait_for_timeout(200);cur=float(cv.get_attribute(axis));total+=((cur-last+180)%360-180) if axis=='data-angle' else cur-last;last=cur
   page.keyboard.up(key);assert total>(360 if axis=='data-angle' else 6.283), (key,total)
   stopped=cv.get_attribute(axis);page.wait_for_timeout(160);assert stopped==cv.get_attribute(axis),(key,'still rotating')
  page.get_by_role('button',name='Reset preview').click();page.keyboard.press('ArrowRight');assert cv.get_attribute('data-angle')!=initial;page.get_by_role('button',name='Reset preview').click();assert cv.get_attribute('data-angle')==initial
  page.wait_for_timeout(150);assert state(page)['x']==before['x'] and state(page)['z']==before['z']
 page=load(dict(base,best=3,keeperHintHeard=True,keeperStormIntro=True,items=['keepsake','charm','tape']))
 interact(page,'little ghost');finish(page);assert page.locator('#panel-heading').inner_text()=='Service gate key';rotate(page);page.keyboard.press('e');assert not page.locator('#panel').is_visible();print('PASS key acquisition WASD, legacy arrow, reset and E',flush=True)
 for item in ['Moté Mini Charm','Halo-Tape Player']:
  page.keyboard.press('i');page.get_by_role('button',name=item,exact=True).click();assert page.locator('#panel-heading').inner_text()==item;rotate(page);page.locator('#panel-back').click();page.locator('#panel-back').click();print('PASS',item,'WASD and no movement',flush=True)
 page=move(page,room='quay',x=15.12,z=-6.3,serviceGateUnlocked=True);interact(page,'Talk to the Signal ghost');finish(page);assert page.locator('#panel-heading').inner_text()=='Homemade Signal Receiver';rotate(page);page.keyboard.press('Space');assert 'Alien television?' in page.locator('#line').inner_text();assert not errors,errors;print('PASS receiver WASD, Space continuation, no uncaught browser errors',flush=True);b.close()
