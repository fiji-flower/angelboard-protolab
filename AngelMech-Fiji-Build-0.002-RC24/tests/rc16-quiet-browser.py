from playwright.sync_api import sync_playwright
from pathlib import Path
import re,os,time
root=Path(__file__).resolve().parent.parent
html=re.sub(r'<script src="[^"]+" defer></script>','',(root/'index.html').read_text());html=re.sub(r'<link[^>]+rel="stylesheet"[^>]*>','',html)
base=dict(format=2,room='shop',x=2.46,z=-.25,face=0,yaw=0,entries=['arrival','signalDiscovery'],items=['keepsake','serviceKey'],rooms=['shop','quay'],best=3,keeperHintHeard=True,serviceGateUnlocked=True,signalIntroduced=True,receiverExamined=True,receiverInteractionUnlocked=True,receiverIntroPlayed=True,transmissionCaptured=True,weatherCleared=True,firstSignalEncounterComplete=True,puddleDryStartedAt=1,hasLeftSignalEncounterArea=True)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-webgl']);errors=[]
 def setup(s):
  page=b.new_page(viewport={'width':800,'height':600});page.set_default_timeout(6000);page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content(html,wait_until='domcontentloaded');page.add_style_tag(content=(root/'disc.css').read_text());page.evaluate('''s=>{const m=new Map();Object.defineProperty(window,'localStorage',{value:{getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v)}});localStorage.setItem('angelmech.fiji.disc01.preferences',JSON.stringify({motion:'still',resolution:320,audioEnabled:false}));localStorage.setItem('angelmech.fiji.disc01.card',JSON.stringify(s));}''',s)
  for f in ['data/disc.js','data/quiet-after.js','expansion.js','engine.js','models.js','environments.js','memory.js','sound.js','keeper.js','explorer.js','fieldmap.js','interface.js']:page.add_script_tag(content=(root/f).read_text())
  page.locator('#load-game').click();page.wait_for_timeout(300)
  for _ in range(4):
   if 'Talk to the little ghost' in page.locator('#interact').inner_text():break
   page.keyboard.press('q')
  assert 'Talk to the little ghost' in page.locator('#interact').inner_text()
  page.locator('#interact').click()
  return page
 def walk(page,k):
  rows=page.evaluate(f'TuesdayQuietAfter[{k!r}]')
  for i,(speaker,text,meta) in enumerate(rows):
   assert page.locator('#line').get_attribute('aria-label')==text,(k,i,page.locator('#line').inner_text(),text)
   if meta['hold']:
    assert page.locator('#responses button').is_disabled();page.keyboard.press('Space');assert page.locator('#line').get_attribute('aria-label')==text
    page.wait_for_timeout(300);assert float(page.locator('#world').get_attribute('data-keeper-aura'))==1;page.screenshot(path='/tmp/rc16-silence.png');page.wait_for_timeout(3400)
   page.locator('#responses button').first.click(force=True)
 def save(page):return page.evaluate("JSON.parse(localStorage.getItem('angelmech.fiji.disc01.card'))")
 page=setup(base);walk(page,'opening');page.get_by_role('button',name='Have you ever met the ghost back there?').click();walk(page,'2');page.get_by_role('button',name='Leave',exact=True).click();walk(page,'closing');s=save(page);assert s['keeperQuietTalked'] and s['keeperAcousticsHeard'] and 'quietAfter' in s['entries'] and 'ghostAcoustics' in s['entries'];assert not s['nulloNameRevealed'];page.close();print('PASS opening, acoustics, stillpoint, unknown-name ending, both journals',flush=True)
 page=setup({**base,'nulloNameRevealed':True,'keeperQuietOpened':True});page.get_by_role('button',name='Leave',exact=True).click();walk(page,'known');s=save(page);assert s['keeperQuietTalked'] and 'quietAfter' in s['entries'] and 'ghostAcoustics' not in s['entries'];page.close();print('PASS known-name ending; optional acoustics journal omitted',flush=True)
 page=setup(s);assert page.locator('#line').get_attribute('aria-label')==page.evaluate('TuesdayQuietAfter.repeat[0][1]');page.wait_for_timeout(250);assert float(page.locator('#world').get_attribute('data-keeper-aura'))==1;walk(page,'repeat');page.wait_for_timeout(250);assert float(page.locator('#world').get_attribute('data-keeper-aura'))==0;page.close();print('PASS revisit glow and release, persisted completion',flush=True)
 assert not errors,errors
 b.close()
