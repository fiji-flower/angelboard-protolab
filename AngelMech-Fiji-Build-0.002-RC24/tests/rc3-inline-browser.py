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
 for order in ['ghost-first','win-first']:
  page=load(base)
  if order=='ghost-first':
   interact(page,'little ghost');lines=finish(page);assert any('spare key' in l for l in lines),lines;assert state(page)['keeperHintHeard'];assert 'serviceKey' not in state(page)['items'];page=move(page,x=-2.4,z=.84)
   win(page,[0,0,0]);assert state(page)['best']==0;assert not page.get_by_role('button',name='Watch the cabinet').count();page.locator('#panel-back').click()
  else:page=move(page,x=-2.4,z=.84)
  win(page,[50,30,70]);assert state(page)['best']==3;page.get_by_role('button',name='Watch the cabinet').click();assert state(page)['tideVictorySeen'];assert 'serviceKey' not in state(page)['items'];page.wait_for_timeout(200)
  if order=='win-first':
   page=move(page,room='quay',x=1.45,z=-3.95);assert 'signal-storm' not in page.locator('#frame').get_attribute('class');page=move(page,room='shop',x=2.46,z=-.25);interact(page,'little ghost');lines=finish(page);assert any('spare key' in l for l in lines),lines;assert state(page)['keeperHintHeard'];assert 'serviceKey' not in state(page)['items']
  page=move(page,room='quay',x=2.3,z=-10.09);assert 'signal-storm' in page.locator('#frame').get_attribute('class');assert not state(page)['serviceGateUnlocked'];interact(page,'service gate');assert 'shortcut' in page.locator('#line').inner_text();finish(page);assert not state(page)['serviceGateUnlocked']
  page=move(page,room='quay',x=1.45,z=-3.95);interact(page,'Sticky Ghosts Arcade');assert 'latch' not in page.locator('#line').inner_text().lower();page.get_by_role('button',name='Turn right & enter').click();page.wait_for_timeout(350);assert state(page)['room']=='shop';assert 'signal-storm' not in page.locator('#frame').get_attribute('class');page=move(page,x=2.46,z=-.25);interact(page,'little ghost');finish(page);assert state(page)['items'].count('serviceKey')==1;assert 'resonance' not in state(page)['entries'];
  assert page.locator('.item-received').is_visible();assert 'ITEM RECEIVED' in page.locator('.item-received').inner_text();assert page.locator('#panel-heading').inner_text()=='Service gate key'
  canvas=page.locator('.item-stage canvas');angle=canvas.get_attribute('data-angle');page.get_by_role('button',name='Rotate right').click();assert angle!=canvas.get_attribute('data-angle');page.get_by_role('button',name='Continue exploring').click();assert not page.locator('#panel').is_visible()
  interact(page,'little ghost');finish(page);assert state(page)['items'].count('serviceKey')==1;assert not page.locator('.item-received').is_visible()
  page=move(page,room='quay',x=2.3,z=-10.09,yaw=0,face=0);interact(page,'service gate');assert 'latch' in page.locator('#line').inner_text();finish(page);page.get_by_role('button',name='Unlock the gate',exact=True).click();assert state(page)['serviceGateUnlocked'];assert 'signal-storm' in page.locator('#frame').get_attribute('class');page.keyboard.down('d');page.wait_for_timeout(1200);page.keyboard.up('d');page.wait_for_timeout(400);assert state(page)['x']>3.435;print('PASS',order,'first conversation, Tide Tuner, locked gate, arcade entry, key inspector rotation/dismissal, no duplicate, latch at gate, crossing',flush=True)
  page=move(page,weatherCleared=True);assert 'signal-storm' not in page.locator('#frame').get_attribute('class');page.close()
 assert not errors,errors
 print('PASS no uncaught browser JavaScript errors; in-memory save rehydration across pages',flush=True);b.close()
