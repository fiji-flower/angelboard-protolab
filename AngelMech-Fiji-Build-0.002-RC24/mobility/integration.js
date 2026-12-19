/* AngelMech: native RC1B ride adapter, workstation props and Freeride Pier.
   Original physics, foundry meshes, course metadata and drive audio are unmodified. */
window.TuesdayMobility=(()=>{
 "use strict";
 const P=window.HoverboardPhysics,C=window.RooftopCourse,F=window.NacreBoardFoundry,D=window.TuesdayDisc;
 const SCALE=.28,TAU=Math.PI*2,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 // Same input model as the RC1B ride lab: every host key is passed through,
 // a tap or hold of A/D remembers the spin side, the latest deliberate press
 // wins, and one held steering key takes priority.
 const KEYMAP={arrowup:'w',arrowdown:'s',arrowleft:'a',arrowright:'d',' ':'hop',hop:'hop',z:'turn180',x:'turn360',overhead:'overhead'};
 const profiles={
  moonmilk:{id:'moonmilk',name:'Moonmilk',owner:'Fiji',style:'Aerial Freestyle',color:'#d5ffff',trim:'#e8cda4',mount:'Tidal Halo',route:'freestyle',
    description:'Opalescent finesse. Light vertical lift and responsive aerial correction for flips, grabs and halo chains.',
    overrides:{hopSpeed:7.6,boostSpeed:8.4,boostAccel:17,airControl:.42}},
  thornscript:{id:'thornscript',name:'Thornscript',owner:'Lance',style:'Magnetic Precision',color:'#d7ff9c',trim:'#c3cbd2',mount:'The Sigil Reliquary',route:'flow',
    description:'Measured, surgical momentum. Stronger magnetic engagement, grip recovery and glide along rails. Geometry, carve, reverse and vault with intention.',
    overrides:{grip:5.0,counterGrip:1.55,railReach:1.28,railDrag:.043,wallCaptureRange:4.55}}
 };
 const routes=[['freestyle','Freestyle kicker'],['reversal','Reversal court'],['flow','Wall → rail → roof'],['speed','Longline speedway'],['ridge','Breakwater descent'],['carve','Carving court'],['cable','Pearl cable'],['promenade','Coral railing'],['moonspire','Moonspire roof'],['lantern','Lantern balcony'],['balcony','Balcony grind'],['moonwall','Moon Basin wall'],['seam','Pearl seam']];
 // Two existing east-side work tables: local x=13.675 and z=4.20 / 7.85.
 // Facing the central aisle (-X), suspended above existing tools, within tabletop footprints.
 const mounts=[
   {id:'moonmilk',anchor:'mobMoonmilk',x:73.29,y:2.45,z:17.91, approach:[69.28,17.91,-Math.PI/2]},
   {id:'thornscript',anchor:'mobThornscript',x:73.29,y:2.45,z:21.56, approach:[69.28,21.56,-Math.PI/2]}
 ];
 const dock={id:'mobPier',name:'Launch to the Freeride Pier',x:55.65,z:25.85,y:1.10,reach:1.65};
 const pad=(id,route)=>{const p=C.starts[route]||C.starts[profiles[id].route];return [p.x*SCALE,p.z*SCALE,(p.yaw||0)+Math.PI];};
 const params=id=>({...P.defaults,...(profiles[id]?.overrides||{})});
 const valid=id=>Object.hasOwn(profiles,id);
 function init(s,raw={}){
   const m=raw.mobility||{},board=valid(m.board)?m.board:'';
   s.mobility={board,selected:!!board,route:routes.some(([id])=>id===m.route)?m.route:(profiles[board]?.route||'freestyle'),best:Math.max(0,Math.min(1e7,Number.isFinite(m.best)?Math.round(m.best):0))};
   // Existing saves are left alone; in-flight saves return to a dry practice start.
   if(s.room==='freeride'){
     if(!board){s.mobility.board='moonmilk';s.mobility.selected=true;}
     [s.x,s.z,s.yaw]=pad(s.mobility.board,s.mobility.route);s.face=s.yaw;
   }
   return s;
 }
 function select(s,id){if(!valid(id))return false;if(!s.mobility)init(s);s.mobility.board=id;s.mobility.selected=true;s.mobility.route=profiles[id].route;return true;}
 function available(s,id){if(id===dock.id)return !!s.mobility?.selected&&!!s.coonglove?.accessUnlocked;return true;}
 function register(){
   for(const m of mounts)D.rooms.coonglove.objects.push({id:m.anchor,name:'Inspect '+profiles[m.id].name+' · '+profiles[m.id].owner+'’s workstation',x:70.15,z:m.z,y:m.y,reach:2.05});
   D.rooms.quay.objects.push({...dock});
   D.rooms.freeride={name:'Nacre Freeride Pier',sub:'Coastal mobility court',bounds:[-C.bounds.x*SCALE,C.bounds.x*SCALE,C.bounds.z0*SCALE,C.bounds.z1*SCALE],start:pad('moonmilk','freestyle'),walls:[],objects:[]};
 }
 register();
 const glow=v=>({glow:v}), hex=c=>'#'+c.map(v=>Math.round(clamp(v,0,255)).toString(16).padStart(2,'0')).join('');
 function triQuad(G,p,a,b,c,d,col,o){G.tri(p,[a,b,c,a,c,d],col,o);}
 function beam(G,p,a,b,r,col,o){const delta=b.map((x,j)=>x-a[j]),l=Math.hypot(...delta);if(l<1e-6)return;const d=delta.map(x=>x/l),h=Math.hypot(d[0],d[2]),u=h>.001?[d[2]/h,0,-d[0]/h]:[1,0,0],v=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]],ends=s=>[[1,1],[-1,1],[-1,-1],[1,-1]].map(([i,j])=>s.map((x,k)=>x+r*(u[k]*i+v[k]*j))),A=ends(a),B=ends(b),pts=[];for(let i=0;i<4;i++){const j=(i+1)%4;pts.push(A[i],B[i],B[j],A[i],B[j],A[j]);}return G.tri(p,pts,col,o);}
 // Original faces/materials, grouped by material for the native batched renderer.
 // High-resolution for display, low-resolution while riding; native baked iridescence
 // and emissive inlays rather than copying the software foundry renderer.
 function board(G,p,id,detail='low',transform=v=>v){
   const m=F.byId[id],model=G.group(p),batches=new Map();
   for(const face of F.mesh(id,detail)){
     const mat=m.mats[face.material],k=face.material;if(!batches.has(k))batches.set(k,{pts:[],colors:[],mat});
     const batch=batches.get(k),points=face.points;
     for(let i=1;i<points.length-1;i++)for(const pt of [points[0],points[i],points[i+1]]){
       batch.pts.push(transform(pt));const hue=mat.pearl||0,phase=pt[2]*2.8+pt[0]*3;
       const base=mat.color.map((c,j)=>clamp((c/255)*(.94+.13*(mat.metal||0))+hue*.12*Math.cos(phase+j*2.094),0,1));batch.colors.push(base);
     }
   }
   for(const {pts,colors,mat} of batches.values())G.tri(model,pts,hex(mat.color),{glow:(mat.emissive||0)*.82,vertexColors:colors,...(mat.metal>.75?{texture:'metal',repeat:[2,2]}:{})});
   return model;
 }
 function makeMounts(G,root,inside){
   const items=[];
   for(const m of mounts){
     const q=G.group(root,m.x,m.y,m.z),moon=m.id==='moonmilk',p=profiles[m.id],metal=moon?'#e7d1af':'#828894',dark=moon?'#897486':'#262432';q.dynamic=true;
     // Rear plate anchors into the existing east bench, front toward aisle.
     const back=G.group(q,.23,0,0);G.box(back,0,0,0,.13,1.64,.14,dark);
     G.box(back,.02,-.81,0,.25,.12,.70,dark);G.box(back,.02,.81,0,.25,.12,.70,dark);
     const radius=moon?.40:.44,vertical=.89;
     if(moon){
       for(let k=0;k<32;k++){let a=k*TAU/32,b=(k+1)*TAU/32;
        const at=t=>[.11,Math.sin(t)*vertical,Math.cos(t)*radius];beam(G,q,at(a),at(b),.025,metal);
        if(k%4!==3)beam(G,q,at(a).map((v,j)=>j===0?v-.035:v),at(b).map((v,j)=>j===0?v-.035:v),.011,['#f3c2e7','#c7f9eb','#e9d2fe','#f9e4ba'][Math.floor(k/8)],glow(.75));
       }
       for(const sign of [-1,1]){G.ball(q,.08,sign*.93,0,.09,.12,.09,'#e3f5ee',7,4,glow(.65));beam(G,q,[.22,sign*.82,0],[.10,sign*.93,0],.037,metal);}
     }else{
       for(const sign of [-1,1])for(const side of [-1,1]){
         const a=[.14,sign*.88,0],b=[.14,sign*.66,side*.44],c=[.045,sign*.29,side*.36],d=[.02,sign*.44,side*.25];
         beam(G,q,a,b,.042,metal);beam(G,q,b,c,.032,metal);beam(G,q,c,d,.025,metal);beam(G,q,[.095,sign*.64,side*.40],[.005,sign*.35,side*.30],.011,p.color,glow(.92));
         G.ball(q,.08,sign*.88,side*.06,.055,.062,.055,p.color,5,3,glow(.9));
       }
       G.tri(q,[[.06,.91,0],[.06,.68,.14],[.06,.68,-.14],[.06,-.91,0],[.06,-.68,-.14],[.06,-.68,.14]],metal);
     }
     const field=G.group(q,-.025,0,0);field.dynamic=true;
     for(const side of [-1,1])for(const y of [-.74,.74])G.ball(field,0,y,side*.23,.035,.035,.035,p.color,6,3,glow(.9));
     const floating=G.group(q,-.17,0,0);floating.dynamic=true;
     // Mapping local deck normal +Y to aisle (-X) and nose +Z vertically.
     board(G,floating,m.id,'high',([x,y,z])=>[-y*.48,z*.48,x*.48]);
     if(G.sign){const plate=G.sign(q,-.32,1.07,0,.94,.22,p.owner.toUpperCase()+' / '+p.name.toUpperCase(),moon?'#b3a0aa':'#393444',moon?'#ffefe1':'#dbffa9',{glow:.35});plate.r[1]=-Math.PI/2;}
     items.push({m,q,field,floating});
   }
   return (time,still,s)=>{
    for(const {m,q,field,floating} of items){
      const pulse=still?1:.85+.15*Math.sin(time*1.8+(m.id==='moonmilk'?0:1.2));field.s=[pulse,pulse,pulse];
      floating.p[1]=still?0:.026*Math.sin(time*1.2);floating.r[2]=still?0:.025*Math.sin(time*.8);
      // Selection does not make a display object vanish when the player returns.
      q.visible=true;
    }
   };
 }
 function makeDock(G,p){
   const q=G.group(p,dock.x,0,dock.z);G.cylinder(q,0,.045,0,.37,.40,.09,12,'#746383');G.cylinder(q,0,.095,0,.27,.31,.08,12,'#28283e');
   G.box(q,0,.52,0,.09,.94,.09,'#73677e');G.box(q,0,1.02,0,.68,.36,.10,'#36304c');G.sign?.(q,0,1.04,.061,.60,.28,'FREERIDE\nPIER','#302b43','#c6ffe7',{glow:.7});G.box(q,0,.79,0,.48,.038,.13,'#a5e8db',glow(.9));
   return q;
 }
 const vec=p=>p.map(v=>v*SCALE);
 function buildCourse(G,p){
   // Full original HBL domain, uniformly projected into this room. Every
   // ramp/roof/rail matches the same metadata used by the physics engine.
   const minX=-C.bounds.x,maxX=C.bounds.x,z0=C.bounds.z0,z1=C.bounds.z1;
   const water=G.group(p);water.dynamic=true;water.coastGround=0;G.box(water,0,-1,(z0+z1)*SCALE/2,260,.13,270,'#555680',{texture:'water',repeat:[35,35],glow:.12});
   G.box(p,0,19,(z0+z1)*SCALE/2,340,100,340,'#77759e',{texture:'sky'});
   const horizon=z1*SCALE+37;G.ball(p,-24,19,horizon,4.6,4.6,4.6,'#ffecd4',20,12,glow(.95));G.ball(p,-12,25,horizon-4,1.85,1.85,1.85,'#b7e2e5',16,9,glow(.9));
   for(let i=0;i<12;i++){const x=-46+i*8.4,z=z1*SCALE+13+Math.sin(i*2.3)*4,h=3.8+2.5*(.5+.5*Math.sin(i*1.7));G.box(p,x,h/2-.6,z,2.1,h,2.3,'#60536f');G.box(p,x,h-.5,z,2.3,.16,2.5,i%3===0?'#d7bffa':'#a5e1dc',glow(.55));}

   const foundation=G.group(p);foundation.dynamic=true;foundation.coastGround=1;G.box(foundation,0,-.40,(z0+z1)*SCALE/2,(maxX-minX)*SCALE,.78,(z1-z0)*SCALE,'#36334a',{texture:'metal',repeat:[16,28]});const ground=G.group(p);ground.dynamic=true;ground.coastGround=2;
   const colors=['#62566f','#6e5c79','#786080','#56747a','#70566f','#67738c','#887483'];
   const b=colors.map(()=>[]),step=3;
   const pt=(x,z)=>vec([x,C.hill(x,z).height,z]);
   for(let x=minX;x<maxX;x+=step)for(let z=z0;z<z1;z+=step){
     const X=Math.min(maxX,x+step),Z=Math.min(z1,z+step),xx=(x+X)/2;
     let k=xx>=-24&&xx<-12?3:xx>=12&&xx<24?4:xx>=-61&&xx<=-53?5:C.hill(xx,(z+Z)/2).height>.2?6:((Math.floor((x-minX)/12)+Math.floor((z-z0)/12))%3);
     const A=pt(x,z),B=pt(x,Z),E=pt(X,Z),Q=pt(X,z);b[k].push(A,B,E,A,E,Q);
   }
   b.forEach((pts,i)=>G.tri(ground,pts,colors[i],{texture:'pavers',repeat:[2,2]}));
   // Lane center dashes and boundary guide rails, outside the active physics geometry.
   for(const x of [-57,-18,18,0])for(let z=z0+4;z<z1;z+=12){if(C.hill(x,z).height>.15||C.ramps.some(r=>x>=r.x0&&x<=r.x1&&z>=r.z0-2&&z<=r.z1+2))continue;G.box(p,x*SCALE,.012,z*SCALE,.047,.012,1.28,x===-18?'#a5e8da':x===18?'#e6a6d9':'#c1aac7',glow(.25));}
   for(const x of [minX,maxX]){
     G.box(p,x*SCALE,.08,(z0+z1)*SCALE/2,.11,.16,(z1-z0)*SCALE,'#c4a4c4',glow(.35));
     for(let z=z0+3;z<z1;z+=18){G.cylinder(p,x*SCALE,.45,z*SCALE,.06,.085,.9,6,'#53465e');G.ball(p,x*SCALE,.92,z*SCALE,.13,.10,.13,'#eac7ff',6,3,glow(.8));}
   }
   for(const z of [z0,z1])G.box(p,0,.08,z*SCALE,(maxX-minX)*SCALE,.16,.11,'#c4a4c4',glow(.35));
   for(const r of C.ramps){
     const A=vec([r.x0,.018,r.z0]),B=vec([r.x1,.018,r.z0]),E=vec([r.x1,r.height,r.z1]),Q=vec([r.x0,r.height,r.z1]),L=vec([r.x0,0,r.z1]),R=vec([r.x1,0,r.z1]);
     triQuad(G,p,A,Q,E,B,'#b79abb',{texture:'metal',repeat:[2,4]});triQuad(G,p,L,Q,E,R,'#5e496a');
     G.tri(p,[A,L,Q,B,E,R],'#5e496a');beam(G,p,Q,E,.038,'#ffe0a7',glow(.95));
     for(let i=1;i<5;i++){let t=1-i/8;beam(G,p,[A[0],A[1]+(Q[1]-A[1])*t+.015,A[2]+(Q[2]-A[2])*t],[B[0],B[1]+(E[1]-B[1])*t+.015,B[2]+(E[2]-B[2])*t],.012,'#d7beea',glow(.3));}
   }
   for(const r of C.roofs){
     const x=(r.x0+r.x1)/2*SCALE,z=(r.z0+r.z1)/2*SCALE,w=(r.x1-r.x0)*SCALE,d=(r.z1-r.z0)*SCALE,h=r.height*SCALE;
     G.box(p,x,h-.12,z,w,.24,d,'#927b9d',{texture:'metal',repeat:[3,5]});G.box(p,x,h-.22,z,w+.08,.08,d+.08,r.hidden?'#bc9be6':'#d8b8cb',glow(.38));
     for(const a of [r.x0+.7,r.x1-.7])for(let c=r.z0+2;c<r.z1;c+=13)G.box(p,a*SCALE,h/2-.15,c*SCALE,.20,h-.25,.20,'#51495d');
     if(!r.hidden){const plaque=G.sign?.(p,x,h+.22,r.z0*SCALE-.045,Math.min(w,2.75),.40,r.name.toUpperCase(),'#494157','#ffe1ef',{glow:.3});if(plaque)plaque.r[1]=Math.PI;}
   }
   for(const r of C.pads){const x=(r.x0+r.x1)*SCALE/2,z=(r.z0+r.z1)*SCALE/2,y=(r.y||0)*SCALE+.016,w=(r.x1-r.x0)*SCALE,d=(r.z1-r.z0)*SCALE;
     G.box(p,x,y,z,w,.018,d,'#b49b78',glow(.18));for(let i=0;i<3;i++){const a=(i+1)/4;G.box(p,x,y+.014,z-d/2+d*a,w*.9,.015,.038,'#fff0b4',glow(.75));}}
   for(const w of C.walls){
     const pt=(a,z)=>vec([w.x0+(w.side||1)*w.radius*Math.sin(a),w.radius*(1-Math.cos(a)),z]);
     for(let i=0;i<16;i++){const a=i*Math.PI/32,b=(i+1)*Math.PI/32;
       for(let z=w.z0;z<w.z1;z+=7){const v=Math.min(w.z1,z+7);triQuad(G,p,pt(a,z),pt(b,z),pt(b,v),pt(a,v),i%2?'#6e8e9c':'#5c788c',{texture:'metal',repeat:[1,2]});}
       beam(G,p,pt(a,w.z0),pt(a,w.z1),.014,'#9ff1e2',glow(.65));
     }
     const A=pt(Math.PI/2,w.z0),B=pt(Math.PI/2,w.z1),Q=A.map((v,j)=>j===1?v+w.verticalHeight*SCALE:v),R=B.map((v,j)=>j===1?v+w.verticalHeight*SCALE:v);
     triQuad(G,p,A,B,R,Q,'#68798f',{texture:'metal',repeat:[4,2]});beam(G,p,Q,R,.037,'#bdf8e8',glow(.85));
   }
   for(const r of C.rails){for(let j=1;j<r.points.length;j++){
     const a=vec(r.points[j-1]),b=vec(r.points[j]);beam(G,p,a,b,.037,'#65566d');beam(G,p,a.map((v,i)=>i===1?v+.015:v),b.map((v,i)=>i===1?v+.015:v),.017,r.color,glow(.95));
     if(j%4===1&&r.id!=='overlook-link'){let h=Math.max(.02,a[1]-.045);G.box(p,a[0],h/2,a[2],.08,h,.08,'#615368');}
   }}
   return {animate(){}};
 }
 function create(G,root,state,{quay=false}={}){
   const id=valid(state.mobility?.board)?state.mobility.board:'moonmilk',profile=profiles[id],p=params(id);
   let route=state.mobility?.route||profile.route,sim,heading=0,lastDir=1,clock=0,lastTrail=0,trailCursor=0,lastPos=null,notice='',noticeUntil=0,attached=null;
   const base=G.group(root);base.dynamic=true;const tilt=G.group(base);tilt.dynamic=true;
   const pivot=G.group(tilt);pivot.dynamic=true;const shell=board(G,pivot,id,'low');shell.s=[.47,.47,.47];
   const trails=Array.from({length:20},(_,i)=>{const n=G.group(root);n.dynamic=true;n.visible=false;n.opacity=.8;G.box(n,0,0,0,.026,.025,1,profile.color,glow(.85));return {n,at:-100};});
   function reset(next=route,position=null){
     route=routes.some(([r])=>r===next)?next:profile.route;state.mobility.route=route;
     const start=position||C.starts[route]||C.starts[profile.route],surface=quay?P.flat(start.x,start.z):C.terrain(start.x,start.z);
     sim=P.createState(p,{x:start.x,z:start.z,y:(start.y??surface.height)+p.hoverHeight,yaw:start.yaw??0});
     heading=sim.yaw;lastDir=1;lastPos=null;lastTrail=0;trails.forEach(t=>{t.n.visible=false;t.at=-100;});notice='';noticeUntil=0;
     sync();
   }
   function sync(){
     state.x=sim.x*SCALE;state.z=sim.z*SCALE;state.yaw=sim.yaw+Math.PI;state.face=state.yaw;
     if(state.mobility)state.mobility.best=Math.max(state.mobility.best||0,sim.score);
   }
   function clearTrail(){lastPos=null;trails.forEach(t=>t.n.visible=false);}
   function remember(k){if(k==='a'||k==='arrowleft')lastDir=-1;if(k==='d'||k==='arrowright')lastDir=1;}
   function step(dt,keys,allowed,still,audio){
     if(dt<=0)return;clock+=dt;
     let input={};for(const k of keys)input[KEYMAP[k]||k]=true;
     if(input.a&&!input.d)lastDir=-1;else if(input.d&&!input.a)lastDir=1;
     input.spinSteer=lastDir;input.overhead=!!(input.shift&&input.f||input.overhead);
     const terrain=quay?P.flat:C.terrain;
     // Small fixed substeps from the original engine plus host collision guard.
     // The quay remains dry, gate-aware and obstacle-aware; never tunnel even during Q.
     let rem=Math.min(dt,.1),events=[];
     while(rem>1e-7){const h=Math.min(1/120,rem),x=sim.x,z=sim.z;
       P.advance(sim,input,h,p,terrain);events.push(...sim.events);
       if(quay&&!allowed(sim.x*SCALE,sim.z*SCALE)){
         if(allowed(x*SCALE,sim.z*SCALE)){sim.x=x;sim.vx=0;}else if(allowed(sim.x*SCALE,z*SCALE)){sim.z=z;sim.vz=0;}else{sim.x=x;sim.z=z;sim.vx=sim.vz=0;}
         sim.speed=Math.hypot(sim.vx,sim.vz);sim.forwardSpeed=sim.vx*Math.sin(sim.yaw)+sim.vz*Math.cos(sim.yaw);
         notice='SHORELINE · FIELD BRAKE';noticeUntil=clock+.7;
       }else if(!quay&&(Math.abs(sim.x)>C.bounds.x-1||sim.z<C.bounds.z0+1||sim.z>C.bounds.z1-1)){
         sim.x=clamp(sim.x,-C.bounds.x+1,C.bounds.x-1);sim.z=clamp(sim.z,C.bounds.z0+1,C.bounds.z1-1);sim.vx*=.35;sim.vz*=.35;sim.speed=Math.hypot(sim.vx,sim.vz);
       }
       rem-=h;
     }
     for(const e of events){audio?.event(e,sim);
       if(e.type==='landing'){notice=e.clean?'LANDING · '+(e.grade||(e.perfect?'PERFECT':'CLEAN'))+' · '+Math.round((e.retention??1)*100)+'%':'HARD LANDING · '+Math.round((e.retention??0)*100)+'%';noticeUntil=clock+1.9;}
       else if(e.type==='spin-exit'&&e.clean){notice='SPIN · '+(e.grade||(e.perfect?'PERFECT':'CLEAN'))+' · '+Math.round((e.retention??1)*100)+'%';noticeUntil=clock+1.7;}
       else if(e.type==='spin-lock'){notice='SPIN LOCK · PERFECT';noticeUntil=clock+1.7;}
       else if(e.type==='trick-buff'){notice='CLEAN TRICK · DRIVE +'+Math.round((sim.buffPower||0)*100)+'%';noticeUntil=clock+2.2;}
       else if(e.type==='shortcut'){notice='SHORTCUT · '+e.id;noticeUntil=clock+2.0;}
       else if(e.type==='flow-link'){notice=e.count+' STAGE FLOW · '+e.label;noticeUntil=clock+1.8;}
     }
     audio?.update(sim,p);sync();
     const target=sim.wall?sim.wallHeading:sim.yaw;heading+=Math.atan2(Math.sin(target-heading),Math.cos(target-heading))*(still?1:1-Math.exp(-6*dt));
     updateTrail(still);
   }
   function updateTrail(still){
     if(still){clearTrail();return;}
     for(const t of trails){const age=clock-t.at;t.n.visible=age<.80;t.n.opacity=Math.max(0,.78*(1-age/.80));}
     if(clock-lastTrail<.045||sim.speed<2)return;lastTrail=clock;
     const pos=[sim.x*SCALE,Math.max(.03,sim.y*SCALE-.025),sim.z*SCALE];
     if(lastPos){const a=lastPos,b=pos,dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],len=Math.hypot(dx,dy,dz);if(len>.02&&len<2){
       const t=trails[trailCursor++%trails.length];t.at=clock;t.n.visible=true;t.n.opacity=.78;t.n.p=a.map((v,i)=>(v+b[i])/2);t.n.r=[-Math.atan2(dy,Math.hypot(dx,dz)),Math.atan2(dx,dz),0];t.n.s=[1+Math.min(1,sim.speed/32),1,len];
     }}lastPos=pos;
   }
   function pose(actor,t,still){
     const yaw=(sim.wall?sim.wallHeading:sim.yaw)+(sim.groundSpinYaw||0);
     base.p=[sim.x*SCALE,sim.y*SCALE,sim.z*SCALE];base.r[1]=yaw;tilt.r[2]=sim.wallTilt||0;
     pivot.r=[-(sim.spin+sim.pitch),sim.trickYaw+sim.overheadYaw,sim.roll];pivot.p=[0,sim.overheadLift*.92,0];
     if(attached===actor){actor.root.p=[.055,.075,0];actor.root.r=[0,Math.PI*.53,sim.lean*.45];}
     else{actor.root.p=[base.p[0],base.p[1]+.075,base.p[2]];actor.root.r=[0,yaw+Math.PI*.53,(sim.wallTilt||0)*.75+sim.lean*.6];}
     actor.ridePose?.(sim,id,still);
   }
   function camera(){const x=state.x,z=state.z,y=sim.y*SCALE,lead=1.1+Math.min(sim.speed/18,1.3),d=4.2+Math.min(sim.speed/40,1)*1.15;
     return [[x-Math.sin(heading)*d,y+2.65+Math.min(sim.speed/38,1)*.45,z-Math.cos(heading)*d],[x+Math.sin(heading)*lead,y+1.01,z+Math.cos(heading)*lead]];}
   function status(){return {profile,route,sim,notice:clock<noticeUntil?notice:'',params:p};}
   function attach(actor){if(attached===actor)return;root.children=root.children.filter(n=>n!==actor.root);tilt.children.push(actor.root);attached=actor;pose(actor,0,true);}
   function dispose(){base.visible=false;clearTrail();
     if(attached){tilt.children=tilt.children.filter(n=>n!==attached.root);root.children.push(attached.root);attached.root.p=[state.x,0,state.z];attached.root.r=[0,state.face,0];attached.resetRidePose?.();attached=null;}
     const discard=new Set([base,...trails.map(t=>t.n)]);root.children=root.children.filter(n=>!discard.has(n));}
   reset(route,quay?{x:state.x/SCALE,z:state.z/SCALE,y:0,yaw:state.face+Math.PI}:null);
   return {reset,step,pose,camera,status,remember,attach,dispose,quay};
 }
 let drive=null;
 function audio(prefs,enabled){
   if(!drive&&window.HoverboardAudio)drive=new HoverboardAudio.Engine(window.AudioContext||window.webkitAudioContext);
   if(!drive)return null;drive.setVolume(Math.min(1,(prefs.volume??.65)*.92));drive.setEnabled(!!prefs.audioEnabled);drive.setActive(!!enabled);return drive;
 }
 function silence(){drive?.setActive(false);}
 // Start the board audio inside a mount or ride gesture so the browser lets it play.
 function unlock(prefs){const e=audio(prefs,true);if(e&&!e.ctx)e.unlock?.();return e;}
 return {SCALE,profiles,routes,mounts,dock,valid,params,init,select,available,pad,board,makeMounts,makeDock,buildCourse,create,KEYMAP,audio,unlock,silence};
})();
