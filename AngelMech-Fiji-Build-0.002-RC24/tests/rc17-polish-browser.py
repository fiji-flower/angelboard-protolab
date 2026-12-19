from pathlib import Path
from playwright.sync_api import sync_playwright
import re, math
root=Path(__file__).resolve().parent.parent
html=re.sub(r'<script src="[^"]+" defer></script>','',(root/'index.html').read_text());html=re.sub(r'<link[^>]+rel="stylesheet"[^>]*>','',html)
base=dict(format=2,room='quay',x=1.45,z=-3.95,face=0,yaw=0,entries=['arrival','signalDiscovery'],items=['keepsake','serviceKey'],rooms=['shop','quay'],best=3,keeperHintHeard=True,serviceGateUnlocked=True,signalIntroduced=True,receiverExamined=True,receiverInteractionUnlocked=True,receiverIntroPlayed=True,transmissionCaptured=True,weatherCleared=True,firstSignalEncounterComplete=True,puddleDryStartedAt=1,hasLeftSignalEncounterArea=True)
key='angelmech.fiji.disc01.card'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-webgl','--autoplay-policy=no-user-gesture-required']);errors=[]
 def setup(s,prefs=None):
  page=b.new_page(viewport={'width':800,'height':600});page.set_default_timeout(7000);page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content(html,wait_until='domcontentloaded');page.add_style_tag(content=(root/'disc.css').read_text())
  page.evaluate('''({s,prefs})=>{const m=new Map();Object.defineProperty(window,'localStorage',{value:{getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v)}});localStorage.setItem('angelmech.fiji.disc01.preferences',JSON.stringify({motion:'still',resolution:320,audioEnabled:false,...prefs}));localStorage.setItem('angelmech.fiji.disc01.card',JSON.stringify(s));const connect=AudioNode.prototype.connect;window.voiceMeters=[];AudioNode.prototype.connect=function(dest,...args){if(dest instanceof AudioDestinationNode){window.meter=this.context.createAnalyser();meter.fftSize=2048;connect.call(this,meter);}if(this instanceof GainNode && Math.abs(this.gain.value-(.42/(5.5*.40*.65*.85)))<.00001){const a=this.context.createAnalyser();a.fftSize=1024;connect.call(this,a);window.voiceMeters.push({node:a,peak:0});}return connect.call(this,dest,...args);};window.readPeak=a=>{const data=new Float32Array(a.fftSize);a.getFloatTimeDomainData(data);return Math.max(...data.map(Math.abs))};window.peakTimer=setInterval(()=>{for(const m of voiceMeters)m.peak=Math.max(m.peak,readPeak(m.node));},15);}''',{'s':s,'prefs':prefs or {}})
  for f in ['data/disc.js','data/quiet-after.js','expansion.js','engine.js','models.js','environments.js','memory.js','sound.js','keeper.js','explorer.js','fieldmap.js','interface.js','cursor.js']:page.add_script_tag(content=(root/f).read_text())
  page.locator('#load-game').click();page.wait_for_timeout(180);return page
 def interact(page,name):
  for _ in range(10):
   if name in page.locator('#interact').inner_text():break
   page.keyboard.press('q')
  assert name in page.locator('#interact').inner_text(),page.locator('#interact').inner_text();page.locator('#interact').click()
 def state(page):return page.evaluate(f'JSON.parse(localStorage.getItem({key!r}))')
 def walk(page,k):
  for i,(speaker,text,meta) in enumerate(page.evaluate(f'TuesdayQuietAfter[{k!r}]')):
   assert page.locator('#line').get_attribute('aria-label')==text,(k,i)
   if meta['hold']:page.wait_for_timeout(3600)
   page.locator('#responses button').first.click(force=True)
 page=setup(base,{'audioEnabled':True});interact(page,'Sticky Ghosts Arcade');page.get_by_role('button',name='Turn right & enter').click();page.wait_for_timeout(400)
 assert page.locator('#speech').get_attribute('data-quiet')=='true';assert page.locator('#line').get_attribute('aria-label')==page.evaluate('TuesdayQuietAfter.opening[0][1]')
 page.locator('#responses button').first.click(force=True);page.wait_for_timeout(1000)
 peak=page.evaluate('Math.max(0,...voiceMeters.map(m=>m.peak))');assert peak>.005,peak
 print('PASS actual door entry opens scene; automatic nervous voice peak at line bus',round(peak,5),flush=True)
 # Seek direct playback for both expressive lines with mix on, inspect actual connected bus and output.
 page.evaluate("TuesdaySound.quietVoice({speaker:'Little ghost',delivery:'sarcastic'},'Pacing is worry with structure.',1300,20)");page.wait_for_timeout(1000);sarcastic=page.evaluate('voiceMeters.at(-1).peak');assert sarcastic>.005
 page.evaluate("TuesdaySound.quietVoice({speaker:'Little ghost',delivery:'sincere'},'I noticed the coming back.',1300,20)");page.wait_for_timeout(1000);sincere=page.evaluate('voiceMeters.at(-1).peak');assert sincere>.005
 page.evaluate('TuesdaySound.stopVoice()');page.wait_for_timeout(220);assert page.evaluate('readPeak(voiceMeters.at(-1).node)')<.001
 page.evaluate('TuesdaySound.enable(false)');count=page.evaluate('voiceMeters.length');page.evaluate("TuesdaySound.quietVoice({speaker:'Little ghost',delivery:'sincere'},'This should be silent.',1000,20)");page.wait_for_timeout(200);assert page.evaluate('voiceMeters.length')==count
 print('PASS sarcastic and sincere audio generated at default gain; stop/mute',round(sarcastic,5),round(sincere,5),flush=True);page.close()
 page=setup({**base,'room':'shop','x':2.46,'z':-.25,'keeperQuietOpened':True});interact(page,'Talk to the little ghost');page.get_by_role('button',name="Do you think he'd like it in here?").click();walk(page,'3');assert page.locator('.dialogue-completed').inner_text().endswith('✓');s=state(page);assert s['keeperTopicsHeard']==[2];page.close()
 page=setup(s);interact(page,'Talk to the little ghost');assert page.locator('.dialogue-completed').inner_text().endswith('✓');page.get_by_role('button',name='Have you ever met the ghost back there?').click();walk(page,'2');assert page.locator('.dialogue-completed').count()==2;assert state(page)['keeperTopicsHeard']==[2,1];page.close();print('PASS branch completion checkmarks, reload, optional acoustics',flush=True)
 page=setup(dict(format=2,room='quay',x=-.4,z=2,face=0,yaw=0,entries=['arrival'],items=['keepsake'],rooms=['quay']));interact(page,'Greet the raccoon');page.locator('#responses button').first.click();page.get_by_role('button',name='Pocket the tideglass token').click();assert 'FOUND OBJECT' in page.locator('.item-received').inner_text();assert page.locator('#panel-heading').inner_text()=='Tideglass token';cv=page.locator('.item-stage canvas');angle=cv.get_attribute('data-angle');page.keyboard.press('d');assert cv.get_attribute('data-angle')!=angle;assert 'token' in state(page)['items'];page.keyboard.press('Space');assert not page.locator('#panel').is_visible();interact(page,'Greet the raccoon');assert 'polishing a bottle cap' in page.locator('#line').get_attribute('aria-label');print('PASS token acquisition panel, rotatable model, continue, no repeat award',flush=True);page.close()
 page=setup({**base,'x':15.12,'z':-6.3,'transmissionCaptured':False,'weatherCleared':False,'firstSignalEncounterComplete':False,'hasLeftSignalEncounterArea':False,'motion':'still'});target=page.locator('#deck-target');target.wait_for(state='visible');target.hover();assert page.evaluate("getComputedStyle(document.getElementById('deck-target')).boxShadow")!='none';assert 'chromatic-cursor.svg' in page.evaluate("getComputedStyle(document.getElementById('deck-target')).cursor");assert page.locator('#chromatic-trail').count()==1;page.evaluate("document.getElementById('frame').classList.remove('still')");page.mouse.move(80,100);page.mouse.move(180,100,steps=5);page.wait_for_timeout(60);assert page.evaluate("(()=>{const c=document.getElementById('chromatic-trail'),d=c.getContext('2d').getImageData(70,90,120,30).data;return d.some((v,i)=>i%4===3&&v>0)})()");page.wait_for_timeout(420);assert page.evaluate("(()=>{const c=document.getElementById('chromatic-trail'),d=c.getContext('2d').getImageData(70,90,120,30).data;return !d.some((v,i)=>i%4===3&&v>0)})()");page.evaluate("document.getElementById('frame').classList.add('still')");target.click();page.wait_for_timeout(600);assert page.locator('#panel-heading').inner_text()=='Frequency 404';page.close();print('PASS projected receiver hover and activation, cursor/trail layer installed',flush=True)
 assert not errors,errors;b.close()
