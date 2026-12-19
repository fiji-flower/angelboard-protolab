const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const dir=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(dir,f),'utf8');global.window=global;
for(const f of ['data/disc.js','coast-geometry.js','expansion.js','jelly.js'])vm.runInThisContext(read(f));
global.HoverboardPhysics=require('../mobility/hoverboard-physics.js');global.RooftopCourse=require('../mobility/rooftop-course.js');global.NacreBoardFoundry=require('../mobility/nacre-board-foundry.js');
vm.runInThisContext(read('mobility/integration.js'));
const Mob=TuesdayMobility,ids=new Map(),buttons=[],calls=[];
function el(tag,text){return {tagName:tag,textContent:text||'',children:[],style:{},dataset:{},classList:{toggle(){}},append(...a){this.children.push(...a)},setAttribute(){},setPointerCapture(){},focus(){},clientHeight:250,clientWidth:400,isConnected:true}}
const $=id=>{if(!ids.has(id))ids.set(id,el('div'));return ids.get(id)};
const frame=$('frame'),world=$('world'),body=$('panel-body'),panel={open:false},document={activeElement:null,querySelectorAll:()=>[]};
const btn=(name,fn)=>{const n=el('button',name);n.click=fn;buttons.push(n);return n};
const p=txt=>body.append(el('p',txt)),actionRow=()=>{const n=el('div');body.append(n);return n;};
const page=()=>{panel.open=true;body.children=[];buttons.length=0;},closePanel=()=>{panel.open=false;};
const save=()=>calls.push(['save',state.mobility.board]),visit=(...v)=>calls.push(['visit',...v]),toast=()=>{},updatePrompt=()=>{},reduced=()=>false,requestAnimationFrame=f=>f(0);
const previewSurface=()=>{},modelCanvas=el('canvas'),modelRenderer={setRoot(){},draw(){}};
let inspection=null,inGame=true,transition=null,speech=null,dance=null,ride=false;
const explorer={refresh(){},isRiding:()=>ride,startQuayRide(){ride=true;return true},endQuayRide(){ride=false;return true},resetRide(){},key(){}};
global.Tuesday3D={group(p){const n={s:[1,1,1],p:[0,0,0],r:[0,0,0],children:[]};p?.children.push(n);return n;},tri(){}};
const state=Mob.init({room:'coonglove',coonglove:{accessUnlocked:true}});
const ui=read('interface.js'),code=ui.slice(ui.indexOf('  // Personal boards are scene objects'),ui.indexOf('  function ensureClawHolo(){'));
eval(code+`
 const prefs={volume:.65,audioEnabled:false};
 boardPanel('moonmilk');assert(panel.open);buttons.find(b=>b.textContent==='Select Moonmilk').click();assert.equal(state.mobility.board,'moonmilk');assert(!panel.open);
 boardPanel('thornscript');buttons.find(b=>b.textContent==='Ride at Freeride Pier').click();assert.equal(state.mobility.board,'thornscript');assert.deepEqual(calls.at(-1),['visit','freeride',false,Mob.pad('thornscript','flow')]);
 state.room='freeride';ride=true;rideToggle();assert.equal(calls.at(-1)[1],'coonglove');assert.deepEqual(calls.at(-1)[3],Mob.mounts[1].approach);
 state.room='quay';ride=false;rideToggle();assert(ride);rideToggle();assert(!ride);
 const sim=HoverboardPhysics.createState(Mob.params('moonmilk'));sim.telemetry.spinReady=true;rideHUD({profile:Mob.profiles.moonmilk,sim,route:'freestyle',notice:''});assert.equal($('mob-board').textContent,'Moonmilk');assert($('mob-cues').children.some(n=>n.textContent.includes('RIGHT')));sim.spinDirection=-1;rideHUD({profile:Mob.profiles.moonmilk,sim,route:'freestyle',notice:''});assert($('mob-cues').children.some(n=>n.textContent.includes('LEFT')));
 console.log('PASS both workstation choose/launch buttons, correct character route, return to selected station, quay mount/dismount, native direction HUD');
`);
