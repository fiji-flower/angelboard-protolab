// AngelMech environments. Distances are metres, Y is up, and the alley runs
// toward -Z. The collision/interaction data can be edited independently.
window.TuesdayPlaces = (() => {
  "use strict";
  const PI = Math.PI, TAU = PI * 2;
  const C = {
    ink:"#21162f", hull:"#30213f", iron:"#3f374e", silver:"#9189a1",
    plum:"#4d3158", brick:"#73516d", sea:"#343269", dusk:"#604884",
    cedar:"#75465b", coral:"#b96186", amber:"#ffc28e", cream:"#ffe0b5",
    rose:"#f783d5", ice:"#97e2ec", orchid:"#ad77d7", mint:"#ade9d9",
    leaf:"#496352", moss:"#778052", shadowLeaf:"#354945"
  };
  const mat = (texture,u=1,v=1,glow=0) => ({texture,repeat:[u,v],glow});
  const glow = value => ({glow:value});
  function random(seed) {
    const v = Math.sin(seed*134.231+19.73)*43758.5453;
    return v-Math.floor(v);
  }

  // A square-section rod between arbitrary points. One mesh suffices for a
  // sloping rail, overhead wire, palm rib or lamp arm.
  function rod(G,p,a,b,r,c,options) {
    const axis=b.map((v,i)=>v-a[i]), len=Math.hypot(...axis);
    if (len<.00001) return;
    const d=axis.map(v=>v/len), across=Math.hypot(d[0],d[2]);
    const u=across>.001 ? [d[2]/across,0,-d[0]/across] : [1,0,0];
    const v=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]];
    const ends=[a,b].map(o=>[[1,1],[-1,1],[-1,-1],[1,-1]].map(([m,n])=>o.map((x,i)=>x+r*(m*u[i]+n*v[i]))));
    const pts=[];
    for(let i=0;i<4;i++) {
      const j=(i+1)%4;
      pts.push(ends[0][i],ends[1][i],ends[1][j],ends[0][i],ends[1][j],ends[0][j]);
    }
    pts.push(ends[0][0],ends[0][2],ends[0][1],ends[0][0],ends[0][3],ends[0][2],
      ends[1][0],ends[1][1],ends[1][2],ends[1][0],ends[1][2],ends[1][3]);
    return G.tri(p,pts,c,options);
  }
  function hangWire(G,p,start,end,sag,color,r=.013) {
    const mid=start.map((n,i)=>(n+end[i])*.5);
    mid[1]-=sag;
    rod(G,p,start,mid,r,color); rod(G,p,mid,end,r,color);
    return mid;
  }
  function streak(G,p,x,y,z,w,d,c,amt=.22) {
    G.tri(p,[[x-w/2,y,z],[x-w*.34,y,z-d*.45],[x+w*.34,y,z-d*.49],
      [x-w/2,y,z],[x+w*.34,y,z-d*.49],[x+w*.51,y,z+d*.12],
      [x-w/2,y,z],[x+w*.51,y,z+d*.12],[x-w*.15,y,z+d*.52]],c,glow(amt));
  }
  function leaf(G,p,x,y,z,angle,length,width,lift,sag,colorA,colorB) {
    const ux=Math.cos(angle),uz=Math.sin(angle);
    const point=(t,h,side)=>[x+ux*length*t-uz*side,y+h,z+uz*length*t+ux*side];
    const root=point(0,0,0), a=point(.28,lift*.84,0), b=point(.64,lift,0), tip=point(1,lift-sag,0);
    const l1=point(.29,lift*.65,width), r1=point(.29,lift*.65,-width);
    const l2=point(.65,lift-width*.72,width*.66), r2=point(.65,lift-width*.72,-width*.66);
    G.tri(p,[root,a,l1,a,b,l2,a,l2,l1,b,tip,l2],colorA);
    G.tri(p,[root,r1,a,a,r1,r2,a,r2,b,b,r2,tip],colorB);
  }
  function flower(G,p,x,y,z,r,phase=0) {
    const base=[x,y,z], light=[],dark=[];
    for(let k=0;k<5;k++) {
      const a=phase+TAU*k/5, at=(angle,rad,h)=>[x+Math.cos(angle)*rad,y+h,z+Math.sin(angle)*rad];
      const rim=at(a,r,r*.39),l=at(a-.58,r*.82,r*.30),rr=at(a+.57,r*.84,r*.2);
      light.push(base,l,rim);dark.push(base,rim,rr);
    }
    G.tri(p,light,"#f489ac");G.tri(p,dark,"#cf6396");
    G.ball(p,x,y+r*.23,z,r*.16,r*.19,r*.16,"#f8cf7b",5,3,glow(.28));
  }
  function planter(G,p,x,z,h=.64,w=.74,phase=0) {
    const pot=G.group(p,x,0,z);
    G.cylinder(pot,0,h*.48,0,w*.53,w*.37,h*.96,7,C.cedar,mat("wood"));
    G.cylinder(pot,0,h*.90,0,w*.55,w*.55,h*.16,7,C.coral);
    G.cylinder(pot,0,h*.99,0,w*.47,w*.48,h*.05,7,C.ink);
    for(let i=0;i<7;i++) {
      const a=phase+i*2.4, scale=i%2?.72:1;
      leaf(G,pot,0,h,0,a,w*scale*.83,w*.15,h*(.47+(i%3)*.13),h*.32,i%2?C.leaf:C.moss,C.shadowLeaf);
    }
    for(let k=0;k<3;k++) {
      const a=phase+k*2.55;
      flower(G,pot,Math.cos(a)*w*.35,h*1.43,Math.sin(a)*w*.35,w*.23,a);
    }
    return pot;
  }
  function palm(G,p,x,z,h,phase) {
    const tree=G.group(p,x,0,z), lean=h*.125, end=[lean,h,-h*.08];
    const base=[0,0,0],mid=[lean*.22,h*.49,-h*.013];
    rod(G,tree,base,mid,h*.04,"#69504f");rod(G,tree,mid,end,h*.033,"#79575a");
    for(let i=1;i<=4;i++) {
      let a=i/5;
      G.cylinder(tree,lean*a*a,h*a,-h*.08*a*a,h*.048*(1-a*.32),h*.051*(1-a*.3),h*.042,7,"#8b7061");
    }
    const crown=G.group(tree,...end);crown.dynamic=true;
    for(let i=0;i<9;i++) {
      const a=phase+i*TAU/9;
      const L=h*(.43+.09*Math.sin(i*2.8));
      leaf(G,crown,0,0,0,a,L,h*.064,h*(.12+.05*(i%3)),h*(.24+(i%2)*.13),i%3?C.leaf:C.moss,C.shadowLeaf);
      const l=[end[0]+Math.cos(a)*L*.55,h+h*.13,end[2]+Math.sin(a)*L*.55];
      rod(G,crown,[0,0,0],l.map((v,i)=>v-end[i]),h*.006,"#77805c");
    }
    return crown;
  }
  function crystal(G,p,x,y,z,r,height,color) {
    const n=5, ring=[],top=[x+r*.19,y+height,z-r*.12], base=[x,y,z];
    for(let i=0;i<n;i++) ring.push([x+r*Math.cos(i*TAU/n),y+height*.39,z+r*Math.sin(i*TAU/n)]);
    const facets=[];
    for(let i=0;i<n;i++) facets.push(base,ring[(i+1)%n],ring[i],ring[i],ring[(i+1)%n],top);
    G.tri(p,facets,color,glow(.24));
    G.tri(p,[ring[2],ring[3],top],C.ice,glow(.55));
  }
  function rail(G,p,x1,z1,x2,z2,num,h=.95) {
    const deltaX=x2-x1,deltaZ=z2-z1;
    for(let i=0;i<=num;i++) {
      const x=x1+deltaX*i/num,z=z1+deltaZ*i/num;
      G.box(p,x,h/2,z,.083,h,.083,C.iron);
      G.box(p,x,h+.021,z,.12,.045,.12,C.silver);
    }
    for(const y of [h,h*.46]) rod(G,p,[x1,y,z1],[x2,y,z2],y===h?.043:.024,C.iron);
  }
  function lantern(G,p,x,y,z,scale=1,color=C.amber) {
    const s=scale;
    G.cylinder(p,x,y,z,.17*s,.12*s,.32*s,6,color,glow(.85));
    G.cylinder(p,x,y+.196*s,z,.07*s,.22*s,.12*s,6,C.iron);
    G.cylinder(p,x,y-.185*s,z,.17*s,.072*s,.08*s,6,C.iron);
    for(let i=0;i<3;i++){
      let a=i*TAU/3;
      rod(G,p,[x+Math.cos(a)*.14*s,y-.16*s,z+Math.sin(a)*.14*s],[x+Math.cos(a)*.17*s,y+.16*s,z+Math.sin(a)*.17*s],.012*s,C.plum);
    }
  }
  function streetLight(G,p,x,z,h,dir=1) {
    G.cylinder(p,x,.17,z,.145,.22,.34,6,C.iron);G.cylinder(p,x,h/2,z,.048,.075,h,7,C.iron);
    const top=[x+dir*.64,h-.16,z];
    rod(G,p,[x,h-.25,z],[x+dir*.32,h+.07,z],.037,C.iron);
    rod(G,p,[x+dir*.32,h+.07,z],top,.035,C.iron);lantern(G,p,top[0],h-.41,z,1.12);
  }
  function ring(G,p,x,y,z,r,c) {
    for(let i=0;i<18;i++){
      const a=i*TAU/18,b=(i+1)*TAU/18;
      rod(G,p,[x+Math.cos(a)*r,y,z+Math.sin(a)*r],[x+Math.cos(b)*r,y,z+Math.sin(b)*r],.039,c,glow(.8));
    }
  }
  function ocean(G,p,roof=false) {
    const waterY=roof?-3.4:-1.05;
    G.box(p,0,19,0,roof?157:254,80,roof?157:212,"#77759e",{texture:"sky"});
    const sea=G.group(p);sea.dynamic=!roof;sea.coastGround=0;
    G.box(sea,-17,waterY-.055,-15,104,.1,132,C.sea,mat("water",18,24,.12));
    if(!roof&&window.TuesdayCoast){
      // Continuous water; tiled top supports near-camera projection in Software 3D.
      const vv=[];for(let x=35;x<110;x+=5)for(let z=-81;z<65;z+=5){const b=Math.min(110,x+5),d=Math.min(65,z+5);vv.push([x,waterY-.005,z],[x,waterY-.005,d],[b,waterY-.005,d],[x,waterY-.005,z],[b,waterY-.005,d],[b,waterY-.005,z]);}
      for(let x=-69;x<35;x+=5)for(let z=51;z<65;z+=5){const b=Math.min(35,x+5),d=Math.min(65,z+5);vv.push([x,waterY-.005,z],[x,waterY-.005,d],[b,waterY-.005,d],[x,waterY-.005,z],[b,waterY-.005,d],[b,waterY-.005,z]);}
      G.tri(sea,vv,C.sea,mat("water",2,2,.12));
      const glints=G.group(p);glints.dynamic=true;glints.coastGround=.25;
      for(let i=0;i<65;i++){const x=38+random(i+900)*67,z=-5+random(i+700)*66;streak(G,glints,x,waterY+.006,z,.8+random(i+333)*1.7,.07+random(i+20)*.12,[C.ice,C.orchid,C.coral][i%3],.18);}
    }
    const shimmers=[C.orchid,"#665894","#7775a9",C.coral,"#598e9c"];
    for(let i=0;i<40;i++){
      const x=-4-random(i+4)*35,z=14-random(i+19)*56;
      streak(G,p,x,waterY+.009+(i%3)*.002,z,1+random(i+21)*2,.07+random(i+42)*.16,shimmers[i%5],.27);
    }
    // Sector across the water. Piers have open legs so the sea is visible
    // between them, with a luminous mooring ring high above the towers.
    const isle=G.group(p,-13,-.7,-33);
    G.cylinder(isle,0,1.05,0,5.9,4.7,1.4,10,"#484366");
    for(let i=0;i<8;i++){
      const a=i*TAU/8,r=2.6+(i%2)*.48,h=2.2+random(7+i)*3.2;
      const x=Math.cos(a)*r,z=Math.sin(a)*r;
      G.cylinder(isle,x,1.65+h/2,z,.48,.63,h,7,"#645984");
      G.cylinder(isle,x,1.68+h,z,.03,.58,.83,7,"#79658e");
      G.box(isle,x,1.55+h*.67,z+.48,.13,.44,.05,i%2?C.coral:C.ice,glow(.72));
    }
    G.cylinder(isle,0,5.2,0,.78,1.45,7.2,8,"#605379");
    G.cylinder(isle,0,9.3,0,.02,.8,2.5,8,C.dusk);
    ring(G,isle,0,9.1,0,2.7,C.ice);
    for(let i=0;i<7;i++){
      const x=-7-i*2,z=-27.5+i*.21;
      G.box(p,x,.35,z,.42,3.65,.55,"#443f5a");
      G.box(p,x,2.08,z,2.14,.29,.72,"#685676");
      if(i%2===0)G.box(p,x,2.45,z,.12,.42,.13,C.rose,glow(.67));
    }
    // Two faceted moons, plus gently colored facets on the larger body.
    G.ball(p,-8.7,12,-40,3.8,3.8,3.8,"#c18ad5",18,12,glow(.83));
    for(const [dx,dy,rad] of [[-.8,.8,.39],[1,.7,.58],[.5,-1,.49],[-1.5,-.55,.55],[-.25,1.72,.34]]){
      const z=-40+Math.sqrt(3.8*3.8-dx*dx-dy*dy)+.018;
      G.ball(p,-8.7+dx,12+dy,z,rad,rad*.77,.09,"#ac7cbd",7,4,glow(.61));
    }
    G.ball(p,-15.5,8.4,-35,1.2,1.2,1.2,"#80bfbd",12,7,glow(.7));
    for(let layer=0;layer<2;layer++){
      const z=-66+layer*9,ridge=[];
      for(let i=0;i<43;i++){
        const x=-76+i*3.6;
        const hill=(2.4+3.2*Math.pow(Math.sin(i*.22+layer*2.7),2))*(.50+random(i+77+layer)*.43);
        ridge.push([x,waterY+.25+hill,z]);
      }
      const face=[];for(let i=0;i<ridge.length-1;i++){
        const a=ridge[i],b=ridge[i+1],low=[a[0],waterY-.61,z],next=[b[0],waterY-.61,z];face.push(low,b,a,low,next,b);
      }
      G.tri(p,face,layer?"#71618b":"#947ba3",glow(.26));
    }
    const stars=[];
    for(let i=0;i<43;i++){
      const x=-41+random(i+3)*79,y=5+random(i+72)*18,z=-45-random(i+133)*10,r=.028+random(i+17)*.051;
      stars.push([x-r,y,z],[x,y+r*1.6,z],[x+r,y,z],[x-r,y,z],[x+r,y,z],[x,y-r*1.6,z]);
    }
    G.tri(p,stars,"#edcde8",glow(.83));
  }

  // Local +Z is the outward face for the architectural helpers below.
  function windowBay(G,p,x,y,z,w,h,c,dividers=2) {
    G.box(p,x,y,z,w+.14,h+.15,.11,C.hull);
    G.box(p,x,y,z+.064,w,h,.025,c,mat("glass",2,2,.32));
    for(let i=1;i<dividers;i++) G.box(p,x-w/2+i*w/dividers,y,z+.096,.055,h,.052,C.iron);
    G.box(p,x,y-h*.12,z+.096,w,.045,.05,C.iron);
    G.box(p,x,y-h*.53,z+.084,w+.18,.095,.22,C.brick);
  }
  function awning(G,p,x,y,z,w,reach,phase=0) {
    const stripes=Math.max(5,Math.round(w/.37)), sw=w/stripes;
    const dyes=["#a55478","#d095a8"];
    for(let i=0;i<stripes;i++){
      const a=x-w/2+sw*i, b=a+sw;
      const nearY=y-.32;
      G.tri(p,[[a,y,z],[b,y,z],[b,nearY,z+reach],[a,y,z],[b,nearY,z+reach],[a,nearY,z+reach],
        [a,nearY,z+reach],[b,nearY,z+reach],[b,nearY-.15,z+reach],
        [a,nearY,z+reach],[b,nearY-.15,z+reach],[a+sw*.46,nearY-.19,z+reach]],dyes[(i+phase)%2],mat("fabric",1,1));
    }
    for(const side of [-1,1]) rod(G,p,[x+side*w*.46,y-.67,z],[x+side*w*.46,y-.33,z+reach],.026,C.iron);
    rod(G,p,[x-w/2,y-.31,z+reach],[x+w/2,y-.31,z+reach],.027,C.iron);
  }
  function signGhost(G,parent,x,y,z,s,cap=false) {
    const p=G.group(parent,x,y,z);p.s=[s,s,s];
    G.ball(p,0,0,0,.25,.28,.08,"#d3a1e5",8,5,glow(.48));
    for(const q of [-.15,0,.15])G.tri(p,[[q-.095,-.10,.005],[q+.095,-.10,.005],[q,-.31,.015]],"#d3a1e5",glow(.48));
    for(const q of [-.09,.09])G.box(p,q,.028,.076,.041,.075,.018,C.ink);
    if(cap) {
      for(let k=0;k<12;k++){
        const a=TAU*k/12,b=TAU*(k+1)/12;
        rod(G,p,[Math.cos(a)*.2,.355+Math.sin(a)*.034,0],[Math.cos(b)*.2,.355+Math.sin(b)*.034,0],.012,C.amber,glow(.84));
      }
    }
    return p;
  }
  function building(G,root,z,w,h,phase) {
    const bay=G.group(root,3.40,0,z);bay.r[1]=-PI/2;
    G.box(bay,0,h/2,-1,w,h,2,phase%2?C.brick:"#795c77",mat("brick",w*1.2,h*1.4));
    G.box(bay,0,.16,.07,w,.32,.23,C.iron,mat("metal",w,1));
    G.box(bay,0,2.98,.1,w+.12,.18,.32,C.cedar);
    G.box(bay,0,h,.12,w+.2,.21,.38,C.iron);
    windowBay(G,bay,0,1.35,.04,w*.73,1.71,phase%2?"#ac7686":"#bea18f",3);
    for(let i=0;i<9;i++){
      const X=w*(-.30+i*.075),base=.60+(i%2)*.50,h=.13+random(i+phase*14)*.22;
      if(i%3===0)crystal(G,bay,X,base,.133,.075,h+.13,i%2?C.rose:C.ice);
      else{G.cylinder(bay,X,base+h*.5,.128,.059,.072,h,6,i%2?"#966795":"#7d94ac");G.cylinder(bay,X,base+h+.03,.128,.032,.039,.066,6,C.amber);}
    }
    G.box(bay,0,1.05,.147,w*.70,.037,.105,C.cedar);
    awning(G,bay,0,2.89,.06,w*.89,.78,phase%2);
    for(const s of [-1,1])windowBay(G,bay,s*w*.232,4.08,.01,w*.30,1.25,s>0?"#826e91":"#c5918b",2);
    const pipeX=w*.45;
    G.cylinder(bay,pipeX,h*.49,.19,.07,.07,h*.96,6,"#857381");
    for(const a of [.21,.66])G.box(bay,pipeX,h*a,.19,.19,.075,.17,C.iron);
    G.box(bay,-w*.36,3.3,.34,.91,.48,.52,"#8a818e",mat("metal",2,1));
    for(let i=0;i<4;i++)G.box(bay,-w*.36,3.17+i*.086,.61,.65,.026,.015,C.iron);
    for(let i=0;i<14;i++){
      const X=w*.36+.11*Math.sin(i*.89),y=3.82-i*.129,side=i%2?1:-1;
      G.tri(bay,[[X,y,.23],[X+side*(.27+random(i+71)*.17),y-.09,.35],[X+side*.15,y-.32,.35]],i%3?"#677c63":"#898459");
    }
  }
  function arcadeFront(G,p) {
    const facade=G.group(p,3.38,0,-4);facade.r[1]=-PI/2;
    for(const s of [-1,1]){
      const x=s*1.92;
      G.box(facade,x,1.4,-.74,2.18,2.8,1.52,C.brick,mat("brick",3,3));
      windowBay(G,facade,x,1.30,.06,1.66,1.65,"#c08591",3);
      awning(G,facade,x,2.8,.04,2.10,.76,s<0?0:1);
      G.box(facade,s*.89,1.20,.125,.13,2.4,.25,C.cedar);
      G.box(facade,s*.80,1.2,.14,.045,2.35,.21,C.amber,glow(.24));
    }
    G.box(facade,0,4.03,-.80,6.08,2.56,1.7,"#75546e",mat("brick",7,3));
    G.box(facade,0,5.38,-.57,6.26,.17,2.12,C.iron);
    windowBay(G,facade,-1.85,4.23,.055,1.23,1.32,"#ac8196",2);
    windowBay(G,facade,2.02,4.23,.055,1.22,1.32,"#9c789a",2);
    G.box(facade,0,2.70,.22,1.84,.29,.47,C.cedar);
    G.box(facade,0,1.24,-1.37,1.65,2.50,.04,"#553748",mat("wood",2,3));
    G.box(facade,0,.04,-.50,1.74,.08,1.82,C.cedar);
    G.sign(facade,0,3.08,.19,3.52,.55,"STICKY GHOSTS ARCADE",C.hull,C.rose,glow(.52));
    for(const k of [-1,1]){
      lantern(G,facade,k*1.07,2.01,.34,.94,k>0?"#ff88d0":C.amber);
      for(let i=0;i<4;i++)crystal(G,facade,k*(1.28+i*.26),.58,.18,.095,.31+random(i+62)*.31,i%2?C.ice:C.rose);
    }
    // The projecting blade is legible from the length of the alley.
    rod(G,p,[3.32,3.45,-2.46],[2.16,3.45,-2.46],.045,C.iron);
    for(const x of [2.23,2.98])rod(G,p,[x,3.45,-2.46],[x,3.19,-2.46],.024,C.iron);
    G.box(p,2.61,2.85,-2.46,1.02,.78,.16,C.plum);
    signGhost(G,p,2.61,2.91,-2.365,.9,true);
    // North-facing blade; south-facing ghost icon remains untouched.
    const japaneseBlade=G.group(p,2.61,2.85,-2.548);japaneseBlade.r[1]=PI;
    G.sign(japaneseBlade,0,0,0,.94,.70,"スティッキー\nゴースツ\nアーケード","#241c38","#ffb2df",glow(.88));
    G.box(p,2.60,2.48,-2.37,.86,.030,.05,C.rose,glow(.8));
    const door=G.group(p,3.12,0,-4.75);door.dynamic=true;
    G.box(door,0,1.15,.75,.095,2.30,1.50,C.cedar,mat("wood",2,3));
    G.box(door,-.065,1.45,.75,.035,1.20,1.12,"#b581a0",mat("glass",2,2,.36));
    G.box(door,-.083,1.41,.75,.047,.048,1.09,C.iron);
    G.box(door,-.081,1.45,.76,.041,1.15,.043,C.iron);
    G.box(door,-.118,1.00,1.28,.085,.21,.067,C.amber);
    G.box(p,2.94,.033,-4,.52,.066,1.75,"#915f87",mat("tile",2,4));
    return door;
  }

  function offshore(G,p,waterY=-.95){
    const seaBolts=[];
    // Offshore silhouettes, fixed in world space. No screen-fixed lightning.
    const original=[[-39,-11,0,12],[-26,-48,3.1,15],[32,-42,6.2,14],[34,33,8.3,13],[-37,32,10.1,12]];
    const positions=original.flatMap(([x,z,phase,height],i)=>[[x,z,phase,height],[x*1.42-z*.28,z*1.42+x*.28,phase+4.23,height*1.14],[x*1.65+z*.35,z*1.65-x*.35,phase+8.46,height*1.25]]);
    for(const [x,z,phase,height] of positions){
      const boltRoot=G.group(p,x,waterY,z);boltRoot.dynamic=true;boltRoot.visible=false;
      const pts=[[0,0,0],[1.1,height*.19,.3],[-.65,height*.38,.2],[1.55,height*.57,-.25],[.25,height*.77,.1],[1.1,height,0]];
      function segment(a,b,c,w){const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],n=G.box(boltRoot,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,w,Math.hypot(dx,dy,dz),w,c,{glow:1});n.r[2]=-Math.atan2(dx,dy);n.r[0]=Math.atan2(dz,Math.hypot(dx,dy));}
      for(let i=1;i<pts.length;i++){segment(pts[i-1],pts[i],["#ff83d5","#b8a6eb","#7cdbff","#8bf5bd","#fff3a0"][i-1],.17);segment(pts[i-1],pts[i],"#f7e9fa",.045);}
      segment(pts[3],[3.8,height*.41,-.2],"#e4a1ff",.095);segment(pts[4],[-2.1,height*.61,.4],"#7cdbff",.085);
      seaBolts.push({root:boltRoot,phase});
    }
    return seaBolts;
  }
  function wetPuddles(G,p,roof=false){
    const points=roof?[[-2.2,1.2,.95,.52],[1.7,1.35,1.1,.57],[.4,-.8,.82,.4]]:[[-1.4,-10.2,1.1,.58],[1.1,-3.2,.9,.48],[-1.7,6.4,1.4,.7],[.8,15.2,1.3,.6],[7.5,13.3,1.5,.65],[20.8,14.3,1.8,.8],[6.6,-10.07,.8,.42],[11.3,-10.10,.86,.44],[15.1,-6.3,.68,.42],
      // Eastern coast storm puddles: pier, Tide Head, landing quay, and huge pools on Black Sand Cove.
      [30.2,13.7,2.2,1.05,"eastern-pier"],[36.6,13.6,2.0,1.0,"eastern-pier"],[43.1,13.7,2.3,1.1,"eastern-pier"],
      [49.5,18.2,2.1,1.2,"tide-head"],[49.6,21.0,1.9,1.05,"tide-head"],
      [46.9,23.3,2.1,1.05,"landing-quay"],[51.9,23.25,2.2,1.05,"landing-quay"],
      [55.6,22.8,4.2,2.4,"black-sand-cove"],[68.8,9.8,4.8,2.6,"black-sand-cove"],[63.5,35.1,4.8,2.2,"black-sand-cove"],[56.8,26.8,2.0,1.8,"black-sand-cove"]];
    return points.map(([x,z,w,d,zone],i)=>{
      const n=G.group(p,x,.018,z);n.dynamic=true;n.visible=false;
      // Tile the original puddle silhouette with nested, irregular rings.
      // No overlapping base triangles: the software painter cannot cover the rings.
      const outline=[[-.5,0],[-.34,-.45],[.34,-.49],[.51,.12],[-.15,.52]];
      const edge=[];for(let k=0;k<outline.length;k++){const a=outline[k],b=outline[(k+1)%outline.length];for(let q=0;q<3;q++){const t=q/3;edge.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);}}
      const radii=[1,.91,.78,.68,.55,.44,.33,.20,.12];
      const cols=["#52627b","#b19ae5","#ed9dcc","#f5d7a1","#94e5c8","#84cde9","#a99ae8","#e69ccc"];
      const contour=(scale,band)=>edge.map(([a,b],k)=>{
        const prev=edge[(k+edge.length-1)%edge.length],next=edge[(k+1)%edge.length],smooth=band===0?0:.22;
        a=a*(1-smooth)+(prev[0]+next[0])*smooth/2;b=b*(1-smooth)+(prev[1]+next[1])*smooth/2;
        const ripple=band===0?1:1+.032*Math.sin(k*2.1+i*.9+band*.7);
        return [w*(a*scale*ripple+.045*(1-scale)),.003,d*(b*scale*ripple-.055*(1-scale))];
      });
      const rings=radii.map(contour),palette=[cols[0],...Array.from({length:7},(_,j)=>cols[1+(i+j)%7]),cols[0]].map(c=>[1,3,5].map(k=>parseInt(c.slice(k,k+2),16)/255));
      const mix=(a,b,t)=>a.map((v,k)=>v+(b[k]-v)*t);
      // Smooth the boundaries with narrow, tiled transition strips. Vertex
      // colors interpolate on WebGL; subdivided strips also soften Canvas 3D.
      const edgeColor=(j,t)=>t<.5?mix(mix(palette[Math.max(0,j-1)],palette[j],.5),palette[j],t*2):mix(palette[j],mix(palette[j],palette[j+1],.5),(t-.5)*2);
      for(let j=0;j<rings.length-1;j++){
        const outer=rings[j],inner=rings[j+1],v=[],colors=[];
        for(let q=0;q<3;q++){
          const a=q/3,b=(q+1)/3,ca=edgeColor(j,a),cb=edgeColor(j,b);
          for(let k=0;k<outer.length;k++){
            const h=(k+1)%outer.length,A=mix(outer[k],inner[k],a),B=mix(outer[h],inner[h],a),C=mix(outer[h],inner[h],b),D=mix(outer[k],inner[k],b);
            v.push(A,B,C,A,C,D);colors.push(ca,ca,cb,ca,cb,cb);
          }
        }
        G.tri(n,v,palette[j],{...glow(j===0?.12:.22),vertexColors:colors});
      }
      const center=[w*.045,.003,-d*.055],last=rings.at(-1),v=[],colors=[];for(let k=0;k<last.length;k++){v.push(center,last[k],last[(k+1)%last.length]);colors.push(palette[8],edgeColor(7,1),edgeColor(7,1));}G.tri(n,v,palette[8],{...glow(.12),vertexColors:colors});
      // Two quiet travelling highlights, confined to the original footprint.
      n.liquidGlints=Array.from({length:2},(_,j)=>{
        const g=G.group(n,0,.008,0);g.dynamic=true;g.visible=false;const v=[];
        for(let k=0;k<10;k++){const a=-1.12+k*.14,b=a+.14;const at=(q,r)=>[w*Math.cos(q)*r,0,d*Math.sin(q)*r];v.push(at(a,.31),at(b,.31),at(b,.285),at(a,.31),at(b,.285),at(a,.285));}
        G.tri(g,v,j?"#b6f6ef":"#f8e7f5",glow(.42));return g;
      });n.drySeconds=30+(i%6)*3;n.zone=zone||(roof?"roof":"quay");n.span=[w,d];return n;
    });
  }
  function animateWet(puddles,wet,t,still){puddles.forEach((n,i)=>{
    const remaining=Math.max(0,1-(1-wet)*45/n.drySeconds),fade=remaining*remaining*(3-2*remaining);
    n.visible=remaining>.003;n.opacity=fade;
    const a=.35+.65*remaining,phase=t*1.75+i*1.7,ripple=still?0:Math.sin(phase)*.09;
    n.s=[a*(1+ripple),1,a*(1-ripple*.72)];n.r[1]=still?0:.065*Math.sin(phase*.73);
    n.liquidGlints.forEach((g,j)=>{const q=phase*.67+j*2.4;g.visible=n.visible&&!still;g.r[1]=q;const scale=.75+.15*Math.sin(q*1.3);g.s=[scale,1,scale];g.opacity=fade*(.10+.24*(.5+.5*Math.sin(q*1.7)));});
  });}
  function makeQuay(G,p,inside=false) {
    ocean(G,p);
    const legacyDeck=G.group(p);legacyDeck.dynamic=true;legacyDeck.coastGround=2;
    G.box(legacyDeck,.10,-.24,-2.0,6.67,.48,28.4,"#786077",mat("pavers",7,24));
    G.box(p,-3.27,-.54,-2,.36,1.15,28.4,C.brick,mat("brick",25,2));
    G.box(p,-3.22,.09,-2,.31,.17,28.4,C.silver,mat("metal",28,1));
    rail(G,p,-3.22,11.1,-3.22,-14.7,13,1.03);
    // Restrict the left buildings to the ends. Open water and its glints
    // are visible while Fiji approaches the raccoon and the arcade.
    for(const [z,w,h,phase] of [[7.5,5.75,5.1,0],[2.18,4.88,5.95,1],[-13.05,3.6,5.63,1]])building(G,p,z,w,h,phase);
    // Revision D: connect all new walking surfaces to the original top at Y=0.
    for(const [x,z,w,d] of [[.10,18.09,6.67,11.78],[14.7175,13.71,22.565,6.67],[9.665,-10.09,12.53,1.50],[14.63,-6.92,2.60,4.84]])G.box(legacyDeck,x,-.24,z,w,.48,d,"#786077",mat("pavers",w,d));
    for(const [a,b,c,d] of [[-3.22,11.1,-3.22,23.75],[-3.22,23.75,3.22,23.75],[3.22,23.75,3.22,17.05],[3.22,17.05,25.78,17.05],[25.78,17.05,25.78,15.682222],[25.78,11.737778,25.78,10.55],[25.78,10.55,3.435,10.55]])rail(G,p,a,b,c,d,Math.max(1,Math.ceil(Math.hypot(c-a,d-b)/1.8)),1.03);
    for(const x of [-2.7,2.7])for(const z of [14,18,22])G.box(p,x,-1.44,z,.30,1.92,.30,C.iron);
    for(const x of [5,9,13,17,21,25])for(const z of [10.9,16.5])G.box(p,x,-1.44,z,.30,1.92,.30,C.iron);
    // Affected facade only: north remnant, approved southern closure and overhead lintel.
    G.box(p,4.40,2.72,-11.0325,2,5.44,.385,"#795c77",mat("brick",2,5));
    G.box(p,4.40,2.72,-8.19,2,5.44,2.30,"#795c77",mat("brick",2,5));
    G.box(p,4.40,3.87,-10.09,2,3.14,1.50,"#795c77",mat("brick",2,4));
    for(const z of [-10.84,-9.34])G.box(p,3.40,1.15,z,.12,2.30,.08,C.iron);
    const gate=G.group(p,3.40,0,-10.84);gate.dynamic=true;
    for(let i=0;i<8;i++)G.box(gate,0,1.15,.08+i*.19,.075,2.25,.045,C.iron);
    for(const y of [.14,1.14,2.22])G.box(gate,0,y,.75,.08,.07,1.50,C.iron);
    G.box(gate,-.08,1.14,1.29,.12,.15,.16,C.amber);
    // Back of arcade and merch facade are exterior-only, independent of room interiors.
    G.box(p,9.365,2.72,-9.19,7.93,5.44,.30,C.brick,mat("alleybrick",8,5));
    G.box(p,9.215,2.72,-4.57,8.23,5.44,8.94,C.brick,mat("alleybrick",8,5));
    G.box(p,14.63,1.75,-4.35,2.60,3.5,.30,C.brick,mat("brick",3,4));
    rail(G,p,15.93,-10.84,15.93,-4.50,4,.95);rail(G,p,5.4,-10.84,15.93,-10.84,6,.95);
    const dumpster=G.group(p,13.94,0,-8.10);dumpster.dynamic=true;
    G.box(dumpster,0,.57,0,1.22,1.14,1.70,"#53616c",mat("metal",2,3));
    const lid=G.group(dumpster,-.61,1.16,0);lid.dynamic=true;G.box(lid,.61,0,0,1.28,.09,1.76,"#81768e",mat("metal",2,3));
    for(const z of [-.55,0,.55])G.box(dumpster,.62,.60,z,.035,.85,.045,C.iron);
    const strike=G.group(p,13.94,1.20,-8.10);strike.dynamic=true;strike.visible=false;
    const bolt=[[0,0,0],[.28,.95,.12],[-.22,1.6,-.10],[.47,2.4,.05],[.05,3.35,.25],[.78,4.5,.38],[.35,5.8,.16]];
    const boltField=G.group(strike);boltField.dynamic=true;strike.boltField=boltField;
    function arc(a,b,col,w){const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],n=G.box(boltField,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,w,Math.hypot(dx,dy,dz),w,col,{glow:1});n.r[2]=-Math.atan2(dx,dy);n.r[0]=Math.atan2(dz,Math.hypot(dx,dy));}
    for(let i=1;i<bolt.length;i++){arc(bolt[i-1],bolt[i],["#ff43d5","#a676ff","#00ffe5","#fff1e8"][i%4],.075);arc(bolt[i-1],bolt[i],"#fff7ed",.023);}arc(bolt[3],[1.2,3.15,.24],"#ff36ef",.035);arc(bolt[2],[-.83,2.5,.10],"#00ffe5",.035);arc([-.6,.06,-.65],[.6,.12,.65],"#e5ff00",.035);
    const sparks=G.group(strike,0,.05,0);sparks.dynamic=true;strike.sparks=sparks;
    for(let i=0;i<14;i++){const a=i*Math.PI*2/14,r=.58+(i%3)*.35;const n=G.group(sparks);n.dynamic=true;n.r[1]=a;G.tri(n,[[.12,.02,0],[r,.45+(i%4)*.20,.05],[.35,.13,.10],[r,.45+(i%4)*.20,.05],[r+.25,.28,.04],[r+.09,.59,.04]],["#ff36ef","#00ffe5","#a76bff","#e5ff00"][i%4],{glow:1});}

    const seaBolts=offshore(G,p),puddles=wetPuddles(G,p);
    const door=arcadeFront(G,p);
    const crowns=[[-2.89,5.5,.4],[-2.9,-8.5,-.3],[3.74,-6.65,1.5]].map(([x,z,phase])=>palm(G,p,x,z,3.94+phase*.22,phase));
    for(const [x,z,ph] of [[2.92,2.00,.8],[2.98,-5.4,1.41],[-3.0,-11.7,2.4]])planter(G,p,x,z,.53,.60,ph);
    for(const z of [8.8,.1,-7.0,-13.3])streetLight(G,p,-3.17,z,3.4);
    for(let n=0;n<3;n++){
      const z=6.25-n*7.1;
      const mid=hangWire(G,p,[-3.18,3.55,z],[3.40,4.73,z-.25],.62,C.iron);
      for(const t of [.22,.55,.79]){
        const x=-3.18+t*6.56;
        const y=3.55+t*1.18-.62*(1-Math.abs(2*t-1));
        G.ball(p,x,y-.083,z-.24*t,.052,.084,.052,t===.55?C.rose:C.amber,6,4,glow(.88));
      }
      if(n===1)lantern(G,p,mid[0],mid[1]-.22,mid[2],.63,C.rose);
    }
    hangWire(G,p,[2.96,5.51,9.3],[3.01,5.09,-12.7],.79,C.ink,.023);
    for(let i=0;i<18;i++){
      const x=-2.5+random(i+2)*5,z=9-random(i+92)*21;
      const tint=[C.coral,"#8d7b9e","#6993a0","#9b7388"][i%4];
      for(let j=0;j<3;j++)streak(G,p,x+random(i+j)*.14,.013+(i%3)*.001,z+j*.091,.13+random(i+13)*.55,.045+random(i+j+54)*.12,tint,.17);
    }
    G.box(p,-2.05,.018,-4.8,.69,.039,.95,C.ink);
    G.tri(p,[[-2.08,.039,-4.8],[-2.32,.039,-5.06],[-2.27,.039,-4.75],[-2.02,.039,-4.8],[-1.77,.039,-5.06],[-1.82,.039,-4.75]],C.ice,glow(.36));
    for(let i=0;i<7;i++)G.box(p,-2.05,.045,-5.17+i*.12,.67,.039,.043,C.silver);
    G.box(p,-1.66,.023,2.04,.74,.048,.53,"#524959",mat("metal",4,2));
    // A closed market kiosk and a mauve vending machine have distinct
    // silhouettes, while both sit outside the clear walking strip.
    const booth=G.group(p,-4.03,0,8.9);booth.r[1]=PI*.5;
    G.box(booth,0,.78,0,2.44,1.55,1.08,C.cedar,mat("wood",3,2));
    G.box(booth,0,1.46,.56,2.61,.15,.36,C.silver);
    for(const x of [-1.08,1.08])G.box(booth,x,2.05,0,.09,1.42,.10,C.iron);
    awning(G,booth,0,2.79,-.3,2.62,1.24);
    const vend=G.group(p,3.08,0,5.74);vend.r[1]=-PI*.5;
    G.box(vend,0,.93,-.26,1.04,1.86,.55,C.coral,mat("metal",2,2));
    G.box(vend,-.12,1.19,.035,.65,.81,.055,"#96adbe",mat("crt",1,1,.45));
    for(let i=0;i<6;i++)G.box(vend,-.33+(i%3)*.20,.98+Math.floor(i/3)*.26,.07,.11,.18,.03,i%2?C.ice:C.rose,glow(.35));
    G.box(vend,.36,1.07,.08,.13,.26,.04,C.ink);G.box(vend,0,.38,.03,.66,.18,.06,C.ink);
    const buoy=G.group(p,-6.7,-.75,1.9);buoy.dynamic=true;
    G.cylinder(buoy,0,.05,0,.14,.43,.35,7,C.coral);
    G.cylinder(buoy,0,.39,0,.043,.08,.48,6,C.iron);
    G.ball(buoy,0,.64,0,.07,.09,.07,C.amber,6,4,glow(.89));
    const coast=window.TuesdayCoast?.make(G,p,inside);
    return {coast,door,gate,dumpster,lid,strike,seaBolts,puddles,animate(t,still,storm,wet=0){animateWet(puddles,wet,t,still);seaBolts.forEach(({root,phase})=>{const age=(t+phase)%12.7;root.visible=storm&&!still&&age<.85;});crowns.forEach((c,i)=>{c.r[2]=!still&&storm?.13+Math.sin(t*3.3+i)*.105:0;c.r[0]=!still&&storm?Math.sin(t*2.1+i)*.12:0;});buoy.p[1]=-.75+(still?0:Math.sin(t*1.09)*.075);buoy.r[2]=still?0:Math.sin(t*.82)*.066;}};
  }

  function room(G,p,w,d,wall,tiles) {
    G.box(p,0,-.12,0,w*2+.28,.24,d*2+.28,tiles,mat(p.nacreSideB?"nacre-floor":"tile",w*2,d*2));
    G.box(p,0,1.78,-d,w*2,3.56,.21,wall,mat("brick",w*2,5));
    for(const x of [-w,w]){
      if(!(p.nacreSideB&&x>0))G.box(p,x,1.76,0,.17,3.52,d*2,wall,mat("brick",d*2,5));
      G.box(p,x*.988,.17,0,.17,.33,d*2,"#875a7e",mat("wood",2,d*2));
    }
    G.box(p,0,.16,-d+.10,w*2,.32,.13,C.cedar);
    G.box(p,0,3.46,-d+.11,w*2,.14,.19,C.iron);
    for(const x of [-w,w])G.box(p,x*.99,3.45,0,.21,.15,d*2,C.iron);
    G.box(p,0,.018,d-.14,1.65,.027,.72,C.coral,mat("fabric",4,2));
    for(const x of [-.78,.78])G.box(p,x,.03,d-.14,.03,.02,.59,C.cream);
  }
  function doorway(G,p,x,z,label,lightColor) {
    G.box(p,x,1.14,z,1.66,2.28,.12,C.ink);
    for(const s of [-1,1]){G.box(p,x+s*.82,1.12,z+.10,.11,2.24,.19,C.cedar);
      G.box(p,x+s*.73,1.17,z+.112,.035,2.14,.048,lightColor,glow(.71));}
    G.sign(p,x,2.46,z+.123,1.93,.36,label,C.hull,lightColor,glow(.7));
  }
  function cabinet(G,p,x,z,title,accent,photo=false) {
    const n=G.group(p,x,0,z);n.r[1]=.62;
    G.box(n,0,.53,0,.91,1.06,.72,"#4c345a",mat("wood",2,2));G.box(n,0,.12,0,1,.15,.78,C.iron);
    for(const k of [-1,1]){
      G.tri(n,[[k*.495,.85,.38],[k*.495,1.86,-.21],[k*.495,2.11,-.39],[k*.495,.85,.38],[k*.495,2.11,-.39],[k*.495,.65,-.4]],iColor(k));
      G.box(n,k*.49,1.09,.22,.063,.09,.47,accent,glow(.43));
    }
    function iColor(k){return k<0?"#784e88":"#92648f";}
    const screen=G.group(n,0,1.49,0);screen.r[0]=-.24;
    G.box(screen,0,0,0,.88,.71,.12,C.ink);
    G.box(screen,0,0,.065,.733,.54,.018,"#55669c",mat("crt",2,2,.46));
    for(let i=0;i<7;i++)G.box(screen,-.27+i*.089,-.17+Math.sin(i*1.34)*.045,.081,.04,.014,.009,accent,glow(.9));
    signGhost(G,screen,0,.045,.084,.6,true);
    G.sign(n,0,2.00,-.06,1.01,.31,title,C.hull,accent,glow(.8));
    G.box(n,0,1.023,.28,.99,.16,.55,C.plum);
    G.cylinder(n,-.241,1.17,.32,.018,.022,.15,6,C.silver);
    G.ball(n,-.241,1.262,.32,.055,.055,.055,accent,7,4,glow(.31));
    for(const a of [0,1,2])G.cylinder(n,.10+a*.092,1.128,.31+(a%2)*.058,.038,.038,.028,8,a%2?C.ice:C.rose,glow(.4));
    G.box(n,0,.552,.378,.18,.13,.04,C.ink);G.box(n,0,.56,.401,.088,.016,.01,C.amber);
    if(photo){
      const card=G.group(n,.39,1.62,.17);card.r[2]=-.18;
      G.box(card,0,0,0,.188,.22,.024,"#f4d6b7");G.box(card,0,.014,.017,.155,.152,.013,"#956e84");
      G.ball(card,.015,.025,.029,.044,.048,.013,C.amber,6,4);G.box(card,0,.105,.027,.041,.05,.018,C.silver);
    }
  }
  function bench(G,p,x,z,w,yaw=0) {
    const n=G.group(p,x,0,z);n.r[1]=yaw;
    G.box(n,0,.32,0,w,.43,.69,C.cedar,mat("wood",2,1));
    G.box(n,0,.55,.03,w+.08,.18,.71,"#bb80a3",mat("fabric",3,1));
    G.box(n,0,.81,-.27,w+.04,.49,.19,"#9a678f",mat("fabric",3,1));
    for(const s of [-1,1])G.box(n,s*(w*.5+.032),.58,0,.11,.25,.74,C.plum);
  }
  function shelf(G,p,x,z,width) {
    for(const s of [-1,1])G.box(p,x+s*width*.48,1.23,z,.08,2.46,.41,C.cedar,mat("wood"));
    for(let level=0;level<3;level++) {
      const y=.42+level*.70;G.box(p,x,y,z,width,.09,.48,C.coral,mat("wood",3,1));
      for(let i=0;i<4;i++){
        const X=x+width*(-.35+i*.227),h=.24+((i+level)%3)*.05;
        if((i+level)%3===0)crystal(G,p,X,y+.05,z,.11,h+.15,i%2?C.rose:C.ice);
        else if((level+i)%3===1){G.cylinder(p,X,y+.05+h*.5,z,.085,.139,h,6,"#b790b8",mat("glass"));G.cylinder(p,X,y+h+.075,z,.065,.065,.065,6,C.amber);}
        else {G.box(p,X,y+.18,z,.16,.26,.16,"#84699c");G.box(p,X,y+.18,z+.09,.12,.105,.02,C.coral);}
      }
    }
  }
  function curtain(G,p,x,z,r=1){
    for(let i=0;i<12;i++){
      const a=Math.PI*i/11,c=i%3===0?C.rose:i%3===1?C.ice:C.orchid;
      const len=(.50+.83*Math.abs(Math.cos(a)))*r;
      G.box(p,x+(i-5.5)*.095*r,2.28-len*.5,z+.15,.028*r,len,.027,c,glow(.35));
      G.ball(p,x+(i-5.5)*.095*r,2.28-len,z+.15,.044,.065,.044,c,5,3,glow(.35));
    }
  }
  function makeShop(G,p){
    p.nacreSideB=true;
    room(G,p,5.2,5.2,"#705174","#7a5b82");
    doorway(G,p,-3.4,-5.03,"UPSTAIRS",C.amber);doorway(G,p,3.4,-5.03,"MERCH ROOM",C.ice);
    curtain(G,p,3.4,-5.0);
    G.sign(p,0,2.81,-5.025,4.23,.64,"STICKY GHOSTS ARCADE",C.hull,C.rose,glow(.86));
    signGhost(G,p,0,1.97,-4.91,1.51,true);
    for(const x of [-1.87,1.87])shelf(G,p,x,-4.88,1.23);
    cabinet(G,p,-3.76,-1.42,"MEMORY / 01",C.rose,true);cabinet(G,p,-3.78,1.62,"TIDE TUNER",C.ice);
    const tideRings=[],hues=["#ff43b9","#ffad67","#fff57c","#56ffb1","#48daff","#9385ff","#e67cff"];
    for(let j=0;j<3;j++){const ring=G.group(p,-3.78,1.73,1.62);ring.dynamic=true;ring.visible=false;tideRings.push(ring);
      for(let i=0;i<42;i++){const a=i*TAU/42,b=(i+1)*TAU/42,outer=.64,inner=.603;G.tri(ring,[[outer*Math.cos(a),0,outer*Math.sin(a)],[outer*Math.cos(b),0,outer*Math.sin(b)],[inner*Math.cos(b),0,inner*Math.sin(b)],[outer*Math.cos(a),0,outer*Math.sin(a)],[inner*Math.cos(b),0,inner*Math.sin(b)],[inner*Math.cos(a),0,inner*Math.sin(a)]],hues[Math.floor(i/6)],glow(1));}}

    const table=G.group(p,2,0,-1.68);
    G.box(table,0,.87,0,2.46,.13,1.16,C.cedar,mat("wood",4,2));
    G.box(table,0,.805,0,2.48,.04,1.17,C.amber,glow(.20));
    for(const x of [-.98,.98])for(const z of [-.40,.40])G.cylinder(table,x,.40,z,.081,.062,.80,6,C.cedar);
    for(const X of [1.40,2.53]){
      G.cylinder(p,X,.415,-.70,.28,.27,.12,9,"#c587a4",mat("fabric"));
      G.cylinder(p,X,.198,-.70,.077,.11,.39,7,C.iron);
    }
    for(let i=0;i<3;i++){G.box(p,-3.4,.078+i*.094,-4.13-i*.32,1.43,.15+i*.18,.32,C.cedar,mat("wood",3,1));}
    for(const [x,z,s] of [[4.38,2.85,.86],[-4.66,-3.25,.70],[1.26,-3.8,.72]])planter(G,p,x,z,s,.67,x);
    for(const [x,z] of [[1.9,-1.74],[-2.45,.72],[.30,-4.20]]){rod(G,p,[x,3.56,z],[x,2.79,z],.019,C.iron);lantern(G,p,x,2.60,z,1.36,x>1?C.amber:C.rose);}
    G.box(p,1.93,.012,-1.15,2.90,.023,2.31,"#895a78",mat("fabric",5,4));
    for(const x of [.68,3.18])G.box(p,x,.026,-1.15,.039,.013,2.14,C.coral);
    for(const z of [-2.13,-.17])G.box(p,1.93,.026,z,2.52,.013,.037,C.amber);
    for(const x of [-4.85]){ // East window and old Side B marquee omitted for approved solid feature wall.
      const side=G.group(p,x,0,.21);side.r[1]=x>0?-Math.PI/2:Math.PI/2;
      windowBay(G,side,.20,1.91,.12,2.02,1.42,"#926f9d",3);
      G.sign(side,.17,2.94,.17,1.83,.33,x>0?"SIDE B / CLUB":"AFTER HOURS",C.hull,x>0?C.rose:C.ice);
      for(let i=0;i<8;i++){const X=-.9+i*.27,Y=2.76-Math.abs(Math.sin(i*.72))*.31;
        G.tri(side,[[X,Y,.23],[X+.12,Y-.03,.30],[X+.06,Y-.21,.27]],i%3?C.moss:C.leaf);}
    }
    const nacre=window.NacreSideB.build(G,p);
    return {tideRings,animate(t,still){nacre.animate(t,still);}};
  }
  function makeMerch(G,p) {
    room(G,p,3.9,4.0,"#694965","#87607e");
    G.sign(p,0,2.88,-3.87,4.63,.55,"STICKY GHOST  /  MERCH",C.hull,C.rose);
    for(const k of [-1,1]){
      const x=k*1.61;
      G.cylinder(p,x,.40,-1.05,.65,.50,.8,8,C.plum,mat("metal",2,2));
      G.cylinder(p,x,.823,-1.05,.67,.67,.054,8,k<0?lilacColor():C.rose,glow(.35));
      G.sign(p,x,.53,-.414,1.01,.21,k<0?"HALO-TAPE":"MOTÉ",C.hull,C.cream);
      shelf(G,p,k*2.6,-3.72,1.63);
      for(let i=0;i<3;i++)crystal(G,p,k*2.94+i*.068,.02,-2.10-i*.090,.095,.39+i*.12,i%2?C.ice:C.rose);
    }
    function lilacColor(){return "#baaccf";}
    windowBay(G,p,0,1.52,-3.85,2.21,1.47,"#778aa7",3);lantern(G,p,0,2.48,0,1.57,C.rose);
    return {};
  }
  function makeUpstairs(G,p){
    room(G,p,4.2,4.2,"#806679","#8d6d88");doorway(G,p,2.8,-4.03,"ROOFTOP",C.ice);
    G.sign(p,-.85,2.78,-4.08,3.95,.39,"LISTENING LOUNGE",C.hull,C.amber);
    windowBay(G,p,-1.17,1.72,-4.04,2.88,1.79,"#7586ac",3);
    bench(G,p,-1.65,-2.1,2.09);bench(G,p,-3.08,.19,1.62,Math.PI/2);
    const table=G.group(p,-1.45,0,-.76);G.cylinder(table,0,.52,0,.60,.60,.09,8,C.cedar);
    G.cylinder(table,0,.25,0,.10,.19,.5,7,C.iron);
    G.box(table,0,.65,0,.38,.15,.22,"#a288af",mat("metal"));G.box(table,0,.665,.12,.27,.07,.016,C.ice,mat("crt",1,1,.55));
    for(const X of [-3.52,3.49])planter(G,p,X,-3.12,.71,.65,2);
    lantern(G,p,-1.45,2.65,-.9,1.48,C.amber);return {};
  }
  function makeRoof(G,p){
    ocean(G,p,true);const seaBolts=offshore(G,p,-3.3),puddles=wetPuddles(G,p,true);G.box(p,0,-.18,0,8.5,.36,8.5,"#967a99",mat("pavers",8,8));
    rail(G,p,-4.18,-4.18,4.18,-4.18,7);rail(G,p,-4.18,4.18,-4.18,-4.18,7);rail(G,p,4.18,4.18,4.18,-4.18,7);
    for(const z of [-3.55,2.65])planter(G,p,-3.50,z,.55,.59,z+.2);
    for(const x of [-2.9,2.9]){G.cylinder(p,x,1.55,-3.22,.034,.047,3.1,6,C.iron);}
    hangWire(G,p,[-2.9,3.08,-3.22],[2.9,3.08,-3.22],.54,C.ink,.018);
    for(let i=0;i<9;i++)lantern(G,p,-2.7+i*.675,2.72-Math.sin(i*Math.PI/8)*.54,-3.22,.45,i%2?C.rose:C.amber);
    bench(G,p,-1.3,-2.72,1.83);
    G.box(p,2.33,.041,-2.47,1.29,.082,.86,C.iron,mat("metal",3,2));
    for(const k of [-1,1]){
      const s=G.group(p,2.33,.087,-2.47);s.s=[k,1,1];
      G.tri(s,[[0,0,.03],[.47,.009,-.30],[.34,.01,.08],[0,0,.03],[.36,.01,.12],[.18,.012,.29]],k>0?C.ice:C.rose,glow(.54));
    }
    G.box(p,0,.045,3.34,1.66,.09,1,C.iron,mat("metal",4,2));
    for(let i=0;i<4;i++)G.box(p,0,.105,3+i*.18,1.25,.034,.045,C.silver);
    return {seaBolts,puddles,animate(t,still,storm,wet=0){animateWet(puddles,wet,t,still);seaBolts.forEach(({root,phase})=>{root.visible=storm&&!still&&(t+phase)%12.7<.85;});}};
  }
  const makers={quay:makeQuay,coonglove:(G,p)=>makeQuay(G,p,true),shop:makeShop,merch:makeMerch,upstairs:makeUpstairs,roof:makeRoof,freeride:(G,p)=>window.TuesdayMobility.buildCourse(G,p)};
  return {build(G,parent,id){return makers[id](G,parent);}};
})();
