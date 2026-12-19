(()=>{'use strict';
const P=window.HoverboardPhysics,Course=window.RooftopCourse,$=id=>document.getElementById(id),cv=$('view'),ctx=cv.getContext('2d'),map=$('map'),mc=map.getContext('2d'),trace=$('trace'),tc=trace.getContext('2d');
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
const params={...P.defaults};
const Foundry=window.NacreBoardFoundry;
let skin={boardId:'vesper-reliquary',reflection:1,iridescence:1,glow:1};
const skinFields=['reflection','iridescence','glow'];
function syncSkin(){
 const m=Foundry?.byId[skin.boardId];$('boardChoice').value=skin.boardId;$('boardMaterial').textContent=m?m.family+' · '+m.name:'Original HBL–007 deck';
 for(const k of skinFields){$('skin'+k).value=skin[k];$('skin'+k+'Out').textContent=Math.round(skin[k]*100)+'%';}
}
function selectSkin(obj){
 if(obj.boardId==='stock-007'){skin={...Foundry?.normalize(obj)||obj,boardId:'stock-007'};}
 else if(Foundry?.byId[obj.boardId])skin=Foundry.normalize(obj);
 else return false;
 syncSkin();return true;
}
$('boardChoice').addEventListener('change',()=>{selectSkin({...skin,boardId:$('boardChoice').value});cv.focus({preventScroll:true});});
for(const k of skinFields)$('skin'+k).addEventListener('input',()=>{selectSkin({...skin,[k]:Number($('skin'+k).value)});});
$('skinImport').onchange=async e=>{try{let f=e.target.files[0];if(!f)return;let obj=JSON.parse(await f.text());if(!selectSkin(obj))throw Error();$('skinNote').textContent='Shell loaded. Handling unchanged.';}catch{$('skinNote').textContent='Could not import shell JSON.';}e.target.value='';};
$('skinExport').onclick=()=>dl(skin.boardId+'-shell.json',JSON.stringify({schema:'NMF-001',...skin},null,2),'application/json');
syncSkin();
const reduced=!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const fx={enabled:true,intensity:1,length:.95,sparks:1,camera:reduced?0:.9,volume:.75};
const AudioAPI=window.HoverboardAudio, audio=AudioAPI?new AudioAPI.Engine(window.AudioContext||window.webkitAudioContext):null;
let soundEnabled=true,audioPending=false;
function updateSoundButton(){const b=$('sound');b.textContent=!soundEnabled?'Sound: Off':!audio?.Context||audio.failed?'Sound: Unavailable':audio.ctx?.state==='running'?'Sound: On':'Sound: Ready';b.setAttribute('aria-pressed',String(soundEnabled));}
function unlockSound(){if(!soundEnabled||audioPending||!audio||audio.failed)return;audio.setActive(!paused);if(audio.ctx?.state==='running')return;audioPending=true;audio.unlock().finally(()=>{audioPending=false;updateSoundButton();});}
const fxControls=[['Intensity','intensity',0,1.6],['Length','length',.3,1.8],['Sparks','sparks',0,1.6],['Camera','camera',0,1],['Volume','volume',0,1]];
function syncFX(){for(const [id,k] of fxControls){$('fx'+id).value=fx[k];$('fx'+id+'Value').textContent=k==='length'?fx[k].toFixed(2)+' s':Math.round(fx[k]*100)+'%';}audio?.setVolume(fx.volume);$('cinema').textContent=fx.enabled?'FX: On':'FX: Off';$('cinema').setAttribute('aria-pressed',String(fx.enabled));}
for(const [id,k,lo,hi] of fxControls)$('fx'+id).addEventListener('input',()=>{fx[k]=clamp(Number($('fx'+id).value),lo,hi);syncFX();});
$('cinema').onclick=()=>{fx.enabled=!fx.enabled;syncFX();if(!fx.enabled)clearFX();cv.focus({preventScroll:true});};
$('sound').onclick=()=>{if(soundEnabled&&audio?.ctx?.state!=='running'){unlockSound();}else{soundEnabled=!soundEnabled;audio?.setEnabled(soundEnabled);if(soundEnabled)unlockSound();}updateSoundButton();cv.focus({preventScroll:true});};
syncFX();updateSoundButton();
 let s=P.createState(params),paused=false,overhead=false,last=0,cam=null,peak=0,history=[],run=[],sampleAt=0,brakeDist=null,braking=null,lastMode='',activePreset='coast',boundaryAt=-100;
let spinSteer=1;
const held=new Set(),touchHeld=new Map();
function rememberSteeringKey(k){if(k==='a')spinSteer=-1;else if(k==='d')spinSteer=1;}
const inputs=()=>{let o={};for(let k of held)o[k]=true;for(let k of touchHeld.values())o[k]=true;
 if(o.a&&!o.d)spinSteer=-1;else if(o.d&&!o.a)spinSteer=1;
 o.spinSteer=spinSteer;o.overhead=!!(o.overhead||(o.shift&&o.f));return o;};
const bound=Course.bounds,roof=Course.roof,terrain=Course.terrain,wall=Course.wall;
const surface=()=>P.terrainAt(terrain,s.x,s.z,s);
const groups=[
 ['Propulsion & inertia',true,[['mass','System mass',45,130,1,'kg'],['thrust','Propulsive force',200,1400,10,'N'],['topSpeed','Target speed',10,65,.5,'m/s'],['drag','Coast drag',.02,.5,.01,'s⁻¹'],['slopeGain','Downhill gravity',.5,2.4,.05,'×']]],
 ['Magnetic suspension',true,[['hoverHeight','Hover clearance',.35,1.4,.05,'m'],['spring','Field stiffness',700,5000,50,'N/m'],['damping','Damping ratio',.25,1.4,.05,'ζ'],['fieldRange','Field reach',.6,2.5,.05,'m']]],
 ['Stopping & turning',true,[['brakeForce','Magnetic brake',350,2200,25,'N'],['reverseSpeed','Reverse speed target',2,10,.5,'m/s'],['reverseThrust','Reverse propulsion',.2,.8,.05,'×'],['reverseDelay','Reverse stop delay',.03,.75,.01,'s'],['lockForce','Polarity lock',800,3500,50,'N'],['turnRate','Steer response',1,4.4,.1,'rad/s'],['grip','Lateral grip',.6,10,.1,'s⁻¹'],['carveGrip','Brake-carve grip',.1,2,.05,'s⁻¹']]],
 ['The Art of Carving',true,[['driftMinSpeed','Slide entry speed',4,16,.5,'m/s'],['driftTurnGain','Slide steering',1,2.5,.05,'×'],['driftBrakeFactor','Slide brake strength',.15,.8,.05,'×'],['driftMaxAngle','Maximum slip',.45,1.35,.05,'rad'],['driftRecover','Grip recovery',2,10,.1,'s⁻¹'],['counterGrip','Countersteer grip',.8,2.5,.05,'×'],['driftMomentum','Slide momentum redirect',0,1,.05,'×']]],
 ['The Art of Reversal',true,[['spinMinSpeed','Spin entry speed',3,16,.5,'m/s'],['spin180Time','180° base duration',.55,1.7,.01,'s'],['spin360Time','360° duration',.65,1.8,.01,'s'],['spinDrag','Spin coast drag fraction',0,.8,.02,'×'],['spinLockWindow','Lock timing fraction',.12,.5,.01,'×'],['spinCooldown','Spin recovery',.2,2,.05,'s']]],
 ['Freedom of Movement',true,[['transferReach','Air rail capture range',1.2,3,.05,'m'],['transferRedirect','Velocity redirection',0,1,.05,'×'],['transferLandingRetention','Soft transfer retention',.8,1,.01,'×'],['airWallReach','Air wall capture range',.5,2.2,.05,'m'],['flowWindow','Flow link grace',2,8,.25,'s']]],
 ['Clean-trick propulsion',true,[['trickBuffTime','Clean boost duration',.5,6,.1,'s'],['trickBuffPower','Clean extra thrust',.05,.75,.01,'×'],['perfectBuffPower','Perfect extra thrust',.1,1,.01,'×']]],
 ['Vertical thrust & corner launch',true,[['boostSpeed','Q initial vertical speed',5,12,.1,'m/s'],['boostAccel','Q sustained lift',5,26,.5,'m/s²'],['boostDuration','Q burn duration',.15,.55,.01,'s'],['cornerBonus','Edge impulse bonus',.5,6,.1,'m/s'],['cornerMinSpeed','Min. corner speed',4,16,.5,'m/s'],['cornerGrace','Lip timing grace',.05,.30,.01,'s']]],
 ['Magnetic wall riding',true,[['wallMinSpeed','Entry speed',4,16,.5,'m/s'],['wallClimbAccel','Climb response',8,24,.5,'m/s²'],['wallHoldTime','Field reserve',.8,5,.1,'s'],['wallFieldG','Max field load',2,8,.1,'g'],['wallPopSpeed','Vault impulse',3,10,.1,'m/s'],['wallCaptureRange','Capture preview',.5,6,.1,'m'],['wallCaptureAccel','Magnetic guidance',3,24,.5,'m/s²'],['wallAutoClimb','Automatic climb',0,1,.05,'×']]],
 ['Rail grinding',true,[['railMinSpeed','Rail entry speed',3,12,.5,'m/s'],['railReach','Latch reach',.5,1.8,.05,'m'],['railDrag','Rail glide drag',.015,.15,.005,'s⁻¹'],['railPopSpeed','Rail vault speed',5,12,.1,'m/s'],['railThrust','Rail propulsion',.3,1.2,.05,'×']]],
 ['Landing dynamics',true,[['landingWindow','Brace timing window',.18,.6,.01,'s'],['perfectRetention','Perfect retention',.85,1,.01,'×'],['cleanRetention','Clean retention',.5,1,.01,'×'],['hardRetention','Hard retention',.35,.95,.01,'×']]],
 ['Aerial dynamics',false,[['hopSpeed','Pop velocity',4,10,.1,'m/s'],['airControl','Air steering',.05,.85,.05,'×'],['flipTime','Flip time',.38,1.1,.01,'s'],['gravity','Gravity',5,14,.1,'m/s²'],['overheadMinHeight','Halo clearance',1.8,4.5,.1,'m'],['overheadTime','Halo spin time',.75,1.5,.05,'s']]]
];
const controls={};for(const [title,open,fields] of groups){let detail=document.createElement('details');detail.open=open;let summary=document.createElement('summary');summary.textContent=title;detail.append(summary);
 for(let [key,label,min,max,step,unit] of fields){let row=document.createElement('div');row.className='slider';let l=document.createElement('label');l.htmlFor='p_'+key;l.textContent=label;let out=document.createElement('output');l.append(out);let input=document.createElement('input');Object.assign(input,{type:'range',min,max,step,id:'p_'+key,value:params[key]});row.append(l,input);detail.append(row);controls[key]={input,out,unit,min,max};input.addEventListener('input',()=>{params[key]=+input.value;activePreset='custom';sync()});}
 $('settings').append(detail);}
function sync(){for(const [k,o] of Object.entries(controls)){o.input.value=params[k];o.out.textContent=Number(params[k].toFixed(2))+' '+o.unit;}document.querySelectorAll('[data-preset]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.preset===activePreset)));}
function preset(key){Object.assign(params,P.presets[key]||P.defaults);activePreset=key;sync();$('notice').textContent='Profile loaded. Reset for a comparable run.';}
document.querySelectorAll('[data-preset]').forEach(b=>b.addEventListener('click',()=>preset(b.dataset.preset)));$('defaults').onclick=()=>preset('coast');sync();
function reset(where='default'){held.clear();touchHeld.clear();spinSteer=1;let pos=where==='hill'?{x:-36,z:18,y:terrain(-36,18).height+params.hoverHeight}:where==='roof'?{x:0,z:0,y:params.hoverHeight}:where==='wall'?{...Course.wallStart,y:params.hoverHeight}:where==='landing'?{...Course.landingStart,y:params.hoverHeight}:Course.starts[where]?{...Course.starts[where],y:(Course.starts[where].y??terrain(Course.starts[where].x,Course.starts[where].z).height)+params.hoverHeight}:{};s=P.createState(params,pos);if(where==='landing'){s.vz=12;s.speed=12;}peak=0;history=[];run=[];sampleAt=0;brakeDist=null;braking=null;cam=null;clearFX();boundaryAt=-100;lastMode='';$('notice').textContent=where==='hill'?'Ridge start — coast downhill or hold W.':where==='roof'?'Roof approach — W, then Q at the luminous lip.':where==='wall'?'Hold W + E; the field guides Fiji in and climbs automatically. D climbs faster, A descends.':where==='landing'?'Rolling start — Q, chain tricks, Space at LAND NOW.':where==='reversal'?'W to gain speed. Tap Z for 180° or X for 360°. Tap or hold A for left, D for right. Z/X remembers your last steer; Space at LOCK NOW.':where==='flow'?'Hold W + E: wall → gold spine → Tideglass roof → lavender bridge → Moonspire Overlook. Release E to leave the route; brake or carve on landing.':where==='carve'?'Hold W, then Shift + A/D when ready. Countersteer with the opposite direction.':where==='speed'?'Longline: hold W to reach cruising speed, then brake or carve.':where==='ridge'?'Breakwater: coast down the slope to gain speed.':['cable','promenade','balcony'].includes(where)?'Hold W + E; E NOW lights when rail capture is allowed.':['moonspire','lantern','freestyle'].includes(where)?'Hold W; Q at the lit ramp lip.':where==='moonwall'?'Hold W + E; A climbs faster on the left facade.':'New ride. Same tuning.';readout();drawMap();drawTrace();cv.focus({preventScroll:true});}
$('reset').onclick=()=>reset();$('roofStart').onclick=()=>reset('roof');$('hillStart').onclick=()=>reset('hill');$('wallStart').onclick=()=>reset('wall');$('landingStart').onclick=()=>reset('landing');for(const k of ['speed','ridge','cable','promenade','moonspire','lantern','balcony','freestyle','moonwall','carve','reversal','flow'])$(k+'Start').onclick=()=>reset(k);$('camera').onclick=()=>{overhead=!overhead;cam=null;$('camera').textContent='Camera: '+(overhead?'Survey':'Chase');$('camera').setAttribute('aria-pressed',String(overhead));cv.focus({preventScroll:true});};
function togglePause(){paused=!paused;audio?.setActive(!paused);if(paused){held.clear();touchHeld.clear();document.querySelectorAll('.touch button').forEach(b=>b.classList.remove('held'));}$('pause').textContent=paused?'Resume':'Pause';$('pause').setAttribute('aria-pressed',String(paused));last=0;cv.focus({preventScroll:true});}
$('pause').onclick=togglePause;
const keys={z:'turn180',x:'turn360',w:'w',a:'a',s:'s',d:'d',f:'f',g:'g',q:'q',e:'e',shift:'shift',' ':'hop'};
window.addEventListener('keydown',e=>{if(e.ctrlKey||e.altKey||e.metaKey||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;const k=e.key.toLowerCase();if(k==='r'&&!e.repeat){e.preventDefault();reset();return;}if(k==='p'&&!e.repeat){e.preventDefault();togglePause();return;}if(keys[k]){unlockSound();if(k===' '&&e.target.tagName==='BUTTON')return;e.preventDefault();if(!e.repeat&&!held.has(keys[k]))rememberSteeringKey(keys[k]);held.add(keys[k]);}});
window.addEventListener('keyup',e=>{let key=keys[e.key.toLowerCase()];if(key)held.delete(key);});window.addEventListener('focus',()=>audio?.setActive(!paused));window.addEventListener('blur',()=>{audio?.setActive(false);held.clear();touchHeld.clear();document.querySelectorAll('.touch button').forEach(b=>b.classList.remove('held'));});
document.querySelectorAll('.touch button').forEach(b=>{b.addEventListener('pointerdown',e=>{unlockSound();e.preventDefault();b.setPointerCapture(e.pointerId);rememberSteeringKey(b.dataset.key);touchHeld.set(e.pointerId,b.dataset.key);b.classList.add('held')});const release=e=>{touchHeld.delete(e.pointerId);b.classList.remove('held')};b.addEventListener('pointerup',release);b.addEventListener('pointercancel',release);b.addEventListener('lostpointercapture',release);});
function dl(name,data,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);}
$('export').onclick=()=>{dl('HBL-007-RC1B-tuning.json',JSON.stringify({version:7,lab:'AngelMech Hoverboard Dynamics 007',revision:'RC1B',profile:activePreset,parameters:params,cinematic:{...fx},cosmetic:{...skin}},null,2),'application/json');$('notice').textContent='Tuning exported.'};
$('import').onchange=async e=>{try{let f=e.target.files[0];if(!f)return;let data=JSON.parse(await f.text()),p=data.parameters||data;if(!p||typeof p!=='object')throw Error();let n=0;for(let [k,o] of Object.entries(controls))if(typeof p[k]==='number'&&Number.isFinite(p[k])){params[k]=clamp(p[k],o.min,o.max);n++;}if(!n)throw Error();if(data.cinematic){for(const [,k,lo,hi] of fxControls)if(Number.isFinite(data.cinematic[k]))fx[k]=clamp(data.cinematic[k],lo,hi);if(typeof data.cinematic.enabled==='boolean')fx.enabled=data.cinematic.enabled;syncFX();}if(data.cosmetic)selectSkin(data.cosmetic);activePreset='custom';sync();$('notice').textContent='Tuning imported.';}catch{$('notice').textContent='Could not import: expected valid tuning JSON.';}e.target.value='';};
$('exportRun').onclick=()=>{const meta='time_s,x_m,z_m,speed_kmh,height_m,magnetic_N,thrust_N,brake_N,slip_deg,world_y_m,vertical_boost_N,roof_landings,wall_angle_deg,wall_reserve,landing_retention,precision_landings,rail_rides,rail_distance_m,shortcuts,forward_speed_mps,reverse,mode,landing_grade,slide_phase,slide_count,counter_count,drift_blend,buff_remaining_s,buff_power,spin_name,spin_grade,spin_progress,spin_count,spin_retention,flow_count,flow_best,flow_links';dl('HBL-007-ride.csv',meta+'\n'+run.map(r=>r.join(',')).join('\n'),'text/csv');$('notice').textContent=run.length+' samples exported.';};
const bars=[['thrust','Propulsion',1400],['boost','Vertical thrust',3000],['magnetic','Magnetic lift',3600],['brake','Brake',3500],['lateral','Lateral force',2400]];for(let [k,n,m] of bars){const d=document.createElement('div');d.className='meterrow';d.innerHTML='<span>'+n+'</span><div class="meter"><i id="bar_'+k+'"></i></div><output id="read_'+k+'">0 N</output>';$('forces').append(d);}
function integrate(dt){const input=inputs(),x=s.x,z=s.z;P.advance(s,input,dt,params,terrain);
 for(const e of s.events)if(e.type==="shortcut"){$('notice').textContent="Shortcut discovered — "+(Course.roofs.find(r=>r.id===e.id)?.name||e.id);}
 if(s.x<-bound.x+1||s.x>bound.x-1||s.z<bound.z0+1||s.z>bound.z1-1){s.x=clamp(s.x,-bound.x+1,bound.x-1);s.z=clamp(s.z,bound.z0+1,bound.z1-1);s.vx*=.35;s.vz*=.35;boundaryAt=s.time;}
 peak=Math.max(peak,s.speed*3.6);
 const brakingNow=(s.telemetry.brake||0)>0&&!s.reverse;if(brakingNow&&!braking&&s.speed>1)braking={distance:0};if(braking){braking.distance+=Math.hypot(s.x-x,s.z-z);if(s.speed<.2){brakeDist=braking.distance;braking=null;}else if(!brakingNow)braking=null;}
 updateFX(dt);audio?.update(s,params);for(const e of s.events)audio?.event(e,s);
 if(s.time>=sampleAt){sampleAt=s.time+.10;let h=s.y-surface().height;history.push([s.time,s.speed*3.6,s.telemetry.magnetic]);while(history.length&&history[0][0]<s.time-12)history.shift();run.push([s.time,s.x,s.z,s.speed*3.6,h,s.telemetry.magnetic,s.telemetry.thrust,s.telemetry.brake,s.slip*180/Math.PI,s.y,s.telemetry.boost||0,s.roofLandings,s.telemetry.wallAngle||0,s.wallCharge,s.landingRetention,s.precisionLandings,s.railRides,s.railDistance+(s.rail?.distance||0),s.shortcuts.length,s.forwardSpeed,s.reverse?1:0].map(v=>v.toFixed(3)).concat(s.telemetry.mode,s.landingGrade,s.slidePhase,s.slideCount,s.counterCount,s.driftBlend.toFixed(3),Math.max(0,s.buffUntil-s.time).toFixed(3),s.buffUntil>s.time?s.buffPower:0,s.spinName,s.spinGrade,s.groundSpin?.progress.toFixed(3)||'0',s.spinCount,s.spinRetention.toFixed(3),s.flowTags.length,s.flowBest,s.flowTotal));if(run.length>18000)run.shift();}
}
function readout(){const t=s.telemetry,h=s.rail ? .32 :s.wall?params.hoverHeight:s.y-surface().height;$('speed').textContent=(s.speed*3.6).toFixed(1);$('zone').textContent=t.zone;$('state').textContent=paused?'PAUSED':t.mode.toUpperCase();const g=$('gear');g.textContent=s.reverse||s.forwardSpeed<-.18&&!s.wall&&!s.rail&&!s.groundSpin?'R':t.mode==='Polarity lock'?'L':t.mode==='Propulsion'||s.speed>.5?'D':'N';g.className=g.textContent==='R'?'gear reverse':'gear';const rcue=$('reverseCue');rcue.textContent=s.reverse?'S · REVERSE ENGAGED':t.reverseReady?'S · HOLD TO REVERSE '+Math.round((t.reverseProgress||0)*100)+'%':'S · BRAKE / REVERSE';rcue.className=s.reverse||t.reverseReady?'liftcue ready':'liftcue';$('alt').textContent=h.toFixed(2)+' m · FIELD '+Math.round(t.magnet*100)+'%';
 for(let [k,n,m] of bars){$('bar_'+k).style.width=clamp((t[k]||0)/m*100,0,100)+'%';$('read_'+k).textContent=Math.round(t[k]||0)+' N';}
 $('peak').textContent=peak.toFixed(1);$('slip').textContent=(s.slip*180/Math.PI).toFixed(0)+'°';$('score').textContent=s.score;$('energy').textContent=(t.kinetic/1000).toFixed(1)+' kJ';$('brakeDist').textContent=brakeDist===null?'—':brakeDist.toFixed(1);$('landings').textContent=s.landed+' / '+s.attempts;
 $('roofCount').textContent=s.roofLandings;$('maxAlt').textContent=s.y.toFixed(1)+' m';
 const cue=$('liftCue');cue.textContent=s.rail?'Q · RAIL VAULT':s.wall?'Q · WALL VAULT':t.cornerReady?'Q NOW · CORNER IMPULSE':s.qUsed?'Q · RECHARGES ON LANDING':t.zone.toLowerCase().includes('ramp')?'HOLD W · WAIT FOR Q NOW':'Q · VERTICAL THRUST READY';cue.className=t.cornerReady||s.rail||s.wall?'liftcue ready':'liftcue';
 $('haloCue').textContent=t.overheadReady?'SHIFT + F · HALO READY':s.overhead&&s.overhead.progress<1?'HALO · '+Math.round(s.overhead.progress*100)+'%':'SHIFT + F · NEED AIR';
 $('haloCue').className=t.overheadReady?'liftcue ready':'liftcue';
 const wc=$('wallCue');wc.textContent=s.wall?'FIELD LATCHED · '+Math.round(s.wallCharge*100)+'%':s.wallGuiding?'MAGNETIC GUIDE · KEEP E':t.wallReady?'E NOW · HOLD TO LATCH':s.wallCharge<.65?'E · FIELD RECHARGING':'E · MAGNETIC WALL';
 wc.className=s.wall||s.wallGuiding||t.wallReady?'liftcue ready':'liftcue';$('wallReserve').style.width=(s.wallCharge*100)+'%';
 const cc=$('carveCue'),counter=t.counterReady,slidePossible=s.grounded&&!s.reverse&&s.speed>=params.driftMinSpeed;cc.textContent=s.counterActive?'COUNTERSTEER · GRIP RETURNING':counter?(s.slip<0?'A':'D')+' NOW · COUNTERSTEER':s.slidePhase?s.slidePhase.toUpperCase():slidePossible?'SHIFT + A/D · SLIDE READY':'SHIFT + A/D · GAIN SPEED';cc.className=counter||slidePossible||s.slidePhase?'liftcue ready':'liftcue';
 const spinCue=$('spinCue'),gs=s.groundSpin,spinSide=(gs?gs.sign:s.spinDirection)<0?'← LEFT':'RIGHT →';
 spinCue.textContent=gs?gs.locked?'✧ SPIN LOCKED · '+spinSide:t.spinLockReady?'SPACE · LOCK NOW · '+spinSide:spinSide+' · '+s.spinName.toUpperCase()+' · '+Math.round(gs.progress*100)+'%':t.spinReady?'Z / X READY · '+spinSide:s.spinCooldown>0?'RECOVERING · '+spinSide:'Z / X · GAIN SPEED · '+spinSide;spinCue.className=gs||t.spinReady?'liftcue ready':'liftcue';
 $('spinMeter').style.width=(gs?gs.progress*100:0)+'%';$('spinCount').textContent=s.spinCount;$('spinRetention').textContent=s.spinAt>-50?Math.round(s.spinRetention*100)+'%':'—';$('spinPerfect').textContent=s.spinPerfect;
 $('flowCount').textContent=s.flowTags.length;$('flowBest').textContent=s.flowBest;$('flowLinks').textContent=s.flowTotal;
 $('flowTitle').textContent=s.flowActive?s.flowTags.length+' STAGE'+(s.flowTags.length===1?'':'S')+' · FLOW':'FLOW · READY';$('flowTitle').className=s.flowActive?'flow-title live':'flow-title';
 $('flowLine').textContent=s.flowActive?s.flowTags.map(v=>v.label).join(' → '):'Link moves without stopping';$('flowTime').style.width=(s.flowActive?clamp(1-(s.time-s.flowLastAt)/params.flowWindow)*100:0)+'%';
 const rem=Math.max(0,s.buffUntil-s.time),bc=$('buffCue');bc.textContent=rem>0?'✧ +'+Math.round(s.buffPower*100)+'% DRIVE · '+rem.toFixed(1)+'s':'✧ CLEAN TRICK · DRIVE BONUS';bc.className=rem>0?'liftcue buff-ready':'liftcue';$('buffMeter').style.width=clamp(rem/(params.trickBuffTime*(s.buffPower>=params.perfectBuffPower?1.25:1)))*100+'%';
 $('slideCount').textContent=s.slideCount;$('slideBest').textContent=Math.round(s.slideBest)+'°';$('slideExit').textContent=s.slideExitRetention?Math.round(s.slideExitRetention*100)+'%':'—';$('counterCount').textContent=s.counterCount;$('buffCount').textContent=s.buffCount;
 const rc=$('railCue');rc.textContent=s.rail?'RAIL LATCHED · '+s.rail.distance.toFixed(1)+' m':t.railReady?'E NOW · RAIL GRIND':'E · MAGNETIC RAIL';rc.className=s.rail||t.railReady?'liftcue ready':'liftcue';
 const fc=$('flipCue');const canFlip=!s.wall&&!s.rail&&!s.overhead&&(!s.flip||s.flip.progress>=1);
 fc.textContent=s.rail||s.wall?'Q · VAULT INTO F / G':s.overhead?'HALO IN PROGRESS':s.flip&&s.flip.progress<1?'F · ROTATION '+Math.round(s.flip.progress*100)+'%':s.grab?'G · GRAB HELD':s.airborne?'F / G · TRICK READY':'F / G · POP / GRAB';fc.className=s.airborne&&canFlip?'liftcue ready':'liftcue';
 $('railRides').textContent=s.railRides;$('railDistance').textContent=(s.railDistance+(s.rail?.distance||0)).toFixed(1)+' m';$('shortcutCount').textContent=s.shortcuts.length+' / '+Course.roofs.filter(r=>r.hidden).length;
 const lc=$('landCue');lc.textContent=gs?(gs.locked?'SPACE · SPIN LOCKED':t.spinLockReady?'SPACE · LOCK NOW':'SPACE · WAIT FOR LOCK'):s.time-s.braceAt<.6?'BRACE LOCKED':t.landingReady?'SPACE · LAND NOW':s.airborne?'SPACE · WAIT FOR LANDING':'SPACE · HOP / BRACE';
 lc.className=t.spinLockReady||gs?.locked||t.landingReady||s.time-s.braceAt<.6?'liftcue ready':'liftcue';
 $('wallAngle').textContent=Math.round(t.wallAngle||0)+'°';$('wallBest').textContent=Math.round(s.wallBestAngle)+'°';$('wallDist').textContent=(s.wallDistance+(s.wall?.distance||0)).toFixed(1)+' m';
 $('grade').textContent=s.landingGrade||'—';$('retention').textContent=s.landingGrade?Math.round(s.landingRetention*100)+'%':'—';$('precision').textContent=s.precisionLandings;$('chain').textContent=s.maxChain;

 let trick=$('trick'),title='',detail='';if(gs){title=s.spinName+' · '+gs.degrees+'°';detail=gs.locked?'Magnetic lock · perfect timing':t.spinLockReady?'SPACE NOW · perfect finish':'Rotating · '+Math.round(gs.progress*100)+'%';}else if(s.time-s.spinAt<1.65){title=s.spinName;detail=s.spinGrade+' · '+Math.round(s.spinRetention*100)+'% entry speed';}else if(s.rail){title=s.rail.surface.name;detail='Magnetic grind · '+s.rail.distance.toFixed(1)+' m · Q vault / release E';}else if(s.time-s.railExitAt<1.0){title=s.railExitReason==='Vault'?'Rail vault':'Rail release';detail=s.railExitReason+' · F / G in the air';}else if(s.wall){title='Magnetic wall ride';detail=Math.round(t.wallAngle||0)+'° · '+Math.round(s.wallCharge*100)+'% field · '+(s.wall.surface.side===-1?'A climb / D descend':'D climb / A descend')+' / Q vault';}else if(s.time-s.wallExitAt<1.0){title=s.wallExitReason==='Vault'?'Wall vault':'Wall release';detail=s.wallExitReason+' · continue with F / G';}else if(s.time-s.roofAt<2.4){title='Rooftop reached';detail=s.lastLanding+' · Brake or carve to stay on the deck.';}else if(s.combo.length){title=s.combo.map(v=>v.name).join(' + ');detail=(s.overhead?'Halo rotation '+Math.round(s.overhead.progress*100)+'% · ':s.flip?'Rotation '+Math.round(s.flip.progress*100)+'% · ':'')+s.airTime.toFixed(2)+'s air';}else if(s.time-s.landingAt<2.3){title=s.lastTrick;detail=s.lastLanding;}else if(s.time-s.overheadDeniedAt<1.3){title='Halo needs more air';detail='Boost with Q, then Shift + F when ready.';}else if(s.time-s.roofBlockedAt<1.3){title='Roof clearance not reached';detail='Try Q at the gold launch lip.';}else if(s.time-s.lastBoostAt<1.25){title=s.lastBoost;detail='Vertical momentum · '+s.vy.toFixed(1)+' m/s';}else if(s.slidePhase){title=s.slidePhase;detail='Slip '+Math.abs(s.slip*180/Math.PI).toFixed(0)+'° · '+(counter?'countersteer to regain grip':'release Shift for grip');}else if(s.time-boundaryAt<1.3){title='Safety boundary';detail='Turn back into the proving ground.';}
 if(title){trick.classList.add('active');trick.replaceChildren(Object.assign(document.createElement('strong'),{textContent:title}),document.createTextNode(detail));}else trick.classList.remove('active');
 $('traceText').textContent='Field deviation '+(t.hoverError>=0?'+':'')+t.hoverError.toFixed(2)+' m · Grade acceleration '+(t.slopeAccel||0).toFixed(2)+' m/s² · Air time '+s.airTime.toFixed(2)+' s · '+(braking?'Measuring stop: '+braking.distance.toFixed(1)+' m':'Hold S until still for stopping distance.');
}
// Perspective software renderer. Uses world coordinates from the independent physics core.
let W=0,H=0;const mul=(a,k)=>a.map(x=>x*k),add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),dot=(a,b)=>a.reduce((n,x,i)=>n+x*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>mul(a,1/(Math.hypot(...a)||1));
function resize(){let r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,1.5);W=Math.max(300,Math.round(r.width*d));H=Math.max(280,Math.round(r.height*d));if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;}}
let eye,forward,right,up,focal;
let wake=[],sparks=[],lastWake=-100,spawnAcc=0,impactPulse=0,boostPulse=0,seed=9137;
function clearFX(){wake=[];sparks=[];lastWake=-100;spawnAcc=0;impactPulse=0;boostPulse=0;}
const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
function burst(n,power=1,hue=174){
 for(let j=0;j<n&&sparks.length<185;j++){
  const a=rnd()*Math.PI*2,m=(1+rnd()*3.4)*power,life=.22+rnd()*.48;
  sparks.push({x:s.x+(rnd()-.5)*.9,y:s.y-.11+(rnd()-.5)*.35,z:s.z+(rnd()-.5)*1.6,vx:-s.vx*.24+Math.cos(a)*m,vy:(rnd()*2.7+.3)*power-s.vy*.10,vz:-s.vz*.24+Math.sin(a)*m,life,max:life,hue:(hue+rnd()*125)%360,size:.8+rnd()*1.9});
 }
}
function updateFX(dt){
 impactPulse*=Math.exp(-7*dt);boostPulse*=Math.exp(-4*dt);
 if(!fx.enabled)return;
 for(const e of s.events){
  if(e.type==='boost'||((e.type==='wall-exit'||e.type==='rail-exit')&&e.pop)){boostPulse=1;burst(Math.round(21*fx.sparks),1.15,160);}
  if(e.type==='rail-enter'||e.type==='wall-enter')burst(Math.round(24*fx.sparks),1.05,174);
  if(e.type==='landing'){impactPulse=Math.min(1,.22+(e.impact||0)/14);burst(Math.round((e.clean?12:24)*fx.sparks),e.clean?.8:1.35,e.clean?165:19);}
  if(e.type==='trick-buff')burst(Math.round(34*fx.sparks),1.4,47);
  if(e.type==='slide-enter'||e.type==='countersteer')burst(Math.round(15*fx.sparks),.9,286);
  if(e.type==='spin-enter')burst(Math.round(20*fx.sparks),.95,220);
  if(e.type==='spin-lock'||e.type==='spin-exit'&&e.clean)burst(Math.round(24*fx.sparks),1.2,e.perfect?44:190);
  if(e.type==='flow-link')burst(Math.round(20*fx.sparks),1,167+e.count*24);
  if(e.type==='reverse-engage')burst(Math.round(7*fx.sparks),.65,295);
 }
 const intensity=clamp(s.speed/32,0,1),rail=!!s.rail,wall=!!s.wall;
 const active=s.speed>2.3||rail||wall||(s.telemetry.boost||0)>20;
 if(active&&s.time-lastWake>=.035&&fx.intensity>0){
  if(s.time-lastWake>.20)wake=[];
  const yaw=s.wall?s.wallHeading:s.yaw+(s.groundSpinYaw||0),tilt=s.wallTilt||0,rx=Math.cos(yaw),rz=-Math.sin(yaw),ct=Math.cos(tilt),st=Math.sin(tilt),w=.43+.11*intensity;
  const point=sign=>[s.x+sign*w*rx*ct,s.y-.09+sign*w*rx*st,s.z+sign*w*rz];
  wake.push({a:point(-1),b:point(1),time:s.time,power:.32+.68*intensity,hue:rail?161:wall?279:s.reverse?320:s.groundSpin?210:s.buffUntil>s.time?44:s.driftBlend>.15?285:Foundry?.byId[skin.boardId]?.wakeHue??166});lastWake=s.time;
 }
 while(wake.length&&(s.time-wake[0].time>fx.length||wake.length>68))wake.shift();
 const friction=rail||wall?28+intensity*22:s.driftBlend>.15?18+intensity*20:(s.telemetry.brake||0)>250&&s.speed>4?12+intensity*13:(s.telemetry.boost||0)>50?34:0;
 spawnAcc+=friction*fx.sparks*dt;const n=Math.floor(spawnAcc);spawnAcc-=n;if(n)burst(n,rail||wall?.75:.9,rail?155:wall||s.driftBlend>.15?278:28);
 for(const p of sparks){p.life-=dt;p.vy-=3.4*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;}
 sparks=sparks.filter(p=>p.life>0);
}
function setupCamera(dt){
 const motion=fx.enabled&&!overhead?fx.camera:0,sp=clamp(s.speed/40,0,1);
 // Direction of velocity does not affect the chase heading.
 const targetYaw=s.yaw;
 if(!cam)cam={heading:targetYaw,eye:null,aim:null,bank:0,fov:1};
 const turn=Math.atan2(Math.sin(targetYaw-cam.heading),Math.cos(targetYaw-cam.heading));cam.heading+=turn*(1-Math.exp(-5*Math.max(dt,.016)));
 const sin=Math.sin(cam.heading),cos=Math.cos(cam.heading);
 const dist=overhead?17:8.2+Math.min(7,s.speed*.14)+motion*(sp*2.0+boostPulse*1.4)-(s.airborne?1.1:0);
 const side=motion*clamp(s.lean||0,-.65,.65)*1.6;
 const dest=[s.x-sin*dist+cos*side-(s.wall?3.5:0),s.y+(overhead?27:4.9+Math.min(2.1,s.speed*.06)+motion*(sp*.6+boostPulse*.45-impactPulse*.26)),s.z-cos*dist-sin*side];
 const look=overhead?3:5.5+motion*sp*5.0;
 const aim=[s.x+sin*look,s.y+.38+motion*boostPulse*.5,s.z+cos*look];
 if(!cam.eye){cam.eye=dest;cam.aim=aim;}
 const ease=1-Math.exp(-8*Math.max(dt,.016));cam.eye=cam.eye.map((v,i)=>mix(v,dest[i],ease));cam.aim=cam.aim.map((v,i)=>mix(v,aim[i],ease));
 cam.bank=mix(cam.bank,motion*clamp(s.lean||0,-.65,.65)*.14,ease);
 cam.fov=mix(cam.fov,1-motion*(sp*.12+boostPulse*.045),ease);
 eye=cam.eye;forward=norm(sub(cam.aim,eye));const r=norm(cross([0,1,0],forward)),u=cross(forward,r),b=cam.bank;right=add(mul(r,Math.cos(b)),mul(u,Math.sin(b)));up=add(mul(u,Math.cos(b)),mul(r,-Math.sin(b)));
 focal=H*.92*cam.fov;
}
const local=p=>{let d=sub(p,eye);return [dot(d,right),dot(d,up),dot(d,forward)]};
const screen=p=>[W/2+p[0]/p[2]*focal,H*.48-p[1]/p[2]*focal];
function clip(poly){let out=[];for(let i=0;i<poly.length;i++){let a=poly[i],b=poly[(i+1)%poly.length],aa=a[2]>.3,bb=b[2]>.3;if(aa)out.push(a);if(aa!==bb){let t=(.3-a[2])/(b[2]-a[2]);out.push(a.map((v,n)=>mix(v,b[n],t)));}}return out;}
function poly(points,fill,stroke,width=1){let p=clip(points.map(local));if(p.length<3)return;ctx.beginPath();p.forEach((v,i)=>{let q=screen(v);i?ctx.lineTo(...q):ctx.moveTo(...q)});ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}}
function line(a,b,color,w=1){let u=local(a),v=local(b);if(u[2]<.3&&v[2]<.3)return;if(u[2]<.3)u=u.map((n,i)=>mix(n,v[i],(.3-u[2])/(v[2]-u[2])));if(v[2]<.3)v=v.map((n,i)=>mix(n,u[i],(.3-v[2])/(u[2]-v[2])));ctx.beginPath();ctx.moveTo(...screen(u));ctx.lineTo(...screen(v));ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke();}
function dot3(p,r,c){let q=local(p);if(q[2]<.3)return;q=screen(q);ctx.fillStyle=c;ctx.beginPath();ctx.arc(q[0],q[1],r,0,Math.PI*2);ctx.fill();}
function drawWake(){
 if(!fx.enabled)return;
 ctx.save();ctx.globalCompositeOperation='screen';ctx.lineCap='round';
 for(let j=1;j<wake.length;j++){
  const a=wake[j-1],b=wake[j],age=(s.time-b.time)/fx.length,fade=clamp(1-age,0,1)**1.65*fx.intensity*b.power;
  if(fade<.008||b.time-a.time>.18)continue;
  for(let side=0;side<2;side++){
   const h=(b.hue+side*65+age*105+18*Math.sin(b.time*6))%360,p=side?'b':'a';
   line(a[p],b[p],'hsla('+h+',95%,63%,'+clamp(fade*.17)+')',10*fade+3);
   line(a[p],b[p],'hsla('+h+',96%,66%,'+clamp(fade*.60)+')',4.5*fade+1.1);
   line(a[p],b[p],'hsla('+h+',100%,83%,'+clamp(fade*.83)+')',1.15*fade+.65);
  }
 }
 for(const p of sparks){const f=clamp(p.life/p.max),a=clamp(f*.92*fx.sparks);if(a<.025)continue;
  const q=[p.x,p.y,p.z],tail=[p.x-p.vx*.045,p.y-p.vy*.045,p.z-p.vz*.045];line(tail,q,'hsla('+p.hue+',95%,63%,'+a*.24+')',p.size*3);line(tail,q,'hsla('+p.hue+',95%,83%,'+a+')',p.size);dot3(q,p.size*.65,'hsla('+p.hue+',100%,92%,'+a+')');
 }
 ctx.restore();
}
function speedVeil(){
 if(!fx.enabled||fx.intensity<=0||reduced||fx.camera<=0)return;
 const intensity=clamp((s.speed-12)/25,0,1)*fx.intensity*fx.camera;if(intensity<=0)return;
 ctx.save();ctx.strokeStyle='rgba(190,235,255,'+clamp(.16*intensity)+')';ctx.lineWidth=1.25;
 for(let j=0;j<18;j++){const a=j*Math.PI*2/18+.19,ux=Math.cos(a),uy=Math.sin(a),cycle=((s.time*(.8+s.speed*.018)+j*.317)%1),d=.67+cycle*.36,len=.055+.08*intensity;const x=W/2+ux*W*.56*d,y=H/2+uy*H*.63*d;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+ux*W*len,y+uy*H*len);ctx.stroke();}
 ctx.restore();
}
function sky(){let g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#1b152b');g.addColorStop(.45,'#3b3b60');g.addColorStop(1,'#13242e');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);let moon=(x,y,r,c)=>{let g=ctx.createRadialGradient(x,y,0,x,y,r*3);g.addColorStop(0,c);g.addColorStop(.34,c);g.addColorStop(.36,'#d5bfe55a');g.addColorStop(1,'#d5bfe500');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r*3,0,Math.PI*2);ctx.fill();};moon(W*.72,H*.13,H*.036,'#fff0db');moon(W*.80,H*.075,H*.018,'#b9e4e3');ctx.fillStyle='#191c32';ctx.beginPath();ctx.moveTo(0,H*.34);for(let j=0;j<=16;j++)ctx.lineTo(W*j/16,H*(.31+.025*Math.sin(j*2.4)+.025*Math.cos(j*.7)));ctx.lineTo(W,H*.49);ctx.lineTo(0,H*.49);ctx.fill();}
 // Static terrain tiles are cached once; per-frame work is limited to nearby cells.
const tileCell=6,tileCols=Math.ceil(2*bound.x/tileCell),tileRows=Math.ceil((bound.z1-bound.z0)/tileCell),tileGrid=[];
for(let iz=0;iz<tileRows;iz++)for(let ix=0;ix<tileCols;ix++){
 const x=-bound.x+ix*tileCell,z=bound.z0+iz*tileCell,cell=tileCell,t=terrain(x+3,z+3),h=Course.hill(x+3,z+3),heavy=t.name==='Longline speedway',hill=h.height>0;
 const connector=[-120,24,108,216,288].some(v=>z>=v&&z<v+6)&&!hill&&!heavy;
 const c=connector?'#34384c':heavy?'#243e49':t.name==='Magnetic rail'?'#254849':t.name==='Drift deck'?'#423454':hill?(Math.abs((x+z)/cell)%2?'#323b50':'#29364a'):(Math.abs((x+z)/cell)%2?'#292939':'#252738');
 const edge=connector?'#aea1d46f':heavy?'#74b8c16a':t.name==='Magnetic rail'?'#70c1b08c':t.name==='Drift deck'?'#ad8fcd68':hill?'#83b8d57a':'#767c9942';
 const yy=(xx,zz)=>Course.hill(xx,zz).height;tileGrid.push({mid:[x+3,h.height,z+3],p:[[x,yy(x,z),z],[x+cell,yy(x+cell,z),z],[x+cell,yy(x+cell,z+cell),z+cell],[x,yy(x,z+cell),z+cell]],c,edge});
}
function renderCoast(){
 const x=bound.x+1,z0=Math.max(bound.z0,s.z-155),z1=Math.min(bound.z1,s.z+155);
 poly([[x,-.38,z0],[x+95,-.38,z0],[x+95,-.38,z1],[x,-.38,z1]],'#24445a','#71c6d380',1);
 for(let k=0;k<8;k++){let xx=x+3+k*8+Math.sin(s.time*.7+k)*.7;line([xx,-.34,z0],[xx,-.34,z1],k%2?'#7ccac04d':'#bfc8e43c',1.2);}
}
function terrainRender(){
 const tiles=[],cell=tileCell,range=130,xmin=Math.max(-bound.x,Math.floor((s.x-range)/cell)*cell),xmax=Math.min(bound.x,s.x+range),zmin=Math.max(bound.z0,Math.floor((s.z-range)/cell)*cell),zmax=Math.min(bound.z1,s.z+range);
 for(let iz=Math.max(0,Math.floor((zmin-bound.z0)/cell));iz<tileRows&&bound.z0+iz*cell<zmax;iz++)for(let ix=Math.max(0,Math.floor((xmin+bound.x)/cell));ix<tileCols&&-bound.x+ix*cell<xmax;ix++){
  const t=tileGrid[iz*tileCols+ix],d=local(t.mid)[2];if(d<-15||(t.mid[0]-s.x)**2+(t.mid[2]-s.z)**2>range*range)continue;
  tiles.push({d,p:t.p,c:t.c,edge:t.edge});
 }
 tiles.sort((a,b)=>b.d-a.d);for(const t of tiles)poly(t.p,t.c,t.edge);
 for(let z=zmin;z<zmax;z+=6){
  for(const [x,col] of [[-24,'#a8f2d8'],[-12,'#8be1cd'],[12,'#c0a6ed'],[24,'#c0a6ed'],[-61,'#90eee1'],[-53,'#90eee1']])line([x,.025,z],[x,.025,z+6],col,1.4);
  for(const x of [-57,0])if(!Course.ramps.some(r=>x>=r.x0&&x<=r.x1&&z>=r.z0-3&&z<r.z1)&&!Course.roofs.some(r=>x>=r.x0&&x<=r.x1&&z>=r.z0-2&&z<r.z1))poly([[x-.09,.025,z],[x+.09,.025,z],[x+.09,.025,z+2.8],[x-.09,.025,z+2.8]],'#dbbbcf8c');
 }
 for(let z=zmin;z<zmax;z+=12)for(const x of [-bound.x,bound.x]){line([x,0,z],[x,1.9,z],'#9c85b8',2);dot3([x,1.9,z],2,'#d0f4ec');line([x,.1,z],[x,.1,Math.min(z+12,bound.z1)],'#c886b9',2);}
 for(let x=xmin;x<xmax;x+=6)for(const z of [bound.z0,bound.z1])line([x,.05,z],[x+6,.05,z],'#c48aaa',2);
 const structures=[...Course.ramps.map(r=>({r,type:'ramp'})),...Course.roofs.map(r=>({r,type:'roof'})),...Course.walls.map(r=>({r,type:'wall'}))];
 structures.sort((a,b)=>local([(b.r.x0+(b.r.x1??b.r.x0))/2,0,(b.r.z0+b.r.z1)/2])[2]-local([(a.r.x0+(a.r.x1??a.r.x0))/2,0,(a.r.z0+a.r.z1)/2])[2]);
 for(const a of structures){const r=a.r;if(Math.hypot(r.x0-s.x,(r.z0+r.z1)/2-s.z)>190)continue;if(a.type==='ramp')renderRamp(r);else if(a.type==='roof')renderRoof(r);else renderWall(r);}
 for(const p of Course.pads.filter(p=>!p.y))renderPad(p,.045);
 for(const r of Course.rails)renderRail(r);
 for(const q of [[-57,0,-108,'LONGLINE'],[-78,0,34,'PEARL CABLE'],[76,0,-74,'CORAL RAIL'],[0,0,148,'MOONSPIRE'],[75,0,109,'LANTERN'],[-88,0,190,'MOON BASIN']])labelWorld(q);
}
function renderRamp(r){
 const h=(x,z)=>[x,(z-r.z0)*r.height/(r.z1-r.z0)+.02,z],{x0,x1,z0,z1}=r;
 poly([[x0,0,z1],[x1,0,z1],h(x1,z1),h(x0,z1)],'#302639','#d9b0a3',1.3);
 poly([[x0,0,z0],[x0,0,z1],h(x0,z1)],'#382c42','#e4b2a0');poly([[x1,0,z0],[x1,0,z1],h(x1,z1)],'#382c42','#e4b2a0');
 for(let z=z0;z<z1;z+=3){const e=Math.min(z1,z+3);poly([h(x0,z),h(x1,z),h(x1,e),h(x0,e)],'#694b51','#b4897f',1);}
 const lip=z1-r.lip;poly([h(x0,lip),h(x1,lip),h(x1,z1),h(x0,z1)],s.telemetry.cornerReady?'#f6f2b7':'#ba8a70','#ffe1bd',1.8);
 for(let x=x0+2;x<x1;x+=2.2)poly([h(x-.7,lip+.4),h(x+.7,lip+.4),h(x,z1-.4)],'#ffebc5');
}
function renderRail(r){
 const p=r.points,active=s.rail?.surface.id===r.id,col=active?'#fff5bd':r.color;
 for(let j=0;j<p.length-1;j++){const a=p[j],b=p[j+1];if(Math.hypot(a[0]-s.x,a[2]-s.z)>180)continue;line(a,b,'#141624',7);line(a,b,col,active?5:3.6);}
 const len=P.railGeometry(r).length;for(let u=0;u<=len;u+=7){const q=P.railPose(r,u).point;let floor=Course.terrain(q[0],q[2]);const base=floor.roofHeight&&floor.roofHeight<q[1]?floor.roofHeight:floor.height; if(r.kind!=='Suspended cable'||u%28<1)line(q,[q[0],base,q[2]],'#716b86',1.6);dot3(q,active?3:2.3,col);}
}
function labelWorld([x,y,z,name]){const q=local([x,y+2.8,z]);if(q[2]<9||q[2]>95)return;const [sx,sy]=screen(q);if(sx<35||sx>W-35||sy<30||sy>H-30)return;ctx.font='bold 10px monospace';ctx.textAlign='center';ctx.fillStyle='#172337df';ctx.fillRect(sx-45,sy-10,90,19);ctx.strokeStyle='#a0d9d8';ctx.strokeRect(sx-45,sy-10,90,19);ctx.fillStyle='#f5e3ce';ctx.fillText(name,sx,sy+3);}
function renderPad(p,h){
 const point=(x,z)=>[x,h,z];
 poly([point(p.x0,p.z0),point(p.x1,p.z0),point(p.x1,p.z1),point(p.x0,p.z1)],'#bb9b5e45','#ffdf9c',2);
 const cx=(p.x0+p.x1)/2,cz=(p.z0+p.z1)/2;
 line(point(cx-1.3,cz),point(cx+1.3,cz),'#ffebba',2.4);line(point(cx,cz-1.3),point(cx,cz+1.3),'#ffebba',2.4);
 for(let i=0;i<4;i++){const z=p.z0+.6+i*.65;line(point(p.x0+.45,z),point(p.x0+1.6,z),'#ffe3a6',2);line(point(p.x1-.45,z),point(p.x1-1.6,z),'#ffe3a6',2)}
}
function renderWall(w){
 const r=w.radius,arc=r*Math.PI/2,total=arc+w.verticalHeight;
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
  const glow=s.wall?.surface.id===w.id?'#e0ffe9':s.telemetry.wallReady?'#ffefae':'#80d8d1';
  for(let j=0;j<12;j++)line(point(j*total/12,z,.035),point((j+1)*total/12,z,.035),glow,j%3===0?2.2:1);
  const c=Math.min(w.z1-.3,z+2.2);poly([point(1.2,c-1,.03),point(2.3,c,.03),point(1.2,c+1,.03)],glow);
 }
}
function renderRoof(roof){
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
  for(const p of Course.pads.filter(p=>p.y===h&&p.x0>=x0&&p.x1<=x1&&p.z0>=z0&&p.z1<=z1))renderPad(p,h+.045);
  poly([[x0+.5,h+.04,z1-2],[x1-.5,h+.04,z1-2],[x1-.5,h+.04,z1-.5],[x0+.5,h+.04,z1-.5]],'#f5a8bd');
 }
}
const rot=(x,y,ang)=>[x*Math.cos(ang)-y*Math.sin(ang),x*Math.sin(ang)+y*Math.cos(ang)];
function board(){
 const wallPose=s.wall?P.wallPose(s.wall.surface,s.wall.u,params.hoverHeight):null;const ground=surface().height,groundPoint=s.rail?[s.x,s.y-.32,s.z]:wallPose?[s.x-wallPose.normal[0]*params.hoverHeight,s.y-wallPose.normal[1]*params.hoverHeight,s.z]:[s.x,ground+.03,s.z],q=local(groundPoint);
 if(q[2]>.3){let [x,y]=screen(q),r=clamp(focal/q[2]*1.45,8,210),g=ctx.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,'#0507108a');g.addColorStop(.3,'#09131a60');g.addColorStop(.52,'#a0f1d05c');g.addColorStop(.8,'#4abed014');g.addColorStop(1,'#69e4d000');ctx.fillStyle=g;ctx.save();ctx.translate(x,y);ctx.scale(1,.44);ctx.translate(-x,-y);ctx.fillRect(x-r,y-r,r*2,r*2);ctx.restore();}
 const yaw=s.wall?s.wallHeading:s.yaw+(s.groundSpinYaw||0),fx=Math.sin(yaw),fz=Math.cos(yaw),rx=Math.cos(yaw),rz=-Math.sin(yaw);
 const tilt=s.wallTilt||0,ct=Math.cos(tilt),st=Math.sin(tilt);
 const world=(x,y,z)=>{const across=x*rx+z*fx;return [s.x+across*ct-y*st,s.y+across*st+y*ct,s.z+x*rz+z*fz]};
 if(s.rail){for(let j=0;j<7;j++){const z=-1.25+j*.39;line(world(0,-.12,z),world(0,-.4,z),'#fff2c5',2.3);}}
 if(s.wall){for(let j=0;j<9;j++){const z=-1.25+j*.31;line(world(0,-.12,z),world(0,-params.hoverHeight,z),'#a8ffd9bb',1.8);}}

 if(s.groundSpin){const gs=s.groundSpin,glow=gs.locked?'#ffe6a7':s.telemetry.spinLockReady?'#fff3ce':'#accff8';for(let j=0;j<32;j++){const a=j/32*Math.PI*2,b=(j+.72)/32*Math.PI*2,r=1.95;line([s.x+Math.cos(a)*r,s.y-.24,s.z+Math.sin(a)*r],[s.x+Math.cos(b)*r,s.y-.24,s.z+Math.sin(b)*r],j/32<gs.progress?glow:'#8597ba65',j/32<gs.progress?3:1);}}
 const transform=(x,y,z)=>{[x,z]=rot(x,z,(s.trickYaw||0)+(s.overheadYaw||0));[y,z]=rot(y,z,s.spin+s.pitch);[x,y]=rot(x,y,s.roll);return world(x,y+(s.overheadLift||0),z)};
 if(Foundry&&Foundry.byId[skin.boardId]){
   Foundry.render(skin,{detail:'low',eye,depth:p=>local(p)[2],transform,time:s.time,poly:(pts,color)=>poly(pts,color,color,.35)});
 }else{
 const shape=[[-.28,-1.5],[-.54,-1.18],[-.58,-.65],[-.46,.35],[-.58,.98],[-.34,1.46],[0,1.64],[.34,1.46],[.58,.98],[.46,.35],[.58,-.65],[.54,-1.18],[.28,-1.5],[0,-1.65]];
 let a=shape.map(([x,z])=>transform(x,.08,z)),b=shape.map(([x,z])=>transform(x,-.13,z));
 for(let i=0;i<a.length;i++)poly([a[i],a[(i+1)%a.length],b[(i+1)%a.length],b[i]],i%2?'#828097':'#b3a1b9','#ffcee8',.9);
 poly(b,'#202f45','#a6f7df',2.5);poly(a,'#1c192a','#eee1e7',1.8);
 poly([transform(-.20,.09,-1.24),transform(.20,.09,-1.24),transform(.16,.09,1.15),transform(0,.09,1.42),transform(-.16,.09,1.15)],'#807492','#bedfdc',1);
 for(let sign of [-1,1]){let c=sign<0?'#a5f4e0':'#f4a7cf';line(transform(sign*.52,.01,-.9),transform(sign*.51,.01,1.02),c,3);line(transform(sign*.23,.10,-.6),transform(sign*.23,.10,.62),'#f0d6dd',1.5);}
 }
 // Layered propulsion exhaust, aligned with facing direction; trail reflects thrust only.
 if(s.telemetry.boost>10){for(let j=0;j<14;j++){const a=j*Math.PI*2/14,xx=Math.cos(a)*.3,zz=Math.sin(a)*.85;line(transform(xx,-.13,zz),transform(xx*1.2,-1.1-(j%3)*.18,zz*1.1),j%2?'#e8c0ff':'#9ef4db',2.5);}}
 if(s.telemetry.thrust>10){for(let j=0;j<12;j++){let v=j/12,tail=(1.6+v*(.7+s.speed*.09))*(s.reverse?-1:1),offset=Math.sin(j*3.7+s.time*19)*.11;line(transform(offset,-.02,-tail),transform(offset,-.03,-tail-.18),'rgba('+((Foundry?.byId[skin.boardId]?.mats.glow.color)||[116,240,224]).join(',')+','+(.72*(1-v))+')',2.4*(1-v)+.4);}}
 // Rider stays upright relative to the flight path; crouch and reach make grabs readable.
 const body=(x,y,z)=>{const lean=s.lean;return world(x*Math.cos(lean)-y*Math.sin(lean),x*Math.sin(lean)+y*Math.cos(lean),z)};
 let crouch=s.grabPose*.46+(s.airborne?.19:0)+(s.groundSpin?.progress?Math.sin(s.groundSpin.progress*Math.PI)*.24:0),hip=body(0,.91-crouch,0),shoulder=body(0,1.48-crouch,.02),head=body(0,1.75-crouch,.04);
 function limb(a,b,c,w){line(a,b,'#121421',w+3);line(a,b,c,w);}
 let scale=clamp(focal/local(hip)[2],15,115);
 for(let side of [-1,1]){let foot=s.overhead?body(side*.18,.15+(s.overheadLift||0)*.22,side*.45):transform(side*.18,.13,side*.55),knee=body(side*.22,.53-crouch*.45,side*.44+.14);limb(hip,knee,'#30263c',scale*.17);limb(knee,foot,'#4d3c55',scale*.16);limb(foot,add(foot,[fx*.12,0,fz*.12]),'#c9c1cb',scale*.12);}
 limb(hip,shoulder,'#706485',scale*.31);let arm=body(-.48,1.19-crouch,.13),arm2=body(.48,1.18-crouch,-.04);
 if(s.overhead&&s.overheadLift>.6){arm=body(-.46,1.69+(s.overheadLift-1.2)*.42,.03);arm2=body(.46,1.69+(s.overheadLift-1.2)*.42,.03);}else if(s.grab){let d=s.grab.dir;let hand=transform(d==='a'?-.52:d==='d'?.52:.31,.1,d==='w'?1.30:d==='s'?-1.28:0);if(d==='a')arm=hand;else arm2=hand;}
 limb(shoulder,arm,'#e6bfcf',scale*.115);limb(shoulder,arm2,'#d9c8dc',scale*.115);dot3(head,scale*.155,'#e7c4cc');dot3(body(0,1.84-crouch,.04),scale*.17,'#c1a1de');line(body(-.15,1.78-crouch,.14),body(.15,1.78-crouch,.14),'#a9f6e7',scale*.055);
}
function drawMap(){
 const w=map.width,h=map.height;mc.clearRect(0,0,w,h);const mx=x=>(x+bound.x)/(2*bound.x)*(w-14)+7,mz=z=>h-7-(z-bound.z0)/(bound.z1-bound.z0)*(h-14);
 mc.fillStyle='#222437';mc.fillRect(7,7,w-14,h-14);
 const rect=(x,z,x2,z2,col)=>{mc.fillStyle=col;mc.fillRect(mx(x),mz(z2),mx(x2)-mx(x),mz(z)-mz(z2));};
 rect(-48,-42,-24,54,'#526477');rect(24,-42,48,54,'#526477');rect(-96,-114,-60,14,'#526477');rect(62,51,98,105,'#526477');
 for(const z of [-120,24,108,216,288])rect(-bound.x,z,bound.x,z+6,'#3a4056');rect(-61,bound.z0,-53,bound.z1,'#79bdba');rect(-24,bound.z0,-12,bound.z1,'#426f69');rect(12,bound.z0,24,bound.z1,'#765990');
 for(const r of Course.ramps){rect(r.x0,r.z0,r.x1,r.z1,'#e0ac97');rect(r.x0,r.z1-r.lip,r.x1,r.z1,'#fff0a7');}
 for(const r of Course.roofs)if(!r.hidden||s.shortcuts.includes(r.id))rect(r.x0,r.z0,r.x1,r.z1,'#be9abe');
 for(const r of Course.walls)rect(Math.min(r.x0,r.x0+r.side*r.radius),r.z0,Math.max(r.x0,r.x0+r.side*r.radius),r.z1,'#80d8d1');
 for(const p of Course.pads)rect(p.x0,p.z0,p.x1,p.z1,'#f4da9a');
 for(const r of Course.rails){if(r.shortcut&&!s.shortcuts.includes(r.shortcut.id))continue;mc.beginPath();r.points.forEach((p,j)=>j?mc.lineTo(mx(p[0]),mz(p[2])):mc.moveTo(mx(p[0]),mz(p[2])));mc.strokeStyle=r.color;mc.lineWidth=2;mc.stroke();}
 mc.strokeStyle='#9095aa55';mc.strokeRect(7,7,w-14,h-14);mc.save();mc.translate(mx(s.x),mz(s.z));mc.rotate(s.yaw);mc.fillStyle='#fcf0c2';mc.beginPath();mc.moveTo(0,-6);mc.lineTo(4,5);mc.lineTo(-4,5);mc.closePath();mc.fill();mc.restore();
}
function drawTrace(){let w=trace.width,h=trace.height;tc.fillStyle='#101320';tc.fillRect(0,0,w,h);tc.strokeStyle='#44465a';tc.lineWidth=1;for(let j=0;j<=4;j++){let y=j*h/4;tc.beginPath();tc.moveTo(0,y);tc.lineTo(w,y);tc.stroke();}for(let j=0;j<=12;j++){let x=j*w/12;tc.beginPath();tc.moveTo(x,0);tc.lineTo(x,h);tc.stroke();}
 for(let [idx,max,color] of [[1,240,'#a3f4df'],[2,3600,'#eeacd5']]){tc.beginPath();history.forEach((v,i)=>{let x=(v[0]-(s.time-12))/12*w,y=h-clamp(v[idx]/max,0,1)*(h-5);i?tc.lineTo(x,y):tc.moveTo(x,y);});tc.strokeStyle=color;tc.lineWidth=2;tc.stroke();}}
let lastUI=0;function tick(now){let dt=last?Math.min(.05,(now-last)/1000):0;last=now;if(!paused&&dt)integrate(dt);resize();setupCamera(dt);sky();renderCoast();terrainRender();drawWake();board();speedVeil();if(now-lastUI>70){readout();drawMap();drawTrace();lastUI=now;}requestAnimationFrame(tick);}
cv.addEventListener('pointerdown',()=>{unlockSound();cv.focus({preventScroll:true});});requestAnimationFrame(tick);
})();
