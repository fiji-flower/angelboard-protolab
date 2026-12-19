// Run the actual encounter functions with controlled time and UI callbacks.
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),path=require('path');
const src=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
global.window=global;let store={};global.localStorage={getItem:k=>store[k],setItem:(k,v)=>store[k]=v};global.document={addEventListener(){}};global.addEventListener=()=>{};
for(const f of ['data/disc.js','coast-geometry.js','expansion.js','jelly.js','memory.js','engine.js'])vm.runInThisContext(src(f));
const M=TuesdayMemory;let state=M.fresh(),time=0,next,dialog,ins,entered;
const dummy=()=>({append(){},remove(){},focus(){},setAttribute(){},style:{setProperty(){}},dataset:{}});
const frame=dummy(),world=dummy(),explorer={...dummy(),refresh(){},cinematic(){}},panel={},el=dummy,btn=dummy,save=()=>M.save(state),syncLock=()=>{},toast=()=>{},record=()=>{},reduced=()=>false,inspect=(id,sale,cb)=>ins={id,cb},visit=id=>entered=id,closePanel=()=>{},requestAnimationFrame=f=>next=f,cancelAnimationFrame=()=>{},S={select(){},echoTrack(){time=0;return{time:()=>time,lost:()=>false,stop(){}}}},say=(lines,opts)=>dialog={lines,...opts};
const ui=src('interface.js');eval(ui.slice(ui.indexOf('  let dance=null'),ui.indexOf('  function interact(){'))+`
const pick=i=>dialog.choices[i][1](),advance=()=>dialog.end(),play=win=>{if(win)for(const t of dance.times){time=t;tapDance();tapDance()}time=16.6;next()};
function through(skip){state=M.fresh();sight();contact();advance();if(!skip)for(let i of [2,0,1]){pick(i);advance()}assert.equal(cg().topicsSeen.length,skip?0:3);pick(3);advance();observe();advance();assert.equal(dialog.lines.at(-1)[1],'the pleasure is mine, my lady. would you like to dance tho?')}
through(true);pick(1);advance();assert.equal(ins.id,'pinkGlass');ins.cb();advance();assert.equal(cg().stage,'escort');latch('coastWest');pick(0);advance();assert.equal(entered,'coonglove');assert(!state.items.includes('pinkGlass'));homecoming();assert(state.coonglove.firstVisitComplete);
through(false);pick(0);play(true);state=M.readCard();assert.equal(cg().dance.successfulRounds,1);
for(let i=0;i<3;i++){pick(0);play(false)}assert.equal(dialog.choices[0][0],'Keep dancing');pick(0);leaveDance();assert.equal(cg().dance.successfulRounds,1);pick(0);play(true);assert.equal(state.items.at(-1),'meridianCrystal');state=M.readCard();contact();assert.equal(ins.id,'meridianCrystal');ins.cb();advance();ins.cb();advance();contact();pick(0);play(true);assert.equal(state.items.filter(x=>x==='meridianCrystal').length,1);
console.log('PASS all topics, skipped topics, decline, fragment, latch, homecoming, failures, interruption, reload, repeat reward protection');
`);
const G=Tuesday3D,root=G.group(),update=Jelly.build(G,root),actor={head:{r:[0,0,0]}};
state.cg001.stage='escort';state.x=57;state.z=19;
for(let n=0;n<600;n++){update(state,n/60,false,actor);const [x,y,z]=Jelly.pos;for(let j=0;j<32;j++)assert(!TuesdayCoast.dry(x+.35*Math.cos(j*.19635),z+.35*Math.sin(j*.19635)))}
assert.equal(Jelly.pos[0],56.35);console.log('PASS continuous inlet swim and water clearance');
