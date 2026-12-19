/* ANGELMECH / NMF-001 — original cosmetic deck meshes.
   Pure geometry + material renderer. No physics state or external assets. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.NacreBoardFoundry=api;})(globalThis,function(){
'use strict';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,TAU=2*Math.PI;
const rgb=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const mix=(a,b,t)=>a.map((v,j)=>lerp(v,b[j],t)),sub=(a,b)=>a.map((v,j)=>v-b[j]),dot=(a,b)=>a.reduce((v,x,j)=>v+x*b[j],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>a.map(v=>v/(Math.hypot(...a)||1)),avg=pts=>pts[0].map((v,j)=>pts.reduce((n,p)=>n+p[j],0)/pts.length);
const M=(hex,metal=.2,pearl=0,emissive=0,rough=.4)=>({color:rgb(hex),metal,pearl,emissive,rough});
const models=[
 {id:'vesper-reliquary',code:'NMF-01',name:'Vesper Reliquary',family:'Gothic chrome',tag:'Blackened silver · cathedral enamel · violet phosphor',description:'A lancet-shaped shrine that grew into a street machine. Raised cathedral arches, silver vertebrae and a luminous amethyst reliquary.',trail:'#c5b1ff',wakeHue:268,accent:'#e2c4ff',
 profile:[[-1.65,.025,.17],[-1.48,.28,.10],[-1.20,.53,.035],[-.97,.60,.015],[-.72,.48,0],[-.28,.41,0],[.25,.43,0],[.71,.5,0],[.97,.60,.015],[1.2,.53,.035],[1.48,.28,.10],[1.65,.025,.17]],
 mats:{core:M('#282333',.45),edge:M('#cad1e0',.96,.05,0,.12),armor:M('#676476',.9,0,0,.24),detail:M('#e4dfed',.98,0,0,.12),accent:M('#9979ca',.57,.07),glow:M('#dbbaff',.1,.15,.94),grip:M('#43394a',.2),under:M('#342c45',.8)},style:'lancet'},
 {id:'nacrexis-manta',code:'NMF-02',name:'Nacrexis Manta',family:'Xenobio',tag:'Petroleum carapace · marrow ridges · seafoam veins',description:'A symbiotic manta chassis with a segmented spinal organ, rib-like fins, swollen luminous nodules and a bioluminescent vascular network.',trail:'#91ffd6',wakeHue:155,accent:'#a4ffdd',
 profile:[[-1.65,.045,.16],[-1.45,.20,.08],[-1.11,.31,.025],[-.78,.51,.0],[-.38,.63,.0],[.02,.52,.0],[.39,.73,.015],[.70,.79,.04],[.98,.57,.07],[1.27,.40,.10],[1.50,.24,.16],[1.65,.035,.23]],
 mats:{core:M('#22434a',.42,.62),edge:M('#90cbbf',.64,.65,0,.3),armor:M('#465365',.65,.74),detail:M('#a7d5bb',.55,.6,0,.27),accent:M('#e6a5bc',.35,.4),glow:M('#9bffcb',.15,.42,.9),grip:M('#2e394b',.2,.3),under:M('#345359',.61,.64)},style:'manta'},
 {id:'signal-rush',code:'NMF-03',name:'Signal Rush',family:'Urban Chromatic Resonance',tag:'Petrol lacquer · sakura · violet · toxic lime',description:'A chunky urban performance deck with split impact bumpers, lacquered color-block panels, digital phosphor stripes and signal-bus circuitry.',trail:'#7eeaff',wakeHue:190,accent:'#d0ffb5',
 profile:[[-1.65,.27,.22],[-1.53,.48,.16],[-1.28,.60,.07],[-.94,.60,.00],[-.48,.57,0],[.05,.57,0],[.49,.57,0],[.94,.60,0],[1.28,.60,.07],[1.53,.48,.16],[1.65,.30,.22]],
 mats:{core:M('#212641',.51,.22),edge:M('#9badc1',.88,.25,0,.21),armor:M('#5544a1',.57,.3),detail:M('#6cf2ec',.42,.2,.56),accent:M('#f573ce',.45,.24,.35),glow:M('#ccff79',.12,.1,.94),grip:M('#343247',.13),under:M('#262a3c',.7,.22)},style:'street'},
 {id:'moonmilk',code:'NMF-04',name:'Moonmilk',family:'Nacreolescent',tag:'Creamy opal · aquamarine · champagne filament',description:'A smooth moon-polished shell with mother-of-pearl layers, sweeping nacre veins, and dew-like gems set within a champagne-metal rim.',trail:'#bfeaff',wakeHue:205,accent:'#f8e4bd',
 profile:[[-1.65,.025,.12],[-1.47,.24,.07],[-1.12,.42,.015],[-.68,.54,0],[-.25,.60,0],[.22,.61,0],[.64,.57,.015],[1.02,.48,.04],[1.35,.32,.07],[1.55,.15,.12],[1.65,.025,.17]],
 mats:{core:M('#e8e2e3',.24,.92,0,.3),edge:M('#e8cda4',.81,.43,0,.18),armor:M('#c6e0de',.29,.96),detail:M('#fff5e7',.32,.78,.08,.2),accent:M('#e1bce6',.38,.83),glow:M('#d5ffff',.09,.72,.65),grip:M('#d2d3e5',.18,.44),under:M('#aeabbc',.48,.82)},style:'pearl'},
 {id:'thornscript',code:'NMF-05',name:'Thornscript',family:'Cybersigilism',tag:'Obsidian · razor silver · acid chartreuse',description:'A ritual glyph in physical form. Forked talons, interlocking silver strokes and a narrow phosphor spine trace an original mirrored cybersigil.',trail:'#d8ffa2',wakeHue:83,accent:'#dbffc0',
 profile:[[-1.48,.045,.12],[-1.28,.27,.07],[-1.02,.67,.035],[-.88,.39,.01],[-.58,.53,0],[-.25,.36,0],[.25,.36,0],[.58,.53,0],[.88,.39,.01],[1.02,.67,.035],[1.28,.27,.07],[1.48,.045,.12]],
 mats:{core:M('#1d202a',.46),edge:M('#c3cbd2',.95,.03,0,.12),armor:M('#525866',.86),detail:M('#e7eaf2',.9,0,0,.13),accent:M('#d6a8e4',.42,.18),glow:M('#d7ff9c',.13,.07,.95),grip:M('#33363f',.16),under:M('#303642',.79)},style:'sigil'}
];
const byId=Object.fromEntries(models.map(m=>[m.id,m]));
const defaults={boardId:models[0].id,reflection:1,iridescence:1,glow:1};
function normalize(s={}){return {boardId:byId[s.boardId]?s.boardId:defaults.boardId,reflection:clamp(Number.isFinite(s.reflection)?s.reflection:1,0,1.6),iridescence:clamp(Number.isFinite(s.iridescence)?s.iridescence:1,0,1.6),glow:clamp(Number.isFinite(s.glow)?s.glow:1,0,1.8)}}
const profileAt=(m,z)=>{let p=m.profile;if(z<=p[0][0])return p[0].slice(1);if(z>=p.at(-1)[0])return p.at(-1).slice(1);let i=1;while(z>p[i][0])i++;let a=p[i-1],b=p[i],t=(z-a[0])/(b[0]-a[0]);return [lerp(a[1],b[1],t),lerp(a[2],b[2],t)]};
function top(m,x,z){let [w,y]=profileAt(m,z);return .065+y+.050*(1-clamp(Math.abs(x)/w)**2)}
const cache=new Map();
function mesh(id,detail='high'){
 const m=byId[id]||models[0],key=m.id+'-'+detail;if(cache.has(key))return cache.get(key);
 const high=detail==='high',faces=[];
 const face=(points,material,variant=0)=>{if(points.length<3)return;let n=cross(sub(points[1],points[0]),sub(points[2],points[0]));if(Math.hypot(...n)<1e-8)return;faces.push({points,material,variant,center:avg(points)});};
 // Surface geometry uses real longitudinal profile + crown, bevel, and recessed underside.
 const rows=high?m.profile.flatMap((a,i)=>i===m.profile.length-1?[a[0]]:[a[0],(a[0]+m.profile[i+1][0])/2]):m.profile.map(a=>a[0]);
 const bands=high?[-1,-.86,-.57,-.28,0,.28,.57,.86,1]:[-1,-.80,-.32,.32,.80,1];
 for(let i=0;i<rows.length-1;i++){
  let za=rows[i],zb=rows[i+1],wa=profileAt(m,za)[0],wb=profileAt(m,zb)[0];
  for(let j=0;j<bands.length-1;j++){const a=bands[j],b=bands[j+1],mid=(a+b)/2,z=(za+zb)/2;
   let mat=Math.abs(mid)>.85?'edge':Math.abs(mid)>.57?'armor':'core';
   if(m.style==='street'&&Math.abs(mid)>.32&&Math.abs(z)>.33&&Math.abs(z)<1.22)mat=(Math.sign(mid)*Math.sign(z)>0)?'accent':'armor';
   if(m.style==='pearl'&&Math.abs(mid)>.32)mat=Math.abs(mid)>.83?'edge':'armor';
   face([[a*wa,top(m,a*wa,za),za],[a*wb,top(m,a*wb,zb),zb],[b*wb,top(m,b*wb,zb),zb],[b*wa,top(m,b*wa,za),za]],mat,i+j*.4);
  }
  for(let side of [-1,1]){const [_,ya]=profileAt(m,za),[__,yb]=profileAt(m,zb);let xa=side*wa,xb=side*wb;
   face([[xa,top(m,xa,za),za],[xa*.96,ya-.025,za],[xb*.96,yb-.025,zb],[xb,top(m,xb,zb),zb]],'edge',i*.6);
   face([[xa*.96,ya-.025,za],[xa*.79,ya-.14,za],[xb*.79,yb-.14,zb],[xb*.96,yb-.025,zb]],'armor',i*.3);
  }
  face([[-wa*.79,profileAt(m,za)[1]-.14,za],[wa*.79,profileAt(m,za)[1]-.14,za],[wb*.79,profileAt(m,zb)[1]-.14,zb],[-wb*.79,profileAt(m,zb)[1]-.14,zb]],'under',i);
 }
 // Top inlays: x/z authored in physical board-local coordinates. Offset from crown for clean depth ordering.
 const inset=(x,z,lift=.015)=>[x,top(m,clamp(x,-profileAt(m,z)[0],profileAt(m,z)[0]),z)+lift,z];
 const ribbon=(path,width,mat,lift=.022)=>{for(let i=0;i<path.length-1;i++){const a=path[i],b=path[i+1],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);if(len<1e-6)continue;let ox=dz/len*width/2,oz=-dx/len*width/2;face([inset(a[0]-ox,a[1]-oz,lift),inset(b[0]-ox,b[1]-oz,lift),inset(b[0]+ox,b[1]+oz,lift),inset(a[0]+ox,a[1]+oz,lift)],mat,i);}};
 const curved=(path,width,mat,lift=.02)=>{const out=[];let n=high?6:3;for(let i=0;i<path.length-1;i++){let a=path[i],b=path[i+1],p=path[Math.max(0,i-1)],q=path[Math.min(path.length-1,i+2)];for(let k=0;k<n;k++){const t=k/n;out.push(a.map((v,j)=>.5*((2*v)+(-p[j]+b[j])*t+(2*p[j]-5*v+4*b[j]-q[j])*t*t+(-p[j]+3*v-3*b[j]+q[j])*t*t*t)));}}out.push(path.at(-1));ribbon(out,width,mat,lift);};
 const relief=(path,width,height,mat,lift=.020)=>{for(let i=0;i<path.length-1;i++){let a=path[i],b=path[i+1],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);if(len<1e-6)continue;let ox=dz/len*width/2,oz=-dx/len*width/2;const a0=inset(a[0]-ox,a[1]-oz,lift),a1=inset(a[0],a[1],lift+height),a2=inset(a[0]+ox,a[1]+oz,lift),b0=inset(b[0]-ox,b[1]-oz,lift),b1=inset(b[0],b[1],lift+height),b2=inset(b[0]+ox,b[1]+oz,lift);face([a0,b0,b1,a1],mat,i);face([a1,b1,b2,a2],mat,i+.3);}};
 const shape=(pts,mat,lift=.017)=>face(pts.map(([x,z])=>inset(x,z,lift)),mat);
 const oval=(x,z,rx,rz,mat,raise=.04)=>{let n=high?12:7,ring=Array.from({length:n},(_,i)=>[x+Math.cos(TAU*i/n)*rx,z+Math.sin(TAU*i/n)*rz]);let c=inset(x,z,raise);
  for(let i=0;i<n;i++)face([c,inset(...ring[i],.025),inset(...ring[(i+1)%n],.025)],mat,i);
 };
 const gem=(x,z,rx,rz)=>{oval(x,z,rx*1.21,rz*1.16,'edge',.047);oval(x,z,rx,rz,'accent',.10);oval(x,z,rx*.53,rz*.55,'glow',.115);};
 // Side-side nacre rail filaments, right on the bevel.
 for(let side of [-1,1]){
  let path=rows.map(z=>[side*profileAt(m,z)[0]*.91,z]);
  ribbon(path,high?.035:.048,'glow',.014);
 }
 // Foot traction: two distinct pads in every silhouette. They are an inset design, not collision changes.
 for(let z of [-.53,.53]){
  let w=Math.min(.25,profileAt(m,z)[0]*.52);
  shape([[-w,z-.21],[-w*.86,z+.21],[w*.86,z+.21],[w,z-.21]],'grip',.013);
  if(high)for(let j=0;j<5;j++)ribbon([[-w*.8,z-.16+j*.08],[w*.8,z-.16+j*.08]],.008,'detail',.025);
 }
 if(m.style==='lancet'){
  // Elongated pointed gothic tracery, raised framing spines and pendant-shaped central stone.
  for(let s of [-1,1]){
   curved([[0,s*1.51],[-.22,s*1.25],[-.39,s*.93],[-.18,s*.70],[0,s*.53]],.055,'edge',.039);
   curved([[0,s*1.51],[.22,s*1.25],[.39,s*.93],[.18,s*.70],[0,s*.53]],.055,'edge',.039);
   curved([[-.33,s*1.05],[0,s*1.31],[.33,s*1.05]],.024,'glow',.060);
   ribbon([[0,s*1.39],[0,s*.67]],.045,'detail',.042);
   for(let n=0;n<3;n++){const z=s*(.73+n*.17),w=.21-n*.035;shape([[0,z-.09],[w,z],[0,z+.09],[-w,z]],'armor',.031);}
   gem(0,s*1.02,.080,.135);
  }
  curved([[-.36,-.63],[-.21,-.22],[0,.0],[.21,.22],[.36,.63]],.042,'detail',.035);
  curved([[.36,-.63],[.21,-.22],[0,.0],[-.21,.22],[-.36,.63]],.042,'detail',.035);
  // Rose-window halo and tiny lance-shaped silver filigree.
  for(let j=0;j<(high?8:4);j++){const a=j*TAU/(high?8:4),b=a+.32;let x=Math.cos(a),z=Math.sin(a);ribbon([[x*.15,z*.23],[Math.cos(b)*.23,Math.sin(b)*.31],[x*.28,z*.37]],.023,'detail',.036);}
  for(let side of [-1,1])for(let j=0;j<3;j++){let z=-.49+j*.49;curved([[side*.34,z-.13],[side*.26,z],[side*.34,z+.13]],.018,'accent',.034);}
  gem(0,0,.14,.24);
 }else if(m.style==='manta'){
  const zs=high?[-1.30,-1.05,-.78,-.49,-.21,.08,.37,.65,.94,1.23]:[-1.22,-.78,-.3,.14,.65,1.12];
  curved([[0,-1.52],[0,-.9],[0,0],[0,.9],[0,1.48]],.08,'accent',.045);
  zs.forEach((z,j)=>{
    let w=profileAt(m,z)[0];oval(0,z,Math.min(.115,w*.42),.12,'detail',.10);oval(0,z,Math.min(.055,w*.18),.06,'glow',.118);
    for(let side of [-1,1]){
      relief([[side*.075,z-.065],[side*w*.34,z-.005],[side*w*.62,z+.07],[side*w*.81,z+.11],[side*w*.87,z-.085]],.064,.036,'detail',.025);
      curved([[side*.09,z-.09],[side*w*.44,z-.015],[side*w*.70,z+.07]],.018,'glow',.074);
      if(j%2===0)oval(side*w*.74,z+.06,.045,.055,'accent',.075);
    }
  });
  gem(0,.42,.13,.20);
 }else if(m.style==='street'){
  for(let s of [-1,1]){
    shape([[-.42,s*1.42],[.38,s*1.42],[.50,s*1.19],[-.50,s*1.12]],'edge',.042);
    for(let j=0;j<4;j++){let z=s*(1.25-j*.095),x=.39-j*.02;shape([[-x,z-.025],[x,z+.035],[x,z+.073],[-x,z+.013]],j%2?'detail':'accent',.051);}
    for(let side of [-1,1]){
      let x=side*.40;curved([[x,s*1.04],[x,s*.78],[side*.30,s*.65],[side*.30,s*.34],[side*.42,s*.20]],.041,'glow',.042);
      ribbon([[side*.16,s*.26],[side*.16,s*.78],[0,s*.96]],.027,'detail',.04);
      oval(side*.40,s*.22,.055,.065,'accent',.042);
    }
  }
  shape([[-.25,-.24],[.16,-.24],[.31,-.04],[.06,.24],[-.18,.24],[-.29,.08]],'armor',.026);
  ribbon([[-.22,-.12],[.07,-.12],[.01,0],[.22,0],[-.08,.18],[-.02,.04],[-.22,.04]],.055,'glow',.045);
 }else if(m.style==='pearl'){
  // Swept mother-of-pearl veins, translucent-looking layered shell geometry.
  for(let side of [-1,1]){
   for(let j=0;j<(high?4:2);j++){
    const f=.17+j*.17;
    const pts=[[-1.47,.05],[-1.10,.40],[-.64,.54],[0,.60],[.64,.55],[1.14,.42],[1.48,.15]].map(([z,w])=>[side*w*f,z]);
    curved(pts,.020+j*.004,j%2?'accent':'detail',.031+j*.004);
   }
   curved([[0,-1.46],[side*.15,-1.04],[side*.37,-.58],[side*.43,.0],[side*.31,.48],[side*.16,.99],[0,1.46]],.035,'edge',.036);
   for(let z of [-.96,-.75,.75,.96])oval(side*profileAt(m,z)[0]*.67,z,.037,.065,'detail',.045);
  }
  gem(0,-1.04,.10,.14);gem(0,1.04,.10,.14);
  oval(0,0,.17,.33,'edge',.07);oval(0,0,.145,.29,'core',.125);oval(0,0,.087,.19,'detail',.145);
 }else{
  // Open talons as distinct solid geometry, sculpted mirrored strokes.
  for(let s of [-1,1])for(let side of [-1,1]){
   const a=[side*.18,s*1.18],b=[side*.49,s*1.37],c=[side*.37,s*1.64],d=[side*.30,s*1.38],e=[side*.09,s*1.25];
   const talon=[a,b,c,d,e],up=talon.map(([x,z])=>inset(x,z,.045)),down=up.map(([x,y,z])=>[x,y-.09,z]);face(up,'edge');face(down,'under');for(let j=0;j<up.length;j++)face([up[j],up[(j+1)%up.length],down[(j+1)%up.length],down[j]],'armor');shape([a,b,d,e],'armor',.075);
   ribbon([[side*.25,s*1.21],[side*.43,s*1.38],[side*.37,s*1.59]],.020,'glow',.079);
   ribbon([[0,s*1.34],[side*.13,s*1.10],[side*.54,s*.99],[side*.26,s*.72],[side*.42,s*.58],[side*.12,s*.38],[side*.30,s*.20],[0,s*.01]],.040,'detail',.045);
   ribbon([[side*.32,s*.99],[side*.18,s*.94],[side*.08,s*.75],[side*.19,s*.60],[0,s*.40]],.024,'accent',.063);
   ribbon([[side*.10,s*.15],[side*.22,s*.06],[0,s*.0]],.025,'glow',.063);
  }
  ribbon([[0,-1.37],[0,-.55],[0,0],[0,.55],[0,1.37]],.027,'glow',.066);
  gem(0,0,.10,.18);
 }
 // Underside/capacitor mandorla, visible during aerial flips and underside inspection.
 const bottomPoint=(x,z,lift=.0)=>[x,profileAt(m,z)[1]-.151-lift,z];
 for(let s of [-1,1]){
  const points=[[-.12,s*.35],[-.19,s*.77],[0,s*1.18],[.19,s*.77],[.12,s*.35]];
  face(points.map(p=>bottomPoint(...p,.015)),'edge',s);
  face([[-.09,s*.42],[-.14,s*.75],[0,s*1.05],[.14,s*.75],[.09,s*.42]].map(p=>bottomPoint(...p,.024)),'glow',s);
 }
 cache.set(key,faces);return faces;
}
const key=norm([-0.54,.83,.46]),fill=norm([.78,.38,-.68]);
function shade(m,mat,normal,view,center,clock,opts,variant){
 const n=dot(normal,view)<0?normal.map(x=>-x):normal;
 const nv=clamp(dot(n,view)),d=clamp(dot(n,key)),d2=clamp(dot(n,fill));
 const reflect=n.map((x,i)=>2*nv*x-view[i]),metal=clamp(mat.metal*opts.reflection),rough=mat.rough,pearl=clamp(mat.pearl*opts.iridescence);
 const spec=Math.pow(clamp(dot(n,norm(key.map((x,j)=>x+view[j])))),Math.max(2,42*(1-rough)));
 // Simulated studio/environment strips produce high-contrast, convincing metallic faceting.
 const stripe=Math.pow(.5+.5*Math.sin(reflect[0]*12+reflect[2]*6+center[2]*.6),7);
 const reflection=clamp(.13+.84*stripe+.37*d+.78*spec);
 let c=mat.color.map((v,j)=>v*(.33+.66*d+.24*d2));
 const chrome=mix(mat.color,[247,250,255],.57);c=mix(c,chrome.map((v,j)=>v*(reflection+.12)+(j===2?11:0)),metal*.87);
 const phase=reflect[0]*3.2+reflect[2]*2.9+center[0]*2+center[2]*1.7+clock*.28,opal=[207+42*Math.sin(phase),213+36*Math.sin(phase+2.1),224+28*Math.sin(phase+4.2)];
 c=mix(c,opal.map(v=>v*(.72+.22*d+.16*stripe)),pearl*.68);
 c=c.map(v=>v+spec*(55+metal*68)+Math.pow(1-nv,3)*(10+metal*25));
 if(mat.emissive){let strength=clamp(mat.emissive*opts.glow*(.80+.20*Math.sin(clock*2.8+center[2]*4.0+variant*.32)),0,1.5);c=mix(c,mat.color.map(v=>Math.min(255,v*1.15+10)),clamp(strength));c=c.map(v=>v+Math.max(0,strength-1)*44);}
 return 'rgb('+c.map(v=>Math.round(clamp(v,0,255))).join(',')+')';
}
function render(spec,env){
 const opts=normalize(spec),m=byId[opts.boardId],faces=mesh(m.id,env.detail||'high'),out=[];
 const world=env.transform||((x,y,z)=>[x,y,z]),eye=env.eye||[0,3,5],depth=env.depth||((p)=>Math.hypot(...sub(p,eye)));
 for(const f of faces){let pts=f.points.map(p=>world(...p)),ctr=avg(pts),n=norm(cross(sub(pts[1],pts[0]),sub(pts[2],pts[0]))),view=norm(sub(eye,ctr));
  if(!pts.every(a=>a.every(Number.isFinite)))continue;
  let material=m.mats[f.material],color=shade(m,material,n,view,f.center,env.time||0,opts,f.variant);
  const colors=env.vertexColors?f.points.map((p,j)=>shade(m,material,n,norm(sub(eye,pts[j])),p,env.time||0,opts,f.variant)):null;
  out.push({pts,depth:depth(ctr),color,emissive:material.emissive,colors});
 }
 out.sort((a,b)=>b.depth-a.depth);
 for(const f of out)env.poly(f.pts,f.color,f.emissive,f.colors);
 return out.length;
}
return {models,byId,defaults,normalize,mesh,render,profileAt,top};
});
