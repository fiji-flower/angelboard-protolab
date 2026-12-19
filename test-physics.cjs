const assert=require('node:assert/strict'),P=require('./hoverboard-physics.js');
const p={...P.defaults},step=(s,input,duration,params=p,t=P.flat)=>{for(let n=0;n<Math.round(duration*120);n++)P.advance(s,input,1/120,params,t);return s};
let s=P.createState(p);step(s,{},3);assert.ok(Math.abs(s.y-p.hoverHeight)<.01,'steady hover');
step(s,{w:true},3);const speed=s.speed;assert.ok(speed>12,'propulsion');step(s,{},1);assert.ok(s.speed>speed*.7&&s.speed<speed,'inertia decays');const begin=s.speed;let stopped=false;for(let n=0;n<240;n++){P.advance(s,{s:true},1/120,p,P.flat);if(s.speed<.15){stopped=true;break;}}assert.ok(stopped&&!s.reverse,'S brakes to stop before reverse');
let a=P.createState(p),b=P.createState(p);step(a,{w:true},3);step(b,{w:true},3);step(a,{s:true},.5);step(b,{w:true,s:true},.5);assert.ok(b.speed<a.speed,'polarity lock stronger');
let c=P.createState(p);step(c,{w:true},2);step(c,{w:true,d:true},.7);assert.ok(c.yaw>.4&&c.x>0,'right turn');
let t=P.createState(p);step(t,{f:true},.03);assert.ok(t.airborne&&t.flip.name==='Kickflip');step(t,{g:true},.35);step(t,{},2);assert.ok(t.landed===1&&t.score>=210,'flip + grab landing');
let back=P.createState(p);step(back,{s:true,f:true},.03);assert.equal(back.flip.name,'Backflip');step(back,{},2);assert.equal(back.landed,1);
let rough=P.createState(p);step(rough,{f:true},.03,{...p,hopSpeed:4,flipTime:1.1});step(rough,{},2,{...p,hopSpeed:4,flipTime:1.1});assert.equal(rough.rough,1);
for(const [key,params] of Object.entries(P.presets)){
 let r=P.createState(params);for(let i=0;i<2000;i++){let input={w:i%350<230,d:i%250<55,a:i%250>200,s:i%350>=280,f:i%350===100,g:i%350>120&&i%350<160};P.advance(r,input,1/120,params,P.flat);assert.ok([r.x,r.y,r.z,r.vx,r.vy,r.vz,r.speed].every(Number.isFinite),key+' finite');}assert.ok(r.y>=.14);
}
console.log('PASS — hover equilibrium, acceleration, inertial coast, braking, polarity lock, turning, trick combinations, rough touchdown, all four presets finite.');
console.log('Coast baseline after 3 s W:',speed.toFixed(2),'m/s. After 1 s coast:',begin.toFixed(2),'m/s. Clean combo:',t.lastTrick,t.score,'points.');
const Course=require('./rooftop-course.js');
function roofRun(z){
 let r=P.createState(p,{z}),boostAt=-1,peak=0,corner=false;
 for(let n=0;n<1500;n++){
  if(boostAt<0&&r.telemetry.cornerReady)boostAt=r.time;
  const input=r.roofLandings?{w:true,s:true}:{w:true,q:boostAt>=0&&r.time-boostAt<.34};
  P.advance(r,input,1/120,p,Course.terrain);peak=Math.max(peak,r.y);
  corner ||= r.events.some(e=>e.type==='boost'&&e.corner);
  if(r.roofLandings&&r.speed<.2)break;
 }
 assert.ok(corner&&r.roofLandings===1&&r.onRoof&&r.speed<.2,'corner boost and rooftop emergency brake');
 console.log('Roof route from z='+z+': peak '+peak.toFixed(2)+' m; stopped on rooftop at z='+r.z.toFixed(2));
}
roofRun(-28);roofRun(0);
let wall=P.createState(p,{z:33});wall.vz=12;step(wall,{w:true},1,p,Course.terrain);
assert.ok(wall.z<36&&wall.y<2&&!wall.roofLandings,'force cannot phase through roof wall');
let ridge=P.createState(p,{x:-36,z:18,y:Course.terrain(-36,18).height+p.hoverHeight}),plain=P.createState(p);
step(ridge,{},2,p,Course.terrain);step(plain,{},2);
assert.ok(ridge.speed>4&&plain.speed<.01,'hill accelerates coasting rider');
console.log('Downhill coast after 2s: '+ridge.speed.toFixed(2)+' m/s; flat: '+plain.speed.toFixed(2)+' m/s.');
let fast=P.createState(p);step(fast,{w:true},10);assert.ok(fast.speed>30,'higher sustained target speed');console.log('Flat sustained speed at 10s: '+(fast.speed*3.6).toFixed(1)+' km/h.');
let h=P.createState(p);step(h,{overhead:true},.02);assert.ok(!h.overhead&&h.overheadDeniedAt>0,'no grounded halo');step(h,{q:true},.29);assert.ok(h.telemetry.overheadReady&&h.qUsed,'held Q provides halo clearance');
step(h,{q:true,overhead:true},.1);assert.ok(h.overhead&&h.overhead.progress>0,'halo started');
const firstBoost=h.lastBoostAt;step(h,{},.08);step(h,{q:true},.03);assert.equal(h.lastBoostAt,firstBoost,'no second boost in same flight');
step(h,{},3);assert.ok(h.landed===1&&h.score===400&&!h.qUsed,'halo landing and Q recharge');
step(h,{q:true},.02);assert.ok(h.qUsed&&h.lastBoostAt>firstBoost,'boost after recharge');
console.log('PASS — corner timing, rooftop landing and stopping, solid roof boundary, downhill gravity, high speed, halo clearance and recharge.');
const wallInput={w:true,e:true};
function wallTrial(mode,params=p){
 const s=P.createState(params,{...Course.wallStart,y:params.hoverHeight});let entered=0,exit=null,land=null,braced=false,max=0,startedFlip=false;
 for(let n=0;n<1800;n++){
  const input={w:!exit,e:mode!=='none'&&!exit,d:!!s.wall&&!exit};
  if(mode==='vault'&&s.wall&&s.wallBestAngle>=80)input.q=true;
  if(mode==='release'&&s.wall&&s.wallBestAngle>=45)input.e=false;
  if(mode==='brake'&&s.wall){input.s=true;input.w=false;}
  if(exit&&mode==='vault'&&s.airborne&&!startedFlip){input.f=true;startedFlip=true;}
  if(exit&&s.telemetry.landingReady&&!braced){input.hop=true;braced=true;}
  P.advance(s,input,1/120,params,Course.terrain);
  for(const ev of s.events){if(ev.type==='wall-enter')entered++;if(ev.type==='wall-exit')exit=ev;if(ev.type==='landing'&&exit)land=ev;}
  max=Math.max(max,s.wallBestAngle);
  assert.ok([s.x,s.y,s.z,s.vx,s.vy,s.vz,s.speed,s.wallCharge].every(Number.isFinite));
  assert.ok(s.y>=.14&&s.wallCharge>=0&&s.wallCharge<=1);
  if(land||mode==='none'&&s.z>90)break;
 }
 return {s,entered,exit,land,max};
}
let no=wallTrial('none');assert.ok(!no.entered&&no.s.x<43,'no latch, no crossing curved bank');
let full=wallTrial('end');assert.ok(full.entered===1&&full.max>89&&full.exit.reason==='Facade end','full vertical facade');
let vault=wallTrial('vault');assert.ok(vault.entered===1&&vault.exit.pop&&vault.land.clean&&vault.land.tricks.includes('Kickflip'),'Q wall vault to clean trick chain');
let release=wallTrial('release');assert.equal(release.exit.reason,'Field released');
let brakeWall=wallTrial('brake');assert.equal(brakeWall.exit.reason,'Low momentum');
let drained=wallTrial('end',{...p,wallHoldTime:.8});assert.equal(drained.exit.reason,'Field depleted');
let overloaded=wallTrial('end',{...p,wallFieldG:1});assert.equal(overloaded.exit.reason,'Field overload');
console.log('PASS — intentional latch, 90-degree ride, release, Q vault into flip, braking, field depletion and overload.');
console.log('Full wall angle',full.max.toFixed(1),'distance',full.exit.distance.toFixed(2),'m; vault chain',vault.land.tricks.join(' + '));

