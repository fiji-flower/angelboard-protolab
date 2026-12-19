// Runtime smoke test of the UI wiring in a minimal mock DOM/canvas.
// This is not a browser visual test.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const P=require('./hoverboard-physics.js'),ids=new Map();
function Node(tag='DIV',dataset={}){this.tagName=tag;this.dataset=dataset;this.children=[];this.style={};this.events={};this.classList={add(){},remove(){}};this.attrs={};this.width=600;this.height=150;}
Node.prototype={append(...n){this.children.push(...n)},replaceChildren(...n){this.children=n},setAttribute(k,v){this.attrs[k]=v},addEventListener(k,v){this.events[k]=v},getBoundingClientRect(){return {width:900,height:500}},getContext(){return new Proxy({createLinearGradient(){return {addColorStop(){}}},createRadialGradient(){return {addColorStop(){}}}},{get(t,k){return k in t?t[k]:()=>{}},set(t,k,v){t[k]=v;return true}})},focus(){},setPointerCapture(){}};
const presets=['coast','surf','precision','trick'].map(k=>new Node('BUTTON',{preset:k})),touch=['a','w','s','d','f','g','hop','q','overhead'].map(k=>new Node('BUTTON',{key:k}));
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
