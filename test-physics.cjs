const assert=require('node:assert/strict'),P=require('./hoverboard-physics.js');
const p={...P.defaults},step=(s,input,duration,params=p,t=P.flat)=>{for(let n=0;n<Math.round(duration*120);n++)P.advance(s,input,1/120,params,t);return s};
let s=P.createState(p);step(s,{},3);assert.ok(Math.abs(s.y-p.hoverHeight)<.01,'steady hover');
step(s,{w:true},3);const speed=s.speed;assert.ok(speed>12,'propulsion');step(s,{},1);assert.ok(s.speed>speed*.7&&s.speed<speed,'inertia decays');const begin=s.speed;step(s,{s:true},2);assert.ok(s.speed<.2,'brake stops');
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
