// Mock Web Audio graph: verifies procedural parameter response and event lifecycles.
// No browser AudioContext or acoustic playback is emulated by this test.
const assert=require('node:assert/strict'),P=require('./hoverboard-physics.js'),A=require('./cinematic-audio.js');
class Param{constructor(v=0){this.value=v;this.calls=[];}setTargetAtTime(v,t,k){assert.ok(Number.isFinite(v)&&k>0);this.value=v;this.calls.push([v,t,k]);}setValueAtTime(v,t){assert.ok(Number.isFinite(v));this.value=v;}exponentialRampToValueAtTime(v,t){assert.ok(v>0&&Number.isFinite(t));this.value=v;}}
class Node{constructor(){this.gain=new Param();this.frequency=new Param();this.Q=new Param();this.pan=new Param();this.threshold=new Param();this.knee=new Param();this.ratio=new Param();this.attack=new Param();this.release=new Param();this.connections=[];}connect(x){this.connections.push(x);return x;}disconnect(){}start(t=0){this.started=t;}stop(t){this.stopped=t;}}
class Context{constructor(){this.state='suspended';this.currentTime=1;this.sampleRate=44100;this.destination=new Node();this.created=[];}node(){const n=new Node();this.created.push(n);return n;}createGain(){return this.node()}createDynamicsCompressor(){return this.node()}createStereoPanner(){return this.node()}createOscillator(){return this.node()}createBufferSource(){return this.node()}createBiquadFilter(){return this.node()}createConvolver(){return this.node()}createBuffer(n,len){let a=Array.from({length:n},()=>new Float32Array(len));return {getChannelData(i){return a[i]}}}async resume(){this.state='running';}}
(async()=>{
 const engine=new A.Engine(Context),state=P.createState(),low=A.mixFor(state,P.defaults);
 assert.ok(low.sub>0&&low.wind<.01,'soft idle');
 assert.equal(await engine.unlock(),true);assert.ok(engine.ctx.created.length>15&&engine.nodes.length===6,'audio graph created once');
 const existing=engine.ctx;await engine.unlock();assert.equal(engine.ctx,existing,'unlock reuses context');
 state.speed=32;state.telemetry.thrust=550;state.telemetry.boost=1400;
 const hi=A.mixFor(state,P.defaults);assert.ok(hi.base>low.base&&hi.wind>low.wind&&hi.sub>low.sub);
 engine.update(state,P.defaults);assert.equal(engine.sub.o.frequency.value,hi.base);assert.equal(engine.master.gain.value,.75);
 state.rail={};engine.update(state,P.defaults);assert.ok(engine.railTone.g.gain.value>0&&engine.magnetic.g.gain.value>0);
 const count=engine.ctx.created.length;engine.event({type:'boost',corner:true},state);engine.event({type:'landing',grade:'PRECISION',clean:true,impact:7},state);assert.ok(engine.ctx.created.length>count+5);
 const before=engine.ctx.created.length;engine.event({type:"trick-buff"},state);engine.event({type:"slide-enter"},state);engine.event({type:"countersteer"},state);assert.ok(engine.ctx.created.length>=before+14);
 const spinBefore=engine.ctx.created.length;engine.event({type:'spin-enter',degrees:360},state);engine.event({type:'spin-lock'},state);engine.event({type:'spin-exit',degrees:360,clean:true},state);engine.event({type:'flow-link',count:3},state);assert.ok(engine.ctx.created.length>=spinBefore+12);
 engine.setVolume(.25);assert.equal(engine.master.gain.value,.25);engine.setEnabled(false);assert.equal(engine.master.gain.value,0);engine.setEnabled(true);engine.setActive(false);assert.equal(engine.master.gain.value,0);
 engine.setActive(true);assert.equal(engine.master.gain.value,.25);
 console.log('PASS — gesture unlock, graph reuse, speed/load response, magnetic rail layer, boost/landing event envelopes, mute, volume and pause.');
})().catch(e=>{console.error(e);process.exitCode=1});
