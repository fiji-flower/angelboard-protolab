"""Targeted gate exit / save integration test with inline source and in-memory save."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import re, os, time
root=Path(__file__).resolve().parent.parent
html=re.sub(r'<script src="[^"]+" defer></script>','',(root/'index.html').read_text());html=re.sub(r'<link[^>]+rel="stylesheet"[^>]*>','',html)
base=dict(format=2,room='quay',x=3.02,z=-10.09,face=0,yaw=0,entries=['arrival','signalDiscovery'],items=['keepsake','serviceKey'],rooms=['shop','quay'],best=3,keeperHintHeard=True,serviceGateUnlocked=True,signalIntroduced=True,receiverExamined=True,receiverInteractionUnlocked=True,receiverIntroPlayed=True,transmissionCaptured=True,weatherCleared=True,weatherClearedAt=int(time.time()*1000)-90000,firstSignalEncounterComplete=True,puddleDryStartedAt=0)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swshader']);errors=[]
 page=b.new_page(viewport={'width':800,'height':600});page.set_default_timeout(5000);page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content(html,wait_until='domcontentloaded');page.add_style_tag(content=(root/'disc.css').read_text());page.evaluate('''s=>{const m=new Map();Object.defineProperty(window,'localStorage',{value:{getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v)}});localStorage.setItem('angelmech.fiji.disc01.preferences',JSON.stringify({motion:'still',resolution:320,audioEnabled:false}));localStorage.setItem('angelmech.fiji.disc01.card',JSON.stringify(s));}''',base)
 for f in ['data/disc.js','data/quiet-after.js','expansion.js','engine.js','models.js','environments.js','memory.js','sound.js','keeper.js','explorer.js','fieldmap.js','interface.js']:page.add_script_tag(content=(root/f).read_text())
 page.locator('#load-game').click();page.wait_for_timeout(600)
 state=lambda:page.evaluate("JSON.parse(localStorage.getItem('angelmech.fiji.disc01.card'))")
 assert state()['puddleDryStartedAt']==0
 assert page.evaluate('TuesdayExpansion.wetness(TuesdayMemory.readCard())')==1
 page.keyboard.down('a');page.wait_for_timeout(1400);page.keyboard.up('a');page.wait_for_timeout(450)
 s=state();assert s['x']<=2.83,s;assert s['puddleDryStartedAt']>0,s
 assert page.evaluate('TuesdayExpansion.wetness(TuesdayMemory.readCard())')<1
 assert not errors,errors
 print('PASS actual browser exit through gate triggers persistent puddle drying; no premature fading',flush=True)
 b.close()
