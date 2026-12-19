// Native renderer + actual RC1B engine and explorer adapter. No browser needed.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const dir=path.resolve(__dirname,'..'),src=f=>fs.readFileSync(path.join(dir,f),'utf8');
const {createCanvas,Image}=require('@napi-rs/canvas');global.window=global;global.Image=Image;global.innerWidth=1280;
const store={};global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v};
global.document={createElement:()=>createCanvas(256,128),addEventListener(){},hidden:false};global.addEventListener=()=>{};global.matchMedia=()=>({matches:false});global.ResizeObserver=class{observe(){}};
let next;global.requestAnimationFrame=f=>{next=f;return 1;};global.cancelAnimationFrame=()=>{};
for(const f of ['data/disc.js','coast-geometry.js','expansion.js','engine.js','models.js','environments.js','jelly.js'])vm.runInThisContext(src(f),{filename:f});
global.HoverboardPhysics=require('../mobility/hoverboard-physics.js');global.RooftopCourse=require('../mobility/rooftop-course.js');global.NacreBoardFoundry=require('../mobility/nacre-board-foundry.js');global.HoverboardAudio=require('../mobility/cinematic-audio.js');
for(const f of ['mobility/integration.js','memory.js','explorer.js'])vm.runInThisContext(src(f),{filename:f});
const G=Tuesday3D,M=TuesdayMemory,B=TuesdayMobility,C=RooftopCourse,P=HoverboardPhysics;
const walk=(x,z,s)=>TuesdayExpansion.walkable(x,z,s)&&!TuesdayDisc.rooms.quay.walls.some(([a,b,c,d])=>x>a-.13&&x<b+.13&&z>c-.13&&z<d+.13);
const indoor=(x,z)=>TuesdayCoast.interiorWalk(x,z)&&!TuesdayCoast.walls.some(([a,b,c,d])=>x>a-.13&&x<b+.13&&z>c-.13&&z<d+.13);
const raw=M.fresh();raw.credits=83;raw.best=3;raw.entries.push('photo');raw.items.push('serviceKey');raw.cg001.stage='complete';raw.coonglove.accessUnlocked=true;
for(const m of B.mounts){assert(indoor(...m.approach.slice(0,2)));const a=TuesdayDisc.rooms.coonglove.objects.find(o=>o.id===m.anchor);assert(Math.hypot(a.x-m.approach[0],a.z-m.approach[1])<=a.reach);assert(m.y-.48*1.65>1.4);}
assert(walk(B.dock.x,B.dock.z,raw),'new launch marker is on dry accessible ground');assert(!B.available(raw,B.dock.id));
M.save(raw);let s=M.readCard();assert.equal(s.credits,83);assert.equal(s.best,3);assert(s.items.includes('serviceKey')&&s.entries.includes('photo')&&s.coonglove.firstVisitComplete);assert.equal(s.mobility.board,'');
assert(B.select(s,'moonmilk'));assert(B.available(s,B.dock.id));M.save(s);s=M.readCard();assert.equal(s.mobility.board,'moonmilk');assert.equal(s.mobility.route,'freestyle');assert(s.coonglove.firstVisitComplete);
console.log('PASS both real workstation approaches, dry dock, story flags and memory migration/selection');
function check(n){assert(n.p.every(Number.isFinite)&&n.r.every(Number.isFinite)&&n.s.every(Number.isFinite));if(n.vertices)for(const v of n.vertices)assert.equal(v.length,3),assert(v.every(Number.isFinite));for(const c of n.children)check(c);}
const mounts=G.group();B.makeMounts(G,mounts,true)(1.2,false,s);check(mounts);assert.equal(mounts.children.length,2);
const course=G.group();B.buildCourse(G,course);check(course);console.log('PASS original mesh props, matching suspension hardware and actual native course geometry');
function newRide(id,route){const s=M.fresh();B.select(s,id);s.room='freeride';s.mobility.route=route;const root=G.group(),r=B.create(G,root,s);return {s,r,root};}
function step(r,keys,seconds){for(let j=0;j<Math.round(seconds*120);j++)r.step(1/120,new Set(keys),()=>true,true,null);}
for(const id of ['moonmilk','thornscript']){
 const {r,s}=newRide(id,'reversal');step(r,['w'],3);
 step(r,['w','a'],.10);step(r,['w'],.2);step(r,['z'],1/120);assert.equal(r.status().sim.groundSpin.sign,-1);
 for(let i=0;i<160&&r.status().sim.groundSpin;i++)step(r,r.status().sim.telemetry.spinLockReady?[' ']:[],1/120);
 assert(r.status().sim.spinCount===1&&r.status().sim.spinRetention>.96);
 r.reset('reversal');step(r,['w'],3);r.remember('d');step(r,['x'],1/120);assert.equal(r.status().sim.groundSpin.sign,1);
 assert(Number.isFinite(s.x)&&Number.isFinite(s.z));assert.equal(r.status().params.flipTime,P.defaults.flipTime);
 const a=newRide(id,'freestyle');step(a.r,['w'],1.8);step(a.r,['q'],.34);assert(a.r.status().sim.airborne);step(a.r,['f'],.01);step(a.r,[],5);assert(a.r.status().sim.landed>0||a.r.status().sim.rough>0);
 const flow=newRide(id,'flow');step(flow.r,['w','e'],14);const sim=flow.r.status().sim;console.log(id,'flow tags',sim.flowBest,'roof landings',sim.roofLandings,'rail rides',sim.railRides);assert(sim.wallRides>=1&&sim.railRides>=1&&sim.roofLandings>=1);
 console.log('PASS',id,'direction memory, spin retention, aerial control, wall → rail → rooftop');
}
assert(B.params('moonmilk').boostSpeed>B.params('thornscript').boostSpeed);assert(B.params('thornscript').railReach>B.params('moonmilk').railReach);assert.deepEqual(P.defaults,{...P.defaults});assert.equal(P.defaults.boostSpeed,7.8);