function precisionRun(brace,chain=true){
 let r=P.createState(p,Course.landingStart);r.vz=12;r.speed=12;let flips=0,lastF=false,braced=false,landing=null;
 for(let n=0;n<650;n++){
  const f=chain&&!lastF&&r.airborne&&r.airTime>.1&&(!r.flip||r.flip.progress>=1)&&flips<2;if(f)flips++;lastF=f;
  const b=brace&&r.telemetry.landingReady&&!braced;if(b)braced=true;
  P.advance(r,{q:n<41,f,a:f&&flips===2,g:chain&&r.airTime>.95&&r.airTime<1.2,hop:b},1/120,p,Course.terrain);
  if(r.events.some(e=>e.type==='landing')){landing=r.events.find(e=>e.type==='landing');break;}
 }
 return {r,landing};
}
let perfect=precisionRun(true),untimed=precisionRun(false);
assert.equal(perfect.r.buffPower,p.perfectBuffPower);assert.ok(perfect.r.buffUntil-perfect.r.time>=p.trickBuffTime*1.25-.02);assert.equal(perfect.landing.grade,'PRECISION');assert.equal(perfect.landing.retention,1);assert.equal(perfect.landing.chain,3);assert.ok(perfect.landing.points>untimed.landing.points);
assert.ok(untimed.landing.retention<1&&untimed.landing.grade==='CLEAN');
assert.ok(perfect.r.speed>untimed.r.speed&&perfect.r.precisionLandings===1);
console.log('PASS — 3 distinct chained tricks, timed landing target, score multiplier and 100% momentum retention.');
console.log('Precision combo:',perfect.landing.tricks.join(' + '),perfect.landing.points,'points; untimed',untimed.landing.retention*100+'% retention.');
assert.ok(Course.area>=108*252*3,'three times previous footprint');
const start4=k=>{let a=Course.starts[k];return P.createState(p,{...a,y:(a.y??Course.terrain(a.x,a.z).height)+p.hoverHeight});};
function railTrial(k,mode='end'){
 let r=start4(k),entered=false,exit=null,land=null,braced=false,flipped=false,held=true;
 for(let n=0;n<2400;n++){
  let input={w:!exit,e:mode!=='none'&&held};
  if(mode==='vault'&&r.rail&&r.rail.distance>22){input.q=true;held=false;input.e=true;}
  if(mode==='release'&&r.rail&&r.rail.distance>17){input.e=false;held=false;}
  if(mode==='brake'&&r.rail&&r.rail.distance>14){input.s=true;input.w=false;}
  if(exit&&mode==='vault'&&r.airborne&&!flipped){input.f=true;flipped=true;}
  if(exit&&r.telemetry.landingReady&&!braced){input.hop=true;braced=true;}
  P.advance(r,input,1/120,p,Course.terrain);
  for(const e of r.events){if(e.type==='rail-enter')entered=true;if(e.type==='rail-exit')exit=e;if(e.type==='landing'&&exit)land=e;}
  assert.ok([r.x,r.y,r.z,r.speed,r.vx,r.vy,r.vz].every(Number.isFinite));
  if(land||exit&&mode==='end'||mode==='none'&&r.z>165||r.z>300)break;
 }
 return {r,entered,exit,land};
}
for(const k of ['cable','promenade','balcony','seam']){
 let x=railTrial(k);assert.ok(x.entered&&x.exit?.reason==='Rail end'&&x.exit.distance>40,k+' full rail traversed');
 console.log(k,'full grind:',x.exit.distance.toFixed(1),'m');
 if(k==='seam')assert.ok(x.r.shortcuts.includes('bridge'),'rail discovers hidden roof passage');
}
assert.ok(!railTrial('cable','none').entered,'no accidental rail capture');
let rv=railTrial('cable','vault');assert.ok(rv.entered&&rv.exit?.pop&&rv.land?.clean&&rv.land.tricks.some(a=>a.startsWith('Grind')),'rail vault plus aerial trick landing');
assert.equal(railTrial('cable','release').exit.reason,'Latch released');
assert.equal(railTrial('cable','brake').exit.reason,'Low momentum');
console.log('PASS — four rails, deliberate capture, full grind, vault, release, brake, discovery.');
function roofTrial4(k){
 let r=start4(k),q=-100;
 for(let n=0;n<2400;n++){
  if(q<0&&r.telemetry.cornerReady)q=r.time;
  P.advance(r,{w:true,q:r.time-q>=0&&r.time-q<.34,s:r.roofLandings>0},1/120,p,Course.terrain);
  if(r.roofLandings&&r.speed<.2||r.z>305)break;
 }
 assert.ok(r.roofLandings>0&&r.onRoof&&r.speed<.2,k+' roof landing and stop');
 console.log(k,'roof stopped at',r.z.toFixed(1),'m');
}
roofTrial4('moonspire');roofTrial4('lantern');
let long=start4('speed');step(long,{w:true},12,p,Course.terrain);assert.ok(long.speed>30&&long.z<300,'long acceleration route');
let ridge4=start4('ridge');step(ridge4,{},5,p,Course.terrain);assert.ok(ridge4.speed>8,'long slope gravity');
let pass=P.createState(p,{x:62,z:195,y:8.2+p.hoverHeight,yaw:-Math.PI/2});step(pass,{w:true},2,p,Course.terrain);assert.ok(pass.shortcuts.includes('annex-pass'),'second shortcut physically traversed');
console.log('PASS — expanded area, both new roofs, long acceleration, coasting downhill, two discoverable shortcuts.');
// HBL-005: reverse is only a ground-traction mode after a real stationary dwell.
let rev=P.createState(p),rEvent=0,stopTime=null,reverseTime=null,stopZ=null;
step(rev,{w:true},3);
for(let j=0;j<600;j++){P.advance(rev,{s:true},1/120,p,P.flat);
 if(stopTime===null&&rev.speed<=p.reverseStopSpeed){stopTime=rev.time;stopZ=rev.z;}
 if(rev.events.some(e=>e.type==='reverse-engage')){rEvent++;reverseTime=rev.time;assert.ok(stopTime!==null&&reverseTime-stopTime>=p.reverseDelay-.025);}
}
assert.equal(rEvent,1);assert.ok(rev.reverse&&rev.forwardSpeed< -3&&rev.z<stopZ-5&&rev.speed<=p.reverseSpeed+.01,'reverse capped and actual backward motion');
console.log('Reverse after stop delay',(reverseTime-stopTime).toFixed(3),'s; sustained reverse:',(rev.speed*3.6).toFixed(1),'km/h.');
step(rev,{w:true},2);assert.ok(!rev.reverse&&rev.forwardSpeed>1,'W brakes reverse then drives forward');
step(rev,{w:true,s:true},4);assert.ok(rev.speed<.01&&!rev.reverse,'polarity lock never reverses');
step(rev,{s:true},.04);assert.ok(!rev.reverse&&rev.speed<.01,'short reverse dwell not sufficient');
step(rev,{},.3);assert.equal(rev.reverseHold,0,'released S cancels dwell');
step(rev,{s:true},1.5);assert.ok(rev.reverse&&rev.forwardSpeed< -2,'reverse from stationary');
const yaw=rev.yaw;step(rev,{s:true,d:true},.25);assert.ok(rev.yaw<yaw,'reverse steering behaves as backing up');
step(rev,{q:true,s:true},.05);assert.ok(!rev.reverse&&rev.airborne,'Q launch never applies reverse traction in air');
console.log('PASS — reverse dwell, capped speed, forward transition, stationary W+S lock, reverse steering and airborne exclusion.');
// HBL-006: deliberate carving, automatic magnetic guidance, and earned thrust.
let slide=P.createState(p);step(slide,{w:true},3);const entry=slide.speed;
step(slide,{w:true,shift:true,d:true},.8);
assert.ok(slide.slideCount===1&&slide.slidePhase==='Powerslide'&&Math.abs(slide.slip)>.4&&Math.abs(slide.slip)<p.driftMaxAngle+.1&&slide.speed>entry*.75);
let initialSlip=Math.abs(slide.slip);step(slide,{w:true,a:true},.42);
assert.ok(slide.counterCount===1&&Math.abs(slide.slip)<initialSlip*.4&&slide.slideExitRetention>.75);
step(slide,{w:true},.5);assert.ok(Math.abs(slide.slip)<.12&&!slide.slideActive);
let brakeSlide=P.createState(p);step(brakeSlide,{w:true},3);const preBrake=brakeSlide.speed;step(brakeSlide,{s:true,d:true},.5);
assert.ok(brakeSlide.slideCount===1&&brakeSlide.slidePhase==='Brake slide'&&brakeSlide.speed<preBrake&&brakeSlide.speed>preBrake*.4);
console.log('PASS — powerslide to '+slide.slideBest.toFixed(1)+'°, countersteer, exit/entry speed '+(slide.slideExitRetention*100).toFixed(1)+'%, brake slide.');
for(const w of Course.walls){
 let guided=P.createState(p,{x:w.x0-w.side*3.8,z:w.z0+6,y:p.hoverHeight,yaw:0}),locked=false,guide=false,maxAngle=0;
 for(let j=0;j<900;j++){P.advance(guided,{w:true,e:true},1/120,p,Course.terrain);guide||=guided.wallGuiding;locked||=!!guided.wall;maxAngle=Math.max(maxAngle,guided.telemetry.wallAngle||0);if(locked&&!guided.wall)break;}
 assert.ok(guide&&locked&&maxAngle>=35,w.id+' guide and automatic climb');
 console.log(w.id,'parallel capture, auto climb',maxAngle.toFixed(1)+'°');
 let noLatch=P.createState(p,{x:w.x0-w.side*3.8,z:w.z0+6,y:p.hoverHeight,yaw:0});step(noLatch,{w:true},4,p,Course.terrain);assert.equal(noLatch.wallRides,0);
}
let buff=P.createState(p);step(buff,{f:true},.03);
for(let n=0;n<360&&!buff.buffCount;n++)P.advance(buff,{},1/120,p,P.flat);
assert.equal(buff.buffCount,1);assert.equal(buff.buffPower,p.trickBuffPower);assert.equal(buff.landingGrade,'CLEAN');
const coastBuff=structuredClone(buff),control=structuredClone(buff);control.buffUntil=-100;
step(coastBuff,{},.5);assert.ok(coastBuff.speed<.1,'bonus does not auto accelerate');
step(buff,{w:true},.5);step(control,{w:true},.5);
assert.ok(buff.speed>control.speed*1.2,'earned acceleration');
console.log('Buff acceleration over 0.5 s:',buff.speed.toFixed(2),'vs',control.speed.toFixed(2),'m/s');
step(buff,{},3);assert.ok(buff.buffUntil<buff.time&&buff.telemetry.buffPower===0);
assert.equal(rough.buffCount,0);
let noTrick=P.createState(p);step(noTrick,{hop:true},.05);step(noTrick,{},2);assert.equal(noTrick.buffCount,0);
console.log('PASS — reward only clean trick touchdowns, time expiry, no automatic launch, no rough or empty-hop reward.');
// HBL-007: 180° redirects travel, 360° rotates the pose without reversing it.
for(const [degrees,dir] of [[180,'d'],[180,'a'],[360,'d'],[360,'a']]){
 const r=P.createState(p);step(r,{w:true},3);const entry=r.speed,tag=degrees===180?'turn180':'turn360',startX=r.x,startZ=r.z;let maxVisual=0,tapped=false;
 P.advance(r,{[tag]:true,[dir]:true},1/120,p,P.flat);assert.ok(r.groundSpin&&r.groundSpin.degrees===degrees);
 for(let j=0;j<300&&r.groundSpin;j++){let hop=!tapped&&r.telemetry.spinLockReady;if(hop)tapped=true;P.advance(r,{[tag]:true,hop},1/120,p,P.flat);maxVisual=Math.max(maxVisual,Math.abs(r.groundSpinYaw));}
 assert.ok(tapped&&r.spinCount===1&&r.spinPerfect===1&&r.spinGrade==='PERFECT'&&!r.airborne&&r.buffPower===p.perfectBuffPower);
 assert.ok(r.spinRetention>.97&&r.spinRetention<=1.001);
 if(degrees===180){assert.ok(r.vz< -entry*.97&&Math.abs(r.vx)<.1&&Math.abs(Math.abs(r.yaw)-Math.PI)<.1);assert.ok((r.x-startX)*(dir==='d'?1:-1)>2);}
 else{assert.ok(r.vz>entry*.97&&Math.abs(r.vx)<.1&&Math.abs(r.x-startX)<.1&&maxVisual>6);assert.ok(r.z>startZ);}
 console.log(degrees,dir,'retained',Math.round(r.spinRetention*1000)/10+'%','perfect lock',r.spinCount);
 step(r,{[tag]:true},2);assert.equal(r.spinCount,1,'held input never spams spin');
}
const denied=P.createState(p);step(denied,{turn180:true},.1);assert.equal(denied.spinCount,0);assert.ok(denied.spinDeniedAt>0);
const cancelled=P.createState(p);step(cancelled,{w:true},3);step(cancelled,{turn360:true},.2);step(cancelled,{s:true},.1);assert.ok(!cancelled.groundSpin&&cancelled.spinCount===0&&cancelled.buffCount===0,'S cancels without reward');
const spinClean=P.createState(p);step(spinClean,{w:true},3);step(spinClean,{turn360:true},1.2);assert.equal(spinClean.spinGrade,'CLEAN');assert.equal(spinClean.buffPower,p.trickBuffPower);
console.log('PASS — left/right reversal, traveling pirouette, perfect and clean rewards, hold/retrigger guard, braking cancellation and low-speed exclusion.');
// Start airborne just off a real wall curve; only E may latch, with existing trick chain intact.
const wall7=Course.wall,pose7=P.wallPose(wall7,4,p.hoverHeight);
const airState=()=>{const s=P.createState(p,{x:pose7.x+pose7.normal[0]*.6,y:pose7.y+pose7.normal[1]*.6,z:77,yaw:0});s.vz=15;s.speed=15;s.grounded=false;s.airborne=true;s.airTime=.3;s.combo=[{kind:'flip',name:'Kickflip'}];s.flip={progress:1};return s;};
const catch7=airState();P.advance(catch7,{w:true,e:true},1/120,p,Course.terrain);assert.ok(catch7.wall&&catch7.combo.some(e=>e.name==='Kickflip'),'air wall transfer preserves chain');
const omit7=airState();P.advance(omit7,{w:true},1/120,p,Course.terrain);assert.equal(omit7.wall,null,'no E no airborne latch');
const unfinished7=airState();unfinished7.flip.progress=.4;P.advance(unfinished7,{w:true,e:true},1/120,p,Course.terrain);assert.equal(unfinished7.wall,null,'unfinished flip cannot wall catch');
const flow=start4('flow'),seen7=[];
for(let j=0;j<1500;j++){P.advance(flow,{w:true,e:true},1/120,p,Course.terrain);
 seen7.push(...flow.events.map(e=>({...e,time:flow.time})));if(flow.onRoof&&flow.roofLandings)break;}
