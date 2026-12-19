/* Eastern coast geometry. RC22B routes access through CG-001 in interface.js. */
window.TuesdayCoast=(()=>{
  "use strict";
  const TAU=Math.PI*2, P=window.TuesdayDisc;
  const legacy=[3.435,26,10.375,17.045];
  const decks=[[26,51.333333,11.737778,15.682222],[47.555556,51.333333,15.682222,22.071111],[45.388889,53.388889,22.071111,24.404444]];
  // One outline for both triangulation and collision, including the flared
  // landing apron and the connected tidal notch beside the west entrance.
  const shore=[[53.944,6.127],[77,5.293],[76.556,13.627],[77,23.071],[76.278,30.849],[77,36.738],[54.611,36.738],[54.611,35.404],[55.611,33.071],[55.167,30.849],[56.167,28.627],[55.167,27.071],[54.389,25.738],[54.50,25.30],[53.14,25.00],[53.14,21.40],[54,20.8],[54.389,20.071],[54.056,18.904],[53.79,17.995],[54.90,18.15],[56.80,18],[56.70,17.10],[54.60,16.70],[53.44,16.76],[53.333,16.404],[53.611,13.627],[54.222,10.849],[54.722,7.793]];
  const shell=[58,74,13.71,33.71];
  const local=(x,z)=>[58+x,13.71+z];
  const rect=(a,b,c,d)=>[58+a,58+b,13.71+c,13.71+d];
  const contains=(x,z,r)=>x>=r[0]&&x<=r[1]&&z>=r[2]&&z<=r[3];
  const insidePoly=(x,z,poly)=>{let b=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [a,c]=poly[i],[d,e]=poly[j];if((c>z)!=(e>z)&&x<(d-a)*(z-c)/(e-c)+a)b=!b;}return b;};
  const dry=(x,z)=>contains(x,z,legacy)||decks.some(r=>contains(x,z,r))||insidePoly(x,z,shore);
  const tankSpecs=[
    {x:4.7,z:2.05,w:1.4,d:1.5,kind:"reef",title:"FIFI\nTHE ONE THAT GOT AWAY",tone:"#82c9bf"},
    {x:4.7,z:3.75,w:1.4,d:1.5,kind:"jelly",title:"MOON JELLY",tone:"#a6a2e9"},
    {x:4.7,z:7.75,w:1.4,d:1.5,kind:"octopus",title:"OCTOPUS\nTHE STUBBORN ONE",tone:"#d387b8"},
    {x:4.7,z:9.8,w:1.4,d:1.6,kind:"blue",title:"THE BIG TANK",tone:"#70bfe0"}
  ];
  const partition=[rect(0,13.2,11.92,12.08),rect(15.2,16,11.92,12.08)];
  const fixtures=[
    rect(.35,.9,.5,4.2),rect(.35,.9,6.8,11.2),
    ...tankSpecs.map(t=>rect(t.x-t.w/2,t.x+t.w/2,t.z-t.d/2,t.z+t.d/2)),
    rect(12,15,.5,1.8),rect(12.0,15.35,3.5,4.9),rect(12.0,15.35,7.2,8.5),
    rect(14.2,15.45,5.45,6.65),rect(8,10.5,10.27,11.5),rect(11.0,12.1,10.5,11.4),
    rect(6.25,7.6,10.65,11.6),rect(1.1,3.1,12.85,15.25),rect(2,4.1,17.1,19.15),
    rect(13.35,14.8,18.5,19.5)
  ];
  const walls=[...partition,...fixtures];
  const circles=[{x:66.4,z:19.36,r:.8},{x:68,z:29.71,r:2.5}];
  const exteriorProps=[[54.72,55.03,23.94,24.1],[58.65,59.67,11.0,12.0],[62.3,63.5,9.9,11.1],[73.9,74.85,9.0,10.0],[55.7,56.7,29.05,30.05],[57.2,58.3,34.3,35.4]];
  const inExpanded=(x,z)=>{
    if(x<25.10||!dry(x,z))return false;
    // Do not slip through the two retained rail wings.
    if(x>25.48&&x<26.30&&(z<12.063||z>15.357))return false;
    if(contains(x,z,[shell[0]-.26,shell[1]+.26,shell[2]-.26,shell[3]+.26]))return false;
    if(exteriorProps.some(([a,b,c,d])=>x>a-.20&&x<b+.20&&z>c-.20&&z<d+.20))return false;
    for(let i=0;i<12;i++){const a=TAU*i/12;if(!dry(x+.32*Math.cos(a),z+.32*Math.sin(a)))return false;}
    return true;
  };
  function interiorWalk(x,z){return contains(x,z,[58.20,73.80,13.91,33.51])&&!circles.some(c=>Math.hypot(x-c.x,z-c.z)<c.r+.22);}
  const portals={
    coastWest:{room:"coonglove",spawn:[59,19.21,-Math.PI/2]},
    coastNorth:{room:"coonglove",spawn:[66.9,14.71,Math.PI]},
    glassWest:{room:"quay",spawn:[57,19.21,Math.PI/2]},
    glassNorth:{room:"quay",spawn:[66.9,12.71,0]}
  };
  const anchor=(id,name,x,z,y=1,reach=1.65)=>({id,name,x,z,y,reach});
  P.rooms.quay.objects.push(anchor("coastWest","Enter Coonglove & Glass",58,19.21,1.26,1.65),anchor("coastNorth","Enter the garden door",66.9,13.71,1.26,1.65));
  P.rooms.coonglove={name:"Coonglove & Glass",sub:"Atelier · Black Sand Cove",bounds:[58.20,73.80,13.91,33.51],start:[59,19.21,-Math.PI/2],walls,objects:[anchor("glassWest","Return to Black Sand Cove",58,19.21,1.2,1.65),anchor("glassNorth","Step into the garden",66.9,13.71,1.2,1.65),anchor("cgReef","Look at FIFI",63.4,15.76,1.4,1.65),anchor("cgJelly","Watch the moon jelly",63.4,17.46,1.4,1.65),anchor("cgOctopus","Watch the octopus",63.4,21.46,1.4,1.65),anchor("cgBlue","Examine the repaired tank",63.4,23.51,1.4,1.7),anchor("cgPool","Look into the Moon Pool",68,29.71,.1,3.3)]};
  // Non-narrative observation affordances for this geometry-only test pass.
  for(const [id,text] of Object.entries({cgReef:"FIFI · THE ONE THAT GOT AWAY",cgJelly:"Moon jelly habitat",cgOctopus:"OCTOPUS · THE STUBBORN ONE",cgBlue:"Blue tank · visible repaired seam",cgPool:"Moon Pool"}))P.things[id]={lines:[["Coonglove & Glass",text]]};

  const C={trim:"#ba9b83",light:"#f6d7b0",dark:"#353048",wood:"#805e5c",sand:"#433b49",sand2:"#554657",pink:"#fca7d5",mint:"#a3f4d9",blue:"#95d8f4",lav:"#b7a7f3"};
  const glow=v=>({glow:v}), mat=(texture,u=1,v=1,g=0)=>({texture,repeat:[u,v],glow:g});
  const rand=n=>{const a=Math.sin(n*73.17+1.21)*12453.713;return a-Math.floor(a);};
  function rod(G,p,a,b,w,c,o){let d=b.map((v,i)=>v-a[i]),len=Math.hypot(...d);if(len<1e-5)return;let n=G.box(p,...a.map((v,i)=>(v+b[i])/2),w,len,w,c,o);n.r[2]=-Math.atan2(d[0],d[1]);n.r[0]=Math.atan2(d[2],Math.hypot(d[0],d[1]));return n;}
  // Rods in arbitrary directions: use the exact mesh basis, not Euler approximations.
  function strut(G,p,a,b,r,c,o){const v=b.map((n,i)=>n-a[i]),l=Math.hypot(...v);if(!l)return;const d=v.map(n=>n/l),h=Math.hypot(d[0],d[2]),u=h>.001?[d[2]/h,0,-d[0]/h]:[1,0,0],w=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]];
    const end=s=>[[1,1],[-1,1],[-1,-1],[1,-1]].map(([i,j])=>s.map((n,k)=>n+r*(u[k]*i+w[k]*j)));const A=end(a),B=end(b),vtx=[];for(let i=0;i<4;i++){const j=(i+1)%4;vtx.push(A[i],B[i],B[j],A[i],B[j],A[j]);}return G.tri(p,vtx,c,o);}
  const quad=(G,p,a,b,c,d,col,o)=>G.tri(p,[a,b,c,a,c,d],col,o);
  function pane(G,p,a,b,c,d,col="#b7e7dd",opacity=.13){const centre=[0,1,2].map(k=>(a[k]+b[k]+c[k]+d[k])/4);const n=G.group(p,...centre);n.dynamic=true;n.opacity=opacity;quad(G,n,...[a,b,c,d].map(q=>q.map((v,k)=>v-centre[k])),col,glow(.16));return n;}
  function tiled(G,p,a,b,c,d,y,color,step=1.6,depth=.0){const verts=[];for(let x=a;x<b-1e-6;x+=step)for(let z=c;z<d-1e-6;z+=step){const e=Math.min(b,x+step),f=Math.min(d,z+step);verts.push([x,y,z],[x,y,f],[e,y,f],[x,y,z],[e,y,f],[e,y,z]);}return G.tri(p,verts,color,depth?glow(depth):undefined);}
  function triangles(poly){
    const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
    const area=poly.reduce((s,a,i)=>{const b=poly[(i+1)%poly.length];return s+a[0]*b[1]-a[1]*b[0];},0);
    const L=(area>0?poly.slice():poly.slice().reverse()),out=[];
    const inside=(p,a,b,c)=>cross(a,b,p)>=-1e-8&&cross(b,c,p)>=-1e-8&&cross(c,a,p)>=-1e-8;
    while(L.length>3){let found=false;for(let i=0;i<L.length;i++){const a=L[(i+L.length-1)%L.length],b=L[i],c=L[(i+1)%L.length];if(cross(a,b,c)<=1e-8)continue;if(L.some(q=>q!==a&&q!==b&&q!==c&&inside(q,a,b,c)))continue;out.push([a,b,c]);L.splice(i,1);found=true;break;}if(!found)throw new Error("Cove triangulation failed");}
    out.push(L);return out;
  }
  function surface(G,p,poly,y,colors,step=2.5){const buckets=colors.map(()=>[]);let n=0;function split(a,b,c,k=0){const lengths=[Math.hypot(a[0]-b[0],a[1]-b[1]),Math.hypot(b[0]-c[0],b[1]-c[1]),Math.hypot(c[0]-a[0],c[1]-a[1])],i=lengths.indexOf(Math.max(...lengths));if(lengths[i]<step||k>=12){const f=buckets[Math.floor(rand(n++)*colors.length)];f.push([a[0],y,a[1]],[c[0],y,c[1]],[b[0],y,b[1]]);return;}const q=[a,b,c],u=q[i],v=q[(i+1)%3],w=q[(i+2)%3],m=[(u[0]+v[0])/2,(u[1]+v[1])/2];split(u,m,w,k+1);split(m,v,w,k+1);}
    triangles(poly).forEach(q=>split(...q));buckets.forEach((v,i)=>{if(v.length)G.tri(p,v,colors[i]);});}
  function ring(G,p,x,y,z,r,w,col,n=32,o){const a=[];for(let i=0;i<n;i++){const f=i*TAU/n,t=(i+1)*TAU/n,pt=(r,q)=>[x+r*Math.cos(q),y,z+r*Math.sin(q)];a.push(pt(r,f),pt(r,t),pt(r-w,t),pt(r,f),pt(r-w,t),pt(r-w,f));}return G.tri(p,a,col,o);}
  function disc(G,p,x,y,z,r,col,n=32,o){const a=[];for(let i=0;i<n;i++){let f=i*TAU/n,t=(i+1)*TAU/n;a.push([x,y,z],[x+r*Math.cos(t),y,z+r*Math.sin(t)],[x+r*Math.cos(f),y,z+r*Math.sin(f)]);}return G.tri(p,a,col,o);}
  function rail(G,p,a,b){const length=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(length/1.75));for(let i=0;i<=n;i++){const x=a[0]+(b[0]-a[0])*i/n,z=a[1]+(b[1]-a[1])*i/n;G.box(p,x,.52,z,.085,1.04,.085,C.dark);G.box(p,x,1.045,z,.14,.065,.14,C.trim);}for(let y of [.48,1.04])strut(G,p,[a[0],y,a[1]],[b[0],y,b[1]],.025,C.dark);}
  function lamp(G,p,x,z,h=2.45){G.cylinder(p,x,h/2,z,.047,.07,h,6,C.dark);G.cylinder(p,x,h-.03,z,.20,.14,.2,8,C.trim);G.ball(p,x,h+.13,z,.155,.19,.155,C.light,7,4,glow(.8));G.cylinder(p,x,h+.34,z,.04,.22,.16,7,C.dark);for(let i=0;i<3;i++){let q=i*TAU/3;strut(G,p,[x+.14*Math.cos(q),h,z+.14*Math.sin(q)],[x+.16*Math.cos(q),h+.31,z+.16*Math.sin(q)],.015,C.dark);}disc(G,p,x,.014,z,.51,"#80656a",12,glow(.12));}
  function path(G,p){const a=[54.15,22.55],b=[58,19.21],d=[b[0]-a[0],b[1]-a[1]],L=Math.hypot(...d),n=[-d[1]/L,d[0]/L];for(let i=0;i<12;i++){let t=i/12,u=(i+1)/12,pt=(v,sign)=>[a[0]+d[0]*v+n[0]*sign*(1.06+.36*v),.006,a[1]+d[1]*v+n[1]*sign*(1.06+.36*v)];quad(G,p,pt(t,-1),pt(t,1),pt(u,1),pt(u,-1),i%2?"#9e8385":"#8f787f");}
    // inset directional light at ground level, not an invisible barrier
    for(let i=0;i<7;i++){let t=i/7;let x=a[0]+d[0]*t+n[0]*1.03,z=a[1]+d[1]*t+n[1]*1.03;G.box(p,x,.025,z,.12,.04,.12,i%2?C.pink:C.mint,glow(.8));}}
  function gem(G,p,x,y,z,r,h,col){const A=[x,y,z],B=[x+r*.12,y+h,z],pts=[];for(let i=0;i<5;i++){let a=i*TAU/5,b=(i+1)*TAU/5,u=[x+r*Math.cos(a),y+h*.38,z+r*Math.sin(a)],v=[x+r*Math.cos(b),y+h*.38,z+r*Math.sin(b)];pts.push(A,v,u,u,v,B);}return G.tri(p,pts,col,glow(.35));}
  function plant(G,p,x,y,z,size,seed=0,pot=true){if(pot){G.cylinder(p,x,y+.18*size,z,.24*size,.17*size,.36*size,7,"#9b746c");G.cylinder(p,x,y+.36*size,z,.27*size,.27*size,.07*size,7,C.trim);y+=.38*size;}for(let i=0;i<7;i++){const a=seed+i*2.4,l=size*(.5+rand(i+seed)*.42),ux=Math.cos(a),uz=Math.sin(a),sx=-uz*.16*size,sz=ux*.16*size;const A=[x,y,z],M=[x+ux*l*.48,y+l*.78,z+uz*l*.48],B=[x+ux*l,y+l*.46,z+uz*l];G.tri(p,[A,[M[0]+sx,M[1]-.12*size,M[2]+sz],M,M,[M[0]+sx,M[1]-.12*size,M[2]+sz],B],i%2?"#4d9c78":"#77bd96");G.tri(p,[A,M,[M[0]-sx,M[1]-.12*size,M[2]-sz],M,B,[M[0]-sx,M[1]-.12*size,M[2]-sz]],"#366c64");if(i%3===0)G.ball(p,B[0],B[1]+.035*size,B[2],.095*size,.075*size,.095*size,i%2?C.pink:C.light,5,3,glow(.18));}}
  function tree(G,p,x,z,h,seed){G.cylinder(p,x,h*.43,z,.14,.27,h*.86,7,"#79605d");const top=[x,h*.85,z];for(let i=0;i<8;i++){let a=i*TAU/8+seed,rad=1.15+rand(i+seed)*.55,xx=x+Math.cos(a)*rad,zz=z+Math.sin(a)*rad,yy=h*(.72+rand(i*2+seed)*.22);strut(G,p,[x,h*.48,z],[xx,yy,zz],.06,"#8c6f66");G.ball(p,xx,yy+.16,zz,1.12,.79,.99,["#437d69","#548f78","#6ca386","#75b596"][i%4],7,4);for(let j=0;j<2;j++)G.ball(p,xx+rand(i*3+j)*.35,yy+.48,zz+rand(i+j*2)*.5,.13,.13,.13,j?C.pink:C.light,5,3,glow(.15));}G.ball(p,...top,.85,.8,.8,"#75a88c",7,4);}
  function waterRings(G,p,x,y,z,r){const arr=[];for(let i=0;i<3;i++){const n=G.group(p,x,y+.014+i*.002,z);n.dynamic=true;n.opacity=.24;ring(G,n,0,0,0,r,.027, i===1?C.pink:C.mint,32,glow(.65));arr.push(n);}return arr;}
  function layer(G,p,n){const g=G.group(p);g.dynamic=true;g.coastGround=n;return g;}
  function buildLand(G,p){
    const terrain=layer(G,p,2);surface(G,terrain,shore,-.012,["#504655","#49404e","#514755","#4c4351","#584d5a"],2.0);
    const cliffs=[];shore.forEach((a,i)=>{const b=shore[(i+1)%shore.length];cliffs.push([a[0],-.012,a[1]],[b[0],-.012,b[1]],[b[0],-1.22,b[1]],[a[0],-.012,a[1]],[b[0],-1.22,b[1]],[a[0],-1.22,a[1]]);});G.tri(layer(G,p,1),cliffs,"#302e40");
    // Shore edge glints, small dark rocks set outside the accessible walking envelope.
    for(let i=0;i<shore.length;i++){const a=shore[i],b=shore[(i+1)%shore.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let j=.16;j<l;j+=1.18){const t=j/l,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;
      if(dry(x+.45,z)&&dry(x-.45,z)&&dry(x,z+.45)&&dry(x,z-.45))continue;
      if(x>53.0&&x<55.0&&z>21.2&&z<25.45)continue;
      G.ball(p,x,-.46,z,.28+rand(i*30+j)*.22,.35+rand(i+j)*.19,.34,"#3c394a",6,3);
    }}
    path(G,layer(G,p,3));
    // Passive Meridian marking. No exposed conductor or gameplay in this pass.
    G.box(p,54.875,.18,24.02,.27,.36,.13,C.dark);
    G.box(p,54.875,.37,24.02,.34,.06,.19,C.trim);const panelLight=G.box(p,54.875,.406,24.02,.24,.013,.13,C.mint,glow(.95));
    panelLight.dynamic=true;p.panelLight=panelLight;
    for(let i=0;i<8;i++)G.box(p,46+i*1.03,.016,23.94,.20,.017,.055,i%3?C.mint:C.lav,glow(.8));
    // Landscape plots on dry ground, away from path and doors.
    for(const [x,z,s,seed] of [[59.16,11.5,.85,1],[62.9,10.5,1,2],[74.38,9.5,.8,3],[56.2,29.55,.85,4],[57.75,34.85,.90,5]])plant(G,p,x,0,z,s,seed,true);
    for(let i=0;i<10;i++){let x=64+i*.9,z=7.1+.58*Math.sin(i*1.5);if(insidePoly(x,z,shore))plant(G,p,x,-.005,z,.72,i,false);}
  }
  function buildDeck(G,p){const base=layer(G,p,1),top=layer(G,p,3),strips=layer(G,p,4),piles=layer(G,p,.5);for(const [a,b,c,d] of decks){
      // Tiled top in separate triangles; structural sides preserve 0.48 m thickness.
      G.box(base,(a+b)/2,-.25,(c+d)/2,b-a,.46,d-c,"#5f465c",mat("pavers",b-a,d-c));
      tiled(G,top,a,b,c,d,0,"#8a6b80",1.45);for(let x=a+.1;x<b;x+=1.15)G.box(strips,x,.006,(c+d)/2,.025,.009,d-c,"#634e65");
      for(let x=a+.5;x<b;x+=3.6)for(const z of [c+.24,d-.24])G.box(piles,x,-1.44,z,.30,1.92,.30,C.dark);
    }
    const a=26,b=51.333333,c=11.737778,d=15.682222,e=47.555556,f=22.071111,g=45.388889,h=53.388889,k=24.404444;
    // Only exposed edges. No rail at internal joins or land connection.
    for(const [p0,p1] of [[[a-.22,c],[b,c]],[[a-.22,d],[e,d]],[[b,c],[b,f]],[[e,d],[e,f]],[[g,f],[e,f]],[[b,f],[h,f]],[[g,f],[g,k]],[[g,k],[h,k]]])rail(G,p,p0,p1);
    for(const [x,z] of [[30,11.97],[37.3,15.46],[44.6,11.97],[51.02,16.65],[47.78,20.6],[45.65,24.14],[52.98,24.12]])lamp(G,p,x,z);
    // Flush gold seam marks transition in material, not access control.
    G.box(p,26.025,.014,(c+d)/2,.065,.026,d-c-.11,C.trim,glow(.38));
    for(let i=0;i<12;i++){const x=27.5+i*1.8;G.box(p,x,.017,13.71,.27,.023,.065,[C.pink,C.mint,C.lav,C.light][i%4],glow(.43));}
    for(let i=0;i<5;i++)G.box(p,49.45,.017,16.5+i*1.25,.065,.022,.32,[C.pink,C.mint,C.lav,C.light][i%4],glow(.43));
  }
  function sign(G,p,x,y,z,w,h,text,angle=0,bg="#493d4e",fg="#ffe1bb"){const n=G.sign(p,x,y,z,w,h,text,bg,fg);n.r[1]=angle;return n;}
  function panelWall(G,p,x1,z1,x2,z2,low,high,openings=[]){
    // Each glazed bay has independent alpha, and thin champagne mullions.
    const L=Math.hypot(x2-x1,z2-z1),ux=(x2-x1)/L,uz=(z2-z1)/L,at=(t,y)=>[x1+ux*t,y,z1+uz*t],breaks=[0,L];
    for(let t=1.6;t<L-.10;t+=1.6)breaks.push(t);for(const [a,b] of openings)breaks.push(a,b);
    breaks.sort((a,b)=>a-b);const B=breaks.filter((t,i)=>i===0||t-breaks[i-1]>.025);
    for(let i=0;i<B.length-1;i++){const a=B[i],b=B[i+1],m=(a+b)/2,door=openings.some(q=>m>q[0]&&m<q[1]),lo=door?0:low,roof=typeof high==="function"?high(m/L):high;
      if(!door){
        strut(G,p,at(a,low/2),at(b,low/2),low*.5,C.wood);
      }
      // Door glazing, including above-door transom, is deliberately clear.
      const bottom=door?.11:low+.05,top=door?2.3:roof-.09;
      if(top>bottom)pane(G,p,at(a+.035,bottom),at(b-.035,bottom),at(b-.035,top),at(a+.035,top),door?"#b4e7e3":"#c5e9e3",door?.13:.105);
      if(door&&roof>2.38)pane(G,p,at(a+.035,2.37),at(b-.035,2.37),at(b-.035,roof-.07),at(a+.035,roof-.07),"#c5e9e3",.105);
      if(door){strut(G,p,at(a,2.33),at(b,2.33),.035,C.trim);}
      else {strut(G,p,at(a,low+.045),at(b,low+.045),.028,C.trim);strut(G,p,at(a,Math.min(2.30,roof-.23)),at(b,Math.min(2.30,roof-.23)),.023,C.trim);}
    }
    // No posts in middle of the door opening except the lightweight door meeting rail.
    for(const t of B){if(openings.some(q=>t>q[0]+.04&&t<q[1]-.04))continue;const roof=typeof high==="function"?high(t/L):high;strut(G,p,at(t,.03),at(t,roof),.046,C.trim);}
    const h0=typeof high==="function"?high(0):high,h1=typeof high==="function"?high(1):high;
    strut(G,p,at(0,h0),at(L,h1),.067,C.trim);
    for(const [a,b] of openings){const m=(a+b)/2;strut(G,p,at(m,.1),at(m,2.31),.019,C.trim);for(let t of [m-.12,m+.12])strut(G,p,at(t,.92),at(t,1.22),.022,C.light);}
  }
  // Pastel storm-glass melt: glowing watercolour washes, sliding rivulets and
  // rotating rings that cling to the glass envelope of Coonglove & Glass in storms.
  const MELT=["#b19ae5","#ed9dcc","#f5d7a1","#94e5c8","#84cde9","#a99ae8","#e69ccc"];
  const meltRGB=MELT.map(c=>[1,3,5].map(k=>parseInt(c.slice(k,k+2),16)/255));
  const meltMixRGB=(a,b,t)=>a.map((v,k)=>v+(b[k]-v)*t);
  function meltColor(t){const q=((t%MELT.length)+MELT.length)%MELT.length,a=Math.floor(q),f=q-a;return meltMixRGB(meltRGB[a],meltRGB[(a+1)%MELT.length],f);}
  function buildStormGlass(G,R){
    const melt=[];let seed=0;const rnd=()=>rand(++seed*1.37+3.1);
    // Wall sections in shop-local metres: u along the wall, y up, c at the wall plane.
    const walls=[
      {axis:"x",c:0,off:.035,segs:[[.45,7.65],[10.15,15.55]],bot:.30,top:()=>3.78},
      {axis:"z",c:0,off:.035,segs:[[.45,4.25],[6.75,11.55]],bot:.30,top:p=>3.78+.45*(p/12)},
      {axis:"z",c:16,off:-.035,segs:[[.45,11.55]],bot:.30,top:p=>3.78+.45*(p/12)},
      {axis:"x",c:20,off:-.035,segs:[[.45,15.55]],bot:.30,top:()=>8.20},
      {axis:"z",c:0,off:.035,segs:[[12.40,19.60]],bot:.30,top:p=>7.55+.65*((p-12)/8)},
      {axis:"z",c:16,off:-.035,segs:[[12.40,19.60]],bot:.30,top:p=>7.55+.65*((p-12)/8)},
      {axis:"x",c:12,off:.035,segs:[[.45,12.75]],bot:.35,top:()=>7.35}
    ];
    function anchor(w,u,y){const n=w.axis==="x"?G.group(R,u,y,w.c+w.off):G.group(R,w.c+w.off,y,u);if(w.axis==="z")n.r[1]=-Math.PI/2;n.dynamic=true;n.visible=false;n.opacity=0;return n;}
    function addWash(w,u,y0,width,height,hue,phase){
      const n=anchor(w,u,y0),cols=8,rows=3,verts=[],colors=[],grid=[];
      for(let r=0;r<=rows;r++)for(let c=0;c<=cols;c++){
        const fx=c/cols,fy=r/rows,env=Math.sin(fx*Math.PI);
        const top=height/2+height*(.10*Math.sin(fx*6.8+phase)+.05*Math.sin(fx*12.3+phase*2));
        const bot=-height/2+height*(.11*Math.sin(fx*5.9+phase*1.4+.8)+.04*Math.sin(fx*14.1+phase));
        grid.push([(fx-.5)*width*(.86+.14*env),bot+(top-bot)*fy,0,meltColor(hue+fx*2.2+fy*1.5)]);
      }
      for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
        const A=grid[r*(cols+1)+c],B=grid[r*(cols+1)+c+1],C=grid[(r+1)*(cols+1)+c+1],D=grid[(r+1)*(cols+1)+c];
        for(const q of [A,B,C,A,C,D]){verts.push([q[0],q[1],0]);colors.push(q[3]);}
      }
      G.tri(n,verts,MELT[0],{glow:.40,vertexColors:colors});
      melt.push({kind:"wash",n,phase,y0,tilt:(rnd()-.5)*.08,opacity:.30+.14*rnd()});
    }
    function addDrip(w,u,topY,bottomY,hue,phase){
      const len=Math.min(2.4,.55+rnd()*1.25),width=.10+rnd()*.10,n=anchor(w,u,topY),rows=5,cols=2,verts=[],colors=[],grid=[];
      for(let r=0;r<=rows;r++)for(let c=0;c<=cols;c++){
        const f=r/rows,side=(c/cols-.5)*2;
        const taper=f<.14?Math.sin((f/.14)*Math.PI/2):Math.max(.16,1-.82*Math.pow((f-.14)/.86,1.15));
        const wig=Math.sin(f*6.5+phase)*width*.42,ww=Math.max(.008,width*.5*taper*(1+.16*Math.sin(f*8+phase*2+c))*.9);
        grid.push([wig+side*ww,-len*f,0,meltColor(hue+f*2.8+Math.sin(f*5+phase)*.5)]);
      }
      for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
        const A=grid[r*(cols+1)+c],B=grid[r*(cols+1)+c+1],C=grid[(r+1)*(cols+1)+c+1],D=grid[(r+1)*(cols+1)+c];
        for(const q of [A,B,C,A,C,D]){verts.push([q[0],q[1],0]);colors.push(q[3]);}
      }
      G.tri(n,verts,MELT[0],{glow:.36,vertexColors:colors});
      melt.push({kind:"drip",n,topY,bottomY,len,speed:.055+rnd()*.075,phase,tilt:(rnd()-.5)*.10,opacity:.68+rnd()*.25});
    }
    function addSwirl(w,u,y,radius,hue,phase){
      const n=anchor(w,u,y),verts=[],colors=[],seg=24,bands=[[.96,.74],[.62,.42],[.34,.16]];
      for(let b=0;b<bands.length;b++){
        const ro=bands[b][0]*radius,ri=bands[b][1]*radius,wob=th=>1+.075*Math.sin(th*3+phase+b*.9)+.04*Math.sin(th*5-phase*1.2+b);
        for(let k=0;k<seg;k++){
          const a=k/seg*TAU,c=(k+1)/seg*TAU,pa=wob(a),pc=wob(c);
          const A=[ro*Math.cos(a)*pa,ro*Math.sin(a)*pa,0],B=[ro*Math.cos(c)*pc,ro*Math.sin(c)*pc,0],C=[ri*Math.cos(c)*pc,ri*Math.sin(c)*pc,0],D=[ri*Math.cos(a)*pa,ri*Math.sin(a)*pa,0];
          const ca=meltColor(hue+a/TAU*3.4+b*1.3),cb=meltColor(hue+c/TAU*3.4+b*1.3);
          for(const [q,col] of [[A,ca],[B,cb],[C,cb],[A,ca],[C,cb],[D,ca]]){verts.push(q);colors.push(col);}
        }
      }
      G.tri(n,verts,MELT[0],{glow:.44,vertexColors:colors});
      melt.push({kind:"swirl",n,phase,tilt:(rnd()-.5)*.14,spin:(rnd()<.5?-1:1)*(.10+rnd()*.10),opacity:.24+.12*rnd()});
    }
    for(const w of walls)for(const [u0,u1] of w.segs){
      const span=u1-u0,topMin=Math.min(w.top(u0),w.top(u1)),bot=w.bot,h=Math.max(.9,topMin-bot);
      const washCount=Math.max(1,Math.round(span/2.5));
      for(let j=0;j<washCount;j++){
        const cu=u0+(j+.5)*span/washCount+(rnd()-.5)*.25,ww=Math.min(3.1,span/washCount*.98)*(.92+.12*rnd()),hh=Math.min(h*.72,1.7+rnd()*1.5);
        const lo=bot+hh/2+.15,hi=topMin-hh/2-.15,cy=hi>lo?lo+rnd()*(hi-lo):(bot+topMin)/2;
        addWash(w,cu,cy,ww,hh,rnd()*7,rnd()*TAU);
      }
      const dripCount=Math.max(3,Math.round(span*.82));
      for(let j=0;j<dripCount;j++)addDrip(w,u0+(j+rnd())*span/dripCount,topMin-.06,bot+.10,(rnd()*3+j*.7)%7,rnd()*TAU);
      const swirlCount=Math.max(1,Math.round(span/6.5));
      for(let j=0;j<swirlCount;j++){
        const r=Math.min(1.25,h*.24,span/swirlCount*.32);
        if(r<.45)continue;
        const cu=u0+(j+.5)*span/swirlCount+(rnd()-.5)*.4,lo=bot+r+.3,hi=topMin-r-.15,cy=hi>lo?lo+rnd()*(hi-lo):(bot+topMin)/2;
        addSwirl(w,cu,cy,r,rnd()*7,rnd()*TAU);
      }
    }
    return melt;
  }
  function building(G,p,inside){
    const R=G.group(p,58,0,13.71),live=[],rings=[]; const floor=layer(G,R,4),grids=layer(G,R,5);
    // Floor of main shop and conservatory; both are contiguous at Y=0.
    tiled(G,floor,0,16,0,12,.003,"#99787a",1.35);
    tiled(G,floor,0,16,12,20,.003,"#6c7975",1.35);
    for(let x=0;x<16;x+=1.6)G.box(grids,x,.009,6,.017,.006,12,"#785e69");
    for(let z=.02;z<12;z+=1.6)G.box(grids,8,.009,z,16,.006,.018,"#785e69");
    for(let x=.0;x<16;x+=1.6)G.box(grids,x,.009,16,.018,.006,8,"#586a66");
    for(let z=12.03;z<20;z+=1.6)G.box(grids,8,.009,z,16,.006,.018,"#586a66");
    // Low plinths, largely transparent outer envelope and taller conservatory.
    panelWall(G,R,0,0,16,0,.24,3.78,[[8,9.8]]);
    panelWall(G,R,0,0,0,12,.24,t=>3.78+.45*t,[[4.6,6.4]]);
    panelWall(G,R,16,0,16,12,.24,t=>3.78+.45*t);
    panelWall(G,R,0,12,0,20,.24,t=>7.55+.65*t);
    panelWall(G,R,16,12,16,20,.24,t=>7.55+.65*t);
    panelWall(G,R,0,20,16,20,.24,8.2);
    // Upper transition face above shared main-room partition; no extra accessible story.
    for(let x=0;x<16;x+=1.6){const n=Math.min(16,x+1.6);pane(G,R,[x,4.25,12],[n,4.25,12],[n,7.55,12],[x,7.55,12],"#c1e4e3",.10);strut(G,R,[x,4.2,12],[x,7.55,12],.042,C.trim);}
    // Glazed partition, physically open 2 m passage behind sofa/radio.
    const partitionWall=(from,to)=>{for(let x=from;x<to-.01;x+=1.6){const b=Math.min(to,x+1.6);pane(G,R,[x,.16,12],[b,.16,12],[b,4.23,12],[x,4.23,12],"#b8e4da",.08);strut(G,R,[x,0,12],[x,4.23,12],.039,C.trim);}strut(G,R,[to,0,12],[to,4.23,12],.039,C.trim);strut(G,R,[from,4.23,12],[to,4.23,12],.05,C.trim);};
    partitionWall(0,13.2);partitionWall(15.2,16);strut(G,R,[13.2,2.7,12],[15.2,2.7,12],.06,C.trim);
    // Fine roof structure and partly glazed panels, retain sky visibility.
    for(const [start,end,y0,y1] of [[0,12,3.78,4.23],[12,20,7.55,8.2]]){
      for(let x=0;x<=16;x+=2){strut(G,R,[x,y0,start],[x,y1,end],.045,C.trim);}
      for(let z=start;z<=end+.001;z+=2){const h=y0+(y1-y0)*(z-start)/(end-start);strut(G,R,[0,h,z],[16,h,z],.055,C.trim);}
      for(let x=0;x<16;x+=2)for(let z=start;z<end;z+=2){const b=Math.min(end,z+2),h=y0+(y1-y0)*(z-start)/(end-start),k=y0+(y1-y0)*(b-start)/(end-start);pane(G,R,[x,h,z],[x+2,h,z],[x+2,k,b],[x,k,b],start===0&&x>=12?"#decfe4":"#c2e9e4",start===0&&x>=12?.23:.075);}
    }
    sign(G,R,-.056,2.91,5.5,4.5,.48,"COONGLOVE & GLASS",-Math.PI/2,"#5a4151","#ffdfb4");
    sign(G,R,8.9,2.92,-.056,3.7,.43,"COONGLOVE & GLASS",Math.PI,"#5a4151","#ffdfb4");
    // Warm threshold and mint/violet trim.
    for(const [a,b] of [[[.03,2.55,4.60],[.03,2.55,6.40]],[[8,2.55,.03],[9.8,2.55,.03]],[[13.2,2.76,12],[15.2,2.76,12]]])strut(G,R,a,b,.028,C.light,glow(.9));
    const pal=[C.pink,C.mint,C.lav,C.blue,C.light];
    // Sculpture perimeter shelves. Use low plinths so sea views remain open.
    for(const [z0,z1] of [[.5,4.2],[6.8,11.2]]){
      G.box(R,.625,.28,(z0+z1)/2,.55,.56,z1-z0,C.wood);
      for(let z=z0+.04;z<z1;z+=1.05)G.box(R,.625,.89,z,.055,.66,.065,C.trim);
      G.box(R,.625,.58,(z0+z1)/2,.62,.07,z1-z0,C.trim);
      G.box(R,.625,1.17,(z0+z1)/2,.52,.055,z1-z0,C.trim);
      for(let i=0;i<Math.floor((z1-z0)/.42);i++){const z=z0+.28+i*.42,col=pal[i%5];if(i%3===0){G.ball(R,.63,.78,z,.16,.17,.15,col,8,5,glow(.3));gem(G,R,.62,1.22,z,.11,.29,pal[(i+1)%5]);}else if(i%3===1){gem(G,R,.63,.62,z,.16,.46,col);G.ball(R,.62,1.31,z,.12,.12,.12,pal[(i+1)%5],6,4,glow(.24));}else{ring(G,R,.63,.72,z,.15,.046,col,14,glow(.4));G.cylinder(R,.63,.81,z,.08,.14,.26,7,col,glow(.22));}}
    }
    for(const t of tankSpecs){
      const {x,z,w,d,kind,title,tone}=t,y0=.57,y1=1.99, a=x-w/2,b=x+w/2,c=z-d/2,e=z+d/2;
      G.box(R,x,.264,z,w,.528,d,C.dark);G.box(R,x,.548,z,w+.025,.06,d+.025,C.trim);
      G.box(R,x,y0+.09,z,w-.09,.18,d-.09,kind==="blue"?"#4d647b":"#71666e");
      // Four clear panes, structural frames and water plane.
      const sides=[[[a,c],[b,c]],[[b,c],[b,e]],[[b,e],[a,e]],[[a,e],[a,c]]];
      for(const [u,v] of sides){pane(G,R,[u[0],y0,u[1]],[v[0],y0,v[1]],[v[0],y1,v[1]],[u[0],y1,u[1]],tone,.15);strut(G,R,[u[0],y1,u[1]],[v[0],y1,v[1]],.032,C.trim);strut(G,R,[u[0],y0,u[1]],[u[0],y1,u[1]],.029,C.trim);}
      // Make the water top translucent, rather than a solid cover that hides aquatic life.
      pane(G,R,[a+.04,1.80,c+.04],[b-.04,1.80,c+.04],[b-.04,1.80,e-.04],[a+.04,1.80,e-.04],tone,.23);
      strut(G,R,[a+.06,1.92,c+.06],[b-.06,1.92,c+.06],.025,kind==="blue"?C.blue:C.mint,glow(.75));
      sign(G,R,a-.015,.35,z,.81,.19,title,-Math.PI/2,"#3d354b","#f5dcbf");sign(G,R,b+.015,.35,z,.81,.19,title,Math.PI/2,"#3d354b","#f5dcbf");
      for(let i=0;i<6;i++){const xx=x+(rand(i+z)*.85-.425),zz=z+(rand(i*3+z)*.9-.45);G.ball(R,xx,.73,zz,.14,.12,.10, i%2?"#967d8c":"#5e6b77",6,3);if(kind==="reef"||kind==="blue")plant(G,R,xx,.76,zz,.26,i,false);}
      const swim=G.group(R,x,1.27,z);swim.dynamic=true;
      if(kind==="jelly"){for(let i=0;i<3;i++){const xx=(i-1)*.33,zz=(i%2?.19:-.18);G.ball(swim,xx,.04*(i-1),zz,.14,.10,.14,["#f1a7e6","#bdb0fb","#88e5e0"][i],9,5,glow(.5));for(let j=0;j<5;j++){let a=j*TAU/5;strut(G,swim,[xx+.075*Math.cos(a),-.02,zz+.075*Math.sin(a)],[xx+.045*Math.cos(a),-.22,zz+.045*Math.sin(a)],.012,C.lav,glow(.45));}}}
      else if(kind==="octopus"){G.ball(swim,0,-.12,0,.21,.18,.20,"#df92b4",10,6);for(let i=0;i<8;i++){let a=i*TAU/8;const a0=[0,-.22,0],a1=[.22*Math.cos(a),-.30,.22*Math.sin(a)],a2=[.37*Math.cos(a+.4),-.25,.37*Math.sin(a+.4)];strut(G,swim,a0,a1,.045,"#bf7e9f");strut(G,swim,a1,a2,.035,"#d997b8");}for(const xx of [-.07,.07])G.ball(swim,xx,-.085,.175,.027,.031,.018,C.dark,6,3);}
      else {for(let i=0;i<3;i++){let xx=(i-1)*.25,zz=i%2?.23:-.18,col=pal[(i+(kind==="blue"?3:0))%5];G.ball(swim,xx,.07*(i-1),zz,.15,.07,.055,col,7,4,glow(.18));G.tri(swim,[[xx-.1,0,zz],[xx-.25,.09,zz],[xx-.25,-.09,zz]],col,glow(.28));}}
      if(kind==="reef"){for(let i=0;i<7;i++){let a=i*TAU/7;strut(G,R,[x,.76,z],[x+.19*Math.cos(a),1.02,z+.19*Math.sin(a)],.025,"#ffadbc",glow(.3));}}
      if(kind==="blue"){strut(G,R,[b+.003,.68,z-.26],[b+.003,1.07,z-.13],.016,C.light);strut(G,R,[b+.003,1.07,z-.13],[b+.003,1.45,z-.26],.016,C.light);strut(G,R,[b+.003,1.45,z-.26],[b+.003,1.86,z-.09],.016,C.light);}
      live.push({n:swim,kind,x,y:1.27,z,i:live.length});
    }
    // Separate inscription register: other species-to-name associations unresolved.
    sign(G,R,13.5,1.02,.50,2.65,.43,"THE PRETENDER",0,"#57444f","#f7dba9");
    sign(G,R,13.5,1.45,.50,2.65,.43,"SIT. YOU'LL KNOW WHEN. ♥",0,"#57444f","#f7dba9");
    // Centerpiece waterfall: basin is a physical circular obstacle.
    const fx=8.4,fz=5.65;G.cylinder(R,fx,.13,fz,.8,.80,.26,32,C.dark);disc(G,R,fx,.27,fz,.74,"#548a9c",32,glow(.28));ring(G,R,fx,.29,fz,.80,.095,C.light,32);
    G.cylinder(R,fx-.26,.93,fz,.17,.24,1.58,7,"#8a9c91");
    G.box(R,fx,.1+1.66,fz,.82,.20,.40,C.trim);const fall=G.group(R,fx+.15,.32,fz);fall.dynamic=true;fall.opacity=.64;
    for(let j=0;j<5;j++)G.box(fall,(j-2)*.055,.70,0,.034,1.39,.035,j%2?C.blue:C.mint,glow(.35));rings.push(...waterRings(G,R,fx,.297,fz,.68));
    // Counter, two artist stations, annealer and everyday domestic corner.
    function table(x,z,w,d,h=1.02){for(let sx of [-1,1])for(let sz of [-1,1])G.box(R,x+sx*(w/2-.10),h/2-.05,z+sz*(d/2-.10),.10,h-.1,.10,C.dark);G.box(R,x,h-.045,z,w,.09,d,C.wood);}
    G.box(R,13.5,.51,1.15,3,1.02,1.3,C.wood);G.box(R,13.5,1.04,1.15,3.08,.08,1.38,C.trim);G.box(R,14.35,1.16,1.13,.44,.22,.34,C.dark);G.box(R,14.35,1.29,1.11,.36,.035,.22,C.mint,glow(.5));const cup=G.cylinder(R,12.4,1.14,1.67,.20,.15,.12,12,"#6299c7");cup.dynamic=true;
    for(const [z,idx] of [[4.2,0],[7.85,1]]){table(13.675,z,3.35,1.30,1.12);
      for(let i=0;i<5;i++){const x=12.28+i*.36;gem(G,R,x,1.15,z-.24,.12,.24+rand(i+idx)*.22,pal[(i+idx)%5]);}
      strut(G,R,[14.2,1.16,z-.31],[14.77,1.16,z+.27],.027,C.trim);G.box(R,14.84,1.17,z-.24,.46,.06,.32,"#ad8b96");
      // personal bench lamp and tools. All legs inside its footprint.
      G.box(R,15.08,1.32,z+.39,.09,.35,.11,C.dark);G.ball(R,15.08,1.56,z+.39,.13,.07,.12,C.light,7,4,glow(.8));
    }
    G.box(R,14.825,.44,6.05,1.25,.88,1.2,C.dark);G.box(R,14.19,.49,6.05,.045,.57,.86,C.trim);G.box(R,14.162,.49,6.05,.035,.40,.61,"#4a3246");G.box(R,14.13,.5,6.05,.04,.07,.47,C.wood);
    // Sofa and radio, both west of the protected greenhouse passage.
    G.box(R,9.25,.29,10.88,2.50,.57,1.23,"#a27a94");G.box(R,9.25,.68,11.37,2.50,.50,.24,"#bd93ab");
    for(let sx of [-1,1])G.box(R,9.25+sx*1.12,.48,10.88,.25,.40,1.04,"#bd93ab");for(let i=0;i<2;i++)G.box(R,8.75+i*.98,.61,11.15,.69,.36,.17,i?C.lav:C.mint);
    table(11.55,10.95,1.1,.9,.67);G.box(R,11.55,.83,10.95,.70,.33,.30,C.dark);for(let x of [11.31,11.79])G.cylinder(R,x,.84,10.785,.105,.105,.035,10,C.trim).r[0]=Math.PI/2;G.box(R,11.55,.90,10.78,.20,.07,.025,C.mint,glow(.6));
    G.box(R,6.925,.46,11.125,1.35,.92,.95,C.wood);G.box(R,6.925,.95,11.125,1.40,.06,.98,C.light);G.cylinder(R,7.12,1.0,11.1,.23,.23,.05,10,C.dark);G.cylinder(R,7.36,1.13,11.31,.04,.04,.28,6,C.trim);
    // Two-story conservatory. Plant islands and trunks bounded by listed obstacles.
    for(const [x,z,h,seed] of [[2.1,14.05,5.35,1],[3.05,18.1,6.15,3],[14.06,19.0,4.2,6]]){
      G.cylinder(R,x,.12,z,.92,.92,.24,12,"#52645b");ring(G,R,x,.245,z,.92,.09,C.trim,16);tree(G,R,x,z,h,seed);for(let j=0;j<5;j++){let a=j*TAU/5;plant(G,R,x+.57*Math.cos(a),.24,z+.57*Math.sin(a),.47,j+seed,false);}
    }
    // Moon Pool is 5 m diameter including its rim. Low ring, dark interior,
    // layered pastel caustic bands and animated glints, no fall into it.
    G.cylinder(R,10,.09,16,2.5,2.5,.18,48,"#465468");disc(G,R,10,.19,16,2.40,"#526f89",48,glow(.14));
    const poolColors=["#6484a3","#7785aa","#8791be","#93afc2","#8bbdb5","#b19bb9"];
    for(let i=0;i<6;i++)ring(G,R,10,.198+i*.001,16,2.31-i*.29,.30,poolColors[i],48,glow(.16));
    ring(G,R,10,.22,16,2.50,.13,C.light,48);ring(G,R,10,.226,16,2.37,.035,C.mint,48,glow(.62));
    rings.push(...waterRings(G,R,10,.226,16,2.28));
    // Lighting through the glass: emissive inlaid strips, not a global shader change.
    for(const [a,b] of [[[0.1,3.58,.1],[15.9,3.58,.1]],[[.1,3.96,11.9],[15.9,3.96,11.9]],[[.1,7.37,12.1],[15.9,7.37,12.1]],[[.1,7.98,19.9],[15.9,7.98,19.9]]])strut(G,R,a,b,.027,C.light,glow(.78));
    const melt=buildStormGlass(G,R);
    return {live,rings,fall,cup,melt};
  }
  function make(G,parent,inside=false){
    const group=G.group(parent);group.dynamic=true;
    buildDeck(G,group);buildLand(G,group);
    const shop=G.group(group);shop.dynamic=true;const b=building(G,shop,inside);
    let meltMix=0,lastMeltT=null;
    const stormNow=s=>{try{return !!(s&&Array.isArray(s.items)&&window.TuesdayExpansion?.stormActive?.(s));}catch{return false;}};
    return {stormGlass:b.melt,update(t,still,s){const placed=s.coonglove?.firstVisitComplete,settle=placed?(still?1:Math.min(1,(performance.now()-(window.Jelly?.arrival||-5000))/1250)):0;
      b.cup.r[2]=.21*(1-settle);b.cup.p[0]=12.4+.27*settle;
      group.visible=true;shop.visible=true;group.panelLight.opacity=still?1:(window.Jelly?.cue==="echo"||s.cg001?.stage==="light")?.66+.33*Math.sin(5*t):.78;
      for(const {n,kind,x,y,z,i} of b.live){n.r[1]=still?0:t*(kind==="octopus"?.24:.39)+i;n.p=[x+(still?0:Math.sin(t*.8+i)*.075),y+(still?0:Math.sin(t*1.15+i)*.07),z];}
      b.rings.forEach((n,i)=>{const v=still?.72:.40+.59*((t*.24+i*.28)%1);n.s=[v,1,v];n.opacity=still?.24:.28*(1-v)+.04;});
      b.fall.s=[1,still?1:.96+.04*Math.sin(t*7),1];
      const storm=stormNow(s);
      if(still)meltMix=storm?1:0;
      else{const dt=lastMeltT===null?0:Math.max(0,Math.min(.12,t-lastMeltT));meltMix+=((storm?1:0)-meltMix)*(1-Math.exp(-dt*1.6));}
      lastMeltT=t;
      for(const m of b.melt){
        const n=m.n;
        if(meltMix<.005){n.visible=false;n.opacity=0;continue;}
        n.visible=true;const tt=still?0:t;
        if(m.kind==="wash"){
          n.opacity=meltMix*m.opacity*(.84+.20*Math.sin(tt*.66+m.phase));
          n.r[2]=still?m.tilt:m.tilt+.055*Math.sin(tt*.48+m.phase);
          n.p[1]=m.y0+(still?0:.045*Math.sin(tt*.43+m.phase*1.3));
          n.s=[1+(still?0:.06*Math.sin(tt*.57+m.phase*1.2)),1+(still?0:.045*Math.sin(tt*.41+m.phase)),1];
        }else if(m.kind==="drip"){
          const travel=still?.42:(((tt*m.speed+m.phase)%1)+1)%1;
          n.p[1]=m.topY-travel*(m.topY-m.bottomY+m.len);
          const fade=still?1:Math.max(0,Math.min(1,travel/.05))*Math.max(0,Math.min(1,(1-travel)/.18));
          n.opacity=meltMix*fade*m.opacity*(.72+.16*Math.sin(tt*2.3+m.phase*3));
          n.r[2]=still?0:(m.tilt+.055*Math.sin(tt*1.4+m.phase));
          n.s=[still?1:(.86+.18*Math.sin(tt*1.1+m.phase*2)),1,1];
        }else{
          n.opacity=meltMix*m.opacity*(.80+.20*Math.sin(tt*.82+m.phase));
          n.r[2]=still?m.phase:m.phase+tt*m.spin;
          n.r[0]=still?0:m.tilt*.5*Math.sin(tt*.37+m.phase);
          n.s=[1+(still?0:.055*Math.sin(tt*.71+m.phase*1.4)),1+(still?0:.055*Math.cos(tt*.57+m.phase)),1];
        }
      }
    }};
  }
  function area(x,z){if(x>=53.14&&insidePoly(x,z,shore))return ["Black Sand Cove","Eastern coastline"];if(x>=45.38&&z>=22.07)return ["Landing Quay","Eastern coastline"];if(x>=47.55&&z>=15.68)return ["Tide Head","Eastern coastline"];if(x>=26)return ["Eastern Pier","Eastern coastline"];if(x>=3.435&&z>=10.375&&z<=17.045)return ["East Pier","Waterfront"];return ["Coastal Alley","Waterfront"];}
  return {decks,shore,shell,walls,circles,portals,dry,inExpanded,interiorWalk,make,area,triangles};
})();
