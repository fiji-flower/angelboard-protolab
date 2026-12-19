// Runtime smoke test of the UI wiring in a minimal mock DOM/canvas.
// This is not a browser visual test.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const P=require('./hoverboard-physics.js'),ids=new Map();
function Node(tag='DIV',dataset={}){this.tagName=tag;this.dataset=dataset;this.children=[];this.style={};this.events={};this.classList={add(){},remove(){}};this.attrs={};this.width=600;this.height=150;}
Node.prototype={append(...n){this.children.push(...n)},replaceChildren(...n){this.children=n},setAttribute(k,v){this.attrs[k]=v},addEventListener(k,v){this.events[k]=v},getBoundingClientRect(){return {width:900,height:500}},getContext(){return new Proxy({createLinearGradient(){return {addColorStop(){}}},createRadialGradient(){return {addColorStop(){}}}},{get(t,k){return k in t?t[k]:()=>{}},set(t,k,v){t[k]=v;return true}})},focus(){},setPointerCapture(){}};
const presets=['coast','surf','precision','trick'].map(k=>new Node('BUTTON',{preset:k})),touch=['a','w','s','d','f','g','hop','q','overhead','e','shift'].map(k=>new Node('BUTTON',{key:k}));
const doc={getElementById(id){if(!ids.has(id))ids.set(id,new Node());return ids.get(id)},createElement(t){return new Node(t.toUpperCase())},createTextNode(s){return s},querySelectorAll(s){return s.includes('preset')?presets:touch}};
let next=null;const window={NacreBoardFoundry:require('./nacre-board-foundry.js'),HoverboardPhysics:P,RooftopCourse:require('./rooftop-course.js'),events:{},addEventListener(k,v){this.events[k]=v}};
vm.runInNewContext(fs.readFileSync(__dirname+'/lab.js','utf8').replace('requestAnimationFrame(tick);\n})();','window.testState=()=>({state:s,cam,skin});requestAnimationFrame(tick);\n})();'),{window,document:doc,devicePixelRatio:1,performance,requestAnimationFrame(f){next=f},console,Math,Number,JSON,URL,Blob,setTimeout});
ids.get('boardChoice').value='stock-007';ids.get('boardChoice').events.change();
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
ids.get('cableStart').onclick();window.events.keydown(evt('w'));window.events.keydown(evt('e'));let railSeen=false,railVault=false,railFlip=false,railBrace=false;
for(let i=0;i<680;i++){
 frames(1);
 if(!railSeen&&ids.get('railCue').textContent.startsWith('RAIL LATCHED'))railSeen=true;
 if(railSeen&&!railVault&&parseFloat(ids.get('railDistance').textContent)>24){railVault=true;window.events.keydown(evt('q'));window.events.keyup(evt('w'));}
 if(railVault&&!railFlip&&ids.get('state').textContent==='AIRBORNE'){railFlip=true;window.events.keyup(evt('q'));window.events.keyup(evt('e'));window.events.keydown(evt('f'));}
 if(railFlip&&!railBrace&&ids.get('landCue').textContent.includes('LAND NOW')){railBrace=true;window.events.keydown(evt(' '));}
 if(railBrace&&ids.get('grade').textContent==='PERFECT')break;
}
assert.ok(railSeen&&railVault&&railFlip&&railBrace,'rail latch, vault and landing cue');
assert.equal(ids.get('grade').textContent,'PERFECT');assert.ok(parseFloat(ids.get('railDistance').textContent)>24);
ids.get('speedStart').onclick();window.events.keydown(evt('w'));frames(600);assert.ok(parseFloat(ids.get('speed').textContent)>110,'longline reaches full cruise');
for(const id of ['speedStart','ridgeStart','cableStart','promenadeStart','moonspireStart','lanternStart','balconyStart','freestyleStart','moonwallStart','railCue','flipCue','railRides','railDistance','shortcutCount'])assert.ok(html.includes('id="'+id+'"'),id);
console.log('PASS — rail UI route, Q vault, F combo, brace timing, acceleration shortcut, markup.');
ids.get('speedStart').onclick();window.events.keydown(evt('w'));frames(90);window.events.keyup(evt('w'));window.events.keydown(evt('s'));let reverseHeading=window.testState().cam.heading,reverseSeen=false,stopped=false;
for(let j=0;j<260;j++){
 frames(1);
 if(parseFloat(ids.get('speed').textContent)<.7)stopped=true;
 if(ids.get('gear').textContent==='R'&&ids.get('state').textContent==='REVERSE'){reverseSeen=true;break;}
}
assert.ok(reverseSeen&&stopped,'keyboard S brakes then reverse cue');
frames(80);assert.ok(Math.abs(window.testState().cam.heading-reverseHeading)<.001,'reverse preserves chase heading');assert.ok(parseFloat(ids.get('speed').textContent)>5&&parseFloat(ids.get('speed').textContent)<24);
window.events.keydown(evt('w'));frames(100);assert.notEqual(ids.get('gear').textContent,'R');assert.ok(parseFloat(ids.get('speed').textContent)<1,'W+S lock from reverse');
window.events.keyup(evt('s'));frames(80);assert.equal(ids.get('gear').textContent,'D');
ids.get('cinema').onclick();assert.equal(ids.get('cinema').textContent,'FX: Off');frames(10);ids.get('cinema').onclick();assert.equal(ids.get('cinema').textContent,'FX: On');
for(const id of ['gear','reverseCue','cinema','sound','fxIntensity','fxLength','fxSparks','fxCamera','fxVolume'])assert.ok(html.includes('id="'+id+'"'),id);
console.log('PASS — S reverse gear, braking dwell, W+S lock, forward gear, and cinematic toggle UI.');

