window.TuesdayExplorer = (() => {
  "use strict";
  const G=window.Tuesday3D, D=window.TuesdayDisc, M=window.TuesdayModels, Mob=window.TuesdayMobility;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const angle=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*Math.min(1,t);
  const distance=(s,o)=>Math.hypot(s.x-o.x,s.z-o.z);
  function create(canvas,hooks) {
    const render=G.renderer(canvas), keys=new Set();
    let state=null,prefs,active=false,blocked=false,focus=null,near=[],keyStr="",room,env,actor,ghost,animal,charm;
    let sceneRoot=null,ride=null,mountUpdate=null,dockModel=null,rideReportAt=0;
    let keeper=null, cups=[],receiver=null,pressAt=-Infinity,strikeAt=-Infinity,pressure=false,captureReady=false,captureAt=0,currentFov=null,alleyManual=false,alleyWas=false;
    let nullo=null,expression="focus",expressionAt=0,cinematic=null,tideAt=-Infinity,tideCamera=false;
    let last=0,clock=0,eye=null,look=null,walkSpeed=0,travel=0,vertical=0,drag=null,frame=0,doorTime=null,doorStart=null;
    const reduced=()=>prefs.motion==="still"||(prefs.motion==="system"&&matchMedia("(prefers-reduced-motion: reduce)").matches);
    function place(root,id,x,y,z,size=1,yaw=0) {
      const obj=M.object(G,root,id);obj.p=[x,y,z];obj.s=[size,size,size];obj.r[1]=yaw;return obj;
    }
    function blockedAt(x,z) {
      if(state.room==="quay"&&!window.TuesdayExpansion.walkable(x,z,state))return true;
      if(state.room==="coonglove"&&!window.TuesdayCoast.interiorWalk(x,z))return true;
      return room.walls.some(([x0,x1,z0,z1])=>x>x0-.13&&x<x1+.13&&z>z0-.13&&z<z1+.13);
    }
    function relocateIfNecessary(){
      if(!blockedAt(state.x,state.z))return;
      for(let radius=.12;radius<3;radius+=.12)for(let i=0;i<16;i++){
        const a=i*Math.PI/8,b=room.bounds,x=clamp(state.x+Math.cos(a)*radius,b[0],b[1]),z=clamp(state.z+Math.sin(a)*radius,b[2],b[3]);
        if(!blockedAt(x,z)){state.x=x;state.z=z;return;}
      }
      [state.x,state.z]=room.start;
    }
    function findNear(force=false){
      if(!state)return;
      if(ride){near=[];keyStr="";hooks.near(near);return;}
      near=room.objects.filter(o=>(!Mob||Mob.available(state,o.id))&&(!window.Jelly||Jelly.available(state,o.id))&&distance(state,o)<=o.reach&&(o.id!=="receiver"||state.receiverInteractionUnlocked)&&(o.id!=="signalGhost"&&o.id!=="receiver"||state.serviceGateUnlocked&&state.x>12.9)).map(o=>o.id==="signalGhost"?(state.nulloNameRevealed?{...o,name:"Talk to Nullo"}:window.TuesdayExpansion.friendshipReady(state)?{...o,name:"Talk to the Signal ghost · New conversation"}:o):o).sort((a,b)=>{if(window.TuesdayExpansion.friendshipReady(state)){if(a.id==="signalGhost")return -1;if(b.id==="signalGhost")return 1;}return distance(state,a)-distance(state,b);});
      if(state.room==="shop"&&state.weatherCleared&&state.firstSignalEncounterComplete){const o=near.find(x=>x.id==="ghost");if(o)near.push({...o,id:"keeperMemory",name:"Remember the second cup"});}
      const next=near.map(o=>o.id+":"+o.name).join("/");
      if(force||next!==keyStr){keyStr=next;hooks.near(near);}
      if(state.room==="quay"&&Math.hypot(state.x-2.83,state.z+4)<4.45&&!state.entries.includes("signal"))hooks.signal();
    }
    function setRoom(s){
      keeper?.clear();keeper=null;ride?.dispose();ride=null;Mob?.silence();mountUpdate=null;dockModel=null;state=s;room=D.rooms[s.room];relocateIfNecessary();const root=sceneRoot=G.group();
      env=window.TuesdayPlaces.build(G,root,s.room);actor=M.fiji(G,root);
      if(Mob&&["quay","coonglove"].includes(s.room))mountUpdate=Mob.makeMounts(G,root,s.room==="coonglove");
      if(Mob&&s.room==="quay"&&Mob.available(s,Mob.dock.id))dockModel=Mob.makeDock(G,root);
      if(Mob&&s.room==="freeride"){ride=Mob.create(G,root,state);ride.attach(actor);rideReportAt=0;if(prefs?.audioEnabled)Mob.unlock?.(prefs);}
      if(window.Jelly&&["quay","coonglove"].includes(s.room))env.jelly=Jelly.build(G,root);ghost=null;animal=null;charm=null;cups=[];nullo=null;receiver=null;pressAt=-Infinity;strikeAt=-Infinity;pressure=false;captureReady=false;captureAt=0;currentFov=null;alleyManual=false;alleyWas=false;cinematic=null;tideAt=-Infinity;tideCamera=false;expression="focus";
      if(s.room==="quay"){animal=place(root,"raccoon",-1.65,.036,2,.88,.16);nullo=place(root,"signalGhost",14.45,1.16,-5.10,1,Math.PI);receiver=place(root,"receiver",15.15,.83,-5.75,1,Math.PI);G.box(root,15.15,.36,-5.75,.50,.72,.43,"#60516d");}
      if(s.room==="shop"){
        ghost=place(root,"ghost",2.46,1.35,-1.62,.66,-.29);
        cups=[[1.26,.94,-1.43,1.12],[2.02,.94,-1.65,.94]].map(([x,y,z,scale])=>{
          const model=place(root,"cup",x,y,z,scale);model.dynamic=true;return {model,x,y,z,scale};
        });
        keeper=window.TuesdayKeeper(G,M,root,ghost,cups);if(s.keeperQuietOpened||s.keeperQuietTalked)keeper.start(clock,true);
      }
      if(s.room==="roof")animal=place(root,"raccoon",-1.55,.012,-1.50,.94,.2);
      if(s.room==="merch"){place(root,"tape",-1.61,1.085,-1.05,.96,.20);charm=place(root,"charm",1.61,1.14,-1.05,.92,-.17);}
      const shadow=G.cylinder(actor.root,0,.015,0,.28,.28,.008,12,"#57445e");shadow.s[2]=.71;
      if(!ride){actor.root.p=[s.x,0,s.z];actor.root.r[1]=s.face;}env.door&&(env.door.r[1]=0);
      render.setRoot(root);last=0;walkSpeed=0;eye=null;look=null;doorTime=null;focus=null;vertical=0;clearKeys();
      hooks.ride?.(ride?.status()||null);canvas.dataset.friendshipCue="false";canvas.dataset.captureCue="false";canvas.dataset.renderer=render.mode;canvas.dataset.room=s.room;findNear(true);resize();frameOnce(0,true);
    }
    function resize(){
      if(!prefs)return;const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);
      const height=render.mode==="WebGL"?prefs.resolution:Math.min(320,prefs.resolution);
      const width=Math.max(1,Math.round(height*w/h));
      if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
    }
    function clearKeys(){keys.clear();travel=0;drag=null;}
    function displace(dx,dz){
      const b=room.bounds,n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.07));for(let i=0;i<n;i++){const x=clamp(state.x+dx/n,b[0],b[1]);if(!blockedAt(x,state.z))state.x=x;const z=clamp(state.z+dz/n,b[2],b[3]);if(!blockedAt(state.x,z))state.z=z;}
    }
    function walk(dt) {
      if(ride){
        walkSpeed=0;if(blocked||doorTime!==null)return;
        const a=Mob.audio(prefs,active&&!document.hidden),allowed=(x,z)=>x>=25.20&&x<=room.bounds[1]&&z>=room.bounds[2]&&z<=room.bounds[3]&&!blockedAt(x,z);
        if(a&&!a.ctx&&prefs.audioEnabled)a.unlock?.();
        ride.step(dt,keys,allowed,reduced(),a);if(clock>=rideReportAt){rideReportAt=clock+.12;hooks.ride?.(ride.status());hooks.moved();}return;
      }
      if(blocked||doorTime!==null){walkSpeed=0;return;}
      let f=(keys.has("w")||keys.has("arrowup")?1:0)-(keys.has("s")||keys.has("arrowdown")?1:0);
      const h=(keys.has("d")||keys.has("arrowright")?1:0)-(keys.has("a")||keys.has("arrowleft")?1:0);
      const wheel=Math.sign(travel)*Math.min(Math.abs(travel),dt*4.3);travel-=wheel;
      const length=Math.hypot(f,h)||1;
      f=f/length*dt*2.85+wheel;const strafe=h/length*dt*2.85;
      const sin=Math.sin(state.yaw),cos=Math.cos(state.yaw),dx=-sin*f+cos*strafe,dz=-cos*f-sin*strafe;
      const oldX=state.x,oldZ=state.z;displace(dx,dz);
      const dist=Math.hypot(state.x-oldX,state.z-oldZ);
      walkSpeed=dt?Math.min(1,dist/(dt*2.5)):0;
      if(dist>.00001){
        state.face=angle(state.face,Math.atan2(-dx,-dz),dt*12);const dryingStarted=window.TuesdayExpansion.startPuddleDrying(state,oldX,oldZ);findNear();hooks.moved(dryingStarted,oldX,oldZ);
      }
    }
    function alleyCamera(){
      const {x,z,yaw}=state, sx=Math.sin(yaw),sz=Math.cos(yaw);
      // The facade and rear arcade block are solid; the ocean side is open.
      // Keep horizontal orbit, but lift the boom when a wall limits distance.
      const solids=[[3.40,5.40,-11.225,-10.84],[3.40,5.40,-9.34,-7.04],[5.40,13.33,-9.34,-9.04],[5.10,13.33,-9.04,-.10],[13.33,15.93,-4.50,-4.20],[13.33,14.55,-8.95,-7.25]];
      const blocked=(a,b)=>solids.some(([x0,x1,z0,z1])=>a>x0-.10&&a<x1+.10&&b>z0-.10&&b<z1+.10);
      const desired=4.15;let dist=desired;
      for(let d=.08;d<=desired;d+=.08){if(blocked(x+sx*d,z+sz*d)){dist=Math.max(.10,d-.14);break;}}
      const lift=Math.max(0,1-dist/desired);
      const aim=[x-sx*.12,1.03+vertical*.25,z-sz*.12];
      return [[x+sx*dist,2.68+lift*1.65+vertical*.32,z+sz*dist],aim];
    }
    const inAlley=()=>state.room==="quay"&&state.serviceGateUnlocked&&state.x>3.0&&state.z<0;
    const gateApproach=()=>state.room==="quay"&&state.serviceGateUnlocked&&state.x>=2.25&&state.x<=5.75&&Math.abs(state.z+10.09)<.58;
    function guidedAlleyCamera(){
      const {x,z}=state;
      // Look through the actual opening from the quay; do not put the lens in the lintel.
      if(x<=5.75)return [[x-3.9,1.77,-10.09],[x+.14,1.0,z]];
      // After clearing the facade, drift out over the open north water, then toward the east.
      const corner=clamp((x-11.3)/3.7,0,1),turn=clamp((z+10.09)/3,0,1),k=Math.max(corner*.55,turn);
      const ox=2.8+2.15*k,oz=-4.25+1.85*k;
      return [[x+ox,3.05+.55*k,z+oz],[x+.16+turn*.05,1.0,z+turn*.38]];
    }
    function cameraPose(){
      const r=state.room,sin=Math.sin(state.yaw),cos=Math.cos(state.yaw);
      if(cinematic)return [cinematic.eye,cinematic.look];
      if(ride)return ride.camera();
      if(focus?.id==="jelly"){
        const [x,,z]=Jelly.pos,dx=state.x-x,dz=state.z-z,L=Math.max(.1,Math.hypot(dx,dz)),mx=x+dx*.5,mz=z+dz*.5;
        const r=Math.max(3.5,L*1.1)*Math.max(1,1.14*canvas.height/canvas.width);
        const side=x>54?-1:1;
        return [[mx+side*dz/L*r-dx/L*1.3,3.55,mz-side*dx/L*r-dz/L*1.3],[mx,-.2,mz]];
      }
      if(focus){
        if(r==="shop"&&focus.id==="ghost"){
          const x=(state.x+focus.x)/2,z=(state.z+focus.z)/2,dx=state.x-focus.x,dz=state.z-focus.z,len=Math.hypot(dx,dz)||1;
          // Choose a side-on two-shot, never a view directly behind Fiji.
          // Search open room camera positions and reward screen-space separation.
          const aspect=canvas.width/canvas.height||1.5,fov=window.innerWidth<560?1.04:.92,aim=[x,1.02,z];let best=null;
          for(let i=0;i<32;i++){const a=i*Math.PI/16,ux=Math.cos(a),uz=Math.sin(a),d=aspect<1.25?4.7:3.65,eye=[x+ux*d,2.02,z+uz*d];
            if(eye[0]<-4.6||eye[0]>4.6||eye[2]<-4.5||eye[2]>5.6)continue;
            const pts=[[state.x,1.6,state.z],[state.x,.2,state.z],[focus.x,1.45,focus.z],[focus.x,1.7,focus.z]].map(v=>G.project?.(v,eye,aim,aspect,fov));
            if(pts.some(v=>!v))continue;
            const sep=Math.abs(pts[0][0]-pts[2][0]),side=1-Math.abs((dx*ux+dz*uz)/len),front=uz*.08;
            const score=sep*4+side*1.8+front- Math.max(0,Math.max(...pts.map(v=>v[1]))-.72)*5;
            if(!best||score>best.score)best={eye,score};
          }
          return [best?.eye||[Math.max(-4,x-3),2.1,Math.min(4.5,z+2.6)],aim];
        }
        const x=.45*state.x+.55*focus.x,z=.45*state.z+.55*focus.z,y=(1.36+focus.y)*.5;
        const dir=Math.atan2(state.x-focus.x,state.z-focus.z)+.63;
        return [[x+Math.sin(dir)*2.62,y+.50,z+Math.cos(dir)*2.62],[x,y-.04,z]];
      }
      if(!alleyManual&&(gateApproach()||inAlley()))return guidedAlleyCamera();
      if(inAlley())return alleyCamera();
      if(r==="coonglove"||(r==="quay"&&state.x>=24)){
        const indoors=r==="coonglove",desired=indoors?(state.z>25.71?4.6:3.8):4.7;
        let dist=desired;
        if(indoors){const b=room.bounds;for(let d=.1;d<=desired;d+=.1){const x=state.x+sin*d,z=state.z+cos*d;
          if(x<b[0]-.04||x>b[1]+.04||z<b[2]-.04||z>b[3]+.04){dist=Math.max(.68,d-.20);break;}
          if(room.walls.slice(0,2).some(([a,b,c,e])=>x>a-.10&&x<b+.10&&z>c-.10&&z<e+.10)){dist=Math.max(.68,d-.20);break;}
        }}
        const lift=(1-dist/desired)*1.05;
        return [[state.x+sin*dist,(indoors?(state.z>25.71?3.15:2.6):2.95)+lift+vertical*.75,state.z+cos*dist],[state.x-sin*.26,1.15+vertical*.3,state.z-cos*.26]];
      }
      const aim=[state.x-sin*.58,1.26+vertical,state.z-cos*.58];
      let dist=window.innerWidth<560?3.82:3.47;
      // Ceiling-less rooms have a cutaway on the entry side. Keep the lens
      // inside their side and rear walls; open sea and the entry side are clear.
      const expanded=r==="quay"&&(state.z>10.4||state.x>3.0);
      const xLimit=r==="quay"?(expanded?room.bounds[1]+2:3.17):room.bounds[1]+.15;
      if(sin>.001)dist=Math.min(dist,(xLimit-state.x)/sin);
      if(r!=="quay"&&sin<-.001)dist=Math.min(dist,(room.bounds[0]-.15-state.x)/sin);
      if(r!=="quay"&&r!=="roof"&&cos<-.001)dist=Math.min(dist,(room.bounds[2]-.16-state.z)/cos);
      dist=Math.max(.39,dist);
      return [[state.x+sin*dist,1.79+.33*(dist/3.15)+vertical*.8,state.z+cos*dist],aim];
    }
    function frameOnce(dt,snap=false){
      if(!state)return;clock+=dt;
      if(tideCamera&&(clock-tideAt>5||keys.size||travel||drag||focus||blocked)){cinematic=null;tideCamera=false;}
      walk(dt);
      const alleyNow=gateApproach()||inAlley();if(!alleyNow&&alleyWas)alleyManual=false;alleyWas=alleyNow;
      if(doorTime!==null){
        doorTime+=dt;const t=Math.min(1,doorTime/.44);
        if(env.door)env.door.r[1]=1.39*t;
        const step=clamp((doorTime-.13)/.65,0,1),smooth=step*step*(3-2*step);
        state.x=doorStart[0]+(3.12-doorStart[0])*smooth;state.z=doorStart[1]+(-4-doorStart[1])*smooth;walkSpeed=step>0&&step<1?.85:0;
        state.yaw=angle(state.yaw,-Math.PI/2,Math.min(1,dt*8));state.face=angle(state.face,-Math.PI/2,dt*10);
      }
      if(ride){ride.pose(actor,clock,reduced());}else{actor.root.p=[state.x,0,state.z];actor.root.r[1]=state.face;actor.animate(clock,walkSpeed,reduced());}
      mountUpdate?.(clock,reduced(),state);
      window.TuesdaySound?.setListener?.(state);
      const storm=window.TuesdayExpansion.stormActive(state),wet=window.TuesdayExpansion.wetness(state);
      env.animate?.(clock,reduced(),(state.room==="quay"||state.room==="roof")&&storm,wet);
      env.jelly?.(state,clock,reduced(),actor);env.coast?.update(clock,reduced(),state);
      if(env.tideRings){
        // Preserve the one-shot victory framing; only the cabinet-local effect loops.
        const ongoing=state.best===3&&window.TuesdayExpansion.stormActive(state),fresh=Number.isFinite(tideAt)&&clock-tideAt<4.8;
        env.tideRings.forEach((r,i)=>{
          let age=clock-tideAt-i*.65;
          if(ongoing&&!fresh)age=((clock-i*1.4)%4.2+4.2)%4.2;
          r.visible=reduced()?(ongoing||(fresh&&i===0)):(ongoing||fresh)&&age>=0&&age<3.5;
          const t=reduced()?(ongoing?.18+i*.29:.5):Math.max(0,Math.min(1,age/3.5));
          r.p[1]=1.73+t*1.55;r.s=[.55+t*.65,.55+t*.65,.55+t*.65];r.r[1]=t*.8+i*.4;
        });
      }
      if(env.gate)env.gate.r[1]=state.serviceGateUnlocked?Math.PI/2:0;
      if(receiver?.arcs)receiver.arcs.visible=pressure&&!reduced();if(receiver?.activation){const age=clock-pressAt;receiver.activation.visible=state.receiverInteractionUnlocked;receiver.activation.p[1]=.154-(age>=0&&age<.42?.027*Math.sin(age*Math.PI/.42):0);if(receiver.buttonPulse){receiver.buttonPulse.visible=state.receiverInteractionUnlocked&&!state.transmissionCaptured;const v=reduced()?1:1+.22*(.5+.5*Math.sin(clock*3.2));receiver.buttonPulse.s=[v,1,v];}}
      if(receiver?.captureRings){
        const ready=captureReady&&!state.transmissionCaptured;
        receiver.captureRings.forEach((r,i)=>{
          const age=((clock-captureAt-i*.56)%2.5+2.5)%2.5,t=reduced()?.18+i*.30:age/2.5;
          r.visible=ready&&(reduced()||clock-captureAt>=i*.56)&&t<.92;
          r.p=[.27,.675+t*.73,-.12];const size=.65+t*1.65;r.s=[size,1,size];r.r[1]=t*.9+i*.28;
        });
        canvas.dataset.captureCue=String(receiver.captureRings.some(r=>r.visible));
      }else canvas.dataset.captureCue="false";
      if(env.strike){const age=clock-strikeAt,still=reduced(),impact=age>=0&&age<2.8;env.strike.visible=age>=0&&age<(still?.7:2.8);if(env.strike.boltField){const b=env.strike.boltField;b.visible=age<(still?.7:1.45);const decay=still?0:Math.max(0,1-age/1.45);b.r=[.10*decay*Math.sin(age*9),.7*decay*Math.sin(age*5),.12*decay*Math.cos(age*7)];b.s=[1+decay*.13*Math.sin(age*8),1,1+decay*.12*Math.cos(age*7)];}if(env.strike.sparks){env.strike.sparks.visible=!still&&impact;const tail=Math.max(0,1-age/2.8),spread=1+Math.min(Math.max(age,0),1.3)*.65;env.strike.sparks.s=[spread*tail+.15,Math.max(.12,tail),spread*tail+.15];env.strike.sparks.r=[0,age*1.7,0];env.strike.sparks.p=[.18*tail*Math.sin(age*7),.05+.25*tail*Math.abs(Math.sin(age*6)),.18*tail*Math.cos(age*7)];}if(env.dumpster){const t=impact&&!still?Math.exp(-age*1.4):0;env.dumpster.p=[13.94+.27*t*Math.sin(age*13),.34*t*Math.abs(Math.sin(age*11)), -8.10+.20*t*Math.sin(age*9)];if(!t)env.dumpster.p=[13.94,0,-8.10];env.dumpster.r=[t*.25*Math.cos(age*11),t*.22*Math.sin(age*8),t*.36*Math.sin(age*14)];if(!t)env.dumpster.r=[0,0,0];}}
      if(nullo){const age=clock-expressionAt,still=reduced(),recognition=expression==="recognition",excited=expression==="excited",startle=expression==="startle",curious=expression==="curious";
        const shock=startle&&age<2.7&&!still?Math.exp(-age*1.2):0;
        nullo.p[0]=14.45+shock*.42*Math.sin(Math.min(1,age/.18)*Math.PI/2);nullo.p[2]=-5.10+shock*.32;
        nullo.p[1]=1.16+(still?0:Math.sin(clock*1.7)*.035+(recognition&&age<2?.06*Math.sin(age*Math.PI/2):shock*(.42+.32*Math.abs(Math.sin(age*8)))));
        const toward=Math.atan2(state.x-14.45,state.z+5.10);nullo.r[1]=angle(nullo.r[1],expression==="focus"?Math.atan2(.70,-.65):toward,still?1:dt*5);
        if(nullo.hands){nullo.hands.children.forEach((h,i)=>{h.p[1]=shock?.30+.24*shock:excited&&!still&&age>1?.48+Math.sin(clock*5+i)*.025:-.07;h.p[0]=(i?1:-1)*(.34+.23*shock);});}
        nullo.body.r[2]=still?0:curious?.13:shock?-.65*shock+.22*shock*Math.sin(age*17):0;
        const orient=curious?(age<.35?-.17*Math.sin(age/.35*Math.PI):.52+.21*Math.exp(-(age-.35)*1.4)*Math.sin((age-.35)*7)):recognition?-.24:expression==="focus"?.52:.10;
        nullo.halo.r[2]=still?0:shock?.85*shock*Math.cos(age*11):excited?Math.sin(clock*7)*.42:orient;
        nullo.halo.p[1]=.64+.28*shock;nullo.halo.p[0]=.16*shock;
        nullo.halo.r[1]=still?0:shock?clock*.18+shock*2.4*Math.sin(age*8):excited?clock*3:clock*.18;
        nullo.eyes.children.forEach(e=>e.s=[.065*(1+(startle?.55:0)),.105*(1+(startle?.8:0)),.016]);
        const waves=expression==="focus"||(curious&&age>1.4)||(recognition&&age<.45);nullo.waves.visible=waves;nullo.eyes.visible=!waves;
        nullo.waves.children.forEach((n,i)=>{const row=n.waveRow??Math.floor(i/12),idx=n.waveIndex??i%12,phase=idx*.84+clock*2*Math.PI/[1.7,-2.6,5.2][row];n.p[1]=.21-row*.085+(still?0:row===1?Math.asin(Math.sin(phase))*.018:Math.sin(phase)*.025);});
        nullo.fragments.r[1]=still?0:clock*(excited?2.5:.25);nullo.fragments.s=[shock?1+2.4*shock:excited?1.5:1,1+shock,shock?1+2.4*shock:excited?1.5:1];
        // Invitation is distinct from the authored NE-003 recognition animation.
        const invite=window.TuesdayExpansion.friendshipReady(state)&&!blocked&&Math.hypot(state.x-14.45,state.z+5.10)<4.5;
        nullo.invitationRings.forEach((ring,i)=>{
          const t=still?.24+i*.4:((clock-i*1.35)%2.7+2.7)%2.7/2.7;
          ring.visible=invite&&t<.90;ring.p=[0,.64+t*.46,0];const size=.88+t*.85;ring.s=[size,1,size];ring.r=[0,(still?0:clock*.2)+i*.5,-.22];
        });canvas.dataset.friendshipCue=String(invite);
        [nullo.pulse,nullo.pulse2].forEach((ring,i)=>{const a=age-i*.65;ring.visible=!still&&recognition&&a>=.18&&a<1.65;const sc=.85+Math.max(0,a-.18)*1.1;ring.s=[sc,sc,sc];});
        if(env.lid)env.lid.r[2]=shock?shock*(.60+.52*Math.sin(age*13)):!still&&window.TuesdayExpansion.stormActive(state)?Math.sin(clock*13)*.009:0;
        if(startle&&age<.85&&!still)actor.root.r[1]=state.face+Math.sin(age*Math.PI/.85)*.13;
      }
      if(ghost){const uneasy=storm,still=reduced(),tremor=uneasy&&!still?.65+.35*Math.sin(clock*3.1):0;
        ghost.p[0]=2.46+(still?0:Math.sin(clock*19)*.071*tremor);ghost.p[1]=1.35+(still?0:Math.sin(clock*1.7)*.045+Math.sin(clock*17)*.043*tremor)-(uneasy?.045:0);
        // Both cups and saucers rock with the Keeper's actual tremor phase.
        cups.forEach(({model,x,y,z,scale})=>{
          const shake=Math.sin(clock*19)*tremor,rock=Math.sin(clock*18)*tremor;
          model.p=[x+.024*shake,y+.157*scale*Math.abs(Math.sin(.095*rock)),z+.008*rock];
          model.r=[.018*shake,0,.095*rock];
        });
        ghost.r[2]=uneasy?(still?.13:.09+Math.sin(clock*18)*.14*tremor):still?0:Math.sin(clock*1.4)*.035;
        const target=focus?.id==="ghost"?Math.atan2(state.x-2.46,state.z+1.62):uneasy?.35+Math.sin(clock*1.6)*.24:-.29;ghost.r[1]=angle(ghost.r[1],target,still?1:dt*6);
        if(ghost.body){ghost.body.s=[uneasy?1.07:1,uneasy?.88:1,1];ghost.eyes.forEach(e=>{e.s=[.044*(uneasy?1.65:1),.083*(uneasy?1.65:1),.024];});ghost.mouth.s=[.034*(uneasy?1.25:1),.014*(uneasy?3.5:1),.008];ghost.hands.forEach((h,i)=>{const k=i?1:-1;h.p=[k*(uneasy?.235:.31),uneasy?.23+(still?0:Math.sin(clock*14+i)*.018):.04,uneasy?.19:0];h.r[2]=k*(uneasy?1.1:.57);});ghost.halo.r[2]=uneasy?(still?.18:Math.sin(clock*12)*.23):0;ghost.halo.p[1]=.477+(still?0:uneasy?Math.sin(clock*13)*.025:0);ghost.fearMarks.visible=uneasy;}
      }
      if(keeper){const info=keeper.update(clock,dt,reduced(),storm,state.weatherCleared&&state.firstSignalEncounterComplete&&!state.keeperQuietOpened);canvas.dataset.keeperAura=info.power.toFixed(3);canvas.dataset.keeperHaloYaw=info.spin.toFixed(4);canvas.dataset.keeperRecovery=info.age.toFixed(2);}
      if(animal)animal.r[1]=.20+(reduced()?0:Math.sin(clock*.72)*.09);
      if(charm)charm.p[1]=1.14+(reduced()?0:Math.sin(clock*1.35)*.034);
      const [newEye,newAim]=cameraPose(),gateSweep=!cinematic&&!focus&&!alleyManual&&alleyNow;
      const crossing=gateSweep&&eye&&((state.x>5.75&&eye[0]<5.4)||(state.x<=5.75&&eye[2]<-10.85));
      const mix=snap||reduced()||crossing?1:Math.min(1,dt*(gateSweep?7:12));
      if(!eye){eye=newEye;look=newAim;}else for(let i=0;i<3;i++){eye[i]+=(newEye[i]-eye[i])*mix;look[i]+=(newAim[i]-look[i])*mix;}
      // A small cinematic three-quarter turn reveals both faces without moving either character.
      if(ghost&&focus?.id==="ghost"){
        const fijiLens=Math.atan2(state.x-eye[0],state.z-eye[2]),ghostLens=Math.atan2(eye[0]-ghost.p[0],eye[2]-ghost.p[2]);
        actor.root.r[1]=angle(state.face,fijiLens,.38);const toward=Math.atan2(state.x-2.46,state.z+1.62);ghost.r[1]=angle(toward,ghostLens,.46);
      }
      const outside=state.room==="roof"||state.room==="quay"||state.room==="freeride";
      const targetFov=cinematic?.fov||((inAlley()||gateApproach())?(alleyManual?(window.innerWidth<560?1.18:1.05):(window.innerWidth<560?1.20:1.10)):(window.innerWidth<560?1.04:.92));currentFov=currentFov===null||snap||reduced()?targetFov:currentFov+(targetFov-currentFov)*Math.min(1,dt*6);const fov=currentFov;
      if(hooks.film){const corners=receiver?.optical?.visible&&cinematic&&[[-.225,.0725],[.225,.0725],[.225,-.0725],[-.225,-.0725]].map(([x,y])=>G.project([15.15+x,.91+y,-6.025],eye,look,canvas.width/canvas.height,fov));hooks.film(corners&&corners.every(Boolean)?corners.map(([x,y])=>[x*canvas.clientWidth,y*canvas.clientHeight]):null);}
      if(hooks.deck){const pt=receiver&&G.project?.([15.02,.998,-5.82],eye,look,canvas.width/canvas.height,fov);hooks.deck(pt?{x:pt[0]*canvas.clientWidth,y:pt[1]*canvas.clientHeight}:null);}
      const rainbow=(outside||state.room==="coonglove")&&!storm&&state.weatherCleared?(reduced()||!state.weatherClearedAt?1:clamp((Date.now()-state.weatherClearedAt)/4200,0,1)):0;
      canvas.dataset.rainbow=rainbow.toFixed(3);
      const coastalView=state.room==="freeride"||state.room==="coonglove"||(state.room==="quay"&&state.x>=24);
      render.draw(eye,look,{fov,coast:coastalView,exterior:outside||state.room==="coonglove",storm:(outside||state.room==="coonglove")&&storm,rainbow,time:reduced()?0:clock,
        fog:outside||state.room==="coonglove"?"#a47dae":"#614760",density:outside||state.room==="coonglove"?.006:.018});keeper?.paint(eye,look,fov);
      if(hooks.holo&&window.ClawHolo){
        const world=state.room==="shop"?window.ClawHolo.corners():null;
        const pts=world&&world.map(v=>G.project(v,eye,look,canvas.width/canvas.height,fov));
        hooks.holo(pts&&pts.every(Boolean)?{pts:pts.map(q=>[q[0]*canvas.clientWidth,q[1]*canvas.clientHeight]),front:window.ClawHolo.front(eye)}:null);
      }
    }
    function tick(now){
      frame=requestAnimationFrame(tick);
      if(!active||document.hidden||!state){last=0;if(ride)Mob?.silence();return;}
      if(last&&now-last<(render.mode==="WebGL"?28:73))return;
      const dt=last?Math.min(.12,(now-last)/1000):0;last=now;
      if(blocked&&!focus&&!cinematic&&doorTime===null&&hooks.covered())return;
      frameOnce(dt);
    }
    canvas.addEventListener("pointerdown",e=>{
      if(!active||blocked||ride||e.button!==0)return;
      drag={id:e.pointerId,x:e.clientX,y:e.clientY};
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener("pointermove",e=>{
      if(!drag||e.pointerId!==drag.id||blocked)return;
      if(!alleyManual&&(gateApproach()||inAlley())){const [e0]=guidedAlleyCamera();state.yaw=Math.atan2(e0[0]-state.x,e0[2]-state.z);alleyManual=true;}
      state.yaw-=(e.clientX-drag.x)*.008*prefs.sensitivity;
      vertical=clamp(vertical+(e.clientY-drag.y)*.002*prefs.sensitivity,-.45,.42);
      drag.x=e.clientX;drag.y=e.clientY;hooks.moved();
    });
    canvas.addEventListener("lostpointercapture",()=>{drag=null;});
    canvas.addEventListener("pointerup",()=>{drag=null;});
    canvas.addEventListener("wheel",e=>{
      if(!active||blocked||ride||e.ctrlKey)return;e.preventDefault();
      const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?160:1);
      travel=clamp(travel+delta*.0075,-3,3);
    },{passive:false});
    window.addEventListener("blur",()=>{clearKeys();if(ride)Mob?.silence();});document.addEventListener("visibilitychange",()=>{clearKeys();if(ride)Mob?.silence();});
    const observer=new ResizeObserver(()=>{resize();if(active&&state&&blocked)frameOnce(0,true);});observer.observe(canvas);
    frame=requestAnimationFrame(tick);
    return {keeperStart(done=false){keeper?.start(clock,done);},keeperCue(v){keeper?.cue(v);},keeperAge(){return keeper?.age(clock)??20;},setRoom,preferences(p){prefs=p;resize();},setActive(v){if(!v){keeper?.clear();Mob?.silence();}active=v;last=0;clearKeys();},setBlocked(v){blocked=v;if(v)Mob?.silence();clearKeys();},
      key(k,down){if(down&&active&&!blocked){if(ride&&!keys.has(k)){ride.remember(k);if(prefs.audioEnabled)Mob.audio(prefs,true)?.unlock();}keys.add(k);}else keys.delete(k);},
      isRiding(){return !!ride;},rideStatus(){return ride?.status()||null;},
      startQuayRide(){if(!Mob||ride||state.room!=="quay"||state.x<25.20||!state.mobility?.selected||blockedAt(state.x,state.z))return false;
        clearKeys();ride=Mob.create(G,sceneRoot,state,{quay:true});ride.attach(actor);if(prefs?.audioEnabled)Mob.unlock?.(prefs);focus=null;cinematic=null;eye=null;look=null;render.setRoot(sceneRoot);findNear(true);rideReportAt=0;hooks.ride?.(ride.status());return true;},
      endQuayRide(){if(!ride?.quay)return false;ride.dispose();ride=null;Mob.silence();clearKeys();actor.resetRidePose?.();actor.root.r=[0,state.face,0];eye=null;look=null;render.setRoot(sceneRoot);findNear(true);hooks.ride?.(null);return true;},
      resetRide(route){if(!ride||ride.quay)return false;clearKeys();ride.reset(route);eye=null;look=null;hooks.ride?.(ride.status());return true;},
      refresh(){findNear(true);},optical(v){if(receiver?.optical)receiver.optical.visible=!!v;if(receiver?.monitor)receiver.monitor.visible=!v;if(actor?.root)actor.root.visible=!v;},pressReceiver(){pressAt=clock;},receiverPressure(v){pressure=v;},receiverReady(v){if(v&&!captureReady)captureAt=clock;captureReady=!!v;},discharge(){strikeAt=clock;},tideVictory(){if(state.room!=="shop"||!env.tideRings)return;tideAt=clock;cinematic={eye:[-1.15,2.38,3.5],look:[-3.76,2.13,1.62],fov:.91};tideCamera=true;},expression(v){expression=v;expressionAt=clock;},cinematic(v){tideCamera=false;cinematic=v;if(actor?.root)actor.root.visible=!v?.hideActor&&!receiver?.optical?.visible;},
      focus(o){if(tideCamera){cinematic=null;tideCamera=false;}focus=o||null;if(!o){cinematic=null;expression="focus";if(actor?.root)actor.root.visible=true;}if(o)state.face=Math.atan2(state.x-o.x,state.z-o.z);},
      recenter(){clearKeys();if(tideCamera){cinematic=null;tideCamera=false;}alleyManual=true;state.yaw=state.face;vertical=0;hooks.moved();},
      orbit(n){if(tideCamera){cinematic=null;tideCamera=false;}if(!alleyManual&&(gateApproach()||inAlley())){const [e0]=guidedAlleyCamera();state.yaw=Math.atan2(e0[0]-state.x,e0[2]-state.z);}alleyManual=true;state.yaw+=n;hooks.moved();},openDoor(){doorTime=0;doorStart=[state.x,state.z];},renderer:render.mode};
  }
  return {create};
})();
