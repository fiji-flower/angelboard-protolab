/* HBL-007 — Vesper Drive, original procedural sound engine. No external samples. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.HoverboardAudio=api;})(globalThis,function(){
 'use strict';
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
 function mixFor(state,params){
  const t=state.telemetry||{},speed=clamp((state.speed||0)/42),load=clamp((t.thrust||0)/(params.thrust||720)),boost=clamp((t.boost||0)/1800),
  brake=clamp((t.brake||0)/(params.brakeForce||1150)),rail=state.rail?1:0,wall=state.wall?1:0,reverse=state.reverse?1:0,slide=clamp(state.driftBlend||0),buff=state.buffUntil>state.time?state.buffPower:0;
  const base=62+speed*65+load*22+boost*12+reverse*8+buff*13;
  return {base,sub:.055+.15*load+.055*speed+.07*boost,glass:.022+.085*load+.075*speed+.045*boost+buff*.05,wind:.006+.21*speed**1.7+.09*boost,windHz:350+speed*1580+boost*650,
   magnetic:(rail*.13+wall*.10+brake*.075+slide*.08)*(.35+.65*speed),magHz:750+speed*1170+rail*480,railHz:240+speed*270,railTone:(rail*.055+wall*.026+slide*.018)*(.35+.65*speed),pan:clamp((state.lean||0)*1.3,-.6,.6)};
 }
 class Engine{
  constructor(Context){this.Context=Context;this.ctx=null;this.enabled=true;this.volume=.75;this.active=true;this.failed=false;this.nodes=[];}
  async unlock(){
   if(!this.enabled||this.failed||!this.Context)return false;
   try{if(!this.ctx)this.build();if(this.ctx.state!=='running'&&this.ctx.state!=='closed')await this.ctx.resume();return this.ctx.state==='running';}catch(e){this.failed=true;return false;}
  }
  build(){
   const c=this.ctx=new this.Context(),master=this.master=c.createGain(),comp=this.comp=c.createDynamicsCompressor();
   master.gain.value=0;comp.threshold.value=-14;comp.knee.value=12;comp.ratio.value=4;comp.attack.value=.006;comp.release.value=.19;master.connect(comp);const limit=c.createDynamicsCompressor();limit.threshold.value=-3;limit.knee.value=0;limit.ratio.value=12;limit.attack.value=.002;limit.release.value=.12;comp.connect(limit);limit.connect(c.destination);
   this.bus=c.createGain();this.bus.gain.value=1.35;this.bus.connect(master);
   // A short diffuse, stereo glass chamber: deterministic noise impulse, no downloaded media.
   if(c.createConvolver){const rev=c.createConvolver(),wet=c.createGain(),len=Math.floor(c.sampleRate*1.8),ir=c.createBuffer(2,len,c.sampleRate);let rng=14073;
    for(let ch=0;ch<2;ch++){const a=ir.getChannelData(ch);for(let j=0;j<len;j++){rng=(Math.imul(rng,1664525)+1013904223)>>>0;a[j]=(rng/2147483648-1)*Math.pow(1-j/len,3.5)*.7;}}
    rev.buffer=ir;wet.gain.value=.25;this.bus.connect(rev);rev.connect(wet);wet.connect(master);
   }
   this.pan=c.createStereoPanner?c.createStereoPanner():null;if(this.pan){this.pan.connect(this.bus);}
   const out=this.pan||this.bus;
   const osc=(type,freq)=>{const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=freq;g.gain.value=0;o.connect(g);g.connect(out);o.start();this.nodes.push(o);return {o,g};};
   this.sub=osc('triangle',48);this.glass=osc('sine',144);this.shimmer=osc('sine',240);this.railTone=osc('sine',330);
   const buffer=c.createBuffer(1,c.sampleRate*2,c.sampleRate);let arr=buffer.getChannelData(0),seed=18371,last=0;
   for(let i=0;i<arr.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;let white=seed/2147483648-1;last=.68*last+.32*white;arr[i]=last;}
   const noise=(type,freq,q)=>{let o=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();o.buffer=buffer;o.loop=true;f.type=type;f.frequency.value=freq;f.Q.value=q;g.gain.value=0;o.connect(f);f.connect(g);g.connect(out);o.start();this.nodes.push(o);return {o,f,g};};
   this.wind=noise('bandpass',550,.55);this.magnetic=noise('bandpass',1200,1.8);
  }
  setEnabled(x){this.enabled=!!x;if(this.ctx)this.set(this.master.gain,this.enabled&&this.active?this.volume:0,.07);}
  setVolume(x){this.volume=clamp(x);if(this.ctx)this.set(this.master.gain,this.enabled&&this.active?this.volume:0,.045);}
  setActive(x){this.active=!!x;if(this.ctx)this.set(this.master.gain,this.enabled&&this.active?this.volume:0,.08);}
  set(param,val,tc=.045){if(this.ctx)param.setTargetAtTime(val,this.ctx.currentTime,tc);}
  update(state,params){
   if(!this.ctx||this.failed||!this.enabled||!this.active||this.ctx.state!=='running')return;
   const v=mixFor(state,params);this.set(this.master.gain,this.volume,.10);
   this.set(this.sub.o.frequency,v.base,.07);this.set(this.sub.g.gain,v.sub,.07);
   this.set(this.glass.o.frequency,v.base*2.01,.08);this.set(this.glass.g.gain,v.glass,.08);
   this.set(this.shimmer.o.frequency,v.base*3.005,.10);this.set(this.shimmer.g.gain,v.glass*.65,.09);
   this.set(this.wind.f.frequency,v.windHz,.12);this.set(this.wind.g.gain,v.wind,.07);
   this.set(this.magnetic.f.frequency,v.magHz,.06);this.set(this.magnetic.g.gain,v.magnetic,.04);
   this.set(this.railTone.o.frequency,v.railHz,.07);this.set(this.railTone.g.gain,v.railTone,.055);
   if(this.pan)this.set(this.pan.pan,v.pan,.13);
  }
  tone(from,to,amp,duration,type='sine',delay=0){
   if(!this.ctx||!this.enabled||!this.active||this.ctx.state!=='running')return;
   amp=Math.min(.27,amp*2.35);duration*=1.32;
   const c=this.ctx,n=c.currentTime+delay,o=c.createOscillator(),g=c.createGain();
   o.type=type;o.frequency.setValueAtTime(from,n);o.frequency.exponentialRampToValueAtTime(Math.max(15,to),n+duration);
   g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(Math.max(.0002,amp),n+.016);g.gain.exponentialRampToValueAtTime(.0001,n+duration);
   o.connect(g);g.connect(this.bus);o.start(n);o.stop(n+duration+.025);o.onended=()=>{o.disconnect();g.disconnect();};
  }
  event(e,state){
   if(!this.enabled||!this.active)return;
   switch(e.type){
    case 'boost':this.tone(54,145,.11,.31,'triangle');this.tone(255,e.corner?700:530,.045,.38,'sine',.025);break;
    case 'rail-enter':this.tone(420,590,.042,.18);this.tone(630,760,.026,.22,'sine',.07);break;
    case 'wall-enter':this.tone(140,280,.05,.23,'triangle');this.tone(450,625,.026,.25);break;
    case 'rail-exit':case 'wall-exit':if(e.pop){this.tone(115,310,.09,.27,'triangle');this.tone(480,720,.026,.29);}else this.tone(220,116,.036,.18);break;
    case 'flip':this.tone(220,350,.022,.15);break;
    case 'grab':this.tone(390,300,.018,.12);break;
    case 'overhead':this.tone(320,680,.037,.32);this.tone(480,960,.018,.40,'sine',.14);break;
    case 'trick-buff':this.tone(392,392,.068,.53);this.tone(588,588,.044,.65,'sine',.065);this.tone(784,784,.034,.76,'sine',.13);this.tone(1176,1176,.015,.75,'sine',.19);break;
    case 'spin-enter':this.tone(180,420,.047,.48,'triangle');this.tone(475,890,.026,.5);break;
    case 'spin-lock':this.tone(660,660,.042,.31);this.tone(990,990,.028,.46,'sine',.06);break;
    case 'spin-exit':if(e.clean)this.tone(e.degrees===180?330:440,660,.034,.32);break;
    case 'flow-link':this.tone(440+Math.min(5,e.count)*55,660+Math.min(5,e.count)*55,.032,.42);break;
    case 'slide-enter':this.tone(165,285,.05,.25,'triangle');this.tone(355,510,.032,.38);break;
    case 'countersteer':this.tone(510,330,.035,.28);break;
    case 'slide-exit':this.tone(330,495,.025,.22);break;
    case 'reverse-engage':this.tone(135,90,.045,.18,'triangle');break;
    case 'landing':
      this.tone(e.clean?85:128,39,Math.min(.13,.035+(e.impact||0)*.006),.20,'triangle');
      if(e.grade==='PERFECT'||e.grade==='PRECISION'){this.tone(440,440,.033,.38);this.tone(660,660,.025,.43,'sine',.075);this.tone(880,880,.015,.48,'sine',.14);}
      break;
    case 'shortcut':this.tone(440,660,.028,.30);this.tone(660,880,.018,.35,'sine',.12);break;
   }
  }
 }
 return {Engine,mixFor};
});
