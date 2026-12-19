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
 page=load(dict(base,room='quay',x=15.12,z=-6.3,keeperHintHeard=True,best=3,serviceGateUnlocked=True,signalIntroduced=True,receiverExamined=True,receiverInteractionUnlocked=True,receiverIntroPlayed=True,items=['keepsake','serviceKey']))
 page.wait_for_timeout(250);interact(page,'Talk to the Signal ghost');page.wait_for_timeout(250);page.locator('#deck-target').wait_for(state='visible');page.locator('#deck-target').click();page.wait_for_timeout(300);assert page.locator('#panel-heading').inner_text()=='Frequency 404';f=page.get_by_role('slider',name='Frequency (MHz)');g=page.get_by_role('slider',name='Gain (%)');f.fill('143.7');g.fill('95');page.wait_for_timeout(120);g.fill('55');assert not state(page)['lightningEventPlayed'];f.fill('140');g.fill('75');page.wait_for_timeout(2200);assert state(page)['lightningEventPlayed'];f.fill('143.7');g.fill('55');page.wait_for_timeout(7500);assert page.get_by_role('button',name='Record transmission').is_enabled();page.get_by_role('button',name='Return to conversation').click();assert state(page)['receiverFrequency']==143.7;assert state(page)['receiverGain']==55;assert page.locator('#speech').is_visible();page.locator('#deck-target').wait_for(state='visible');page.locator('#deck-target').focus();page.keyboard.press('Space');page.wait_for_timeout(300);assert page.locator('#panel-heading').inner_text()=='Frequency 404';assert page.get_by_role('slider',name='Frequency (MHz)').input_value()=='143.7';assert not errors,errors;print('PASS physical target unforced click, overload cancellation/strike flag, recovery, preserved settings, keyboard activation',flush=True);b.close()
