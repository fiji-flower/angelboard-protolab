/* Source-level and actual software-renderer snapshots for the geometry pass.
   Not a browser integration test. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const available=(()=>{try{return require('@napi-rs/canvas')}catch{return null}})();
const {createCanvas,Image}=available||{};
global.window=global;global.Image=Image||class{};global.localStorage={getItem:()=>null,setItem(){}};
const stub=new Proxy({}, {get:(o,k)=>o[k]||(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
global.document={createElement:(tag)=>createCanvas?createCanvas(256,128):{getContext:()=>stub},hidden:false,addEventListener(){}};
const rootDir=path.resolve(__dirname,'..');
for(const f of ['data/disc.js','coast-geometry.js','expansion.js','engine.js','models.js','environments.js','jelly.js','memory.js'])vm.runInThisContext(fs.readFileSync(path.join(rootDir,f),'utf8'),{filename:f});
const C=TuesdayCoast,E=TuesdayExpansion,G=Tuesday3D,M=TuesdayMemory;
const s=M.fresh(),walk=(x,z)=>E.walkable(x,z,s);
function route(points,check){for(let i=1;i<points.length;i++){let [a,b]=points[i-1],[c,d]=points[i],n=Math.ceil(Math.hypot(c-a,d-b)/.025);for(let j=0;j<=n;j++){assert(check(a+(c-a)*j/n,b+(d-b)*j/n),'blocked '+[a+(c-a)*j/n,b+(d-b)*j/n]);}}}
const pathPoints=[[0,7.55],[0,13.71],[25.48,13.71],[49.44,13.71],[49.44,23.21],[53.38,23.21],[57,20.075],[57,19.21]];
route(pathPoints,walk);route(pathPoints.slice().reverse(),walk);
assert(!walk(25.85,11.2));assert(!walk(46.5,20));assert(!walk(54.8,17.35));assert(!walk(60,19.21));
assert(!walk(14.45,-5.1));assert(!walk(12,5));s.serviceGateUnlocked=true;
route([[2.3,-10.09],[15.12,-10.09],[15.12,-6.3],[14.45,-5.10]],walk);
assert(!walk(13.94,-8.1));console.log('PASS legacy gate, dumpster and old route; new independent dry path, blocked water and shell');
const bounds=TuesdayDisc.rooms.coonglove.bounds;
function indoor(x,z){return C.interiorWalk(x,z)&&!C.walls.some(([a,b,c,d])=>x>a-.13&&x<b+.13&&z>c-.13&&z<d+.13);}
const pts=p=>[58+p[0],13.71+p[1]];
route([[1,5.5],[3,5.5],[3,1.0],[3,10.9],[5.9,10.9],[5.9,5.5],[7.1,5.5],[7.1,4.2],[10,4.2],[10,1],[8.9,1]].map(pts),indoor);
route([[1,5.5],[6,5.5],[6,9.5],[13.9,9.5],[13.9,12.3],[13.9,15.2],[13.9,16.5],[12.95,17.0],[12.9,18.9],[10,19.25],[7.0,19.25],[7.0,15.5],[9,12.55],[13.9,12.55]].map(pts),indoor);
assert(!indoor(68,29.71));assert(!indoor(66.4,19.36));assert(!indoor(63,25.71));assert(indoor(72.2,25.71));
for(const {room,spawn} of Object.values(C.portals))assert(room==='quay'?walk(spawn[0],spawn[1]):indoor(spawn[0],spawn[1]));
console.log('PASS circulation main/greenhouse, hazards, both portal spawns');
assert.equal(C.triangles(C.shore).length,C.shore.length-2);
function check(n){assert(n.p.every(Number.isFinite));assert(n.r.every(Number.isFinite));assert(n.s.every(Number.isFinite));if(n.vertices)for(const v of n.vertices)assert(v.every(Number.isFinite));for(const c of n.children)check(c);}
const root=G.group(),env=TuesdayPlaces.build(G,root,'quay'),actor=TuesdayModels.fiji(G,root);check(root);
console.log('PASS actual geometry builds with finite vertices; legacy flags and room registry intact');
const melt=env.coast.stormGlass;
assert(melt&&melt.length>60,'pastel storm glass built');
assert(melt.every(m=>m.n.dynamic&&m.n.children.length===1&&m.n.children[0].vertices.length>0));
const meltState={room:'coonglove',x:62,z:21,best:3,items:[],weatherCleared:false};
let meltT=0;env.coast.update(meltT,false,meltState);
for(let i=0;i<45;i++){meltT+=.05;env.coast.update(meltT,false,meltState);}
assert(melt.every(m=>m.n.visible),'pastel melt layers fade in during the storm');
assert(melt.filter(m=>m.n.opacity>0).length>melt.length*.85,'pastel melt glows on the glass');
const meltA=melt.map(m=>[...m.n.p,...m.n.r,...m.n.s,m.n.opacity]);
for(let i=0;i<16;i++){meltT+=.05;env.coast.update(meltT,false,meltState);}
assert.notDeepEqual(melt.map(m=>[...m.n.p,...m.n.r,...m.n.s,m.n.opacity]),meltA,'pastel melt slides and turns on the glass');
env.coast.update(meltT+1,true,meltState);
assert(melt.every(m=>m.n.visible&&m.n.opacity>0),'still pastel glass in reduced motion');
assert(Math.max(...melt.map(m=>m.n.opacity))>.4,'pastel glass is brighter and more visible');
const stillPose=melt.map(m=>[...m.n.p,...m.n.r,...m.n.s,m.n.opacity]);
env.coast.update(meltT+2,true,meltState);
assert.deepEqual(melt.map(m=>[...m.n.p,...m.n.r,...m.n.s,m.n.opacity]),stillPose,'reduced motion holds the still pastel glass');
env.coast.update(meltT+3,true,{...meltState,weatherCleared:true});
assert(melt.every(m=>!m.n.visible&&m.n.opacity===0),'pastel melt leaves when the storm clears');
env.coast.update(meltT+4,true,{room:'coonglove',x:62,z:21});
assert(melt.every(m=>!m.n.visible),'no melt without storm state');
console.log('PASS pastel storm melt on the Coonglove & Glass walls: built, animated in the storm, still in reduced motion, hidden after clearing');
if(available&&process.argv[2]){
 const dest=process.argv[2];fs.mkdirSync(dest,{recursive:true});
 const views=[
 ['seam',25.2,13.71,-Math.PI/2,false],['tide',49.44,19,Math.PI,false],['approach',54.9,22.1,-.9,false],['west',56.8,19.21,-Math.PI/2,false],
 ['entry',59,19.21,-Math.PI/2,true],['main',65.6,22,Math.PI,true],['greenhouse',72.2,27,Math.PI,true],['pool',64,30,-Math.PI/2,true]
 ];
 const canvas=createCanvas(720,480),ctx=canvas.getContext('2d'),wrap={width:720,height:480,getContext:n=>n==='2d'?ctx:null};
 const render=G.renderer(wrap);render.setRoot(root);
 for(const [name,x,z,yaw,inside] of views){
  env.coast.update(1.7,true,{x,z});actor.root.p=[x,0,z];actor.root.r[1]=yaw;actor.animate(0,0,true);
  const sin=Math.sin(yaw),cos=Math.cos(yaw),d=inside?3.6:4.7;
  const eye=[x+sin*d,inside&&z>25.71?3.15:2.95,z+cos*d],aim=[x-sin*.26,1.15,z-cos*.26];
  const before=Date.now();render.draw(eye,aim,{coast:true,fov:.92,exterior:true,rainbow:1,time:0,fog:'#a47dae',density:.006});
  const bg=createCanvas(720,480),out=bg.getContext('2d'),grad=out.createLinearGradient(0,0,0,480);grad.addColorStop(0,'#48385c');grad.addColorStop(.55,'#be90b8');grad.addColorStop(1,'#69516d');out.fillStyle=grad;out.fillRect(0,0,720,480);out.drawImage(canvas,0,0);
  fs.writeFileSync(path.join(dest,name+'.png'),bg.toBuffer('image/png'));console.log('Rendered '+name+' in '+(Date.now()-before)+' ms');
 }
}