const wallOut=seen7.find(e=>e.type==='wall-exit'),railIn=seen7.find(e=>e.type==='rail-enter'&&e.id==='vesper-link'),land7=seen7.find(e=>e.type==='landing');
assert.ok(wallOut&&railIn&&railIn.transfer&&railIn.time-wallOut.time<.5);
assert.ok(flow.onRoof&&flow.roofLandings===1&&flow.flowTags.length===3&&flow.flowBest===3&&flow.flowTotal===2);
assert.ok(land7.clean&&land7.tricks.some(t=>t==='Magnetic wall ride')&&land7.tricks.some(t=>t.includes('Vesper transfer spine'))&&land7.retention>=.91&&flow.buffCount===1);
console.log('PASS — no reset wall → rail in', (railIn.time-wallOut.time).toFixed(3),'s → rooftop at',flow.time.toFixed(2),'s; retention',land7.retention,'score',flow.score,'flow',flow.flowTags.map(t=>t.label).join(' > '));
step(flow,{w:true,s:true},3,p,Course.terrain);assert.ok(!flow.flowActive&&flow.flowBest===3,'stopping ends flow, preserves record');
const uninterrupted=start4('flow');let secondLand=null;
for(let j=0;j<2000;j++){P.advance(uninterrupted,{w:true,e:true},1/120,p,Course.terrain);
 if(uninterrupted.roofLandings===2){secondLand=uninterrupted.events.find(e=>e.type==='landing');break;}}
