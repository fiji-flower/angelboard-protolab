/* ANGELMECH / HOVERBOARD DYNAMICS 007 / RC1B
   DOM-free game-feel model. SI-like units, +Y up, +Z forward at yaw 0.
   Not a real magnetic levitation engineering model. */
(function(root,factory){
  const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;
  else root.HoverboardPhysics=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const C=(n,a,b)=>Math.max(a,Math.min(b,n)), lerp=(a,b,t)=>a+(b-a)*t, TAU=Math.PI*2;
  const defaults=Object.freeze({mass:76,thrust:720,topSpeed:40,drag:0.13,brakeForce:1150,lockForce:2200,turnRate:2.6,grip:4.6,carveGrip:0.72,hoverHeight:0.78,spring:2450,damping:0.82,fieldRange:1.5,hopSpeed:7.1,airControl:0.35,flipTime:0.68,gravity:9.81,boostSpeed:7.8,boostAccel:16,boostDuration:.34,cornerBonus:3.5,cornerMinSpeed:8,cornerGrace:.15,slopeGain:1.15,overheadTime:1.05,overheadMinHeight:2.4,wallMinSpeed:5.5,wallClimbAccel:17,wallHoldTime:3.0,wallFieldG:5.6,wallPopSpeed:6.5,wallCaptureRange:4.4,wallCaptureAccel:12,wallAutoClimb:.58,landingWindow:.39,perfectRetention:1,cleanRetention:.91,hardRetention:.72,railMinSpeed:5,railReach:1.18,railDrag:.048,railPopSpeed:8.6,railThrust:.78,reverseSpeed:6.5,reverseThrust:.48,reverseDelay:.08,reverseStopSpeed:.16,driftMinSpeed:8,driftTurnGain:1.65,driftBrakeFactor:.38,driftMaxAngle:1.05,driftRecover:4.8,counterGrip:1.45,driftMomentum:.65,trickBuffTime:2.5,trickBuffPower:.26,perfectBuffPower:.42,spinMinSpeed:7.5,spin180Time:.88,spin360Time:1.08,spinDrag:.12,spinLockWindow:.27,spinCooldown:.75,transferReach:2.1,transferRedirect:.65,transferLandingRetention:.98,airWallReach:1.55,flowWindow:4.0});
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
      launch:!!t.launch,launchDirection:t.launchDirection||null,wall:t.wall||null,rails:t.rails||[],roofId:t.roofId||null,shortcutId:t.shortcutId||null,landingTarget:elevated?(t.roofTarget||null):(t.landingTarget||null)};
  }
  const smooth=t=>{t=C(t,0,1);return t*t*(3-2*t);};
  function trickReady(s,p,t){
    const clearance=Math.max(0,s.y-t.height-p.hoverHeight);
    const remaining=(s.vy+Math.sqrt(s.vy*s.vy+2*p.gravity*clearance))/p.gravity;
    return s.airborne&&s.airTime>=.20&&clearance>=p.overheadMinHeight&&remaining>=p.overheadTime+.09&&(!s.flip||s.flip.progress>=1)&&!s.overhead&&!s.haloUsed;
  }
  function createState(params=defaults,position={}){
    return {x:position.x??0,z:position.z??-28,y:position.y??params.hoverHeight,vx:0,vz:0,vy:0,yaw:position.yaw??0,lean:0,pitch:0,roll:0,
      speed:0,forwardSpeed:0,groundSpin:null,groundSpinYaw:0,spinCooldown:0,spinCount:0,spinPerfect:0,spinAt:-100,spinGrade:"",spinRetention:0,spinName:"",spinDirection:1,spinDeniedAt:-100,flowTags:[],flowBest:0,flowLastAt:-100,flowTotal:0,flowLast:"",flowActive:false,flowStartSpeed:0,flowRetention:0,railExitId:null,slip:0,reverse:false,reverseHold:0,reverseAt:-100,driftBlend:0,slideActive:false,slidePhase:"",slideCount:0,slideDistance:0,slideBest:0,slideEntrySpeed:0,slideExitRetention:0,slideTime:0,counterCount:0,counterActive:false,buffUntil:-100,buffPower:0,buffAt:-100,buffCount:0,wallGuiding:false,grounded:true,airborne:false,airTime:0,airLock:0,flip:null,grab:null,spin:0,trickYaw:0,grabPose:0,overhead:null,overheadLift:0,overheadYaw:0,qUsed:false,burn:0,cornerAt:-100,lastBoostAt:-100,lastBoost:"",roofLandings:0,roofAt:-100,onRoof:false,roofBlockedAt:-100,overheadDeniedAt:-100,wall:null,wallTilt:0,wallHeading:0,wallCharge:1,wallAt:-100,wallExitAt:-100,wallExitReason:"",wallCooldown:0,wallRides:0,wallBestAngle:0,wallDistance:0,haloUsed:false,braceAt:-100,landingGrade:"",landingRetention:0,precisionLandings:0,perfectLandings:0,maxChain:0,lastChain:0,landingReady:false,
      rail:null,railRides:0,railDistance:0,railAt:-100,railExitAt:-100,railExitReason:"",railCooldown:0,shortcuts:[],time:0,score:0,combo:[],attempts:0,landed:0,rough:0,lastTrick:'',lastLanding:'',landingAt:-100,previous:{},events:[],
      telemetry:{thrust:0,brake:0,magnetic:params.mass*params.gravity,lateral:0,accel:0,hoverError:0,zone:'Standard deck',mode:'Hover',magnet:1,kinetic:0}};
  }
  function hop(s,p){
    if(!s.grounded)return false;s.vy=Math.max(s.vy,p.hopSpeed);s.airLock=.22;s.grounded=false;s.airborne=true;s.airTime=0;s.combo=[];s.events.push({type:'takeoff'});return true;
  }
  function landingCue(s,p,t){
    const clearance=Math.max(0,s.y-t.height-p.hoverHeight-.32);
    const vy=s.vy-(s.vx*t.slopeX+s.vz*t.slopeZ);
    const eta=(vy+Math.sqrt(vy*vy+2*p.gravity*clearance))/p.gravity;
    return s.airborne&&s.airTime>.18&&vy<-.8&&eta<=p.landingWindow;
  }
  const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
  function grantBuff(s,p,perfect){
    const power=perfect?p.perfectBuffPower:p.trickBuffPower,duration=p.trickBuffTime*(perfect?1.25:1);
    s.buffPower=Math.max(s.buffUntil>s.time?s.buffPower:0,power);s.buffUntil=Math.max(s.buffUntil,s.time+duration);s.buffAt=s.time;s.buffCount++;
    s.events.push({type:'trick-buff',power:s.buffPower,duration,perfect});
  }
  function spinReady(s,p){
    return s.grounded&&!s.airborne&&!s.wall&&!s.rail&&!s.reverse&&!s.groundSpin&&s.spinCooldown<=0&&s.speed>=p.spinMinSpeed&&s.forwardSpeed>=1;
  }
  // Steering intent is remembered even after release. A host may supply the last
  // discrete steering press as spinSteer (-1 / +1), catching taps between steps.
  // A single active steer overrides memory; both keys use the latest press.
  function rememberSpinDirection(s,i){
    if(i.a&&!i.d)s.spinDirection=-1;
    else if(i.d&&!i.a)s.spinDirection=1;
    else if(i.spinSteer===-1||i.spinSteer===1)s.spinDirection=i.spinSteer;
    else if(i.a&&i.d){
      const newA=!s.previous.a,newD=!s.previous.d;
      if(newA!==newD)s.spinDirection=newA?-1:1;
    }
  }
  function startSpin(s,i,p,degrees){
    const sign=s.spinDirection===-1?-1:1;
    const travel=Math.atan2(s.vx,s.vz);
    s.groundSpin={degrees,sign,progress:0,duration:(degrees===180?p.spin180Time:p.spin360Time)*(degrees===180?1+Math.max(0,s.speed-12)*.018:1),entrySpeed:s.speed,travel,initialYaw:s.yaw,offset:wrap(s.yaw-travel),locked:false};
    s.spinDirection=sign;s.spinName=degrees===180?'Nacre Reversal':'Pearl Pirouette';
    s.driftBlend=0;s.slideActive=false;s.slidePhase='';s.counterActive=false;
    s.events.push({type:'spin-enter',degrees,sign});
  }
  function finishSpin(s,p,interrupted=false){
    if(!s.groundSpin)return;
    const spin=s.groundSpin,ratio=spin.entrySpeed?Math.hypot(s.vx,s.vz)/spin.entrySpeed:0;
    s.spinCooldown=p.spinCooldown;s.spinAt=s.time;s.spinRetention=ratio;
    s.groundSpin=null;s.groundSpinYaw=interrupted?wrap(s.groundSpinYaw):0;
    if(interrupted||ratio<.72){s.spinGrade='RELEASED';s.events.push({type:'spin-exit',degrees:spin.degrees,clean:false,retention:ratio});return;}
    s.spinGrade=spin.locked?'PERFECT':'CLEAN';s.spinCount++;if(spin.locked)s.spinPerfect++;
    s.score+=(spin.degrees===180?160:220)+(spin.locked?100:0);
    grantBuff(s,p,spin.locked);
    s.events.push({type:'spin-exit',degrees:spin.degrees,clean:true,perfect:spin.locked,retention:ratio});
  }
  function endAir(s,p,t,impact){
    const flipOK=(!s.flip||s.flip.progress>=.97)&&(!s.overhead||s.overhead.progress>=.97);
    const heading=Math.abs(Math.atan2(s.vx*Math.cos(s.yaw)-s.vz*Math.sin(s.yaw),Math.max(.25,s.vx*Math.sin(s.yaw)+s.vz*Math.cos(s.yaw))));
    const timed=s.time-s.braceAt<=p.landingWindow+.22;
    const target=!!t.landingTarget;
    const clean=flipOK&&heading<1.05;
    const perfect=clean&&timed&&heading<.45;
    const hard=!clean||(!timed&&impact>11);
    const gentleTransfer=clean&&!hard&&heading<.45&&impact<4&&(s.time-s.railExitAt<1.2||s.time-s.wallExitAt<1.2);
    const retention=!clean?.53:perfect?p.perfectRetention:hard?p.hardRetention:gentleTransfer?Math.max(p.cleanRetention,p.transferLandingRetention):p.cleanRetention;
    s.vx*=retention;s.vz*=retention;s.landingRetention=retention;
    s.landingGrade=!clean?'ROUGH':perfect&&target?'PRECISION':perfect?'PERFECT':hard?'HARD':'CLEAN';
    if(perfect)s.perfectLandings++;
    if(perfect&&target)s.precisionLandings++;
    s.lastChain=s.combo.length;s.maxChain=Math.max(s.maxChain,s.lastChain);
    const kinds=new Set(s.combo.map(v=>v.name)),mult=1+Math.min(.75,Math.max(0,kinds.size-1)*.15);
    const raw=s.combo.reduce((a,b)=>a+(b.kind==='overhead'?400:(b.kind==='wall'||b.kind==='rail')?b.points:b.kind==='flip'?150:60+Math.round((b.hold||0)*70)),0);
    const bonus=(perfect&&target?200:perfect?100:0),points=clean?Math.round(raw*mult)+bonus:0;
    if(s.combo.length){s.attempts++;if(clean)s.landed++;else s.rough++;}
    s.score+=points;
    if(clean&&!hard&&s.combo.length&&raw>0)grantBuff(s,p,perfect);
    s.lastTrick=s.combo.length?s.combo.map(v=>v.name).join(' + '):'Landing';
    s.lastLanding=s.landingGrade+' · '+Math.round(retention*100)+'% momentum'+(points?' · +'+points:'');
    s.landingAt=s.time;s.events.push({type:'landing',clean,points,tricks:s.combo.map(v=>v.name),grade:s.landingGrade,retention,target:t.landingTarget||null,impact,chain:kinds.size,multiplier:mult});
    s.flip=null;s.grab=null;s.combo=[];s.airTime=0;s.airborne=false;s.roll=0;s.pitch=0;s.spin=0;s.trickYaw=0;s.overhead=null;s.overheadLift=0;s.overheadYaw=0;s.haloUsed=false;s.qUsed=false;s.burn=0;s.braceAt=-100;
  }
  // Parametric quarter-pipe + vertical facade, facing the lane. Arc coordinate u is
  // measured along the board centerline; a signed normal gives consistent hover clearance.
  function wallPose(w,u,h){
    const r=Math.max(1,w.radius-h),arc=r*Math.PI/2,side=w.side||1,a=C(u/r,0,Math.PI/2),v=Math.max(0,u-arc);
    return {x:w.x0+side*r*Math.sin(a),y:w.radius-r*Math.cos(a)+v,angle:a,side,
      tangent:[side*Math.cos(a),Math.sin(a),0],normal:[-side*Math.sin(a),Math.cos(a),0],maxU:arc+(w.verticalHeight||0),r};
  }
  function airWallCandidate(s,p,w){
    if(!w||!s.airborne||s.wall||s.rail||s.wallCooldown>0||s.wallCharge<.65||s.speed<p.wallMinSpeed||s.overhead||s.flip&&s.flip.progress<.97)return null;
    if(s.z<w.z0||s.z>w.z1-1||Math.abs(s.vz)<p.wallMinSpeed*.7)return null;
    const side=w.side||1,r=Math.max(1,w.radius-p.hoverHeight),a=C(Math.atan2((s.x-w.x0)*side,w.radius-s.y),0,Math.PI/2);
    const u=r*a+(a>=Math.PI/2-.001?C(s.y-w.radius,0,w.verticalHeight||0):0);
    const pose=wallPose(w,u,p.hoverHeight),dist=Math.hypot(s.x-pose.x,s.y-pose.y);
    const away=s.vx*pose.normal[0]+s.vy*pose.normal[1];
    const offset=(s.x-pose.x)*pose.normal[0]+(s.y-pose.y)*pose.normal[1];
    if(dist>p.airWallReach||offset< -p.hoverHeight*.8||away>4.5||s.y<p.hoverHeight-.1)return null;
    return {u,pose,dist};
  }
  function wallReady(s,p,w){
    if(airWallCandidate(s,p,w))return true;
    if(!w||s.wall||s.rail||!s.grounded||s.airborne||s.reverse||s.wallCooldown>0||s.wallCharge<.65||s.speed<p.wallMinSpeed)return false;
    const side=w.side||1,d=(s.x-w.x0)*side;
    return s.z>=w.z0&&s.z<=w.z1-1&&d>=-p.wallCaptureRange&&d<=.85&&side*s.vx> -1.5&&Math.abs(s.vz)>2.4;
  }
  function beginWall(s,p,w,air=null){
    const side=w.side||1,r=Math.max(1,w.radius-p.hoverHeight),d=C((s.x-w.x0)*side,0,r*.2);
    const u=air?air.u:r*Math.asin(d/r),pose=wallPose(w,u,p.hoverHeight);
    s.wall={surface:w,u,vu:air?side*s.vx*Math.cos(pose.angle)+s.vy*Math.sin(pose.angle):Math.max(0,side*s.vx*Math.cos(pose.angle)+s.vy*Math.sin(pose.angle)),vz:s.vz,time:0,distance:0,maxAngle:pose.angle};
    const fromAir=s.airborne;if(s.groundSpin)finishSpin(s,p,true);s.groundSpinYaw=0;s.wallAt=s.time;s.wallRides++;s.wallGuiding=false;s.driftBlend=0;s.slideActive=false;s.slidePhase="";s.airborne=false;s.grounded=false;s.onRoof=false;s.airTime=0;s.burn=0;if(!fromAir)s.combo=[];s.flip=null;s.grab=null;s.overhead=null;s.overheadLift=0;s.overheadYaw=0;s.roll=0;s.spin=0;s.trickYaw=0;s.x=pose.x;s.y=pose.y;
    s.events.push({type:'wall-enter',id:w.id,transfer:fromAir});
  }
  function leaveWall(s,p,reason,pop=false){
    const w=s.wall,pose=wallPose(w.surface,w.u,p.hoverHeight),[tx,ty]=pose.tangent,[nx,ny]=pose.normal,kick=pop?p.wallPopSpeed:2.7;
    s.vx=tx*w.vu+nx*kick;s.vy=ty*w.vu+ny*kick+(pop?3.5:0);s.vz=w.vz;
    // A release always moves away from the face, even when the rider was climbing.
    s.vx=pose.side*Math.min(-1.8,s.vx*pose.side);
    s.yaw=Math.atan2(s.vx,s.vz);s.wallTilt=pose.side*pose.angle;s.wallHeading=s.yaw;
    s.wallBestAngle=Math.max(s.wallBestAngle,w.maxAngle*180/Math.PI);s.wallDistance+=w.distance;
    if(w.time>=.45&&w.maxAngle>=Math.PI/6)s.combo.push({kind:'wall',name:'Magnetic wall ride',points:Math.round(100+120*w.time+70*w.maxAngle)});
    s.wall=null;s.wallExitAt=s.time;s.wallExitReason=reason;s.wallCooldown=.55;s.grounded=false;s.airborne=true;s.airTime=0;s.airLock=.22;
    if(pop){s.qUsed=true;s.lastBoostAt=s.time;s.lastBoost='Wall vault';}
    s.events.push({type:'wall-exit',reason,pop,angle:pose.angle,distance:w.distance});
    s.events.push({type:'takeoff'});
  }
  function stepWall(s,i,dt,p){
    const w=s.wall,wall=w.surface,pose=wallPose(wall,w.u,p.hoverHeight),side=pose.side;
    const speed=Math.hypot(w.vu,w.vz),pop=i.q&&!s.previous.q;
    const lock=i.w&&i.s,brake=i.s,steer=(i.d?1:0)-(i.a?1:0),climb=side*steer;
    const normalDemand=p.gravity*(.55+Math.cos(pose.angle))+(w.u<pose.r*Math.PI/2?w.vu*w.vu/pose.r:0);
    if(pop||!i.e||s.wallCharge<=0||speed<p.wallMinSpeed*.65||normalDemand>p.gravity*p.wallFieldG){
      leaveWall(s,p,pop?'Vault':!i.e?'Field released':s.wallCharge<=0?'Field depleted':speed<p.wallMinSpeed*.65?'Low momentum':'Field overload',pop);
      s.previous={...i};return;
    }
    // Downhill gravity acts along the cross-section; W drives along the facade.
    const thrust=i.w&&!lock?p.thrust*Math.max(0,1-(Math.abs(w.vz)/p.topSpeed)**3):0;
    const climbCommand=steer?climb:i.w?p.wallAutoClimb:0;
    w.vu+=(climbCommand*p.wallClimbAccel-p.gravity*Math.sin(pose.angle)-w.vu*.38)*dt;
    w.vz+=Math.sign(w.vz||1)*thrust/p.mass*dt;
    const brakeForce=lock?p.lockForce:brake?p.brakeForce:0,mag=Math.hypot(w.vu,w.vz);
    const d=mag?Math.min(1,brakeForce/p.mass*dt/mag):0,drag=Math.exp(-p.drag*dt);
    w.vu*=drag*(1-d);w.vz*=drag*(1-d);
    w.u+=w.vu*dt;s.z+=w.vz*dt;w.time+=dt;w.distance+=Math.hypot(w.vu,w.vz)*dt;
    const drain=dt/p.wallHoldTime*(.72+.28*C(normalDemand/(p.gravity*p.wallFieldG),0,1));
    s.wallCharge=C(s.wallCharge-drain,0,1);
    w.u=C(w.u,0,pose.maxU);if(w.u>=pose.maxU)w.vu=Math.min(w.vu,0);
    const next=wallPose(wall,w.u,p.hoverHeight);w.maxAngle=Math.max(w.maxAngle,next.angle);
    s.x=next.x;s.y=next.y;s.vx=next.tangent[0]*w.vu;s.vy=next.tangent[1]*w.vu;s.vz=w.vz;
    s.wallTilt=side*next.angle;s.wallHeading=Math.atan2(side*w.vu,w.vz);s.yaw=Math.atan2(s.vx,s.vz);
    s.speed=Math.hypot(w.vu,w.vz);s.forwardSpeed=s.speed;s.slip=0;s.pitch=0;s.lean=0;s.roll=0;s.spin=0;s.trickYaw=0;
    s.wallBestAngle=Math.max(s.wallBestAngle,w.maxAngle*180/Math.PI);
    s.telemetry={boost:0,cornerReady:false,overheadReady:false,slopeAccel:p.gravity*Math.sin(next.angle),thrust,brake:brakeForce,magnetic:p.mass*normalDemand,lateral:0,accel:(s.speed-speed)/dt,hoverError:0,zone:wall.name||'Magnetic facade',mode:'Wall ride',magnet:1,kinetic:.5*p.mass*s.speed*s.speed,wallReady:false,landingReady:false,wallAngle:next.angle*180/Math.PI,wallCharge:s.wallCharge,wallLoad:normalDemand/p.gravity};
    if(s.z<wall.z0||s.z>wall.z1||w.u<=0&&w.vu<0)leaveWall(s,p,s.z<wall.z0||s.z>wall.z1?'Facade end':'Return to deck');
    s.previous={...i};
  }
  // Prevent crossing the facade from its lane side while not latched. The curve
  // is a one-sided analytic boundary; real scenes should use swept mesh collision.
  function wallLimit(w,y){
    const r=w.radius,yy=C(y,0,r);
    return w.x0+(w.side||1)*Math.sqrt(Math.max(0,r*r-(r-yy)*(r-yy)));
  }


  // Rail paths are prepared once from the authored polyline. The physics core
  // projects the rider onto the nearest admissible segment, then integrates
  // signed arc distance instead of teleporting between waypoints.
  const railCache=new WeakMap();
  function railGeometry(r){
    if(railCache.has(r))return railCache.get(r);
    const segments=[];let length=0;
    for(let j=0;j<r.points.length-1;j++){
      const a=r.points[j],b=r.points[j+1],d=b.map((v,k)=>v-a[k]),len=Math.hypot(...d);
      if(len<1e-7)continue;segments.push({a,b,len,start:length,tangent:d.map(v=>v/len)});length+=len;
    }
    const geo={segments,length};railCache.set(r,geo);return geo;
  }
  function railPose(r,u){
    const g=railGeometry(r);if(!g.length)return null;
    u=C(u,0,g.length);const seg=g.segments.find(v=>u<=v.start+v.len)||g.segments.at(-1);
    const d=C(u-seg.start,0,seg.len),point=seg.a.map((v,j)=>v+seg.tangent[j]*d);
    return {point,tangent:seg.tangent,length:g.length,u};
  }
  function railCandidate(s,p,rails){
    if(s.rail||s.wall||s.speed<p.railMinSpeed||s.overhead||s.flip&&s.flip.progress<.97)return null;
    let best=null;
    for(const r of rails){
      if(s.railCooldown>(r.id===s.railExitId?0:.53))continue;
      const g=railGeometry(r);for(const seg of g.segments){
        // Compare against rail top + board clearance, in 3 dimensions.
        const d=[s.x-seg.a[0],s.y-.32-seg.a[1],s.z-seg.a[2]],u=C(d.reduce((n,v,j)=>n+v*seg.tangent[j],0),0,seg.len);
        const dist=Math.hypot(...d.map((v,j)=>v-u*seg.tangent[j]));
        const along=s.vx*seg.tangent[0]+s.vy*seg.tangent[1]+s.vz*seg.tangent[2];
        const transfer=s.airborne&&(s.time-s.wallExitAt<2.5||s.time-s.railExitAt<2.5||s.airTime>.1),reach=transfer?p.transferReach:p.railReach;
        if(dist<=reach&&Math.abs(along)>=p.railMinSpeed*.86&&Math.abs(along)>=s.speed*.65&&(!best||dist<best.dist)){
          const mag=Math.hypot(s.vx,s.vy,s.vz);
          best={rail:r,u:seg.start+u,along:transfer?Math.sign(along)*lerp(Math.abs(along),mag,p.transferRedirect):along,dist,transfer};
        }
      }
    }
    return best;
  }
  function beginRail(s,p,c){
    const pose=railPose(c.rail,c.u);
    s.rail={surface:c.rail,u:c.u,v:c.along,time:0,distance:0};
    if(s.groundSpin)finishSpin(s,p,true);s.groundSpinYaw=0;s.railAt=s.time;s.railRides++;s.airborne=false;s.grounded=false;s.onRoof=false;s.airTime=0;s.burn=0;s.flip=null;s.grab=null;s.overhead=null;s.roll=0;s.spin=0;s.trickYaw=0;s.overheadLift=0;s.overheadYaw=0;s.wallTilt=0;
    s.x=pose.point[0];s.y=pose.point[1]+.32;s.z=pose.point[2];
    s.events.push({type:'rail-enter',id:c.rail.id,distance:c.dist,transfer:c.transfer});
  }
  function leaveRail(s,p,reason,pop=false){
    const r=s.rail,pose=railPose(r.surface,r.u),t=pose.tangent;
    s.vx=t[0]*r.v;s.vy=t[1]*r.v;s.vz=t[2]*r.v;
    // A vault retains tangential speed and adds vertical pop; a soft release
    // falls naturally. Re-capture is cooled down, so no repeated free boost.
    if(pop)s.vy=Math.max(s.vy,p.railPopSpeed);
    s.yaw=Math.atan2(s.vx,s.vz);
    if(r.distance>=5)s.combo.push({kind:'rail',name:'Grind · '+r.surface.name,points:Math.round(75+r.distance*3)});
    s.railDistance+=r.distance;s.railExitId=r.surface.id;s.railExitAt=s.time;s.railExitReason=reason;
    s.rail=null;s.railCooldown=.65;s.airborne=true;s.grounded=false;s.airTime=0;s.airLock=.18;
    if(pop){s.qUsed=true;s.lastBoostAt=s.time;s.lastBoost='Rail vault';}
    s.events.push({type:'rail-exit',id:r.surface.id,reason,pop,distance:r.distance});
    s.events.push({type:'takeoff'});
  }
  function stepRail(s,i,dt,p){
    const r=s.rail,pose=railPose(r.surface,r.u),t=pose.tangent,pop=i.q&&!s.previous.q,lock=i.w&&i.s,brake=i.s,speed=Math.abs(r.v);
    if(pop||!i.e||speed<p.railMinSpeed*.55){leaveRail(s,p,pop?'Vault':!i.e?'Latch released':'Low momentum',pop);s.previous={...i};return;}
    const sign=Math.sign(r.v)||1,thrust=i.w&&!lock?p.thrust*p.railThrust*Math.max(0,1-(speed/p.topSpeed)**3):0,force=lock?p.lockForce:brake?p.brakeForce:0;
    r.v+=(sign*thrust/p.mass-p.gravity*t[1])*dt;
    r.v=Math.sign(r.v)*Math.max(0,Math.abs(r.v)-force/p.mass*dt)*Math.exp(-p.railDrag*dt);
    const old=r.u;r.u=C(r.u+r.v*dt,0,pose.length);r.distance+=Math.abs(r.u-old);r.time+=dt;
    const n=railPose(r.surface,r.u),q=n.point;
    s.x=q[0];s.y=q[1]+.32;s.z=q[2];s.vx=n.tangent[0]*r.v;s.vy=n.tangent[1]*r.v;s.vz=n.tangent[2]*r.v;
    s.yaw=Math.atan2(s.vx,s.vz);s.speed=Math.abs(r.v);s.forwardSpeed=s.speed;s.slip=0;s.pitch=Math.atan2(s.vy,Math.hypot(s.vx,s.vz));s.lean=0;s.roll=0;s.spin=0;s.trickYaw=0;
    s.telemetry={boost:0,cornerReady:false,overheadReady:false,slopeAccel:-p.gravity*t[1]*sign,thrust,brake:force,magnetic:p.mass*p.gravity,lateral:0,accel:(s.speed-speed)/dt,hoverError:0,zone:r.surface.name,mode:'Magnetic grind',magnet:1,kinetic:.5*p.mass*s.speed*s.speed,wallReady:false,landingReady:false,wallAngle:0,wallCharge:s.wallCharge,wallLoad:0,railReady:false,railActive:true};
    const sh=r.surface.shortcut;if(sh&&s.z>=sh.z0&&s.z<=sh.z1&&!s.shortcuts.includes(sh.id)){s.shortcuts.push(sh.id);s.events.push({type:"shortcut",id:sh.id});}
    if(r.u<=1e-5&&r.v<0||r.u>=pose.length-1e-5&&r.v>0)leaveRail(s,p,'Rail end',false);
    s.previous={...i};
  }

  function simulateStep(s,i,dt,p=defaults,terrain=flat){
    dt=C(dt,0,1/60);if(!dt)return s;
    rememberSpinDirection(s,i);
    s.time+=dt;if(!s.groundSpin)s.groundSpinYaw*=Math.exp(-16*dt);s.spinCooldown=Math.max(0,s.spinCooldown-dt);const t=terrainAt(terrain,s.x,s.z,s),speed=Math.hypot(s.vx,s.vz),prevGround=s.grounded;
    if(s.wall){s.reverse=false;s.reverseHold=0;s.driftBlend=0;s.slideActive=false;s.slidePhase="";s.wallGuiding=false;stepWall(s,i,dt,p);return s;}
    if(s.rail){s.reverse=false;s.reverseHold=0;s.driftBlend=0;s.slideActive=false;s.slidePhase="";s.wallGuiding=false;stepRail(s,i,dt,p);return s;}
    s.railCooldown=Math.max(0,s.railCooldown-dt);
    const railPick=railCandidate(s,p,t.rails);
    if(i.e&&!i.s&&railPick){beginRail(s,p,railPick);stepRail(s,i,dt,p);return s;}
    s.wallCooldown=Math.max(0,s.wallCooldown-dt);
    if(s.grounded)s.wallCharge=C(s.wallCharge+dt*.65,0,1);
    s.wallTilt*=Math.exp(-8*dt);
    const airCatch=i.e&&!i.s?airWallCandidate(s,p,t.wall):null;
    if(airCatch){beginWall(s,p,t.wall,airCatch);stepWall(s,i,dt,p);return s;}
    s.wallGuiding=!!(i.e&&!i.s&&wallReady(s,p,t.wall)&&!s.airborne);
    if(s.wallGuiding&&(s.x-t.wall.x0)*(t.wall.side||1)>=-.14){beginWall(s,p,t.wall);stepWall(s,i,dt,p);return s;}

    const fieldLock=!!(i.w&&i.s),steer=(i.d?1:0)-(i.a?1:0);
    let pHop=i.hop&&!s.previous.hop;const f=i.f&&!s.previous.f&&!i.overhead, g=i.g&&!s.previous.g;
    const q=i.q&&!s.previous.q, over=i.overhead&&!s.previous.overhead;
    const spin180=!!i.turn180&&!s.previous.turn180,spin360=!!i.turn360&&!s.previous.turn360;
    if((spin180||spin360)&&!s.groundSpin&&!i.s&&!q&&!f&&!g&&!over&&!s.wallGuiding){
      if(spinReady(s,p))startSpin(s,i,p,spin360?360:180);else{s.spinDeniedAt=s.time;s.events.push({type:'spin-denied'});}
    }
    if(s.groundSpin&&(!s.grounded||i.s||q||f||g||over||s.wallGuiding)){finishSpin(s,p,true);}
    const gs=s.groundSpin;
    if(gs&&pHop){if(gs.progress>=1-p.spinLockWindow){gs.locked=true;s.events.push({type:'spin-lock'});}pHop=false;}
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
      if(trickReady(s,p,t)){s.overhead={progress:0};s.haloUsed=true;s.grab=null;s.combo.push({kind:'overhead',name:'Halo spin'});s.events.push({type:'overhead',name:'Halo spin'});}
      else{s.overheadDeniedAt=s.time;s.events.push({type:'trick-denied',name:'Halo spin'});}
    }
    s.airLock=Math.max(0,s.airLock-dt);
    if(pHop&&s.airborne&&landingCue(s,p,t)){s.braceAt=s.time;s.events.push({type:"landing-brace"});}
    if(pHop||f||g)hop(s,p);
    if(f&&s.airborne&&(!s.flip||s.flip.progress>=1)&&!s.overhead){
      const move=FLIPS[direction(i)];s.flip={...move,progress:0};s.combo.push({kind:'flip',name:move.name});s.events.push({type:'flip',name:move.name});
    }
    if(g&&s.airborne&&!s.grab&&!s.overhead){
      const dir=direction(i),entry={kind:'grab',name:GRABS[dir],hold:0};s.grab={dir,entry};s.combo.push(entry);s.events.push({type:'grab',name:entry.name});
    }
    if(s.grab){if(i.g)s.grab.entry.hold+=dt;else s.grab=null;}
    const surfaceVy=s.vx*t.slopeX+s.vz*t.slopeZ;
    const fieldContact=s.airLock<=0&&s.y-t.height-p.hoverHeight<=.50&&s.vy-surfaceVy<3.5;
    const contact=fieldContact&&!s.airborne;
    const headingSpeed=s.vx*Math.sin(s.yaw)+s.vz*Math.cos(s.yaw);
    const canReverse=contact&&!gs&&i.s&&!i.w&&!i.q&&!i.f&&!i.g&&!i.hop&&!i.overhead;
    if(!canReverse){s.reverse=false;s.reverseHold=0;}
    else if(!s.reverse){
      // Stop and hold briefly before entering the distinct reverse gear.
      if(speed<=p.reverseStopSpeed){s.reverseHold+=dt;if(s.reverseHold>=p.reverseDelay){
        s.reverse=true;s.reverseAt=s.time;s.events.push({type:'reverse-engage'});
      }}else s.reverseHold=0;
    }
    // W cancels reverse and applies forward thrust (with opposing brake while
    // travelling backwards); W+S always holds magnetic polarity lock.
    const forwardBrake=!gs&&!!i.w&&!i.s&&contact&&headingSpeed<-.18;
    const brake=!!i.s&&!fieldLock&&!s.reverse||forwardBrake,carve=brake&&!!steer&&!forwardBrake;
    const reverseMotion=s.reverse||headingSpeed<-.18&&contact&&!brake;
    const preLateral=s.vx*Math.cos(s.yaw)-s.vz*Math.sin(s.yaw),preSlip=Math.atan2(preLateral,Math.max(.25,headingSpeed));
    const slideIntent=!gs&&contact&&!s.reverse&&!fieldLock&&!s.wallGuiding&&headingSpeed>2&&speed>=p.driftMinSpeed&&!!steer&&(carve||i.shift&&!i.s&&!i.f);
    const counter=!gs&&contact&&!s.reverse&&s.driftBlend>.13&&Math.abs(preSlip)>.13&&steer*preSlip>0;
    const slideDemand=slideIntent&&!counter;
    if(slideDemand&&!s.slideActive){s.slideActive=true;s.slideCount++;s.slideEntrySpeed=speed;s.slideTime=0;s.events.push({type:'slide-enter',braking:carve});}
    if(counter&&!s.counterActive){s.counterCount++;s.events.push({type:'countersteer'});}
    s.counterActive=counter;
    const recovery=counter?p.driftRecover*1.5:p.driftRecover;
    s.driftBlend=lerp(s.driftBlend,slideDemand?1:0,1-Math.exp(-(slideDemand?8:recovery)*dt));
    if(!contact||s.reverse||fieldLock){s.driftBlend=0;s.counterActive=false;}
    if(s.slideActive){s.slideTime+=dt;s.slideDistance+=speed*dt;s.slideBest=Math.max(s.slideBest,Math.abs(preSlip)*180/Math.PI);
      if(!contact||s.reverse||fieldLock||s.driftBlend<.08&&!slideDemand){s.slideActive=false;s.slideExitRetention=s.slideEntrySpeed?speed/s.slideEntrySpeed:0;s.events.push({type:'slide-exit',retention:s.slideExitRetention,duration:s.slideTime});}}
    s.slidePhase=counter?'Countersteer':slideDemand?(carve?'Brake slide':'Powerslide'):s.driftBlend>.10?'Grip recovery':'';
    const turnEffect=contact?1:p.airControl;
    const slideTurn=lerp(1,p.driftTurnGain,s.driftBlend),angleLimit=(s.driftBlend>.13&&steer*preSlip<0)?C((p.driftMaxAngle-Math.abs(preSlip))/.23,0,1):1;
    const turn=p.turnRate*(.30+.70*Math.min(speed/6,1))*slideTurn*(fieldLock?.70:1)*turnEffect*angleLimit;
    if(gs){
      const old=gs.progress;gs.progress=C(old+dt/gs.duration,0,1);
      const theta=gs.sign*(gs.degrees===180?Math.PI:TAU);
      // Broad, continuous direction bend. No acceleration or braking command is applied in a spin.
      if(gs.degrees===180){
        const delta=theta*(smooth(gs.progress)-smooth(old)),v=Math.hypot(s.vx,s.vz),heading=Math.atan2(s.vx,s.vz)+delta;
        s.vx=Math.sin(heading)*v;s.vz=Math.cos(heading)*v;s.yaw=heading+gs.offset*(1-smooth(Math.min(1,gs.progress*3)));
        s.groundSpinYaw=gs.sign*.48*Math.sin(gs.progress*Math.PI);
      }else{
        s.yaw=gs.travel+gs.offset*(1-smooth(Math.min(1,gs.progress*3)));
        s.groundSpinYaw=theta*smooth(gs.progress);
      }
    }else s.yaw+=steer*(reverseMotion?-1:1)*turn*dt/(1+speed*.023);
    s.yaw=Math.atan2(Math.sin(s.yaw),Math.cos(s.yaw));
    const fx=Math.sin(s.yaw),fz=Math.cos(s.yaw),rx=Math.cos(s.yaw),rz=-Math.sin(s.yaw);
    let forward=s.vx*fx+s.vz*fz,lateral=s.vx*rx+s.vz*rz;
    const buff=s.buffUntil>s.time?s.buffPower:0,driveBuff=contact&&!s.reverse?buff:0;
    const thrust=!gs&&i.w&&!fieldLock&&!forwardBrake?p.thrust*(1+driveBuff)*(contact?1:.25)*Math.max(0,1-(Math.max(0,forward)/(p.topSpeed*(1+driveBuff*.35)))**3):s.reverse?p.thrust*p.reverseThrust*Math.max(0,1-(Math.max(0,-forward)/p.reverseSpeed)**3):0;
    const driveSign=s.reverse?-1:1;
    s.vx+=driveSign*fx*thrust/p.mass*dt;s.vz+=driveSign*fz*thrust/p.mass*dt;
    // Gravity projected onto a continuous slope, not a scripted speed multiplier.
    const slopeFactor=contact?p.gravity*p.slopeGain/(1+t.slopeX*t.slopeX+t.slopeZ*t.slopeZ):0;
    s.vx-=t.slopeX*slopeFactor*dt;s.vz-=t.slopeZ*slopeFactor*dt;
    const grip=gs?0:(contact?lerp(p.grip,p.carveGrip,s.driftBlend)*t.grip*Math.sqrt(t.magnet)*(counter?p.counterGrip:1):(p.airControl*.24));
    const beforeMag=Math.hypot(s.vx,s.vz),beforeLat=s.vx*rx+s.vz*rz,latDelta=beforeLat*(1-Math.exp(-grip*dt));
    s.vx-=rx*latDelta;s.vz-=rz*latDelta;
    // Redirect part of the lateral momentum on recovery, without adding energy.
    const afterGrip=Math.hypot(s.vx,s.vz);
    if(contact&&afterGrip>.1&&s.driftBlend>.06){const factor=lerp(1,beforeMag/afterGrip,p.driftMomentum*(counter?1:.35));s.vx*=factor;s.vz*=factor;}
    // Hold E to guide toward a compatible wall entry instead of requiring a
    // perfect steering angle; bounded acceleration, never a long position snap.
    if(s.wallGuiding&&contact){const side=t.wall.side||1,d=(s.x-t.wall.x0)*side,target=C(2.1-d*1.2,2.1,6.8),along=side*s.vx;s.vx+=side*C(target-along,-p.wallCaptureAccel*dt,p.wallCaptureAccel*dt);}
    const after=Math.hypot(s.vx,s.vz),brakeRequest=(fieldLock?p.lockForce:brake?p.brakeForce*(carve&&s.driftBlend>.1?lerp(.62,p.driftBrakeFactor,s.driftBlend):carve?.62:1):0)*(contact?Math.max(.16,t.magnet):.10);
    const brakeMag=Math.min(after,brakeRequest/p.mass*dt),d=after?brakeMag/after:0,drag=Math.exp(-(p.drag+(contact&&t.magnet>1.3?.05:0))*(gs?p.spinDrag:1)*dt);
    s.vx*= (1-d)*drag;s.vz*= (1-d)*drag;
    if(Math.hypot(s.vx,s.vz)<.035&&!i.w&&!s.reverse&&(slopeFactor*Math.hypot(t.slopeX,t.slopeZ)<.05||brake||fieldLock)){s.vx=0;s.vz=0}
    const oldX=s.x,oldZ=s.z;
    let nextX=s.x+s.vx*dt,nextZ=s.z+s.vz*dt,nt=terrainAt(terrain,nextX,nextZ,s);
    if(nt.wall&&s.y<nt.wall.radius+(nt.wall.verticalHeight||0)+.15){
      const w=nt.wall,side=w.side||1,limit=wallLimit(w,s.y)-side*.18;
      if((nextX-limit)*side>0&&(oldX-limit)*side<=.4){
        nextX=limit;s.vx=-side*Math.abs(s.vx)*.18;
      }
    }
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
    const impact=Math.max(0,nextSurfaceVy-s.vy);
    const floor=nt.height+.14;
    if(s.y<floor){s.y=floor;if(s.vy<0)s.vy=0;}
    let nowGround=s.airLock<=0&&s.y-nt.height<=p.hoverHeight+.32&&s.vy-nextSurfaceVy<2.5&&nt.magnet>.06;
    if(!nowGround&&!s.airborne){s.airborne=true;s.airTime=0;s.combo=[];s.events.push({type:'takeoff'});}
    if(s.airborne)s.airTime+=dt;
    if(nowGround&&s.airborne){
      if(nt.roofActive){s.roofLandings++;s.roofAt=s.time;s.events.push({type:'roof-landing',id:nt.roofId});}
      endAir(s,p,nt,impact);
    }
    s.onRoof=nowGround&&nt.roofActive;
    if(s.onRoof&&nt.shortcutId&&!s.shortcuts.includes(nt.shortcutId)){s.shortcuts.push(nt.shortcutId);s.events.push({type:"shortcut",id:nt.shortcutId});}
    s.grounded=nowGround;if(gs&&!nowGround)finishSpin(s,p,true);else if(gs&&gs.progress>=1)finishSpin(s,p,false);
    if(s.flip){s.flip.progress=Math.min(1,s.flip.progress+dt/p.flipTime);}
    if(s.overhead){s.overhead.progress=Math.min(1,s.overhead.progress+dt/p.overheadTime);if(s.overhead.progress>=1)s.overhead=null;}
    const op=s.overhead?.progress??0;
    s.overheadLift=s.overhead?2.25*Math.min(smooth(op/.26),smooth((1-op)/.27)):0;
    s.overheadYaw=s.overhead?TAU*2*smooth((op-.23)/.53):0;
    const flipP=s.flip?s.flip.progress:0,rotation=s.flip?s.flip.angle*(flipP*flipP*(3-2*flipP)):0;
    s.lean=lerp(s.lean,gs?-gs.sign*.29*Math.sin(gs.progress*Math.PI):-steer*lerp(.38,.78,s.driftBlend)*Math.min(speed/4+.25,1),1-Math.exp(-8*dt));
    s.pitch=lerp(s.pitch,fieldLock?-.17:brake?-.12:s.reverse?-.06:i.w?.08:0,1-Math.exp(-8*dt));
    s.roll=s.lean+(s.flip?.axis==='roll'?rotation:0);
    s.spin=s.flip?.axis==='pitch'?rotation:0;
    s.trickYaw=s.flip?.axis==='yaw'?rotation:0;
    s.grabPose=lerp(s.grabPose,s.grab?1:0,1-Math.exp(-11*dt));
    s.speed=Math.hypot(s.vx,s.vz);s.forwardSpeed=s.vx*fx+s.vz*fz;s.slip=Math.atan2(s.vx*rx+s.vz*rz,Math.max(.25,Math.abs(s.forwardSpeed)));
    s.telemetry={boost:liftBoost,cornerReady:cornerReady&&!s.qUsed,overheadReady:trickReady(s,p,nt),slopeAccel:Math.hypot(t.slopeX,t.slopeZ)*slopeFactor,thrust,brake:dt>0?brakeMag*p.mass/dt:0,magnetic:mag,lateral:Math.abs(latDelta)*p.mass/dt,accel:(s.speed-speed)/dt,hoverError:p.hoverHeight-(s.y-nt.height),zone:nt.name,mode:s.airborne?(liftBoost?'Vertical thrust':'Airborne'):fieldLock?'Polarity lock':s.reverse?'Reverse':s.groundSpin?s.spinName:s.slidePhase|| (carve?'Brake carve':brake?'Magnetic brake':i.w?'Propulsion':Math.abs(steer)>0?'Carving':'Inertial coast'),magnet:nt.magnet,kinetic:.5*p.mass*s.speed*s.speed};
    s.landingReady=landingCue(s,p,nt);s.telemetry.driftBlend=s.driftBlend;s.telemetry.slidePhase=s.slidePhase;s.telemetry.counterReady=s.driftBlend>.13&&Math.abs(s.slip)>.13;s.telemetry.wallGuiding=s.wallGuiding;s.telemetry.buffPower=s.buffUntil>s.time?s.buffPower:0;s.telemetry.buffRemaining=Math.max(0,s.buffUntil-s.time);s.telemetry.driveGear=s.reverse?'R':s.forwardSpeed<-.1?'R coast':i.w?'D':'N';s.telemetry.reverseReady=canReverse&&!s.reverse&&speed<=p.reverseStopSpeed;s.telemetry.reverseProgress=C(s.reverseHold/p.reverseDelay,0,1);s.telemetry.landingReady=s.landingReady;s.telemetry.landingTarget=nt.landingTarget;s.telemetry.railReady=!!railCandidate(s,p,nt.rails);s.telemetry.railActive=false;s.telemetry.wallReady=wallReady(s,p,nt.wall);s.telemetry.wallCharge=s.wallCharge;s.telemetry.wallAngle=0;s.telemetry.wallLoad=0;
    s.previous={turn180:!!i.turn180,turn360:!!i.turn360,shift:!!i.shift,e:!!i.e,q:!!i.q,overhead:!!i.overhead,w:!!i.w,s:!!i.s,a:!!i.a,d:!!i.d,f:!!i.f,g:!!i.g,hop:!!i.hop};return s;
  }
  // The flow ledger follows actual events and keeps a live line only while moving.
  function updateFlow(s,p,events){
    const sustained=!!(s.wall||s.rail||s.groundSpin||s.slideActive);
    if(s.flowActive&&s.speed<2&&!s.airborne&&!sustained||s.flowActive&&s.time-s.flowLastAt>p.flowWindow&&!sustained){
      s.flowActive=false;s.flowTags=[];s.flowLast='';s.flowRetention=0;
    }
    if(s.flowActive&&sustained)s.flowLastAt=s.time;
    function add(label,key){
      if(s.flowTags.some(t=>t.key===key))return;
      if(!s.flowActive){s.flowActive=true;s.flowStartSpeed=Math.max(.1,s.speed);s.flowTags=[];}
      s.flowTags.push({label,key});s.flowLast=label;s.flowLastAt=s.time;s.flowBest=Math.max(s.flowBest,s.flowTags.length);
      if(s.flowTags.length>1){s.flowTotal++;s.events.push({type:'flow-link',label,count:s.flowTags.length});}
    }
    for(const e of events){
      if(e.type==='slide-enter')add('Carve','carve');
      if(e.type==='spin-exit'&&e.clean)add(e.degrees+'° spin','spin'+e.degrees);
      if(e.type==='wall-enter')add('Wall ride','wall:'+e.id);
      if(e.type==='rail-enter')add('Rail grind','rail:'+e.id);
      if((e.type==='wall-exit'||e.type==='rail-exit')&&e.pop)add('Vault','vault');
      if(e.type==='roof-landing'&&!events.some(v=>v.type==='landing'&&(!v.clean||v.grade==='HARD')))add('Rooftop','roof:'+(e.id||'deck'));
      if(e.type==='landing'&&e.clean&&e.tricks.some(t=>!t.startsWith('Grind')&&t!=='Magnetic wall ride'))add('Trick landing','trick');
      if(e.type==='landing'&&!e.clean||e.type==='landing'&&e.grade==='HARD'){s.flowActive=false;s.flowTags=[];s.flowLast='';}
    }
    if(s.flowActive)s.flowRetention=s.speed/s.flowStartSpeed;
    s.telemetry.flowCount=s.flowTags.length;s.telemetry.flowBest=s.flowBest;
    s.telemetry.spinReady=spinReady(s,p);s.telemetry.spinLockReady=!!(s.groundSpin&&!s.groundSpin.locked&&s.groundSpin.progress>=1-p.spinLockWindow);
  }
  function step(s,i,dt,p=defaults,terrain=flat){
    const at=s.events.length;simulateStep(s,i,dt,p,terrain);updateFlow(s,p,s.events.slice(at));return s;
  }
  // Host can call once per animation tick; substeps maintain stability without a DOM.
  function advance(s,input,dt,p=defaults,terrain=flat){let remaining=C(dt,0,.1);s.events.length=0;while(remaining>1e-7){const d=Math.min(1/120,remaining);step(s,input,d,p,terrain);remaining-=d;}return s;}
  return {defaults,presets,createState,advance,step,flat,FLIPS,GRABS,terrainAt,trickReady,wallPose,wallReady,landingCue,railPose,railGeometry,railCandidate,spinReady,airWallCandidate};
});
