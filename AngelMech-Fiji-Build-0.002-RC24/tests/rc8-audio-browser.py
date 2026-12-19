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
  page.set_content(html,wait_until='domcontentloaded');page.add_style_tag(content=(root/'disc.css').read_text());page.evaluate('''()=>{const connect=AudioNode.prototype.connect;AudioNode.prototype.connect=function(dest,...args){if(dest instanceof AudioDestinationNode){window.meter=this.context.createAnalyser();window.meter.fftSize=1024;connect.call(this,window.meter);}return connect.call(this,dest,...args);};}''');page.evaluate('''s=>{const m=new Map();Object.defineProperty(window,'localStorage',{value:{getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v)}});localStorage.setItem('angelmech.fiji.disc01.preferences',JSON.stringify({motion:'still',resolution:320,music:0,environment:0}));localStorage.setItem('angelmech.fiji.disc01.card',JSON.stringify(s));}''',s)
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
 page=load(dict(base,best=3,keeperHintHeard=True))
 page.wait_for_timeout(1000)
 assert page.evaluate('''()=>{const S=TuesdaySound;return S.voiceStyle('Fiji')==='chatter'&&S.voiceStyle('Little ghost')==='petal'&&S.voiceStyle('Little ghost',{stress:true})==='signal'&&S.voiceStyle('???')==='glitch'&&S.voiceStyle('Nullo',{wonder:true})==='glass'&&S.voiceStyle('Coastal Alley',{object:'raccoon'})==='bubble';}''')
 print('PASS character and emotional texture routing',flush=True)
 # Preview each sound texture via live Settings controls.
 page.keyboard.press('Escape');page.get_by_role('button',name='Settings',exact=True).click()
 page.evaluate("""()=>{window.peak=0;window.sample=setInterval(()=>{const x=new Float32Array(meter.fftSize);meter.getFloatTimeDomainData(x);window.peak=Math.max(window.peak,...x.map(Math.abs));},10);}""")
 for style in ['glitch','petal','chatter','signal','bubble','glass']:
  page.locator('#opt-dialogueStyle').select_option(style);page.evaluate('peak=0');page.get_by_role('button',name='Preview dialogue sound').click();page.wait_for_timeout(800);peak=page.evaluate('peak');assert peak>.015,(style,peak);assert 'Preview sent' in page.locator('#audio-preview-status').inner_text();print('PASS',style,'preview peak',round(peak,4),flush=True)
 page.locator('#opt-dialogueVolume').fill('0');page.get_by_role('button',name='Preview dialogue sound').click();assert 'zero' in page.locator('#audio-preview-status').inner_text();page.locator('#opt-dialogueVolume').fill('0.85')
 page.locator('#opt-sound').click();page.wait_for_timeout(150);assert page.locator('#opt-sound').inner_text()=='Sound off';assert not page.evaluate("JSON.parse(localStorage.getItem('angelmech.fiji.disc01.preferences')).audioEnabled")
 print('PASS Settings sound texture previews, master audio toggle, saved mute',flush=True);page.close()
 for i,(x,z,yaw) in enumerate([(2.46,-.25,0)]):
  page=load(dict(base,x=x,z=z,yaw=yaw,best=3,keeperHintHeard=True));page.wait_for_timeout(1000);page.evaluate('''()=>{window.peak=0;setInterval(()=>{const x=new Float32Array(meter.fftSize);meter.getFloatTimeDomainData(x);window.peak=Math.max(window.peak,...x.map(Math.abs));},10);}''');interact(page,'little ghost');page.wait_for_timeout(650);assert page.locator('#speech').is_visible();peak=page.evaluate('peak');assert peak>.015,peak;print('PASS Keeper dialogue audio peak',round(peak,4),flush=True);page.close()
 for label,sv,name in [('Raccoon',dict(base,room='quay',x=-1.65,z=3.15),'raccoon'),('Signal ghost',dict(base,room='quay',x=15.12,z=-6.25,best=3,keeperHintHeard=True,serviceGateUnlocked=True,items=['keepsake','serviceKey']),'Signal ghost')]:
  page=load(sv);page.wait_for_timeout(700);page.evaluate("""()=>{window.peak=0;setInterval(()=>{const x=new Float32Array(meter.fftSize);meter.getFloatTimeDomainData(x);window.peak=Math.max(window.peak,...x.map(Math.abs));},10);}""");interact(page,name);page.wait_for_timeout(700);assert page.locator('#speech').is_visible();peak=page.evaluate('peak');assert peak>.10,(label,peak);print('PASS',label,'dialogue peak',round(peak,4),flush=True);page.close()
 assert not errors,errors;print('PASS no uncaught audio errors',flush=True);b.close()
