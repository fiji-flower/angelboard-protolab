# Seeded browser smoke fixture; run with local server, Python Playwright and its Chromium installed. Not yet executed successfully.
from playwright.sync_api import sync_playwright
import json, os
root=os.environ.get('ANGELMECH_URL','http://127.0.0.1:8000/index.html'); key='angelmech.fiji.disc01.card'; prefs='angelmech.fiji.disc01.preferences'
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':1000,'height':700});page.set_default_timeout(5000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.goto(root)
 page.evaluate(f'localStorage.setItem({json.dumps(prefs)},JSON.stringify({{motion:"still",resolution:320}}))');page.reload();page.locator('#new-game').click();page.wait_for_timeout(250);print('new',page.locator('#world').get_attribute('data-renderer'),errors,flush=True)
 def state():return page.evaluate(f'JSON.parse(localStorage.getItem({json.dumps(key)}))')
 def load(**kwargs):
  s=state();s.update(kwargs);page.evaluate('(args)=>localStorage.setItem(args[0],JSON.stringify(args[1]))',[key,s]);page.reload();page.locator('#load-game').click();page.wait_for_timeout(250)
 def interact(name):
  for _ in range(10):
   if name in page.locator('#interact').inner_text():break
   page.keyboard.press('q')
  assert name in page.locator('#interact').inner_text(),page.locator('#interact').inner_text();page.locator('#interact').click()
 def finish():
  for _ in range(40):
   if not page.locator('#speech').is_visible():return
   a=page.locator('#responses button').first
   if not a.count() or not (a.inner_text().startswith('Next') or a.inner_text()=='Continue'):return
   a.click(force=True)
  raise Exception('too many lines')
 load(room='shop',x=2.46,z=-.25,entries=['arrival'],best=0,keeperHintHeard=False,tideVictorySeen=False)
 interact('Talk to the little ghost');finish();assert state()['keeperHintHeard'];assert 'serviceKey' not in state()['items']
 load(room='shop',x=-2.4,z=.84)
 interact('Tide Tuner')
 for n in [50,30,70]:
  page.locator('#tuning-dial').fill(str(n));page.get_by_role('button',name='Lock tone').click()
 assert state()['best']==3;page.get_by_role('button',name='Watch the cabinet').click();assert state()['tideVictorySeen']
 load(room='quay',x=1.45,z=-3.95);assert 'signal-storm' in page.locator('#frame').get_attribute('class');assert not state()['serviceGateUnlocked']
 load(room='shop',x=2.46,z=-.25);interact('Talk to the little ghost');finish();assert 'serviceKey' in state()['items'];assert 'resonance' not in state()['entries'];print('key ok',flush=True)
 load(room='quay',x=2.3,z=-10.09,yaw=0,face=0)
 interact('service gate');finish();page.get_by_role('button',name='Unlock the gate',exact=True).click();assert state()['serviceGateUnlocked'];print('gate ok',flush=True)
 page.keyboard.down('d');page.wait_for_timeout(1400);page.keyboard.up('d');page.wait_for_timeout(400);print('gate crossing',state()['x'],state()['z'],flush=True);assert state()['x']>3.435
 load(room='quay',x=15.12,z=-6.30,yaw=0,face=0)
 interact('Talk to the Signal ghost');finish();page.get_by_role('button',name='Can you teach me how it works?',exact=True).click();finish();assert state()['receiverInteractionUnlocked'];print('intro ok',flush=True)
 interact('Use the signal receiver');page.get_by_role('slider',name='Frequency (MHz)').fill('143.7');page.get_by_role('slider',name='Gain (%)').fill('94');page.wait_for_timeout(2500);assert state()['lightningEventPlayed'];page.get_by_role('slider',name='Gain (%)').fill('55');page.wait_for_timeout(4200);page.get_by_role('button',name='Record transmission').click();finish();assert state()['firstSignalEncounterComplete'],state();print('capture ok',flush=True)
 load(room='quay',x=2.3,z=-10.09,yaw=0,face=0);page.keyboard.down('a');page.wait_for_timeout(200);page.keyboard.up('a');page.wait_for_timeout(400);assert state()['hasLeftSignalEncounterArea'];load(room='quay',x=15.12,z=-6.30,yaw=0,face=0)
 interact('Talk to the Signal ghost');finish();print('final',state(),errors,flush=True);assert state()['nulloNameRevealed'];assert state()['friendshipStage']=='Trusting';assert not errors,errors
 page.screenshot(path='expansion-browser-smoke.png');b.close()
