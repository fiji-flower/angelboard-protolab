from playwright.sync_api import sync_playwright
from pathlib import Path
import re,os
root=Path(__file__).resolve().parent.parent
html=re.sub(r'<script src="[^"]+" defer></script>','',(root/'index.html').read_text());html=re.sub(r'<link[^>]+rel="stylesheet"[^>]*>','',html)
base=dict(format=2,room='quay',x=15.12,z=-6.3,face=0,yaw=0,entries=['arrival'],items=['keepsake','serviceKey'],rooms=['shop','quay'],best=3,keeperHintHeard=True,serviceGateUnlocked=True,signalIntroduced=True,receiverExamined=True,receiverInteractionUnlocked=True,receiverIntroPlayed=True,transmissionCaptured=True,weatherCleared=True)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swshader']); errors=[]
 def load(s,still=True,software=False):
  page=b.new_page(viewport={'width':1000,'height':700});page.set_default_timeout(5000);page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content(html,wait_until='domcontentloaded');page.add_style_tag(content=(root/'disc.css').read_text());page.evaluate('''args=>{const m=new Map();Object.defineProperty(window,'localStorage',{value:{getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v)}});localStorage.setItem('angelmech.fiji.disc01.preferences',JSON.stringify({motion:args.still?'still':'full',resolution:320}));localStorage.setItem('angelmech.fiji.disc01.card',JSON.stringify(args.s));if(args.software){const c=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return t.includes('webgl')?null:c.call(this,t,...a)}}}''',dict(s=s,still=still,software=software))
  for f in ['data/disc.js','data/quiet-after.js','expansion.js','engine.js','models.js','environments.js','memory.js','sound.js','keeper.js','explorer.js','fieldmap.js','interface.js']:page.add_script_tag(content=(root/f).read_text())
  page.locator('#load-game').click();page.wait_for_timeout(300);return page
 def interact(page,name):
  for _ in range(10):
   if name in page.locator('#interact').inner_text():break
   page.keyboard.press('q')
  assert name in page.locator('#interact').inner_text();page.locator('#interact').click()
 for sw in [False,True]:
  page=load(base,software=sw);interact(page,'Talk to the Signal ghost');page.wait_for_timeout(450);mode=page.locator('#world').get_attribute('data-renderer');page.screenshot(path='/tmp/rc9-optical-'+('software' if sw else 'default')+'.png');print('OPTICAL renderer:',mode,flush=True)
  assert page.locator('#line').inner_text()=='WAIT WAIT WAIT.';page.close()
 # Full-motion typewriter, verify final line text and next line; capture camera poses by actual screenshots.
 page=load(base,still=False);interact(page,'Talk to the Signal ghost');page.wait_for_timeout(700);assert page.locator('#line').inner_text()=='WAIT WAIT WAIT.';page.locator('#responses button').first.click();page.wait_for_timeout(700);assert page.locator('#line').inner_text()=='I see it.';page.close();print('PASS typewriter completes text, no stale line after advancing',flush=True)
 for x,z in [(2.6,-10.09),(4.4,-10.09),(6.4,-10.09),(11.5,-10.09),(15.15,-10.09),(15.15,-6.3)]:
  s=dict(base,x=x,z=z,transmissionCaptured=False,weatherCleared=False);page=load(s);page.screenshot(path=f'/tmp/rc9-alley-{x}-{z}.png');page.close()
 assert not errors,errors;print('PASS optical and six alley camera screenshots, no uncaught JS errors',flush=True);b.close()