ids.get('carveStart').onclick();window.events.keydown(evt('w'));frames(180);
assert.ok(ids.get('carveCue').textContent.includes('SLIDE READY'));
window.events.keydown(evt('Shift'));window.events.keydown(evt('D'));frames(45);
assert.ok(+ids.get('slideCount').textContent>=1&&parseFloat(ids.get('slideBest').textContent)>20);
window.events.keyup(evt('Shift'));window.events.keyup(evt('D'));window.events.keydown(evt('A'));frames(25);
assert.ok(+ids.get('counterCount').textContent>=1);
ids.get('reset').onclick();window.events.keydown(evt('f'));frames(2);window.events.keyup(evt('f'));
let earned=false;
for(let i=0;i<180;i++){frames(1);if(ids.get('buffCue').textContent.includes('+26% DRIVE')){earned=true;break;}}
assert.ok(earned&&+ids.get('buffCount').textContent===1,'actual UI clean flip reward');
window.events.keydown(evt('w'));frames(20);assert.ok(parseFloat(ids.get('speed').textContent)>1);
for(const id of ['carveStart','carveCue','slideCount','slideBest','slideExit','counterCount','buffCue','buffMeter','buffCount'])assert.ok(html.includes('id="'+id+'"'),id);
console.log('PASS — camera heading preserved, slide and countersteer HUD, earned clean flip buff, UI control and markup.');
ids.get('reversalStart').onclick();window.events.keydown(evt('w'));frames(180);
assert.ok(ids.get('spinCue').textContent.includes('READY'));
const dir0=window.testState().state.yaw;window.events.keydown(evt('x'));frames(2);window.events.keyup(evt('x'));let spinLock=false;
for(let i=0;i<140;i++){frames(1);if(!spinLock&&ids.get('spinCue').textContent.includes('LOCK NOW')){window.events.keydown(evt(' '));spinLock=true;}if(+ids.get('spinCount').textContent===1)break;}
assert.ok(spinLock&&+ids.get('spinPerfect').textContent===1&&Math.abs(window.testState().state.yaw-dir0)<.1&&parseFloat(ids.get('spinRetention').textContent)>97);
ids.get('flowStart').onclick();window.events.keydown(evt('w'));window.events.keydown(evt('e'));
for(let i=0;i<850;i++){frames(1);if(+ids.get('roofCount').textContent>=2)break;}
assert.ok(+ids.get('roofCount').textContent===2&&+ids.get('flowBest').textContent===5&&ids.get('flowLine').textContent.includes('Wall ride'));
for(const id of ['spinCue','spinMeter','spinCount','spinPerfect','spinRetention','flowStart','reversalStart','flowTitle','flowLine','flowTime','flowCount','flowBest','flowLinks'])assert.ok(html.includes('id="'+id+'"'),id);
console.log('PASS — keyboard ground spin, timing cue and perfect lock; five-stage uninterrupted flow and HUD.');

