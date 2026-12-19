/* ANGELMECH / HOVERBOARD DYNAMICS 002
   DOM-free game-feel model. SI-like units, +Y up, +Z forward at yaw 0.
   Not a real magnetic levitation engineering model. */
(function(root,factory){
  const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;
  else root.HoverboardPhysics=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const C=(n,a,b)=>Math.max(a,Math.min(b,n)), lerp=(a,b,t)=>a+(b-a)*t, TAU=Math.PI*2;
  const defaults=Object.freeze({mass:76,thrust:720,topSpeed:40,drag:0.13,brakeForce:1150,lockForce:2200,turnRate:2.6,grip:4.6,carveGrip:0.72,hoverHeight:0.78,spring:2450,damping:0.82,fieldRange:1.5,hopSpeed:7.1,airControl:0.35,flipTime:0.68,gravity:9.81,boostSpeed:7.8,boostAccel:16,boostDuration:.34,cornerBonus:3.5,cornerMinSpeed:8,cornerGrace:.15,slopeGain:1.15,overheadTime:1.05,overheadMinHeight:2.4});
  const presets=Object.freeze({
    coast:{...defaults},
    surf:{...defaults,thrust:610,topSpeed:42,drag:0.075,grip:2.1,carveGrip:0.36,turnRate:2.15,brakeForce:900,hoverHeight:0.96,spring:1900,damping:0.64},
    precision:{...defaults,thrust:670,topSpeed:31,drag:.22,grip:8.2,carveGrip:1.25,turnRate:3.4,brakeForce:1650,lockForce:3000,spring:3200,damping:1.03},
    trick:{...defaults,thrust:780,topSpeed:44,grip:3.5,hopSpeed:8.6,airControl:.58,flipTime:.57,hoverHeight:.85}
  });
  const FLIPS={neutral:{name:'Kickflip',axis:'roll',angle:TAU},w:{name:'Frontflip',axis:'pitch',angle:TAU},s:{name:'Backflip',axis:'pitch',angle:-TAU},a:{name:'Heel flip',axis:'roll',angle:-TAU},d:{name:'360 shuvit',axis:'yaw',angle:TAU}};
  const GRABS={neutral:'Indy grab',w:'Nose grab',s:'Tail grab',a:'Left rail grab',d:'Right rail grab'};
  const direction=i=>i.a?'a':i.d?'d':i.w&&!i.s?'w':i.s&&!i.w?'s':'neutral';
  const flat=()=>({height:0,magnet:1,grip:1,name:'Standard deck'});
  function terrainAt(fn,x,z,s){
    let t=fn(x,z,s)||{},base=Number.isFinite(t.height)?t.height:0,roof=Number.isFinite(t.roofHeight)?t.roofHeight:null;
    const elevated=roof!==null&&s&&s.y>=roof+.12;
    return {height:elevated?roof:base,base,roof,roofActive:!!elevated,solidRoof:t.solidRoof!==false,
      magnet:C(t.magnet??1,0,2),grip:C(t.grip??1,0,3),name:elevated?(t.roofName||'Rooftop'):t.name||'Deck',
      slopeX:elevated?0:(Number.isFinite(t.slopeX)?t.slopeX:0),slopeZ:elevated?0:(Number.isFinite(t.slopeZ)?t.slopeZ:0),
      launch:!!t.launch,launchDirection:t.launchDirection||null};
  }
  const smooth=t=>{t=C(t,0,1);return t*t*(3-2*t);};
  function trickReady(s,p,t){
    const clearance=Math.max(0,s.y-t.height-p.hoverHeight);
    const remaining=(s.vy+Math.sqrt(s.vy*s.vy+2*p.gravity*clearance))/p.gravity;
    return s.airborne&&s.airTime>=.20&&clearance>=p.overheadMinHeight&&remaining>=p.overheadTime+.09&&(!s.flip||s.flip.progress>=1)&&!s.overhead;
  }
  function createState(params=defaults,position={}){
    return {x:position.x??0,z:position.z??-28,y:position.y??params.hoverHeight,vx:0,vz:0,vy:0,yaw:position.yaw??0,lean:0,pitch:0,roll:0,
      speed:0,forwardSpeed:0,slip:0,grounded:true,airborne:false,airTime:0,airLock:0,flip:null,grab:null,spin:0,trickYaw:0,grabPose:0,overhead:null,overheadLift:0,overheadYaw:0,qUsed:false,burn:0,cornerAt:-100,lastBoostAt:-100,lastBoost:"",roofLandings:0,roofAt:-100,onRoof:false,roofBlockedAt:-100,overheadDeniedAt:-100,
      time:0,score:0,combo:[],attempts:0,landed:0,rough:0,lastTrick:'',lastLanding:'',landingAt:-100,previous:{},events:[],
      telemetry:{thrust:0,brake:0,magnetic:params.mass*params.gravity,lateral:0,accel:0,hoverError:0,zone:'Standard deck',mode:'Hover',magnet:1,kinetic:0}};
  }
  function hop(s,p){
    if(!s.grounded)return false;s.vy=Math.max(s.vy,p.hopSpeed);s.airLock=.22;s.grounded=false;s.airborne=true;s.airTime=0;s.combo=[];s.events.push({type:'takeoff'});return true;
  }
  function endAir(s,p){
    const flipOK=(!s.flip||s.flip.progress>=.91)&&(!s.overhead||s.overhead.progress>=.97);
    if(s.combo.length){
      s.attempts++;const good=flipOK;const points=good?s.combo.reduce((a,b)=>a+(b.kind==='overhead'?400:b.kind==='flip'?150:60+Math.round((b.hold||0)*70)),0):0;
      if(good){s.score+=points;s.landed++;}else{s.rough++;s.vx*=.53;s.vz*=.53;}
      s.lastTrick=s.combo.map(v=>v.name).join(' + ');s.lastLanding=good?'Clean landing +'+points:'Under-rotated · speed loss';s.landingAt=s.time;
      s.events.push({type:'landing',clean:good,points,tricks:s.combo.map(v=>v.name)});
    }
    s.flip=null;s.grab=null;s.combo=[];s.airTime=0;s.airborne=false;s.roll=0;s.pitch=0;s.spin=0;s.trickYaw=0;s.overhead=null;s.overheadLift=0;s.overheadYaw=0;s.qUsed=false;s.burn=0;
  }
  function step(s,i,dt,p=defaults,terrain=flat){
    dt=C(dt,0,1/60);if(!dt)return s;
    s.time+=dt;const t=terrainAt(terrain,s.x,s.z,s),speed=Math.hypot(s.vx,s.vz),prevGround=s.grounded;
    const fieldLock=!!(i.w&&i.s),brake=!!i.s&&!fieldLock,steer=(i.d?1:0)-(i.a?1:0),carve=brake&&!!steer;
    const pHop=i.hop&&!s.previous.hop, f=i.f&&!s.previous.f&&!i.overhead, g=i.g&&!s.previous.g;
    const q=i.q&&!s.previous.q, over=i.overhead&&!s.previous.overhead;
    const forwardLaunch=!t.launchDirection||(s.vx*t.launchDirection[0]+s.vz*t.launchDirection[1])>p.cornerMinSpeed*.72;
    const cornerNow=t.launch&&speed>=p.cornerMinSpeed&&forwardLaunch&&(s.grounded||s.airTime<.20);
    if(cornerNow)s.cornerAt=s.time;
    const cornerReady=s.time-s.cornerAt<=p.cornerGrace&&!s.qUsed;
    if(q&&!s.qUsed){
      if(s.grounded)hop(s,p);
      s.qUsed=true;s.burn=p.boostDuration;s.airLock=Math.max(s.airLock,.24);
      s.vy=Math.max(s.vy,p.boostSpeed+(cornerReady?p.cornerBonus+Math.min(1.2,speed*.035):0));
      s.lastBoostAt=s.time;s.lastBoost=cornerReady?'Corner impulse':'Vertical thrust';
      s.events.push({type:'boost',corner:cornerReady});
    }
    if(!i.q)s.burn=0;
    const liftBoost=s.burn>0&&i.q?p.mass*p.boostAccel:0;
    s.burn=Math.max(0,s.burn-dt);
    if(over){
      if(trickReady(s,p,t)){s.overhead={progress:0};s.combo.push({kind:'overhead',name:'Halo spin'});s.events.push({type:'overhead',name:'Halo spin'});}
      else{s.overheadDeniedAt=s.time;s.events.push({type:'trick-denied',name:'Halo spin'});}
    }
    s.airLock=Math.max(0,s.airLock-dt);
    if(pHop||f||g)hop(s,p);
    if(f&&s.airborne&&!s.flip&&!s.overhead){
      const move=FLIPS[direction(i)];s.flip={...move,progress:0};s.combo.push({kind:'flip',name:move.name});s.events.push({type:'flip',name:move.name});
    }
    if(g&&s.airborne&&!s.grab&&!s.overhead){
      const dir=direction(i),entry={kind:'grab',name:GRABS[dir],hold:0};s.grab={dir,entry};s.combo.push(entry);s.events.push({type:'grab',name:entry.name});
    }
    if(s.grab){if(i.g)s.grab.entry.hold+=dt;else s.grab=null;}
    const surfaceVy=s.vx*t.slopeX+s.vz*t.slopeZ;
    const fieldContact=s.airLock<=0&&s.y-t.height-p.hoverHeight<=.50&&s.vy-surfaceVy<3.5;
    const contact=fieldContact&&!s.airborne;
    const turnEffect=contact?1:p.airControl;
    const turn=p.turnRate*(.30+.70*Math.min(speed/6,1))*(carve?1.46:1)*(fieldLock?.70:1)*turnEffect;
    s.yaw+=steer*turn*dt/(1+speed*.023);
    s.yaw=Math.atan2(Math.sin(s.yaw),Math.cos(s.yaw));
    const fx=Math.sin(s.yaw),fz=Math.cos(s.yaw),rx=Math.cos(s.yaw),rz=-Math.sin(s.yaw);
    let forward=s.vx*fx+s.vz*fz,lateral=s.vx*rx+s.vz*rz;
    const thrust= i.w&&!fieldLock?p.thrust*(contact?1:.25)*Math.max(0,1-(Math.max(0,forward)/p.topSpeed)**3):0;
    s.vx+=fx*thrust/p.mass*dt;s.vz+=fz*thrust/p.mass*dt;
    // Gravity projected onto a continuous slope, not a scripted speed multiplier.
    const slopeFactor=contact?p.gravity*p.slopeGain/(1+t.slopeX*t.slopeX+t.slopeZ*t.slopeZ):0;
    s.vx-=t.slopeX*slopeFactor*dt;s.vz-=t.slopeZ*slopeFactor*dt;
    const grip=(contact?(carve?p.carveGrip:p.grip)*t.grip*Math.sqrt(t.magnet):(p.airControl*.24));
    const beforeLat=s.vx*rx+s.vz*rz,latDelta=beforeLat*(1-Math.exp(-grip*dt));
    s.vx-=rx*latDelta;s.vz-=rz*latDelta;
    const after=Math.hypot(s.vx,s.vz),brakeRequest=(fieldLock?p.lockForce:brake?p.brakeForce*(carve?.62:1):0)*(contact?Math.max(.16,t.magnet):.10);
    const brakeMag=Math.min(after,brakeRequest/p.mass*dt),d=after?brakeMag/after:0,drag=Math.exp(-(p.drag+(contact&&t.magnet>1.3?.05:0))*dt);
    s.vx*= (1-d)*drag;s.vz*= (1-d)*drag;
    if(Math.hypot(s.vx,s.vz)<.035&&!i.w&&(slopeFactor*Math.hypot(t.slopeX,t.slopeZ)<.05||brake||fieldLock)){s.vx=0;s.vz=0}
    const oldX=s.x,oldZ=s.z;
    let nextX=s.x+s.vx*dt,nextZ=s.z+s.vz*dt,nt=terrainAt(terrain,nextX,nextZ,s);
    // No invisible vertical snap through a building. Host may provide its own richer collision.
    if(nt.roof!==null&&nt.solidRoof&&!nt.roofActive){
      const xOnly=terrainAt(terrain,nextX,oldZ,s),zOnly=terrainAt(terrain,oldX,nextZ,s);
      if(xOnly.roof!==null&&!xOnly.roofActive){nextX=oldX;s.vx*=.12;}
      if(zOnly.roof!==null&&!zOnly.roofActive){nextZ=oldZ;s.vz*=.12;}
      nt=terrainAt(terrain,nextX,nextZ,s);
      if(nt.roof!==null&&!nt.roofActive){nextX=oldX;nextZ=oldZ;s.vx*=.2;s.vz*=.2;}
      s.roofBlockedAt=s.time;
    }
    s.x=nextX;s.z=nextZ;nt=terrainAt(terrain,s.x,s.z,s);
    const gap=s.y-nt.height,err=p.hoverHeight-gap,nextSurfaceVy=s.vx*nt.slopeX+s.vz*nt.slopeZ;
    let mag=0;
    if(s.airLock<=0&&gap<p.hoverHeight+p.fieldRange&&(!s.airborne||s.vy<=0)){
      const k=p.spring*nt.magnet, damping=2*p.damping*Math.sqrt(k*p.mass);
      // Upward-only active field; weight compensation gives correct equilibrium on a flat deck.
      const falloff=C(1-Math.max(0,gap-p.hoverHeight)/p.fieldRange,0,1);
      mag=C((p.mass*p.gravity*nt.magnet+k*err-damping*(s.vy-nextSurfaceVy))*falloff,0,p.mass*p.gravity*4.5);
    }
    s.vy+=((mag+liftBoost)/p.mass-p.gravity)*dt;s.y+=s.vy*dt;
    const floor=nt.height+.14;
    if(s.y<floor){s.y=floor;if(s.vy<0)s.vy=0;}
    let nowGround=s.airLock<=0&&s.y-nt.height<=p.hoverHeight+.32&&s.vy-nextSurfaceVy<2.5&&nt.magnet>.06;
    if(!nowGround&&!s.airborne){s.airborne=true;s.airTime=0;s.combo=[];s.events.push({type:'takeoff'});}
    if(s.airborne)s.airTime+=dt;
    if(nowGround&&s.airborne){
      if(nt.roofActive){s.roofLandings++;s.roofAt=s.time;s.events.push({type:'roof-landing'});}
      endAir(s,p);
    }
    s.onRoof=nowGround&&nt.roofActive;
    s.grounded=nowGround;
    if(s.flip){s.flip.progress=Math.min(1,s.flip.progress+dt/p.flipTime);}
    if(s.overhead){s.overhead.progress=Math.min(1,s.overhead.progress+dt/p.overheadTime);}
    const op=s.overhead?.progress??0;
    s.overheadLift=s.overhead?2.25*Math.min(smooth(op/.26),smooth((1-op)/.27)):0;
    s.overheadYaw=s.overhead?TAU*2*smooth((op-.23)/.53):0;
    const flipP=s.flip?s.flip.progress:0,rotation=s.flip?s.flip.angle*(flipP*flipP*(3-2*flipP)):0;
    s.lean=lerp(s.lean,-steer*(carve?.64:.38)*Math.min(speed/4+.25,1),1-Math.exp(-8*dt));
    s.pitch=lerp(s.pitch,fieldLock?-.17:brake?-.12:i.w?.08:0,1-Math.exp(-8*dt));
    s.roll=s.lean+(s.flip?.axis==='roll'?rotation:0);
    s.spin=s.flip?.axis==='pitch'?rotation:0;
    s.trickYaw=s.flip?.axis==='yaw'?rotation:0;
    s.grabPose=lerp(s.grabPose,s.grab?1:0,1-Math.exp(-11*dt));
    s.speed=Math.hypot(s.vx,s.vz);s.forwardSpeed=s.vx*fx+s.vz*fz;s.slip=Math.atan2(s.vx*rx+s.vz*rz,Math.max(.25,Math.abs(s.forwardSpeed)));
    s.telemetry={boost:liftBoost,cornerReady:cornerReady&&!s.qUsed,overheadReady:trickReady(s,p,nt),slopeAccel:Math.hypot(t.slopeX,t.slopeZ)*slopeFactor,thrust,brake:dt>0?brakeMag*p.mass/dt:0,magnetic:mag,lateral:Math.abs(latDelta)*p.mass/dt,accel:(s.speed-speed)/dt,hoverError:p.hoverHeight-(s.y-nt.height),zone:nt.name,mode:s.airborne?(liftBoost?'Vertical thrust':'Airborne'):fieldLock?'Polarity lock':carve?'Brake carve':brake?'Magnetic brake':i.w?'Propulsion':Math.abs(steer)>0?'Carving':'Inertial coast',magnet:nt.magnet,kinetic:.5*p.mass*s.speed*s.speed};
    s.previous={q:!!i.q,overhead:!!i.overhead,w:!!i.w,s:!!i.s,a:!!i.a,d:!!i.d,f:!!i.f,g:!!i.g,hop:!!i.hop};return s;
  }
  // Host can call once per animation tick; substeps maintain stability without a DOM.
  function advance(s,input,dt,p=defaults,terrain=flat){let remaining=C(dt,0,.1);s.events.length=0;while(remaining>1e-7){const d=Math.min(1/120,remaining);step(s,input,d,p,terrain);remaining-=d;}return s;}
  return {defaults,presets,createState,advance,step,flat,FLIPS,GRABS,terrainAt,trickReady};
});
