(()=>{'use strict';
const P=window.HoverboardPhysics,Course=window.RooftopCourse,$=id=>document.getElementById(id),cv=$('view'),ctx=cv.getContext('2d'),map=$('map'),mc=map.getContext('2d'),trace=$('trace'),tc=trace.getContext('2d');
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
const params={...P.defaults}; let s=P.createState(params),paused=false,overhead=false,last=0,cam=null,peak=0,history=[],run=[],sampleAt=0,brakeDist=null,braking=null,lastMode='',activePreset='coast',boundaryAt=-100;
const held=new Set(),touchHeld=new Map(),inputs=()=>{let o={};for(let k of held)o[k]=true;for(let k of touchHeld.values())o[k]=true;o.overhead=!!(o.overhead||(o.shift&&o.f));return o};
const bound=Course.bounds,roof=Course.roof,terrain=Course.terrain,wall=Course.wall;
const surface=()=>P.terrainAt(terrain,s.x,s.z,s);
const groups=[
 ['Propulsion & inertia',true,[['mass','System mass',45,130,1,'kg'],['thrust','Propulsive force',200,1400,10,'N'],['topSpeed','Target speed',10,65,.5,'m/s'],['drag','Coast drag',.02,.5,.01,'s⁻¹'],['slopeGain','Downhill gravity',.5,2.4,.05,'×']]],
 ['Magnetic suspension',true,[['hoverHeight','Hover clearance',.35,1.4,.05,'m'],['spring','Field stiffness',700,5000,50,'N/m'],['damping','Damping ratio',.25,1.4,.05,'ζ'],['fieldRange','Field reach',.6,2.5,.05,'m']]],
 ['Stopping & turning',true,[['brakeForce','Magnetic brake',350,2200,25,'N'],['lockForce','Polarity lock',800,3500,50,'N'],['turnRate','Steer response',1,4.4,.1,'rad/s'],['grip','Lateral grip',.6,10,.1,'s⁻¹'],['carveGrip','Brake-carve grip',.1,2,.05,'s⁻¹']]],
 ['Vertical thrust & corner launch',true,[['boostSpeed','Q initial vertical speed',5,12,.1,'m/s'],['boostAccel','Q sustained lift',5,26,.5,'m/s²'],['boostDuration','Q burn duration',.15,.55,.01,'s'],['cornerBonus','Edge impulse bonus',.5,6,.1,'m/s'],['cornerMinSpeed','Min. corner speed',4,16,.5,'m/s'],['cornerGrace','Lip timing grace',.05,.30,.01,'s']]],
 ['Magnetic wall riding',true,[['wallMinSpeed','Entry speed',4,16,.5,'m/s'],['wallClimbAccel','Climb response',8,24,.5,'m/s²'],['wallHoldTime','Field reserve',.8,5,.1,'s'],['wallFieldG','Max field load',2,8,.1,'g'],['wallPopSpeed','Vault impulse',3,10,.1,'m/s'],['wallCaptureRange','Capture preview',.5,3,.1,'m']]],
 ['Landing dynamics',true,[['landingWindow','Brace timing window',.18,.6,.01,'s'],['perfectRetention','Perfect retention',.85,1,.01,'×'],['cleanRetention','Clean retention',.5,1,.01,'×'],['hardRetention','Hard retention',.35,.95,.01,'×']]],
 ['Aerial dynamics',false,[['hopSpeed','Pop velocity',4,10,.1,'m/s'],['airControl','Air steering',.05,.85,.05,'×'],['flipTime','Flip time',.38,1.1,.01,'s'],['gravity','Gravity',5,14,.1,'m/s²'],['overheadMinHeight','Halo clearance',1.8,4.5,.1,'m'],['overheadTime','Halo spin time',.75,1.5,.05,'s']]]
];
const controls={};for(const [title,open,fields] of groups){let detail=document.createElement('details');detail.open=open;let summary=document.createElement('summary');summary.textContent=title;detail.append(summary);
 for(let [key,label,min,max,step,unit] of fields){let row=document.createElement('div');row.className='slider';let l=document.createElement('label');l.htmlFor='p_'+key;l.textContent=label;let out=document.createElement('output');l.append(out);let input=document.createElement('input');Object.assign(input,{type:'range',min,max,step,id:'p_'+key,value:params[key]});row.append(l,input);detail.append(row);controls[key]={input,out,unit,min,max};input.addEventListener('input',()=>{params[key]=+input.value;activePreset='custom';sync()});}
 $('settings').append(detail);}
function sync(){for(const [k,o] of Object.entries(controls)){o.input.value=params[k];o.out.textContent=Number(params[k].toFixed(2))+' '+o.unit;}document.querySelectorAll('[data-preset]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.preset===activePreset)));}
function preset(key){Object.assign(params,P.presets[key]||P.defaults);activePreset=key;sync();$('notice').textContent='Profile loaded. Reset for a comparable run.';}
document.querySelectorAll('[data-preset]').forEach(b=>b.addEventListener('click',()=>preset(b.dataset.preset)));$('defaults').onclick=()=>preset('coast');sync();
function reset(where='default'){held.clear();touchHeld.clear();let pos=where==='hill'?{x:-36,z:18,y:terrain(-36,18).height+params.hoverHeight}:where==='roof'?{x:0,z:0,y:params.hoverHeight}:where==='wall'?{...Course.wallStart,y:params.hoverHeight}:where==='landing'?{...Course.landingStart,y:params.hoverHeight}:{};s=P.createState(params,pos);if(where==='landing'){s.vz=12;s.speed=12;}peak=0;history=[];run=[];sampleAt=0;brakeDist=null;braking=null;cam=null;boundaryAt=-100;lastMode='';$('notice').textContent=where==='hill'?'Ridge start — coast downhill or hold W.':where==='roof'?'Roof approach — W, then Q at the luminous lip.':where==='wall'?'Hold W + E; after latch, D climbs, A descends.':where==='landing'?'Rolling start — Q, chain tricks, Space at LAND NOW.':'New ride. Same tuning.';readout();drawMap();drawTrace();cv.focus({preventScroll:true});}
$('reset').onclick=()=>reset();$('roofStart').onclick=()=>reset('roof');$('hillStart').onclick=()=>reset('hill');$('wallStart').onclick=()=>reset('wall');$('landingStart').onclick=()=>reset('landing');$('camera').onclick=()=>{overhead=!overhead;cam=null;$('camera').textContent='Camera: '+(overhead?'Survey':'Chase');$('camera').setAttribute('aria-pressed',String(overhead));cv.focus({preventScroll:true});};
function togglePause(){paused=!paused;if(paused){held.clear();touchHeld.clear();document.querySelectorAll('.touch button').forEach(b=>b.classList.remove('held'));}$('pause').textContent=paused?'Resume':'Pause';$('pause').setAttribute('aria-pressed',String(paused));last=0;cv.focus({preventScroll:true});}
$('pause').onclick=togglePause;
const keys={w:'w',a:'a',s:'s',d:'d',f:'f',g:'g',q:'q',e:'e',shift:'shift',' ':'hop'};
window.addEventListener('keydown',e=>{if(e.ctrlKey||e.altKey||e.metaKey||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;const k=e.key.toLowerCase();if(k==='r'&&!e.repeat){e.preventDefault();reset();return;}if(k==='p'&&!e.repeat){e.preventDefault();togglePause();return;}if(keys[k]){if(k===' '&&e.target.tagName==='BUTTON')return;e.preventDefault();held.add(keys[k]);}});
window.addEventListener('keyup',e=>{let key=keys[e.key.toLowerCase()];if(key)held.delete(key);});window.addEventListener('blur',()=>{held.clear();touchHeld.clear();document.querySelectorAll('.touch button').forEach(b=>b.classList.remove('held'));});
document.querySelectorAll('.touch button').forEach(b=>{b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);touchHeld.set(e.pointerId,b.dataset.key);b.classList.add('held')});const release=e=>{touchHeld.delete(e.pointerId);b.classList.remove('held')};b.addEventListener('pointerup',release);b.addEventListener('pointercancel',release);b.addEventListener('lostpointercapture',release);});
function dl(name,data,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);}
$('export').onclick=()=>{dl('HBL-003-tuning.json',JSON.stringify({version:3,lab:'AngelMech Hoverboard Dynamics 003',profile:activePreset,parameters:params},null,2),'application/json');$('notice').textContent='Tuning exported.'};
$('import').onchange=async e=>{try{let f=e.target.files[0];if(!f)return;let data=JSON.parse(await f.text()),p=data.parameters||data;if(!p||typeof p!=='object')throw Error();let n=0;for(let [k,o] of Object.entries(controls))if(typeof p[k]==='number'&&Number.isFinite(p[k])){params[k]=clamp(p[k],o.min,o.max);n++;}if(!n)throw Error();activePreset='custom';sync();$('notice').textContent='Tuning imported.';}catch{$('notice').textContent='Could not import: expected valid tuning JSON.';}e.target.value='';};
$('exportRun').onclick=()=>{const meta='time_s,x_m,z_m,speed_kmh,height_m,magnetic_N,thrust_N,brake_N,slip_deg,world_y_m,vertical_boost_N,roof_landings,wall_angle_deg,wall_reserve,landing_retention,precision_landings,mode,landing_grade';dl('HBL-003-ride.csv',meta+'\n'+run.map(r=>r.join(',')).join('\n'),'text/csv');$('notice').textContent=run.length+' samples exported.';};
const bars=[['thrust','Propulsion',1400],['boost','Vertical thrust',3000],['magnetic','Magnetic lift',3600],['brake','Brake',3500],['lateral','Lateral force',2400]];for(let [k,n,m] of bars){const d=document.createElement('div');d.className='meterrow';d.innerHTML='<span>'+n+'</span><div class="meter"><i id="bar_'+k+'"></i></div><output id="read_'+k+'">0 N</output>';$('forces').append(d);}
function integrate(dt){const input=inputs(),x=s.x,z=s.z;P.advance(s,input,dt,params,terrain);
 if(s.x<-bound.x+1||s.x>bound.x-1||s.z<bound.z0+1||s.z>bound.z1-1){s.x=clamp(s.x,-bound.x+1,bound.x-1);s.z=clamp(s.z,bound.z0+1,bound.z1-1);s.vx*=.35;s.vz*=.35;boundaryAt=s.time;}
 peak=Math.max(peak,s.speed*3.6);
 const brakingNow=!!input.s;if(brakingNow&&!braking&&s.speed>1)braking={distance:0};if(braking){braking.distance+=Math.hypot(s.x-x,s.z-z);if(!brakingNow)braking=null;else if(s.speed<.2){brakeDist=braking.distance;braking=null;}}
 if(s.time>=sampleAt){sampleAt=s.time+.10;let h=s.y-surface().height;history.push([s.time,s.speed*3.6,s.telemetry.magnetic]);while(history.length&&history[0][0]<s.time-12)history.shift();run.push([s.time,s.x,s.z,s.speed*3.6,h,s.telemetry.magnetic,s.telemetry.thrust,s.telemetry.brake,s.slip*180/Math.PI,s.y,s.telemetry.boost||0,s.roofLandings,s.telemetry.wallAngle||0,s.wallCharge,s.landingRetention,s.precisionLandings].map(v=>v.toFixed(3)).concat(s.telemetry.mode,s.landingGrade));if(run.length>18000)run.shift();}
}
function readout(){const t=s.telemetry,h=s.wall?params.hoverHeight:s.y-surface().height;$('speed').textContent=(s.speed*3.6).toFixed(1);$('zone').textContent=t.zone;$('state').textContent=paused?'PAUSED':t.mode.toUpperCase();$('alt').textContent=h.toFixed(2)+' m · FIELD '+Math.round(t.magnet*100)+'%';
 for(let [k,n,m] of bars){$('bar_'+k).style.width=clamp((t[k]||0)/m*100,0,100)+'%';$('read_'+k).textContent=Math.round(t[k]||0)+' N';}
 $('peak').textContent=peak.toFixed(1);$('slip').textContent=(s.slip*180/Math.PI).toFixed(0)+'°';$('score').textContent=s.score;$('energy').textContent=(t.kinetic/1000).toFixed(1)+' kJ';$('brakeDist').textContent=brakeDist===null?'—':brakeDist.toFixed(1);$('landings').textContent=s.landed+' / '+s.attempts;
 $('roofCount').textContent=s.roofLandings;$('maxAlt').textContent=s.y.toFixed(1)+' m';
 const cue=$('liftCue');cue.textContent=s.wall?'Q · WALL VAULT':t.cornerReady?'Q NOW · CORNER IMPULSE':s.qUsed?'Q · RECHARGES ON LANDING':t.zone==='Launch ramp'?'HOLD W · WAIT FOR Q NOW':'Q · VERTICAL THRUST READY';cue.className=t.cornerReady?'liftcue ready':'liftcue';
 $('haloCue').textContent=t.overheadReady?'SHIFT + F · HALO READY':s.overhead&&s.overhead.progress<1?'HALO · '+Math.round(s.overhead.progress*100)+'%':'SHIFT + F · NEED AIR';
 $('haloCue').className=t.overheadReady?'liftcue ready':'liftcue';
 const wc=$('wallCue');wc.textContent=s.wall?'FIELD LATCHED · '+Math.round(s.wallCharge*100)+'%':t.wallReady?'E NOW · HOLD TO LATCH':s.wallCharge<.65?'E · FIELD RECHARGING':'E · MAGNETIC WALL';
 wc.className=s.wall||t.wallReady?'liftcue ready':'liftcue';$('wallReserve').style.width=(s.wallCharge*100)+'%';
 const lc=$('landCue');lc.textContent=s.time-s.braceAt<.6?'BRACE LOCKED':t.landingReady?'SPACE · LAND NOW':s.airborne?'SPACE · WAIT FOR LANDING':'SPACE · HOP / BRACE';
 lc.className=t.landingReady||s.time-s.braceAt<.6?'liftcue ready':'liftcue';
 $('wallAngle').textContent=Math.round(t.wallAngle||0)+'°';$('wallBest').textContent=Math.round(s.wallBestAngle)+'°';$('wallDist').textContent=(s.wallDistance+(s.wall?.distance||0)).toFixed(1)+' m';
 $('grade').textContent=s.landingGrade||'—';$('retention').textContent=s.landingGrade?Math.round(s.landingRetention*100)+'%':'—';$('precision').textContent=s.precisionLandings;$('chain').textContent=s.maxChain;

 let trick=$('trick'),title='',detail='';if(s.wall){title='Magnetic wall ride';detail=Math.round(t.wallAngle||0)+'° · '+Math.round(s.wallCharge*100)+'% field · D climb / A descend / Q vault';}else if(s.time-s.wallExitAt<1.0){title=s.wallExitReason==='Vault'?'Wall vault':'Wall release';detail=s.wallExitReason+' · continue with F / G';}else if(s.time-s.roofAt<2.4){title='Rooftop reached';detail=s.lastLanding+' · Brake or carve to stay on the deck.';}else if(s.combo.length){title=s.combo.map(v=>v.name).join(' + ');detail=(s.overhead?'Halo rotation '+Math.round(s.overhead.progress*100)+'% · ':s.flip?'Rotation '+Math.round(s.flip.progress*100)+'% · ':'')+s.airTime.toFixed(2)+'s air';}else if(s.time-s.landingAt<2.3){title=s.lastTrick;detail=s.lastLanding;}else if(s.time-s.overheadDeniedAt<1.3){title='Halo needs more air';detail='Boost with Q, then Shift + F when ready.';}else if(s.time-s.roofBlockedAt<1.3){title='Roof clearance not reached';detail='Try Q at the gold launch lip.';}else if(s.time-s.lastBoostAt<1.25){title=s.lastBoost;detail='Vertical momentum · '+s.vy.toFixed(1)+' m/s';}else if(s.time-boundaryAt<1.3){title='Safety boundary';detail='Turn back into the proving ground.';}
 if(title){trick.classList.add('active');trick.replaceChildren(Object.assign(document.createElement('strong'),{textContent:title}),document.createTextNode(detail));}else trick.classList.remove('active');
 $('traceText').textContent='Field deviation '+(t.hoverError>=0?'+':'')+t.hoverError.toFixed(2)+' m · Grade acceleration '+(t.slopeAccel||0).toFixed(2)+' m/s² · Air time '+s.airTime.toFixed(2)+' s · '+(braking?'Measuring stop: '+braking.distance.toFixed(1)+' m':'Hold S until still for stopping distance.');
}
// Perspective software renderer. Uses world coordinates from the independent physics core.
let W=0,H=0;const mul=(a,k)=>a.map(x=>x*k),add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),dot=(a,b)=>a.reduce((n,x,i)=>n+x*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>mul(a,1/(Math.hypot(...a)||1));
function resize(){let r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,1.5);W=Math.max(300,Math.round(r.width*d));H=Math.max(280,Math.round(r.height*d));if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;}}
let eye,forward,right,up,focal;function setupCamera(dt){const sin=Math.sin(s.yaw),cos=Math.cos(s.yaw),dist=overhead?17:7.5+Math.min(4,s.speed*.09);let dest=[s.x-sin*dist-(s.wall?3.5:0), s.y+(overhead?20:4.6+Math.min(1.6,s.speed*.04)),s.z-cos*dist],aim=[s.x+sin*(overhead?3:5.5),s.y+.28,s.z+cos*(overhead?3:5.5)];if(!cam)cam={eye:dest,aim};const a=1-Math.exp(-9*Math.max(dt,.016));cam.eye=cam.eye.map((v,i)=>mix(v,dest[i],a));cam.aim=cam.aim.map((v,i)=>mix(v,aim[i],a));eye=cam.eye;forward=norm(sub(cam.aim,eye));right=norm(cross([0,1,0],forward));up=cross(forward,right);focal=H*.92;}
const local=p=>{let d=sub(p,eye);return [dot(d,right),dot(d,up),dot(d,forward)]};
const screen=p=>[W/2+p[0]/p[2]*focal,H*.48-p[1]/p[2]*focal];
function clip(poly){let out=[];for(let i=0;i<poly.length;i++){let a=poly[i],b=poly[(i+1)%poly.length],aa=a[2]>.3,bb=b[2]>.3;if(aa)out.push(a);if(aa!==bb){let t=(.3-a[2])/(b[2]-a[2]);out.push(a.map((v,n)=>mix(v,b[n],t)));}}return out;}
function poly(points,fill,stroke,width=1){let p=clip(points.map(local));if(p.length<3)return;ctx.beginPath();p.forEach((v,i)=>{let q=screen(v);i?ctx.lineTo(...q):ctx.moveTo(...q)});ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}}
function line(a,b,color,w=1){let u=local(a),v=local(b);if(u[2]<.3&&v[2]<.3)return;if(u[2]<.3)u=u.map((n,i)=>mix(n,v[i],(.3-u[2])/(v[2]-u[2])));if(v[2]<.3)v=v.map((n,i)=>mix(n,u[i],(.3-v[2])/(u[2]-v[2])));ctx.beginPath();ctx.moveTo(...screen(u));ctx.lineTo(...screen(v));ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke();}
function dot3(p,r,c){let q=local(p);if(q[2]<.3)return;q=screen(q);ctx.fillStyle=c;ctx.beginPath();ctx.arc(q[0],q[1],r,0,Math.PI*2);ctx.fill();}
function sky(){let g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#1b152b');g.addColorStop(.45,'#3b3b60');g.addColorStop(1,'#13242e');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);let moon=(x,y,r,c)=>{let g=ctx.createRadialGradient(x,y,0,x,y,r*3);g.addColorStop(0,c);g.addColorStop(.34,c);g.addColorStop(.36,'#d5bfe55a');g.addColorStop(1,'#d5bfe500');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r*3,0,Math.PI*2);ctx.fill();};moon(W*.72,H*.13,H*.036,'#fff0db');moon(W*.80,H*.075,H*.018,'#b9e4e3');ctx.fillStyle='#191c32';ctx.beginPath();ctx.moveTo(0,H*.34);for(let j=0;j<=16;j++)ctx.lineTo(W*j/16,H*(.31+.025*Math.sin(j*2.4)+.025*Math.cos(j*.7)));ctx.lineTo(W,H*.49);ctx.lineTo(0,H*.49);ctx.fill();}
function terrainRender(){let tiles=[];for(let x=-54;x<54;x+=6)for(let z=bound.z0;z<bound.z1;z+=6){let mid=[x+3,0,z+3],d=local(mid)[2];if(d<-13||Math.hypot(x+3-s.x,z+3-s.z)>110)continue;let t=terrain(x+3,z+3),r=t.name==='Launch ramp',hill=t.name==='Tidal ridge';
 const height=(xx,zz)=>r?(zz-12)*.235:Course.hill(xx,zz).height;
 let c=t.name==='Magnetic rail'?'#254849':t.name==='Drift deck'?'#423454':r?'#694b51':hill?(Math.abs((x+z)/6)%2?'#323b50':'#29364a'):(Math.abs((x+z)/6)%2?'#292939':'#252738');
 let edge=t.name==='Magnetic rail'?'#70c1b08c':t.name==='Drift deck'?'#ad8fcd68':r?'#f6c0a5a0':hill?'#83b8d57a':'#767c9952';tiles.push({d,p:[[x,height(x,z),z],[x+6,height(x+6,z),z],[x+6,height(x+6,z+6),z+6],[x,height(x,z+6),z+6]],c,edge,r});}
 tiles.sort((a,b)=>b.d-a.d);for(let t of tiles)poly(t.p,t.c,t.edge);
 for(let z=bound.z0;z<bound.z1;z+=6){line([-24,.018,z],[-24,.018,z+6],'#a8f2d8',1.8);line([-12,.018,z],[-12,.018,z+6],'#8be1cd',1.8);line([12,.018,z],[12,.018,z+6],'#c0a6ed',1.8);line([24,.018,z],[24,.018,z+6],'#c0a6ed',1.8);}
 poly([[-6,0,24],[6,0,24],[6,2.82,24],[-6,2.82,24]],'#302639','#e4b2a0');poly([[-6,0,12],[-6,0,24],[-6,2.82,24]],'#382c42','#e4b2a0');poly([[6,0,12],[6,0,24],[6,2.82,24]],'#382c42','#e4b2a0');
 // Bright timing strip lies flush with the ramp; segmented arrows point toward the roof.
 const ramp=(x,z)=>[x,(z-12)*.235+.025,z];
 poly([ramp(-6,20.5),ramp(6,20.5),ramp(6,24),ramp(-6,24)],s.telemetry.cornerReady?'#f6f2b7':'#ba8a70','#ffe1bd',1.8);
 for(let x=-4;x<=4;x+=2)poly([ramp(x-.7,21.2),ramp(x+.7,21.2),ramp(x,23.2)],s.telemetry.cornerReady?'#fff8cb':'#ffe5bd');
 line(ramp(-6,23.95),ramp(6,23.95),'#fff0bd',3);
 for(let z=-48;z<bound.z1;z+=7){if((z>=10&&z<26)||(z>=roof.z0-2&&z<roof.z1))continue;poly([[-.09,.024,z],[.09,.024,z],[.09,.024,z+2.8],[-.09,.024,z+2.8]],'#dbbbcf8c');}
 for(let z=bound.z0;z<bound.z1;z+=12)for(let x of [-54,54]){line([x,0,z],[x,1.9,z],'#9c85b8',2);dot3([x,1.9,z],2.5,'#d0f4ec');line([x,.1,z],[x,.1,Math.min(z+12,bound.z1)],'#c886b9',2);}
 for(let x=-54;x<54;x+=6){line([x,.05,bound.z0],[x+6,.05,bound.z0],'#c48aaa',2);line([x,.05,bound.z1],[x+6,.05,bound.z1],'#c48aaa',2);}
 renderRoof();renderWall();renderPad(Course.landingPad,.045);
}
function renderPad(p,h){
 const point=(x,z)=>[x,h,z];
 poly([point(p.x0,p.z0),point(p.x1,p.z0),point(p.x1,p.z1),point(p.x0,p.z1)],'#bb9b5e45','#ffdf9c',2);
 const cx=(p.x0+p.x1)/2,cz=(p.z0+p.z1)/2;
 line(point(cx-1.3,cz),point(cx+1.3,cz),'#ffebba',2.4);line(point(cx,cz-1.3),point(cx,cz+1.3),'#ffebba',2.4);
 for(let i=0;i<4;i++){const z=p.z0+.6+i*.65;line(point(p.x0+.45,z),point(p.x0+1.6,z),'#ffe3a6',2);line(point(p.x1-.45,z),point(p.x1-1.6,z),'#ffe3a6',2)}
}
function renderWall(){
 const w=wall,r=w.radius,arc=r*Math.PI/2,total=arc+w.verticalHeight;
 const point=(u,z,h=0)=>{const pose=P.wallPose(w,u,h);return [pose.x,pose.y,z]};
 const panels=[];
 for(let z=w.z0;z<w.z1;z+=5.7)for(let j=0;j<12;j++){
  const a=j*total/12,b=(j+1)*total/12,z1=Math.min(w.z1,z+5.7);
  const p=[point(a,z),point(b,z),point(b,z1),point(a,z1)];
  if(local(point((a+b)/2,(z+z1)/2))[2]<-5)continue;
  panels.push({p,d:local(point((a+b)/2,(z+z1)/2))[2],j,z});
 }
 panels.sort((a,b)=>b.d-a.d);
 for(const v of panels){const c=v.j%3===0?'#354f60':v.j%2?'#294c56':'#293b50';poly(v.p,c,'#82c9cf55',1);}
 for(let j of [0,3,6,9,12])line(point(j*total/12,w.z0,.028),point(j*total/12,w.z1,.028),j===0?'#aaf6dc':'#7ac7c4',j===0?3:1.8);
 for(let z=w.z0;z<w.z1;z+=5.7){
  const glow=s.wall?'#e0ffe9':s.telemetry.wallReady?'#ffefae':'#80d8d1';
  for(let j=0;j<12;j++)line(point(j*total/12,z,.035),point((j+1)*total/12,z,.035),glow,j%3===0?2.2:1);
  const c=Math.min(w.z1-.3,z+2.2);poly([point(1.2,c-1,.03),point(2.3,c,.03),point(1.2,c+1,.03)],glow);
 }
}
function renderRoof(){
 const {x0,x1,z0,z1,height:h}=roof;
 const walls=[
 {p:[[x0,0,z0],[x1,0,z0],[x1,h,z0],[x0,h,z0]],c:'#463951',visible:eye[2]<z0},
 {p:[[x0,0,z1],[x1,0,z1],[x1,h,z1],[x0,h,z1]],c:'#302b40',visible:eye[2]>z1},
 {p:[[x0,0,z0],[x0,0,z1],[x0,h,z1],[x0,h,z0]],c:'#36364d',visible:eye[0]<x0},
 {p:[[x1,0,z0],[x1,0,z1],[x1,h,z1],[x1,h,z0]],c:'#333347',visible:eye[0]>x1}
 ];
 for(let w of walls.filter(w=>w.visible).sort((a,b)=>local(b.p[0])[2]-local(a.p[0])[2])){
  poly(w.p,w.c,'#a584aa',1.4);const [a,b]=w.p;
  const pane=(t,y)=>[mix(a[0],b[0],t),y,mix(a[2],b[2],t)];
  for(let k=0;k<10;k++){const l=(k+.16)/10,r=(k+.84)/10;poly([pane(l,2.6),pane(r,2.6),pane(r,5.3),pane(l,5.3)],k%3?'#415969':'#ac829e','#d9c0c9aa',.7);}
  line(pane(0,h-.18),pane(1,h-.18),'#ffc4e5',2.4);line(pane(0,.14),pane(1,.14),'#81d8c4',1.4);
 }
 if(eye[1]>h-.4){poly([[x0,h,z0],[x1,h,z0],[x1,h,z1],[x0,h,z1]],'#4b4359','#f7bbd7',2);
  for(let x=x0;x<=x1;x+=4)line([x,h+.02,z0],[x,h+.02,z1],'#a1a1b86b',1);
  for(let z=z0;z<z1;z+=6)line([x0,h+.02,z],[x1,h+.02,z],'#a1a1b86b',1);
  poly([[x0+.4,h+.03,z0+.4],[x1-.4,h+.03,z0+.4],[x1-.4,h+.03,z0+3],[x0+.4,h+.03,z0+3]],'#a9ebcd','#f7eedc',1.1);
  for(let z=z0+7;z<z1-6;z+=7)poly([[0,h+.035,z+2],[-.75,h+.035,z],[.75,h+.035,z]],'#c5e9de9e');
  renderPad(Course.roofPad,h+.045);
  poly([[x0+.5,h+.04,z1-2],[x1-.5,h+.04,z1-2],[x1-.5,h+.04,z1-.5],[x0+.5,h+.04,z1-.5]],'#f5a8bd');
 }
}
const rot=(x,y,ang)=>[x*Math.cos(ang)-y*Math.sin(ang),x*Math.sin(ang)+y*Math.cos(ang)];
function board(){
 const wallPose=s.wall?P.wallPose(s.wall.surface,s.wall.u,params.hoverHeight):null;const ground=surface().height,groundPoint=wallPose?[s.x-wallPose.normal[0]*params.hoverHeight,s.y-wallPose.normal[1]*params.hoverHeight,s.z]:[s.x,ground+.03,s.z],q=local(groundPoint);
 if(q[2]>.3){let [x,y]=screen(q),r=clamp(focal/q[2]*1.45,8,210),g=ctx.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,'#0507108a');g.addColorStop(.3,'#09131a60');g.addColorStop(.52,'#a0f1d05c');g.addColorStop(.8,'#4abed014');g.addColorStop(1,'#69e4d000');ctx.fillStyle=g;ctx.save();ctx.translate(x,y);ctx.scale(1,.44);ctx.translate(-x,-y);ctx.fillRect(x-r,y-r,r*2,r*2);ctx.restore();}
 const yaw=s.wall?s.wallHeading:s.yaw,fx=Math.sin(yaw),fz=Math.cos(yaw),rx=Math.cos(yaw),rz=-Math.sin(yaw);
 const tilt=s.wallTilt||0,ct=Math.cos(tilt),st=Math.sin(tilt);
 const world=(x,y,z)=>{const across=x*rx+z*fx;return [s.x+across*ct-y*st,s.y+across*st+y*ct,s.z+x*rz+z*fz]};
 if(s.wall){for(let j=0;j<9;j++){const z=-1.25+j*.31;line(world(0,-.12,z),world(0,-params.hoverHeight,z),'#a8ffd9bb',1.8);}}

 const transform=(x,y,z)=>{[x,z]=rot(x,z,(s.trickYaw||0)+(s.overheadYaw||0));[y,z]=rot(y,z,s.spin+s.pitch);[x,y]=rot(x,y,s.roll);return world(x,y+(s.overheadLift||0),z)};
 const shape=[[-.28,-1.5],[-.54,-1.18],[-.58,-.65],[-.46,.35],[-.58,.98],[-.34,1.46],[0,1.64],[.34,1.46],[.58,.98],[.46,.35],[.58,-.65],[.54,-1.18],[.28,-1.5],[0,-1.65]];
 let a=shape.map(([x,z])=>transform(x,.08,z)),b=shape.map(([x,z])=>transform(x,-.13,z));
 for(let i=0;i<a.length;i++)poly([a[i],a[(i+1)%a.length],b[(i+1)%a.length],b[i]],i%2?'#828097':'#b3a1b9','#ffcee8',.9);
 poly(b,'#202f45','#a6f7df',2.5);poly(a,'#1c192a','#eee1e7',1.8);
 poly([transform(-.20,.09,-1.24),transform(.20,.09,-1.24),transform(.16,.09,1.15),transform(0,.09,1.42),transform(-.16,.09,1.15)],'#807492','#bedfdc',1);
 for(let sign of [-1,1]){let c=sign<0?'#a5f4e0':'#f4a7cf';line(transform(sign*.52,.01,-.9),transform(sign*.51,.01,1.02),c,3);line(transform(sign*.23,.10,-.6),transform(sign*.23,.10,.62),'#f0d6dd',1.5);}
 // Layered propulsion exhaust, aligned with facing direction; trail reflects thrust only.
 if(s.telemetry.boost>10){for(let j=0;j<14;j++){const a=j*Math.PI*2/14,xx=Math.cos(a)*.3,zz=Math.sin(a)*.85;line(transform(xx,-.13,zz),transform(xx*1.2,-1.1-(j%3)*.18,zz*1.1),j%2?'#e8c0ff':'#9ef4db',2.5);}}
 if(s.telemetry.thrust>10){for(let j=0;j<12;j++){let v=j/12,tail=1.6+v*(.7+s.speed*.09),offset=Math.sin(j*3.7+s.time*19)*.11;line(transform(offset,-.02,-tail),transform(offset,-.03,-tail-.18),'rgba(116,240,224,'+(.72*(1-v))+')',2.4*(1-v)+.4);}}
 // Rider stays upright relative to the flight path; crouch and reach make grabs readable.
 const body=(x,y,z)=>{const lean=s.lean;return world(x*Math.cos(lean)-y*Math.sin(lean),x*Math.sin(lean)+y*Math.cos(lean),z)};
 let crouch=s.grabPose*.46+(s.airborne?.19:0),hip=body(0,.91-crouch,0),shoulder=body(0,1.48-crouch,.02),head=body(0,1.75-crouch,.04);
 function limb(a,b,c,w){line(a,b,'#121421',w+3);line(a,b,c,w);}
 let scale=clamp(focal/local(hip)[2],15,115);
 for(let side of [-1,1]){let foot=s.overhead?body(side*.18,.15+(s.overheadLift||0)*.22,side*.45):transform(side*.18,.13,side*.55),knee=body(side*.22,.53-crouch*.45,side*.44+.14);limb(hip,knee,'#30263c',scale*.17);limb(knee,foot,'#4d3c55',scale*.16);limb(foot,add(foot,[fx*.12,0,fz*.12]),'#c9c1cb',scale*.12);}
 limb(hip,shoulder,'#706485',scale*.31);let arm=body(-.48,1.19-crouch,.13),arm2=body(.48,1.18-crouch,-.04);
 if(s.overhead&&s.overheadLift>.6){arm=body(-.46,1.69+(s.overheadLift-1.2)*.42,.03);arm2=body(.46,1.69+(s.overheadLift-1.2)*.42,.03);}else if(s.grab){let d=s.grab.dir;let hand=transform(d==='a'?-.52:d==='d'?.52:.31,.1,d==='w'?1.30:d==='s'?-1.28:0);if(d==='a')arm=hand;else arm2=hand;}
 limb(shoulder,arm,'#e6bfcf',scale*.115);limb(shoulder,arm2,'#d9c8dc',scale*.115);dot3(head,scale*.155,'#e7c4cc');dot3(body(0,1.84-crouch,.04),scale*.17,'#c1a1de');line(body(-.15,1.78-crouch,.14),body(.15,1.78-crouch,.14),'#a9f6e7',scale*.055);
}
function drawMap(){let w=map.width,h=map.height;mc.clearRect(0,0,w,h);let mx=x=>(x+54)/108*(w-14)+7,mz=z=>h-7-(z-bound.z0)/(bound.z1-bound.z0)*(h-14);mc.fillStyle='#222437';mc.fillRect(7,7,w-14,h-14);function rect(x,z,x2,z2,col){mc.fillStyle=col;mc.fillRect(mx(x),mz(z2),mx(x2)-mx(x),mz(z)-mz(z2));}rect(-48,-42,-24,54,'#526477');rect(24,-42,48,54,'#526477');rect(-24,bound.z0,-12,bound.z1,'#426f69');rect(12,bound.z0,24,bound.z1,'#765990');rect(-6,12,6,24,'#e0ac97');rect(-6,20.5,6,24,'#fff0a7');rect(roof.x0,roof.z0,roof.x1,roof.z1,'#be9abe');rect(wall.x0,wall.z0,wall.x0+wall.radius,wall.z1,'#80d8d1');for(const p of [Course.landingPad,Course.roofPad])rect(p.x0,p.z0,p.x1,p.z1,'#f4da9a');mc.strokeStyle='#9095aa55';mc.strokeRect(7,7,w-14,h-14);mc.save();mc.translate(mx(s.x),mz(s.z));mc.rotate(s.yaw);mc.fillStyle='#fcf0c2';mc.beginPath();mc.moveTo(0,-6);mc.lineTo(4,5);mc.lineTo(-4,5);mc.closePath();mc.fill();mc.restore();}
function drawTrace(){let w=trace.width,h=trace.height;tc.fillStyle='#101320';tc.fillRect(0,0,w,h);tc.strokeStyle='#44465a';tc.lineWidth=1;for(let j=0;j<=4;j++){let y=j*h/4;tc.beginPath();tc.moveTo(0,y);tc.lineTo(w,y);tc.stroke();}for(let j=0;j<=12;j++){let x=j*w/12;tc.beginPath();tc.moveTo(x,0);tc.lineTo(x,h);tc.stroke();}
 for(let [idx,max,color] of [[1,240,'#a3f4df'],[2,3600,'#eeacd5']]){tc.beginPath();history.forEach((v,i)=>{let x=(v[0]-(s.time-12))/12*w,y=h-clamp(v[idx]/max,0,1)*(h-5);i?tc.lineTo(x,y):tc.moveTo(x,y);});tc.strokeStyle=color;tc.lineWidth=2;tc.stroke();}}
let lastUI=0;function tick(now){let dt=last?Math.min(.05,(now-last)/1000):0;last=now;if(!paused&&dt)integrate(dt);resize();setupCamera(dt);sky();terrainRender();board();if(now-lastUI>70){readout();drawMap();drawTrace();lastUI=now;}requestAnimationFrame(tick);}
cv.addEventListener('pointerdown',()=>cv.focus({preventScroll:true}));requestAnimationFrame(tick);
})();
