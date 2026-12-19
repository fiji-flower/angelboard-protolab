/* HBL-007 coastal freeride district; geometry/terrain metadata independent of renderer. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.RooftopCourse=api;})(globalThis,function(){
 'use strict';
 const bounds={x:108,z0:-126,z1:306},roof={id:'origin',name:'Rooftop deck',x0:-12,x1:12,z0:36,z1:102,height:7.2};
 const wall={id:'vesper-arc',name:'Vesper Arc facade',x0:38,z0:54,z1:111,radius:9,verticalHeight:3,side:1};
 const wall2={id:'moon-basin',name:'Moon Basin facade',x0:-92,z0:190,z1:260,radius:8,verticalHeight:3,side:-1};
 const walls=[wall,wall2];
 const wallStart={x:34.8,z:56,y:null,yaw:.18},landingStart={x:0,z:-32,yaw:0};
 const landingPad={x0:-5,x1:5,z0:-6,z1:8,id:'Tidal precision pad'},roofPad={x0:-5,x1:5,z0:66,z1:85,id:'Roof precision pad'};
 const northRoof={id:'north',name:'Moonspire terrace',x0:-18,x1:18,z0:192,z1:250,height:9};
 const bridge={id:'bridge',name:'Pearl seam shortcut',x0:-5,x1:5,z0:250,z1:264,height:9,hidden:true};
 const highRoof={id:'high',name:'Moonspire overlook',x0:-20,x1:20,z0:264,z1:294,height:9};
 const eastRoof={id:'east',name:'Lantern balcony',x0:60,x1:91,z0:150,z1:224,height:8.2};
 const annex={id:"annex",name:"Tideglass annex",x0:28,x1:49,z0:174,z1:250,height:8.2},annexBridge={id:"annex-pass",name:"Tideglass passage shortcut",x0:49,x1:60,z0:190,z1:200,height:8.2,hidden:true};
 const roofs=[roof,northRoof,bridge,highRoof,eastRoof,annex,annexBridge];
 const pads=[landingPad,{...roofPad,y:roof.height},{id:'Moonspire precision pad',x0:-7,x1:7,z0:218,z1:237,y:9},{id:'Overlook precision pad',x0:-6,x1:6,z0:270,z1:287,y:9},{id:'Lantern precision pad',x0:68,x1:84,z0:179,z1:199,y:8.2},{id:'Cable landing pad',x0:-91,x1:-65,z0:165,z1:183,y:0}];
 const ramps=[{id:'original',x0:-6,x1:6,z0:12,z1:24,height:2.82,lip:3.5,name:'Launch ramp'},
 {id:'moonspire',x0:-9,x1:9,z0:150,z1:174,height:4.6,lip:4.5,name:'Moonspire launch ramp'},
 {id:'lantern',x0:64,x1:87,z0:111,z1:135,height:4.2,lip:4.5,name:'Lantern launch ramp'},
 {id:'freestyle',x0:22,x1:34,z0:-96,z1:-78,height:3,lip:4,name:'Freestyle kicker'}];
 // Each control point [x,y,z] describes actual rail top. A curved path is represented
 // by a densely sampled rounded polyline, with interpolation in the physics module.
 function rounded(points,steps=9){
   const out=[points[0]];
   for(let j=1;j<points.length-1;j++){
     const a=points[j-1],b=points[j],c=points[j+1];
     const l=b.map((v,k)=>v+(a[k]-v)*.18),r=b.map((v,k)=>v+(c[k]-v)*.18);
     out.push(l);for(let i=1;i<=steps;i++){const t=i/steps;out.push(l.map((v,k)=>(1-t)**2*v+2*t*(1-t)*b[k]+t*t*r[k]));}
   }out.push(points.at(-1));return out;
 }
 const rails=[
 {id:'cable',name:'Pearl current cable',kind:'Suspended cable',color:'#8ef6e7',points:rounded([[-78,.45,36],[-78,1.2,66],[-82,5.8,100],[-87,8,127],[-78,7,154]])},
 {id:'promenade',name:'Coral promenade railing',kind:'Balcony railing',color:'#f0b4df',points:rounded([[76,.45,-72],[76,.9,-42],[83,1.8,-12],[88,1.5,18],[80,.7,44]])},
 {id:'balcony',name:'Lantern neon trim',kind:'Architectural trim',color:'#ffe2a8',points:rounded([[85,8.48,158],[85,8.48,178],[85,8.48,202],[85,8.48,207]])},
 {id:'vesper-link',name:'Vesper transfer spine',kind:'Wall-to-roof magnetic link',color:'#ffd69e',points:rounded([[45.8,9.25,117],[44.7,9.35,125],[43.4,8.55,143],[41.4,8.50,163],[39,8.48,180],[39,8.48,195]])},
 {id:'overlook-link',name:'Moonspire transfer bridge',kind:'Roof-to-roof magnetic link',color:'#d5b8ff',points:rounded([[39,8.48,232],[39,8.65,239],[34,9.28,252],[24,9.65,261],[16,9.55,271],[12,9.28,278]])},
 {id:'seam',shortcut:{id:'bridge',z0:250,z1:264},name:'Pearl seam railing',kind:'Roof-to-roof shortcut',color:'#b9a5ff',points:rounded([[3.2,9.28,227],[3.2,9.28,244],[3.2,9.28,264],[3.2,9.28,284]])}
 ];
 const starts={reversal:{x:0,z:-100,yaw:0},flow:{...wallStart},carve:{x:-57,z:112,yaw:0},speed:{x:-57,z:-112,yaw:0},cable:{x:-78,z:16,yaw:0},promenade:{x:76,z:-94,yaw:0},moonspire:{x:0,z:116,yaw:0},lantern:{x:75,z:79,yaw:0},balcony:{x:85,z:153,y:8.2,yaw:0},seam:{x:3.2,z:213,y:9,yaw:0},ridge:{x:-78,z:-36,yaw:0},freestyle:{x:28,z:-119,yaw:0},moonwall:{x:-88.8,z:192,yaw:-.18}};
 const contains=(a,x,z)=>x>=a.x0&&x<=a.x1&&z>=a.z0&&z<=a.z1;
 function mound(x,z,x0,x1,z0,z1,h){
   const a=(x-x0)/(x1-x0),b=(z-z0)/(z1-z0);
   if(a<=0||a>=1||b<=0||b>=1)return {height:0,slopeX:0,slopeZ:0};
   const X=Math.sin(Math.PI*a),Z=Math.sin(Math.PI*b);
   return {height:h*X*X*Z*Z,slopeX:h*Math.PI/(x1-x0)*Math.sin(2*Math.PI*a)*Z*Z,slopeZ:h*Math.PI/(z1-z0)*Math.sin(2*Math.PI*b)*X*X};
 }
 function hill(x,z){
   if(Math.abs(x)>24&&Math.abs(x)<48&&z>-42&&z<54)return mound(x,z,x<0?-48:24,x<0?-24:48,-42,54,11);
   if(x>-96&&x<-60&&z>-114&&z<14)return mound(x,z,-96,-60,-114,14,17);
   if(x>62&&x<98&&z>51&&z<105)return mound(x,z,62,98,51,105,6);
   return {height:0,slopeX:0,slopeZ:0};
 }
 const railBoxes=rails.map(r=>({r,x0:Math.min(...r.points.map(p=>p[0]))-4,x1:Math.max(...r.points.map(p=>p[0]))+4,z0:r.points[0][2]-4,z1:r.points.at(-1)[2]+4}));
 const nearbyRails=(x,z)=>railBoxes.filter(a=>contains(a,x,z)).map(a=>a.r);
 function terrain(x,z){
   let t={height:0,magnet:1,grip:1,name:'Standard deck',slopeX:0,slopeZ:0};
   if(x>=-24&&x<-12){t.name='Magnetic rail';t.magnet=1.38;t.grip=1.42;}
   if(x>=12&&x<24){t.name='Drift deck';t.magnet=.70;t.grip=.26;}
   if(x>=-61&&x<=-53){t.name='Longline speedway';t.grip=1.18;}
   const h=hill(x,z);if(h.height>0){Object.assign(t,h);t.name=x<-60?'Breakwater descent':x>60?'Lantern rolling street':'Tidal ridge';}
   const ramp=ramps.find(r=>contains(r,x,z)&&z<r.z1);
   if(ramp){t.height=(z-ramp.z0)*ramp.height/(ramp.z1-ramp.z0);t.name=ramp.name;t.slopeX=0;t.slopeZ=ramp.height/(ramp.z1-ramp.z0);t.launch=z>=ramp.z1-ramp.lip;t.launchDirection=[0,1];}
   const w=walls.find(w=>z>=w.z0&&z<=w.z1&&(x-w.x0)*(w.side||1)>=-6);if(w)t.wall=w;
   const r=roofs.find(r=>x>=r.x0&&x<r.x1&&z>=r.z0&&z<r.z1);
   const groundPad=pads.find(a=>!a.y&&contains(a,x,z));if(groundPad)t.landingTarget=groundPad.id;
   if(r){const pad=pads.find(a=>a.y===r.height&&contains(a,x,z));t.roofTarget=pad?.id||null;t.roofHeight=r.height;t.roofName=r.name;t.solidRoof=true;t.roofId=r.id;t.shortcutId=r.hidden?r.id:null;}
   t.rails=nearbyRails(x,z);return t;
 }
 return {terrain,bounds,roof,hill,wall,wallStart,landingPad,roofPad,landingStart,roofs,walls,ramps,pads,rails,starts,bridge,area:2*bounds.x*(bounds.z1-bounds.z0)};
});