assert.ok(secondLand?.clean&&secondLand.retention===p.transferLandingRetention&&uninterrupted.flowBest===5&&uninterrupted.flowTotal===4&&uninterrupted.buffCount===2&&uninterrupted.flowTags.at(-1).key==='roof:high');
console.log('PASS — complete five-stage line in',uninterrupted.time.toFixed(2),'s, two roof landings, two buffs, no reset.');
// Short, powered right carve feeds the Vesper approach before E is held.
const carvedFlow=start4('flow');let carveAt=-1;
for(let j=0;j<1800;j++){if(carveAt<0&&carvedFlow.speed>9)carveAt=carvedFlow.time;
 const movingCarve=carveAt>=0&&carvedFlow.time-carveAt<.24;
 P.advance(carvedFlow,{w:true,e:carveAt>=0&&!movingCarve,shift:movingCarve,d:movingCarve},1/120,p,Course.terrain);
 if(carvedFlow.roofLandings===2)break;}
assert.ok(carvedFlow.roofLandings===2&&carvedFlow.flowBest===6&&carvedFlow.flowTags[0].key==='carve');
console.log('PASS — powered carve → wall → rail → roof → rail → roof, six stages without reset.');

// RC1B: memory-based steering, discrete input ordering and immutable active spins.
for(const [key,sign] of [['a',-1],['d',1]]){
 for(const [degrees,tag] of [[180,'turn180'],[360,'turn360']]){
  const r=P.createState(p);step(r,{w:true},3);step(r,{w:true,[key]:true},.12);step(r,{w:true},.35);
  assert.equal(r.spinDirection,sign,'direction remembered after release');
  const entryHeading=Math.atan2(r.vx,r.vz),entrySpeed=r.speed,x0=r.x,z0=r.z;
  P.advance(r,{[tag]:true},1/120,p,P.flat);assert.equal(r.groundSpin.sign,sign);assert.equal(r.groundSpin.degrees,degrees);
  const opposite=key==='a'?'d':'a';step(r,{[opposite]:true},.2);
  assert.equal(r.groundSpin.sign,sign,'cannot change active spin direction mid-rotation');
  assert.equal(r.spinDirection,-sign,'opposite steer selects next spin');
  let locked=false;
  for(let j=0;j<300&&r.groundSpin;j++){let hop=!locked&&r.telemetry.spinLockReady;if(hop)locked=true;P.advance(r,{hop},1/120,p,P.flat);}
  assert.ok(locked&&r.spinGrade==='PERFECT'&&r.spinRetention>.97&&r.buffCount===1);
  const fwd=r.vx*Math.sin(entryHeading)+r.vz*Math.cos(entryHeading);
  if(degrees===180){
   const side=(r.x-x0)*Math.cos(entryHeading)-(r.z-z0)*Math.sin(entryHeading);
   assert.ok(side*sign>1,'actual travel bends in selected left/right direction');assert.ok(fwd< -entrySpeed*.97);
  }else assert.ok(fwd>entrySpeed*.97);
  console.log('RC1B:',degrees,key,'released before spin →',sign<0?'LEFT':'RIGHT',Math.round(r.spinRetention*1000)/10+'% retained');
 }
}
for(const [first,second,sign] of [['a','d',1],['d','a',-1]]){
 const r=P.createState(p);step(r,{w:true},3);step(r,{w:true,[first]:true},.03);step(r,{w:true,a:true,d:true},.03);assert.equal(r.spinDirection,sign);
 step(r,{w:true},.05);P.advance(r,{turn180:true},1/120,p,P.flat);assert.equal(r.groundSpin.sign,sign,'new steering edge while both keys held');
}
for(const sign of [-1,1]){
 const r=P.createState(p);step(r,{w:true},3);P.advance(r,{spinSteer:sign,turn180:true,a:true,d:true},1/120,p,P.flat);assert.equal(r.groundSpin.sign,sign,'explicit last press wins for simultaneous keys');
 const quick=P.createState(p);step(quick,{w:true},3);P.advance(quick,{spinSteer:sign,turn180:true},1/120,p,P.flat);assert.equal(quick.groundSpin.sign,sign,'host can remember tap between simulation steps');
}
console.log('PASS — RC1B released steering, 180/360 symmetry, actual turn path, both-key ordering, sub-frame tap intent, immutable active direction and unchanged reward/retention.');