ids.get('reset').onclick();
const initial=window.testState().state;
for(const m of window.NacreBoardFoundry.models){
 ids.get('boardChoice').value=m.id;ids.get('boardChoice').events.change();
 assert.equal(window.testState().skin.boardId,m.id);assert.equal(window.testState().state,initial,'skin choice does not reset or replace physics state');
 frames(3);assert.ok(ids.get('boardMaterial').textContent.includes(m.name));
}
ids.get('skinglow').value='1.45';ids.get('skinglow').events.input();assert.equal(window.testState().skin.glow,1.45);
assert.equal(window.testState().state,initial);assert.ok(html.includes('id="skinImport"')&&html.includes('id="skinExport"')&&html.includes('id="boardChoice"'));
console.log('PASS — all five cosmetic boards selected/rendered, original 007 option, glow control, same physics state.');

// RC1B: direct keyboard event order (including taps between animation frames).
const tap=k=>{window.events.keydown(evt(k));window.events.keyup(evt(k));};
const prep=()=>{ids.get('reversalStart').onclick();window.events.keydown(evt('w'));frames(180);assert.ok(window.testState().state.telemetry.spinReady);};
for(const [dir,sign] of [['a',-1],['d',1]]){
 prep();tap(dir);frames(6);assert.ok(ids.get('spinCue').textContent.includes(sign<0?'LEFT':'RIGHT'));
 window.events.keydown(evt('z'));frames(2);window.events.keyup(evt('z'));
 assert.equal(window.testState().state.groundSpin.sign,sign,'released key selects reversal');
 const other=dir==='a'?'d':'a';tap(other);frames(6);assert.equal(window.testState().state.groundSpin.sign,sign,'active direction not changed by next selection');
 assert.ok(ids.get('spinCue').textContent.includes(sign<0?'LEFT':'RIGHT'));
}
for(const [first,second,sign] of [['a','d',1],['d','a',-1]]){
 prep();window.events.keydown(evt(first));window.events.keydown(evt(second));
 window.events.keydown({...evt(first),repeat:true}); // repeat of older key must not steal direction
 window.events.keydown(evt('z'));frames(2);
 assert.equal(window.testState().state.groundSpin.sign,sign,'both key order and autorepeat');
}
prep();tap('d');tap('a');window.events.keydown(evt('x'));frames(2);assert.equal(window.testState().state.groundSpin.sign,-1,'latest of two sub-frame taps selects 360');
prep();const touchA=touch.find(b=>b.dataset.key==='a'),pointer={pointerId:7,preventDefault(){}};
touchA.events.pointerdown(pointer);touchA.events.pointerup(pointer);window.events.keydown(evt('z'));frames(2);assert.equal(window.testState().state.groundSpin.sign,-1,'touch tap remembered');
prep();window.events.keydown(evt('a'));frames(10);window.events.keydown(evt('z'));frames(2);assert.equal(window.testState().state.groundSpin.sign,-1,'held steer left');
console.log('PASS — RC1B keyboard and touch memory, direction cue, rapid taps, both-key order, key repeat protection and active spin lock.');
