// Mock DOM for interactive UI wiring, using the actual models, deterministic view updates.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),F=require('./nacre-board-foundry');
function Node(tag='DIV'){this.tagName=tag;this.children=[];this.events={};this.attrs={};this.value='';this.style={setProperty(){}};this.width=800;this.height=500;}
Node.prototype={append(...n){this.children.push(...n)},replaceChildren(...n){this.children=n},setAttribute(k,v){this.attrs[k]=v},addEventListener(k,v){this.events[k]=v},getBoundingClientRect(){return {width:800,height:500}},setPointerCapture(){},click(){if(this.onclick)this.onclick();},toDataURL(){return 'data:image/png;base64,test'}};
const ids=new Map(),doc={documentElement:new Node('HTML'),getElementById(k){if(!ids.has(k))ids.set(k,new Node());return ids.get(k)},createElement(tag){return new Node(tag.toUpperCase());}};
let draws=[],next=null,exported=null;
const S={defaultView:{yaw:.92,pitch:.8,distance:4.6},draw(c,spec,cam,clock,opts){draws.push({spec:{...spec},cam:{...cam},clock,opts});}};
const window={NacreBoardFoundry:F,NacreBoardStudio:S,matchMedia(){return {matches:false}},addEventListener(){}};
const context={window,document:doc,devicePixelRatio:1,requestAnimationFrame(fn){next=fn},URL:{createObjectURL(b){exported=b;return 'blob:test'},revokeObjectURL(){}},Blob,setTimeout,console,Math,Number,JSON};
vm.runInNewContext(fs.readFileSync(__dirname+'/foundry-ui.js','utf8'),context);
const $=id=>doc.getElementById(id),initial=draws.length;next(100);
assert.equal($('collection').children.length,5);assert.equal($('name').textContent,'Vesper Reliquary');assert.ok(draws.length>initial);
$('collection').children[3].click();assert.equal($('name').textContent,'Moonmilk');assert.equal($('collection').children[3].attrs['aria-pressed'],'true');
$('glow').value=1.5;$('glow').events.input();assert.equal($('glowOut').textContent,'150%');
$('underside').click();next(200);assert.ok(draws.at(-1).cam.pitch<0);assert.equal($('orbit').attrs['aria-pressed'],'false');
$('topView').click();next(300);assert.ok(draws.at(-1).cam.pitch>1.5);
$('zoomIn').click();next(400);assert.ok(draws.at(-1).cam.distance<4.7);
$('studio').events.pointerdown({clientX:100,clientY:100,pointerId:1});$('studio').events.pointermove({clientX:125,clientY:110,pointerId:1});$('studio').events.pointerup({pointerId:1});next(500);assert.equal($('viewOrientation').textContent,'Free orbit');
$('exportSkin').click();(async()=>{let x=JSON.parse(await exported.text());assert.equal(x.boardId,'moonmilk');assert.equal(x.glow,1.5);const file={text:async()=>JSON.stringify({boardId:'thornscript',reflection:1.3,glow:1.15,iridescence:.8})};await $('loadSkin').onchange({target:{files:[file],value:''}});assert.equal($('name').textContent,'Thornscript');assert.equal($('reflectionOut').textContent,'130%');$('restore').click();assert.equal($('reflectionOut').textContent,'100%');console.log('PASS — five selection cards, tuning, orbit, underside/top views, zoom, drag, export/import shell and restore.');})().catch(e=>{console.error(e);process.exitCode=1});
