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
 # Start at a previously introduced receiver; no progression flags are bypassed by the cues.
 page=load(dict(base,room='quay',x=15.12,z=-6.3,keeperHintHeard=True,best=3,serviceGateUnlocked=True,items=['keepsake','serviceKey'],signalIntroduced=True,receiverExamined=True,receiverInteractionUnlocked=True,receiverIntroPlayed=True))
 interact(page,'Activate illuminated control');page.wait_for_timeout(300);assert page.locator('#panel-heading').inner_text()=='Frequency 404';lock=page.get_by_role('button',name='Record transmission');world=page.locator('#world');assert lock.is_disabled();assert world.get_attribute('data-capture-cue')=='false';assert world.get_attribute('data-friendship-cue')=='false'
 page.get_by_role('slider',name='Frequency (MHz)').fill('143.7');page.get_by_role('slider',name='Gain (%)').fill('55');page.wait_for_timeout(5500);assert lock.is_enabled();assert world.get_attribute('data-capture-cue')=='true';page.screenshot(path='/tmp/rc12-capture.png');page.get_by_role('slider',name='Gain (%)').fill('30');page.wait_for_timeout(250);assert lock.is_disabled();assert world.get_attribute('data-capture-cue')=='false';page.get_by_role('slider',name='Gain (%)').fill('55');page.wait_for_timeout(5500);assert lock.is_enabled();lock.click();page.wait_for_timeout(250);assert world.get_attribute('data-capture-cue')=='false';finish(page);assert state(page)['firstSignalEncounterComplete'];assert world.get_attribute('data-friendship-cue')=='false';print('PASS recording readiness, cue shutdown on signal loss and capture, normal capture and farewell',flush=True)
 page=move(page,hasLeftSignalEncounterArea=True);page.wait_for_timeout(200);world=page.locator('#world');assert world.get_attribute('data-friendship-cue')=='true';assert 'New conversation' in page.locator('#interact').inner_text();page.screenshot(path='/tmp/rc12-invite.png');interact(page,'Talk to the Signal ghost');page.wait_for_timeout(150);assert world.get_attribute('data-friendship-cue')=='false';finish(page);assert state(page)['nulloNameRevealed'];assert state(page)['friendshipStage']=='Trusting';page.wait_for_timeout(150);assert world.get_attribute('data-friendship-cue')=='false';assert not errors,errors;print('PASS return cue, recognition and name reveal, no repeat invitation after Trusting',flush=True);b.close()
