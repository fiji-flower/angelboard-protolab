/* Rigid articulated meshes. Fiji faces local -Z, merchandise faces +Z. */
window.TuesdayModels = (() => {
  "use strict";
  const tau=Math.PI*2;
  const ink="#271c3c", plum="#553261", lilac="#b39ad9", mint="#94e4e5", pink="#f080c2", gold="#ffd492";
  const light={glow:.55}, cloth={texture:"fabric"}, shell={texture:"glass",glow:.16};
  function joint(G,p,x,y,z){const n=G.group(p,x,y,z);n.dynamic=true;return n;}
  function loop(G,p,x,y,z,a,b,thick,color,flat=false) {
    const points=[], count=14;
    const at=(i,outer)=>{const angle=tau*i/count;return flat?[x+(a+outer)*Math.cos(angle),y,z+(b+outer)*Math.sin(angle)]:[x+(a+outer)*Math.cos(angle),y+(b+outer)*Math.sin(angle),z];};
    for(let i=0;i<count;i++){const u=at(i,0),v=at(i+1,0),w=at(i+1,-thick),q=at(i,-thick);points.push(u,v,w,u,w,q);
      if(flat){const lower=pt=>[pt[0],pt[1]-thick*.62,pt[2]];points.push(u,lower(u),lower(v),u,lower(v),v,q,w,lower(w),q,lower(w),lower(q));}}
    G.tri(p,points,color,light);
  }
  // Shared low-poly chromatic ring, independently animated in the explorer.
  function cueRing(G,p,r,thick,offset=0){
    const hues=["#ff83b9","#ffb77b","#fff3a0","#8bf5bd","#7cdbff","#a6a0ff","#e4a1ff"],n=28;
    const ring=joint(G,p,0,0,0);ring.visible=false;
    for(let j=0;j<7;j++){const pts=[];for(let i=j*4;i<j*4+4;i++){
      const a=i*tau/n,b=(i+1)*tau/n,s=r-thick;
      pts.push([r*Math.cos(a),0,r*Math.sin(a)],[r*Math.cos(b),0,r*Math.sin(b)],[s*Math.cos(b),0,s*Math.sin(b)],[r*Math.cos(a),0,r*Math.sin(a)],[s*Math.cos(b),0,s*Math.sin(b)],[s*Math.cos(a),0,s*Math.sin(a)]);
    }G.tri(ring,pts,hues[(j+offset)%7],{glow:.85});}return ring;
  }
  function star(G,p,x,y,z,r,color) {
    const pts=[];let last=[x,y+r,z];
    for(let i=1;i<=10;i++){const t=i*Math.PI/5,d=i%2?r*.45:r;const next=[x+Math.sin(t)*d,y+Math.cos(t)*d,z];pts.push([x,y,z],last,next);last=next;}
    G.tri(p,pts,color,light);
  }
  function wings(G,p,x,y,z,s,c) {
    for(const side of [-1,1]){const q=G.group(p,x,y,z);q.s=[s*side,s,s];
      G.tri(q,[[.01,0,0],[.55,.28,0],[.37,.02,0],[.01,0,0],[.36,-.03,0],[.12,-.14,0],[.01,-.025,0],[.22,-.14,0],[.04,-.24,0]],c,light);}
    star(G,p,x,y-.04*s,z+.001,s*.16,c);
  }
  function hibiscus(G,p,x,y,z,r) {
    const bloom=G.group(p,x,y,z);
    for(let i=0;i<5;i++){
      const a=tau*i/5+.34,at=(angle,d,h)=>[Math.cos(angle)*d,Math.sin(angle)*d,h];
      const base=[0,0,0], l=at(a-.55,r*.80,.009), tip=at(a+.03,r,.018), rr=at(a+.60,r*.65,.020),fold=at(a,r*.56,.03);
      G.tri(bloom,[base,l,fold,l,tip,fold,fold,tip,rr,base,fold,rr],i%2?"#ffb5a3":"#ffe0aa",{glow:.22});
      G.tri(bloom,[base,at(a-.22,r*.50,.034),fold],"#ec7494");
    }
    G.ball(bloom,.008,.012,.033,r*.16,r*.16,r*.15,gold,6,3,light);
  }
  function lock(G,p,base,tip,width,color,shade) {
    const [x,y,z]=base,l=[x-width,y,z-.018],r=[x+width,y-.017,z],ridge=[x,y+.023,z+.052];
    G.tri(p,[l,ridge,tip],color);G.tri(p,[ridge,r,tip],shade);G.tri(p,[r,l,tip],shade);
  }
  // Broad locks break along their ridge before tapering. The rear layers
  // sweep diagonally across one another, keeping Fiji's silhouette in profile.
  function hairBlade(G,p,base,tip,w,c,shade) {
    const [x,y,z]=base,[tx,ty,tz]=tip,mid=[x+(tx-x)*.54,y+(ty-y)*.46,z+(tz-z)*.58+.028];
    const l=[x-w,y,z],r=[x+w,y-.012,z],ml=[mid[0]-w*.89,mid[1],mid[2]],mr=[mid[0]+w*.57,mid[1]-.014,mid[2]];
    const ridge=[mid[0],mid[1]+.025,mid[2]+.039];
    G.tri(p,[l,r,ridge,l,ridge,ml,ml,ridge,tip],c);G.tri(p,[r,mr,ridge,ridge,mr,tip],shade);
    G.tri(p,[l,ml,tip,l,tip,r,r,tip,mr],shade);
  }
  function fiji(G,parent) {
    const root=joint(G,parent,0,0,0), torso=joint(G,root,0,.92,0), head=joint(G,torso,0,.66,0);
    const skin="#bd806f",sun="#d39980",violet="#67446f",rose="#dc6d9f";
    const legs=[],arms=[];
    for(const k of [-1,1]){
      const leg=joint(G,root,k*.105,.80,0);legs.push(leg);
      G.ball(leg,0,-.15,0,.104,.225,.095,skin,7,4);
      G.cylinder(leg,0,-.43,.003,.084,.064,.29,7,"#70506c",cloth);
      for(const v of [-.32,-.38,-.45])G.cylinder(leg,0,v,.003,.085,.081,.018,7,"#9a7497");
      G.box(leg,0,-.623,-.018,.168,.207,.19,ink,cloth);
      G.box(leg,0,-.728,-.047,.181,.095,.28,"#453649");
      G.box(leg,0,-.778,-.046,.194,.044,.29,"#a58cac");
      G.box(leg,0,-.61,-.124,.106,.026,.016,"#c6b1c1");
      const arm=joint(G,torso,k*.222,.435,0);arms.push(arm);
      G.ball(arm,0,-.077,0,.084,.11,.082,sun,7,4);
      const sleeve=G.cylinder(arm,k*.025,-.223,.013,.11,.136,.25,7,lilac,cloth);sleeve.r[2]=k*.09;
      G.cylinder(arm,k*.035,-.353,.023,.129,.084,.045,7,"#745e9b");
      G.cylinder(arm,k*.025,-.132,.012,.112,.115,.026,7,"#dbb5d8",cloth);
      G.tri(arm,[[k*.02,-.185,.124],[k*.061,-.242,.15],[k*.021,-.257,.146],[k*.021,-.257,.146],[-k*.011,-.232,.14],[k*.02,-.185,.124]],"#9a7caa");
      G.ball(arm,k*.034,-.408,.009,.063,.075,.06,skin,6,4);
      G.cylinder(arm,k*.035,-.368,.022,.075,.076,.027,7,ink);
    }
    G.ball(torso,0,.23,0,.226,.285,.138,ink,8,5,cloth);
    G.cylinder(torso,0,-.035,0,.17,.235,.20,10,"#57395b",cloth);
    G.cylinder(torso,0,-.008,0,.184,.197,.057,10,"#2e203e");G.box(torso,0,.008,-.194,.071,.04,.018,"#c7b5c5");
    G.ball(torso,0,.442,-.007,.195,.116,.115,sun,8,4);
    G.cylinder(torso,0,.525,0,.073,.076,.13,8,skin);
    G.cylinder(torso,0,.512,0,.079,.081,.038,8,ink);
    for(const k of [-1,1]){
      const strap=G.box(torso,k*.139,.384,-.087,.037,.17,.036,"#332438");strap.r[2]=k*.12;
      G.box(torso,k*.14,.373,-.109,.041,.025,.009,"#c8b7c1");
      const back=G.box(torso,k*.151,.26,.103,.035,.33,.036,"#46334f");back.r[2]=k*.19;
    }
    G.box(torso,0,.175,.133,.287,.275,.109,"#4f365e",cloth);
    G.box(torso,0,.22,.201,.266,.125,.033,"#79577e");wings(G,torso,0,.210,.221,.175,"#ffbae8");
    G.ball(head,0,.007,-.008,.16,.192,.143,sun,9,6);
    for(const k of [-1,1]){
      G.ball(head,k*.148,-.002,0,.038,.061,.028,skin,6,4);
      const eye=G.group(head,k*.066,.022,-.130);eye.r[1]=k*.28;
      G.ball(eye,0,0,0,.043,.021,.009,"#ffe2d6",7,4);
      G.ball(eye,k*.002,.003,-.006,.022,.021,.007,"#684b74",6,4);G.box(eye,k*.001,.004,-.012,.014,.029,.009,ink);
      G.box(eye,-.007,.013,-.017,.009,.008,.003,"#ffffff",light);
      const liner=G.box(eye,0,.020,-.009,.09,.011,.012,ink);liner.r[2]=k*.12;
      G.tri(eye,[[k*.036,.017,-.014],[k*.059,.034,-.012],[k*.043,.011,-.012]],ink);
      const brow=G.box(eye,0,.05,.001,.065,.01,.011,violet);brow.r[2]=k*.13;
      loop(G,head,k*.161,-.066,-.007,.026,.043,.006,gold);
    }
    G.ball(head,0,-.018,-.144,.020,.029,.025,skin,5,3);
    G.tri(head,[[-.034,-.064,-.131],[.037,-.057,-.132],[.012,-.075,-.130]],"#854963");
    const plaster=G.box(head,-.093,-.034,-.107,.047,.017,.01,"#c8b4d0");plaster.r[2]=-.21;
    G.ball(head,0,.08,.014,.178,.143,.153,"#c26799",9,5);
    const dyes=["#f58bbd","#da71a5","#c35f9a","#ef83b3"];
    for(let layer=0;layer<3;layer++)for(let i=0;i<7;i++){
      const a=-1.50+i*.50,k=Math.sin(a),b=Math.cos(a),sweep=-.064+.011*layer;
      const start=[k*.125+layer*.006,.14-layer*.053,b*.089+.009];
      const end=[k*(.261+layer*.016)+sweep,-.063-layer*.097-b*.052+(i%2)*.023,b*(.18+layer*.054)+.031];
      hairBlade(G,head,start,end,.065+layer*.007,layer===2?["#9869a6","#af6aa6","#b763a8"][i%3]:dyes[(i+layer)%4],layer===2?violet:"#aa508a");
    }
    hairBlade(G,head,[.016,.134,.108],[-.285,-.106,.244],.074,"#f489b5","#c96096");
    hairBlade(G,head,[.054,.083,.127],[-.190,-.222,.297],.068,"#df76ac","#ba5b98");
    for(const k of [-1,1]){
      lock(G,head,[k*.136,.123,-.027],[k*.209,-.23,-.088],.045,dyes[0],rose);
      lock(G,head,[k*.12,.156,-.068],[k*.183,-.111,-.159],.054,dyes[1],"#aa508c");
    }
    for(const [x,tip] of [[-.093,-.099],[-.037,-.061],[.047,.026],[.111,.094]])lock(G,head,[x,.155,-.075],[tip,.057+(x<0?.014:0),-.149],.046,dyes[2],rose);
    const flower=G.group(head,.162,.112,.066);flower.r[1]=.68;hibiscus(G,flower,0,0,0,.133);
    let cycle=0,previous=0;
    return {root,head,arms,ridePose(s,id,still){
      const air=s.airborne?1:0,grab=s.grabPose||0,crouch=.045+(id==="thornscript"?.045:0)+.07*air+.10*grab+.06*(s.driftBlend||0),halo=s.overheadLift>0.4;
      torso.p[1]=.92-crouch;torso.r[0]=-.10-(s.driftBlend||0)*.14;head.r[2]=-(s.lean||0)*.22;
      legs.forEach((leg,i)=>{const sign=i?1:-1;leg.r=[.12+crouch*1.5,sign*.14,sign*.24];leg.p[0]=sign*.14;leg.p[1]=.80-crouch*.65;});
      arms.forEach((arm,i)=>{const sign=i?1:-1;arm.r=[halo?2.35:-.20-grab*.48,0,sign*(halo?.53:id==="moonmilk"?.78:.52)];});
      if(s.grab&&!halo){const i=s.grab.dir==="a"?0:1;arms[i].r[0]=1.05;arms[i].r[2]=(i?1:-1)*.28;}
    },resetRidePose(){torso.r[0]=0;torso.p[1]=.92;head.r[2]=0;legs.forEach((leg,i)=>{leg.r=[0,0,0];leg.p[0]=(i?1:-1)*.105;leg.p[1]=.80;});arms.forEach(arm=>arm.r=[0,0,0]);},animate(t,speed,still){
      const dt=Math.min(.1,Math.max(0,t-previous));previous=t;cycle+=dt*speed*10;
      const wave=Math.sin(cycle)*speed;
      torso.p[1]=.92+(still?0:Math.sin(t*2.1)*.006+Math.abs(wave)*.022);
      head.r[2]=still?0:Math.sin(t*1.35)*.022;
      legs.forEach((leg,i)=>leg.r[0]=(i?1:-1)*wave*.55);
      arms.forEach((arm,i)=>arm.r[0]=(i?-1:1)*wave*.31);
    }};
  }
  function spirit(G,p,c,expressive=false) {
    const body=expressive?joint(G,p,0,0,0):p;if(expressive)p.body=body;
    G.ball(body,0,.10,0,.29,.31,.24,c,9,5,{glow:.22});
    G.cylinder(body,0,-.045,0,.271,.30,.19,9,c,{glow:.19});
    for(let i=0;i<7;i++){const a=i*tau/7;G.cylinder(body,Math.sin(a)*.215,-.143+Math.cos(a)*.012,Math.cos(a)*.17,.097,.022,.16,5,i%2?c:"#bb9bd9");}
    const hands=[],eyes=[];
    for(const k of [-1,1]){const arm=G.ball(body,k*.31,.04,0,.12,.061,.062,c,6,4);arm.r[2]=k*.57;arm.dynamic=expressive;hands.push(arm);
      const eye=G.box(body,k*.092,.124,.218,.044,.083,.024,ink);eye.dynamic=expressive;eyes.push(eye);}
    const mouth=G.box(body,0,.064,.241,.034,.014,.008,plum);mouth.dynamic=expressive;
    const halo=expressive?joint(G,p,0,.477,0):p;loop(G,halo,0,expressive?0:.477,0,.195,.13,.028,gold,true);
    if(expressive){p.hands=hands;p.eyes=eyes;p.mouth=mouth;p.halo=halo;const marks=joint(G,body,0,0,0);p.fearMarks=marks;marks.visible=false;for(const k of [-1,1]){G.ball(marks,k*.245,.245,.16,.025,.048,.022,"#c5b2f1",6,4,light);}}
  }
  function object(G,parent,id) {
    if(id==="pinkGlass"||id==="meridianCrystal")return Jelly.shard(G,parent,id==="pinkGlass");
    const p=G.group(parent);p.dynamic=true;
    if(id==="signalGhost"){
      const body=joint(G,p,0,0,0);p.body=body;
      G.ball(body,0,.08,0,.38,.43,.30,"#d9c8e8",10,6,shell);
      for(let i=0;i<8;i++){const a=i*tau/8;G.tri(body,[[.34*Math.cos(a),-.05,.26*Math.sin(a)],[.34*Math.cos(a+.78),-.05,.26*Math.sin(a+.78)],[.33*Math.cos(a+.39),-.43,.25*Math.sin(a+.39)]],i%2?"#c0abd9":"#e5d9ed",shell);}
      G.box(body,0,.12,.265,.53,.34,.08,"#473952");G.box(body,0,.12,.312,.47,.28,.025,"#132c35");
      const eyes=joint(G,body,0,0,0),waves=joint(G,body,0,0,0);p.eyes=eyes;p.waves=waves;
      for(const x of [-.12,.12]){const e=G.box(eyes,x,.14,.335,.065,.105,.016,"#bdfbe7",light);e.dynamic=true;}
      for(let j=0;j<3;j++)for(let i=0;i<12;i++){const n=G.box(waves,-.205+i*.037,.21-j*.085+Math.sin(i*1.3+j)*.02,.336,.039,.014,.013,["#8bf5bd","#edb2d5","#f1dfb9"][j],light);n.dynamic=true;n.base=n.p[1];n.waveRow=j;n.waveIndex=i;}
      const halo=joint(G,p,0,.64,0);p.halo=halo;
      const hues=["#ff83b9","#ffb77b","#fff3a0","#8bf5bd","#7cdbff","#a6a0ff","#e4a1ff"];
      for(let i=0;i<35;i++){const a=i*tau/35,b=(i+1)*tau/35,r=.48,s=.4345;G.tri(halo,[[r*Math.cos(a),0,r*Math.sin(a)],[r*Math.cos(b),0,r*Math.sin(b)],[s*Math.cos(b),0,s*Math.sin(b)],[r*Math.cos(a),0,r*Math.sin(a)],[s*Math.cos(b),0,s*Math.sin(b)],[s*Math.cos(a),0,s*Math.sin(a)]],hues[Math.floor(i/5)],light);}
      const hands=joint(G,body,0,0,0);p.hands=hands;for(const side of [-1,1]){const hand=joint(G,hands,side*.34,-.07,.17);G.ball(hand,0,0,0,.085,.105,.07,"#e3cfea",8,5,shell);}
      const fragments=joint(G,p,0,0,0);p.fragments=fragments;for(let i=0;i<5;i++){const a=i*tau/5;G.box(fragments,.48*Math.cos(a),-.15+i*.09,.35*Math.sin(a),.06,.035,.055,hues[i],light);}
      p.pulse=joint(G,p,0,0,0);loop(G,p.pulse,0,.12,0,.53,.53,.018,"#e4a1ff",true);p.pulse.visible=false;p.pulse2=joint(G,p,0,0,0);loop(G,p.pulse2,0,.12,0,.53,.53,.014,"#fff3a0",true);p.pulse2.visible=false;
      p.invitationRings=Array.from({length:2},(_,i)=>cueRing(G,p,.57,.035,i*2));
    }else if(id==="serviceKey"){
      loop(G,p,0,.14,0,.12,.12,.035,gold);G.box(p,0,-.10,0,.065,.37,.045,gold);G.box(p,.085,-.22,0,.16,.065,.045,gold);G.box(p,.06,-.12,0,.11,.055,.045,gold);
    }else if(id==="receiver"){
      G.box(p,0,0,0,.65,.28,.39,"#695b80",shell);const monitor=joint(G,p,0,0,0);p.monitor=monitor;G.box(monitor,0,.08,.205,.44,.14,.025,"#122c35");for(let i=0;i<12;i++)G.box(monitor,-.19+i*.034,.08+Math.sin(i)*.035,.223,.031,.014,.008,mint,light);for(const x of [-.23,.23])G.cylinder(p,x,.17,0,.048,.048,.08,8,gold);G.cylinder(p,.27,.40,-.12,.015,.025,.55,6,lilac);G.sign(p,0,-.025,-.201,.54,.09,"PROPERTY OF: ME","#e7d6bb","#514456",light);G.sign(p,0,-.105,-.202,.60,.06,"IF FOUND: I WAS PROBABLY USING IT.","#e7d6bb","#514456",light);const optical=joint(G,p,0,0,0);optical.visible=false;p.optical=optical;G.opticalPlane(optical,0,.08,.275,.45,.145);const key=joint(G,p,.13,.154,.07);p.activation=key;G.cylinder(key,0,0,0,.058,.063,.041,10,"#8bf5bd",light);G.cylinder(p,.13,.143,.07,.073,.073,.018,10,"#273a43");const pulse=joint(G,p,.13,.168,.07);p.buttonPulse=pulse;pulse.visible=false;loop(G,pulse,0,0,0,.085,.085,.009,"#8bf5bd",true);const arcs=joint(G,p,0,0,0);arcs.visible=false;p.arcs=arcs;for(let i=0;i<4;i++){const side=i%2?1:-1,z=i<2?.13:-.13;G.tri(arcs,[[side*.27,.13,z],[side*.37,.23,z],[side*.31,.17,z],[side*.37,.23,z],[side*.44,.20,z],[side*.40,.31,z]],i%2?"#ff36ef":"#00ffe5",light);}
      p.captureRings=Array.from({length:3},(_,i)=>cueRing(G,p,.16,.025,i*2));
    }else if(id==="ghost"||id==="charm"){
      spirit(G,p,id==="ghost"?"#a1d9d0":"#d4acee",id==="ghost");
      if(id==="charm"){
        for(let i=0;i<6;i++)loop(G,p,.14+i*.035,.47+Math.sin(i*.59)*.12,-i*.022,.028,.037,.009,i%2?gold:"#c9b9d6");
        star(G,p,.327,.357,-.112,.075,gold);wings(G,p,0,.025,-.236,.17,"#795983");
      }
    }else if(id==="tape"){
      G.box(p,0,.044,0,.77,.49,.27,"#aa85ce",shell);
      G.box(p,0,.045,.145,.68,.39,.026,"#d8a6de",shell);G.box(p,0,.02,.164,.58,.22,.018,"#6a577d",{texture:"crt"});
      for(const k of [-1,1]){loop(G,p,k*.137,.029,.18,.068,.067,.019,"#ddc5de");G.box(p,k*.137,.029,.183,.022,.043,.013,ink);}
      wings(G,p,0,.195,.165,.17,gold);
      for(let i=0;i<4;i++)G.box(p,-.23+i*.117,.305,-.009,.084,.052,.13,i===3?pink:lilac);
      G.box(p,0,.06,-.149,.43,.18,.017,"#70567d");wings(G,p,0,.068,-.16,.25,"#efc5d9");
      for(let i=0;i<4;i++)G.box(p,-.17+.06*i,-.115,-.145,.039,.022,.018,plum);
      for(let i=0;i<14;i++){
        const a=-.04+i*Math.PI/13,x=.507*Math.cos(a),y=.028+.48*Math.sin(a);
        const pad=G.box(p,x,y,-.10,.097,.11,.085,i%3?ink:"#805f92");pad.r[2]=a;
      }
      for(const k of [-1,1]){G.ball(p,k*.472,.017,-.063,.102,.139,.114,lilac,8,5);
        star(G,p,k*.466,.016,.043,.078,gold);}
    }else if(id==="token"){
      const disk=G.cylinder(p,0,0,0,.235,.235,.068,12,"#89d5d9",shell);disk.r[0]=Math.PI/2;
      loop(G,p,0,0,.036,.193,.193,.016,gold);star(G,p,0,0,.043,.113,"#edafdf");wings(G,p,0,0,-.037,.23,plum);
    }else if(id==="cup"){
      G.cylinder(p,0,.082,0,.106,.076,.16,6,"#f4c79d");G.cylinder(p,0,.161,0,.092,.092,.004,6,"#7d545d");
      loop(G,p,.107,.10,0,.057,.041,.017,"#f4ccab");G.cylinder(p,0,.008,0,.157,.144,.017,9,"#d7a7ab");
    }else if(id==="raccoon"){
      G.ball(p,0,.285,0,.33,.255,.41,"#9d91ad",8,5);G.ball(p,0,.447,.283,.255,.226,.222,"#c7b4c3",8,5);
      for(const k of [-1,1]){
        G.tri(p,[[k*.085,.572,.29],[k*.254,.748,.21],[k*.247,.51,.275]],"#beadbd");
        G.tri(p,[[k*.137,.57,.301],[k*.233,.697,.22],[k*.211,.56,.29]],ink);
        const mask=G.ball(p,k*.102,.46,.464,.101,.068,.036,ink,7,4);mask.r[2]=k*.19;
        G.ball(p,k*.10,.478,.495,.014,.016,.011,"#fff2ed",5,3,light);
        G.ball(p,k*.17,.096,.105,.085,.099,.14,plum,6,4);
      }
      G.ball(p,0,.38,.478,.108,.08,.073,"#ddcbd2",7,4);G.ball(p,0,.399,.544,.046,.031,.025,ink,6,3);
      const hues=["#ae76b8","#94ced1","#df9dc4","#e6bc90","#ae8dc2","#88bdc6"];
      hues.forEach((c,i)=>G.ball(p,.09+i*.08,.25+i*.033,-.24-i*.034,.118,.136-i*.006,.146-i*.006,c,7,4));
      star(G,p,0,.553,.458,.036,gold);
    }
    return p;
  }
  return {fiji,object,wings};
})();