// Explorer's real input route, collision, return to walking, pause and save.
let lastRender=null,info=null,near=[];
G.renderer=()=>({mode:'WebGL',setRoot(r){lastRender=r;},draw(){}});
const canvas={clientWidth:1000,clientHeight:630,width:480,height:320,dataset:{},addEventListener(){},setPointerCapture(){}};
const ex=TuesdayExplorer.create(canvas,{near:v=>near=v,moved(){},covered:()=>false,signal(){},ride:v=>info=v});
ex.preferences({motion:'full',resolution:480,sensitivity:1,audioEnabled:false,volume:0});ex.setActive(true);ex.setBlocked(false);
let now=1000;const frames=(n=1)=>{for(let i=0;i<n;i++){now+=33;next(now);}};
const character=M.fresh();character.cg001.stage='complete';character.coonglove.accessUnlocked=true;B.select(character,'thornscript');Object.assign(character,{room:'coonglove',x:69.28,z:21.56,yaw:-Math.PI/2,face:-Math.PI/2});ex.setRoom(character);
assert(near.some(o=>o.id==='mobThornscript'));assert(!ex.isRiding());assert(lastRender.children.length>0);
Object.assign(character,{room:'freeride',mobility:{...character.mobility,route:'reversal'}});ex.setRoom(character);assert(ex.isRiding());assert.equal(info.profile.id,'thornscript');ex.key('w',true);frames(100);assert(ex.rideStatus().sim.speed>15);
ex.key('a',true);frames(5);ex.key('a',false);frames(7);ex.key('z',true);frames(2);ex.key('z',false);assert.equal(ex.rideStatus().sim.groundSpin.sign,-1);
const t=ex.rideStatus().sim.time;ex.setBlocked(true);frames(10);assert.equal(ex.rideStatus().sim.time,t);ex.setBlocked(false);
M.save(character);const restored=M.readCard();assert.equal(restored.room,'freeride');assert.equal(restored.mobility.board,'thornscript');assert.equal(restored.x,B.pad('thornscript','reversal')[0]);assert.equal(restored.z,B.pad('thornscript','reversal')[1]);
Object.assign(character,{room:'quay',x:46.5,z:13.7,yaw:-Math.PI/2,face:-Math.PI/2});ex.setRoom(character);assert(!ex.isRiding());assert(ex.startQuayRide());ex.key('w',true);frames(250);assert(walk(character.x,character.z,character));assert(character.x<=51.35);assert(ex.endQuayRide());assert(!ex.isRiding());assert.equal(info,null);assert(walk(character.x,character.z,character));
console.log('PASS actual explorer board prompts, mounting, keyboard reversals, paused simulation, safe ride-slot recovery, quay collision and dismount');
