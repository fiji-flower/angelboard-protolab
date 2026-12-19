// Runtime smoke test of the UI wiring in a minimal mock DOM/canvas.
// This is not a browser visual test.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const P=require('./hoverboard-physics.js'),ids=new Map();
function Node(tag='DIV',dataset={}){this.tagName=tag;this.dataset=dataset;this.children=[];this.style={};this.events={};this.classList={add(){},remove(){}};this.attrs={};this.width=600;this.height=150;}
Node.prototype={append(...n){this.children.push(...n)},replaceChildren(...n){this.children=n},setAttribute(k,v){this.attrs[k]=v},addEventListener(k,v){this.events[k]=v},getBoundingClientRect(){return {width:900,height:500}},getContext(){return new Proxy({createLinearGradient(){return {addColorStop(){}}},createRadialGradient(){return {addColorStop(){}}}},{get(t,k){return k in t?t[k]:()=>{}},set(t,k,v){t[k]=v;return true}})},focus(){},setPointerCapture(){}};
const presets=['coast','surf','precision','trick'].map(k=>new Node('BUTTON',{preset:k})),touch=['a','w','s','d','f','g','hop','q','overhead','e'].map(k=>new Node('BUTTON',{key:k}));
const doc={getElementById(id){if(!ids.has(id))ids.set(id,new Node());return ids.get(id)},createElement(t){return new Node(t.toUpperCase())},createTextNode(s){return s},querySelectorAll(s){return s.includes('preset')?presets:touch}};
let next=null;const window={HoverboardPhysics:P,RooftopCourse:require('./rooftop-course.js'),events:{},addEventListener(k,v){this.events[k]=v}};
vm.runInNewContext(fs.readFileSync(__dirname+'/lab.js','utf8'),{window,document:doc,devicePixelRatio:1,performance,requestAnimationFrame(f){next=f},console,Math,Number,JSON,URL,Blob,setTimeout});
const evt=k=>({key:k,target:{tagName:'BODY'},preventDefault(){}});
window.events.keydown(evt('w'));for(let i=1;i<=110;i++){let f=next;assert.equal(typeof f,'function');f(i*16.67)}window.events.keyup(evt('w'));
assert.ok(parseFloat(ids.get('speed').textContent)>20,'UI driven speed');
window.events.keydown(evt('f'));for(let i=111;i<235;i++){let f=next;f(i*16.67)}window.events.keyup(evt('f'));assert.ok(parseInt(ids.get('score').textContent)>=150);
ids.get('camera').onclick();next(4000);ids.get('reset').onclick();next(4017);assert.ok(parseFloat(ids.get('speed').textContent)<1);
console.log('PASS — mock DOM UI wiring, frame loop, acceleration, flip score, survey camera, ride reset.');
let time=4017;
const frames=n=>{for(let i=0;i<n;i++){time+=16.67;next(time)}};
ids.get('roofStart').onclick();window.events.keydown(evt('w'));
let qStarted=-1;
for(let i=0;i<650;i++){
 frames(1);
 if(qStarted<0&&ids.get('liftCue').textContent.startsWith('Q NOW')){qStarted=i;window.events.keydown(evt('q'))}
 if(qStarted>=0&&i-qStarted===22)window.events.keyup(evt('q'));
 if(+ids.get('roofCount').textContent>=1){window.events.keydown(evt('s'));frames(90);assert.equal(ids.get('zone').textContent,'Rooftop deck');assert.ok(parseFloat(ids.get('speed').textContent)<1);break;}
}
assert.ok(qStarted>=0&&+ids.get('roofCount').textContent>=1,'roof via HUD cue');
ids.get('reset').onclick();window.events.keydown(evt('q'));let started=false;
for(let i=0;i<250;i++){
 frames(1);
 if(!started&&ids.get('haloCue').textContent.includes('HALO READY')){window.events.keydown(evt('Shift'));window.events.keydown(evt('F'));started=true}
 if(i===22)window.events.keyup(evt('q'));
}
assert.ok(started&&+ids.get('score').textContent===400,'keyboard halo via HUD cue');
ids.get('hillStart').onclick();frames(120);assert.ok(parseFloat(ids.get('speed').textContent)>10,'hill coasting through UI');
console.log('PASS — rooftop cue, Q hold and brake, Shift+F halo cue, downhill shortcut.');
ids.get('wallStart').onclick();window.events.keydown(evt('w'));window.events.keydown(evt('e'));let wallSeen=false,vaultSeen=false,flipSeen=false,braceSeen=false;
for(let i=0;i<660;i++){
 frames(1);
 if(!wallSeen&&ids.get('wallCue').textContent.startsWith('FIELD LATCHED')){wallSeen=true;window.events.keydown(evt('d'));}
 if(!vaultSeen&&parseFloat(ids.get('wallAngle').textContent)>=80){vaultSeen=true;window.events.keydown(evt('q'));window.events.keyup(evt('d'));window.events.keyup(evt('w'));}
 if(vaultSeen&&!flipSeen&&ids.get('state').textContent==='AIRBORNE'){flipSeen=true;window.events.keyup(evt('q'));window.events.keyup(evt('e'));window.events.keydown(evt('f'));}
 if(flipSeen&&!braceSeen&&ids.get('landCue').textContent.includes('LAND NOW')){braceSeen=true;window.events.keydown(evt(' '));}
 if(braceSeen&&ids.get('grade').textContent==='PERFECT')break;
}
assert.ok(wallSeen&&vaultSeen&&flipSeen&&braceSeen&&parseFloat(ids.get('wallBest').textContent)>=80,'wall via HUD, Q vault, F chain, timed brace');
assert.equal(ids.get('grade').textContent,'PERFECT');assert.equal(ids.get('retention').textContent,'100%');
ids.get('landingStart').onclick();window.events.keydown(evt('q'));let tapped=false;
for(let i=0;i<240;i++){
 frames(1);
 if(i===21)window.events.keyup(evt('q'));
 if(i===25)window.events.keydown(evt('f'));if(i===26)window.events.keyup(evt('f'));
 if(i===75)window.events.keydown(evt('g'));if(i===87)window.events.keyup(evt('g'));
 if(!tapped&&ids.get('landCue').textContent.includes('LAND NOW')){tapped=true;window.events.keydown(evt(' '));}
 if(+ids.get('precision').textContent>0)break;
}
assert.ok(tapped&&+ids.get('precision').textContent===1,'landing shortcut and HUD timing');
assert.equal(ids.get('grade').textContent,'PRECISION');assert.equal(ids.get('retention').textContent,'100%');
const html=fs.readFileSync(__dirname+'/lab.html','utf8');
for(const id of ['wallAngle','wallStart','wallCue','wallReserve','landingStart','landCue','grade','precision','retention','chain'])assert.ok(html.includes('id="'+id+'"'),id);
console.log('PASS — new wall and precision landing shortcuts, HUD feedback, keyboard vault and brace, required markup.');
