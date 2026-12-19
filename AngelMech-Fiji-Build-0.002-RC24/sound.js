// Synthesize an original quiet soundscape. No audio is loaded or started
// until a visitor uses the sound button. The same context is reused on toggle.
window.TuesdaySound = (() => {
  let context, master, dialogueBus, ambienceBus, air, breeze, surfGain, room, music, muted = true, scene = "quay", storm=false, step=0;
  let deckBus=null, deckBootEnd=0;
  let coastal=null, coastalDuck=null, surfFilter=null;
  let roofRainGain=null, roofRainFilter=null, roofTapGain=null, roofTapFilter=null;
  let audioRequested=false, voiceGeneration=0, quietDucked=false;
  let thunderBuffer,stormClock=0,carrierA,carrierB,carrierGain,lineCount=0,voiceLine=null,scoreStep=0;
  let levels={volume:.65,music:.45,environment:.62,notifications:true,dialogueSounds:true,dialogueVolume:.85};
  const FIJI_VOICE_GAIN=.75; // Fiji only; other speakers keep their level.
  const outside=()=>scene==="quay"||scene==="roof"||scene==="freeride";
  function create() {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) throw new Error("Audio unavailable");
    context = new Context();
    master = context.createGain(); master.gain.value = 0; const limiter=context.createDynamicsCompressor();limiter.threshold.value=-8;limiter.knee.value=9;limiter.ratio.value=5;limiter.attack.value=.003;limiter.release.value=.18;master.connect(limiter);limiter.connect(context.destination);
    dialogueBus=context.createGain();dialogueBus.gain.value=5.5*(levels.dialogueVolume??.85);dialogueBus.connect(master);
    ambienceBus=context.createGain();ambienceBus.gain.value=1;ambienceBus.connect(master);
    // The Coastal Symphony has its own gentle duck so dialogue never buries the coast.
    coastalDuck=context.createGain();coastalDuck.gain.value=1;coastalDuck.connect(master);
    if(window.TuesdayCoastal?.attach)coastal=window.TuesdayCoastal.attach(context,coastalDuck);
    const buffer = context.createBuffer(1, context.sampleRate * 4, context.sampleRate);
    const samples = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < samples.length; i++) {
      last = (last + .035 * (Math.random() * 2 - 1)) / 1.027;
      samples[i] = last * 3.5;
    }
    thunderBuffer=buffer;
    const noise = context.createBufferSource(); noise.buffer = buffer; noise.loop = true;
    air = context.createBiquadFilter(); air.type = "lowpass"; air.frequency.value = 1200;
    breeze=context.createGain();noise.connect(air); air.connect(breeze);breeze.connect(ambienceBus);noise.start();
    // Separate ocean wash: asymmetric swells with quiet troughs, foam hiss and low rolling body.
    const ocean=context.createBuffer(1,context.sampleRate*24,context.sampleRate), os=ocean.getChannelData(0);
    let low=0,mid=0;
    for(let i=0;i<os.length;i++){const t=i/context.sampleRate,white=Math.random()*2-1;low=.997*low+.003*white;mid=.91*mid+.09*white;const phase=(t%6)/6,crest=Math.pow(Math.max(0,Math.sin(Math.PI*phase)),2.3),foam=Math.pow(Math.max(0,Math.sin(Math.PI*Math.max(0,Math.min(1,(phase-.24)/.72)))),3);const variation=.82+.18*Math.sin(t*Math.PI/12);os[i]=variation*(crest*(low*2.9+mid*.43)+foam*(white*.095+mid*.23));}
    const surf=context.createBufferSource();surfFilter=context.createBiquadFilter();surf.buffer=ocean;surf.loop=true;surfFilter.type="lowpass";surfFilter.frequency.value=2100;surfGain=context.createGain();surfGain.gain.value=0;surf.connect(surfFilter);surfFilter.connect(surfGain);surfGain.connect(ambienceBus);surf.start();
    // Storm rain heard through the roof of Sticky Ghosts Arcade and Coonglove & Glass.
    const roofBuffer=context.createBuffer(2,Math.floor(context.sampleRate*6.2),context.sampleRate);
    for(let ch=0;ch<2;ch++){
      const d=roofBuffer.getChannelData(ch);let low=0,mid=0,high=0,drip=0;
      for(let i=0;i<d.length;i++){
        const t=i/context.sampleRate,white=Math.random()*2-1;
        low=(low+.012*white)/1.012;mid=.78*mid+.22*white;high=.30*high+.70*white;
        if(Math.random()<.0005)drip=.25+Math.random()*.55;
        drip*=.991;
        const swell=.86+.14*Math.sin(t*Math.PI*2/4.4+ch*.7);
        d[i]=swell*(low*1.3+mid*.30+high*.05+drip*(1-drip)*(Math.random()*2-1)*1.1);
      }
    }
    const roofSrc=context.createBufferSource();roofSrc.buffer=roofBuffer;roofSrc.loop=true;
    const roofHigh=context.createBiquadFilter();roofHigh.type="highpass";roofHigh.frequency.value=140;roofHigh.Q.value=.3;
    roofRainFilter=context.createBiquadFilter();roofRainFilter.type="lowpass";roofRainFilter.frequency.value=1500;roofRainFilter.Q.value=.4;
    roofRainGain=context.createGain();roofRainGain.gain.value=0;
    roofSrc.connect(roofHigh);roofHigh.connect(roofRainFilter);roofRainFilter.connect(roofRainGain);roofRainGain.connect(ambienceBus);roofSrc.start();
    // Loud individual drops tapping the roof over the soft rain wash.
    const tapBuffer=context.createBuffer(2,Math.floor(context.sampleRate*7.3),context.sampleRate);
    for(let ch=0;ch<2;ch++){
      const d=tapBuffer.getChannelData(ch),sr=context.sampleRate,total=d.length/sr;
      for(let k=0;k<55;k++){
        const start=Math.random()*total,freq=[520,660,820,1040,1320,1680,2100,2600][Math.floor(Math.random()*8)]*(.9+Math.random()*.2);
        const amp=.20+Math.random()*.55+(k%4===0?.28:0),decay=.018+Math.random()*.05,thump=Math.random()<.35?.45:0,i0=Math.floor(start*sr),len=Math.max(1,Math.floor(Math.min(.18,decay*4.5)*sr));
        for(let i=0;i<len;i++){
          const t=i/sr,env=Math.exp(-t/decay)*(t<.002?t/.002:1);
          const hit=Math.sin(Math.PI*2*freq*t+2.2*Math.sin(Math.PI*2*freq*1.6*t)*Math.exp(-t/.012))*.7;
          const body=thump?Math.sin(Math.PI*2*185*t)*thump*.75*Math.exp(-t/.03):0;
          d[(i0+i)%d.length]+=(hit+body)*amp*env;
        }
      }
      let peak=0;for(let i=0;i<d.length;i++)peak=Math.max(peak,Math.abs(d[i]));if(peak>1.3){const g=1.3/peak;for(let i=0;i<d.length;i++)d[i]*=g;}
    }
    const tapSrc=context.createBufferSource();tapSrc.buffer=tapBuffer;tapSrc.loop=true;
    roofTapFilter=context.createBiquadFilter();roofTapFilter.type="lowpass";roofTapFilter.frequency.value=2500;roofTapFilter.Q.value=.5;
    roofTapGain=context.createGain();roofTapGain.gain.value=0;
    tapSrc.connect(roofTapFilter);roofTapFilter.connect(roofTapGain);roofTapGain.connect(ambienceBus);tapSrc.start();
    const hum = context.createOscillator(); hum.type = "sine"; hum.frequency.value = 137.5;
    room = context.createGain(); room.gain.value = .012;
    hum.connect(room); room.connect(ambienceBus); hum.start();
    music=context.createGain();music.connect(ambienceBus);
    carrierGain=context.createGain();carrierGain.gain.value=0;carrierGain.connect(master);
    carrierA=context.createOscillator();carrierB=context.createOscillator();carrierA.type="sine";carrierB.type="triangle";carrierA.frequency.value=287;carrierB.frequency.value=431;carrierA.connect(carrierGain);carrierB.connect(carrierGain);carrierA.start();carrierB.start();
    // Original score: two related but distinct tapes. No sampled music.
    const chords=[[48,55,59,62],[45,52,55,60],[41,48,52,57],[43,50,53,58]];
    const melody=[72,71,67,0,69,67,64,0,65,69,72,0,70,67,62,0];
    const hz=n=>440*Math.pow(2,(n-69)/12);
    function note(n,amp,duration,type="sine",detune=0,attack=.25){
      const t=context.currentTime+.03,o=context.createOscillator(),g=context.createGain(),f=context.createBiquadFilter();o.type=type;o.frequency.value=hz(n);o.detune.value=detune;f.type="lowpass";f.frequency.value=scene==="upstairs"?1250:940;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(amp,t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+duration);o.connect(f);f.connect(g);g.connect(music);o.start(t);o.stop(t+duration+.04);o.onended=()=>{o.disconnect();f.disconnect();g.disconnect();};
    }
    setInterval(()=>{
      if(muted||context.state!=="running"||document.hidden)return;
      tuneSurf();
      if(scene!=="shop"&&scene!=="upstairs"){
        // The Coastal Symphony replaces the generic exterior melody along the coast walk.
        if(coastal&&coastal.presence()>.015)return;
        const old=[57,0,64,0,62,59,0,55,0,60,0,59],n=old[step++%old.length];if(n)note(n,.040,1.50,"sine",0,.16);return;}
      // The recorded Arcade stem loops inside the arcade once the coast stems are ready.
      if(scene==="shop"&&coastal&&coastal.presence()>.015)return;
      const i=scoreStep++,lounge=scene==="upstairs",chord=chords[Math.floor(i/8)%4];
      if(i%8===0)chord.forEach((n,j)=>{note(n,.033,6.5,"triangle",-7,.75);note(n,.017,6.4,"sine",8,.9);});
      if(!lounge&&i%4===0)note(chord[0]-12,.045,1.7,"sine",0,.14);
      const m=melody[(i+(lounge?4:0))%melody.length];if(m&&(!lounge||i%2===0))note(m,.06,lounge?3.1:2.3,"triangle",-5,.12);
    },780);
    setInterval(()=>{
      if(!storm||!outside()||muted||context.state!=="running"||document.hidden)return;
      const t=context.currentTime;stormClock++;
      breeze.gain.setTargetAtTime(levels.environment*(.22+.14*(.5+.5*Math.sin(stormClock*1.7))),t,.65);
      if(stormClock%6!==2)return;
      // Distant thunder: soft rolling bass plus a little mid-bass for laptop speakers.
      const thunder=context.createBufferSource(),filter=context.createBiquadFilter(),gain=context.createGain();thunder.buffer=thunderBuffer;thunder.playbackRate.value=.66+.12*Math.random();filter.type="lowpass";filter.frequency.value=420;filter.Q.value=.65;
      gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(1.45*levels.environment,t+.38);gain.gain.linearRampToValueAtTime(.52*levels.environment,t+1.4);gain.gain.exponentialRampToValueAtTime(.0001,t+4.6);thunder.connect(filter);filter.connect(gain);gain.connect(ambienceBus);thunder.start(t);thunder.stop(t+4.7);thunder.onended=()=>{thunder.disconnect();filter.disconnect();gain.disconnect();};
      const rumble=context.createOscillator(),rg=context.createGain();rumble.type="triangle";rumble.frequency.setValueAtTime(82,t);rumble.frequency.exponentialRampToValueAtTime(45,t+2.6);rg.gain.setValueAtTime(.0001,t);rg.gain.linearRampToValueAtTime(.09*levels.environment,t+.42);rg.gain.exponentialRampToValueAtTime(.0001,t+3.2);rumble.connect(rg);rg.connect(ambienceBus);rumble.start(t);rumble.stop(t+3.3);rumble.onended=()=>{rumble.disconnect();rg.disconnect();};
    },1400);
    tune();
  }
  function tuneSurf(){
    if(!context||!surfGain)return;
    const presence=coastal?Math.max(0,Math.min(1,coastal.presence())):0;
    const base=outside()?levels.environment*(storm?1.32:1.1):scene==="coonglove"?levels.environment*.10:0;
    surfGain.gain.setTargetAtTime(base*(1-.78*presence),context.currentTime,.4);
  }
  function tune() {
    if (!context) return;
    const t = context.currentTime;
    air.frequency.setTargetAtTime(outside()?(storm?2500:1550):480,t,.3);
    if(surfFilter)surfFilter.frequency.setTargetAtTime(scene==="coonglove"?420:(storm?2500:2100),t,.25);
    room.gain.setTargetAtTime((outside()?.009:.04)*levels.environment,t,.3);
    breeze.gain.setTargetAtTime(levels.environment*(outside()?(storm?.29:.07):.40),t,.15);tuneSurf();
    if(roofRainGain){
      const roofStorm=storm&&(scene==="shop"||scene==="coonglove");
      roofRainGain.gain.setTargetAtTime(roofStorm?levels.environment*(scene==="shop"?.55:.48):0,t,.45);
      roofRainFilter.frequency.setTargetAtTime(scene==="coonglove"?3400:1500,t,.35);
      if(roofTapGain){roofTapGain.gain.setTargetAtTime(roofStorm?levels.environment*(scene==="shop"?.90:.82):0,t,.40);roofTapFilter.frequency.setTargetAtTime(scene==="coonglove"?5200:2500,t,.35);}
    }
    music.gain.setTargetAtTime((scene==="shop"||scene==="upstairs")?levels.music:levels.music*.62,t,.55);
    master.gain.setTargetAtTime(muted?0:levels.volume*.40,t,.025);
    dialogueBus.gain.setTargetAtTime(5.5*(levels.dialogueVolume??.85),t,.025);
    if(coastal){coastal.setLevels(levels.music,levels.environment);coastal.setEnabled(!muted&&audioRequested);}
  }
  function stopVoice(){voiceGeneration++;try{window.speechSynthesis?.cancel();}catch{} if(context&&voiceLine){voiceLine.gain.setTargetAtTime(0,context.currentTime,.015);voiceLine=null;}if(context&&quietDucked){const now=context.currentTime;ambienceBus.gain.cancelScheduledValues(now);ambienceBus.gain.setTargetAtTime(1,now,.18);quietDucked=false;}if(context&&coastalDuck){const now=context.currentTime;coastalDuck.gain.cancelScheduledValues(now);coastalDuck.gain.setTargetAtTime(1,now,.18);}}
  function pip(hz,duration=.09,offset=0,type="sine",amount=.045,bus=dialogueBus){
    if(!context||muted||context.state!=="running"||levels.dialogueSounds===false)return;
    const t=context.currentTime+.045+offset,osc=context.createOscillator(),gain=context.createGain();osc.type=type;osc.frequency.setValueAtTime(hz,t);osc.frequency.exponentialRampToValueAtTime(hz*.91,t+duration);gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(amount,t+.009);gain.gain.exponentialRampToValueAtTime(.0001,t+duration);osc.connect(gain);gain.connect(bus);osc.start(t);osc.stop(t+duration+.01);osc.onended=()=>{osc.disconnect();gain.disconnect();};
  }
  function syllable(bus,hz,duration,offset,formant,amp,style){
    const t=context.currentTime+.025+offset, o=context.createOscillator(), harmonic=context.createOscillator(), g=context.createGain(), h=context.createGain(), f=context.createBiquadFilter();
    o.type=style==="petal"||style==="glass"?"sine":style==="signal"?"sawtooth":"triangle";harmonic.type="sine";o.frequency.setValueAtTime(hz*.92,t);o.frequency.linearRampToValueAtTime(hz*1.10,t+duration*.38);o.frequency.exponentialRampToValueAtTime(hz*.86,t+duration);harmonic.frequency.value=hz*(style==="glass"?3.01:style==="bubble"?1.49:2.03);h.gain.value=style==="glass"?.42:style==="bubble"?.18:.28;f.type="lowpass";f.frequency.value=formant;f.Q.value=.75;
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(amp,t+.018);g.gain.setValueAtTime(amp*.72,t+duration*.66);g.gain.exponentialRampToValueAtTime(.0001,t+duration);o.connect(f);harmonic.connect(h);h.connect(f);f.connect(g);g.connect(bus);o.start(t);harmonic.start(t);o.stop(t+duration+.02);harmonic.stop(t+duration+.02);o.onended=()=>{o.disconnect();harmonic.disconnect();h.disconnect();f.disconnect();g.disconnect();};
  }
  function chatter(speaker,text,style=levels.dialogueStyle||"chatter",thought=false){
    if(!context||muted||context.state!=="running"||levels.dialogueSounds===false||!levels.volume||!levels.dialogueVolume)return false;
    if(voiceLine)voiceLine.gain.setTargetAtTime(0,context.currentTime,.012);
    const bus=context.createGain();bus.gain.value=thought?.16:(speaker==="Fiji"?FIJI_VOICE_GAIN:1);bus.connect(dialogueBus);voiceLine=bus;
    const ghost=speaker==="???"||speaker==="Nullo",keeper=speaker==="Little ghost",narrator=speaker!=="Fiji"&&!ghost&&!keeper,step=++lineCount,base=(ghost?285:keeper?435:narrator?515:630)+((step*41)%59);
    const words=String(text).match(/[\p{L}\p{N}]+/gu)||["ah"],count=Math.min(12,Math.max(4,Math.ceil(String(text).length/5))),spacing=style==="petal"?.115:style==="signal"?.102:style==="glitch"?.075:style==="bubble"?.069:style==="glass"?.145:.088;
    const pattern=style==="bubble"?[0,7,3,10,0,5,-3,7,2,5,0,-2]:style==="glass"?[0,4,7,12,7,4,2,9,5,2,0,-3]:[0,3,-2,5,2,-3,4,0,2,-1,5,-3],duration=count*spacing+.12,now=context.currentTime;
    if(!thought){ambienceBus.gain.cancelScheduledValues(now);ambienceBus.gain.setTargetAtTime(.24,now,.025);ambienceBus.gain.setTargetAtTime(1,now+duration,.25);if(coastalDuck){coastalDuck.gain.cancelScheduledValues(now);coastalDuck.gain.setTargetAtTime(.62,now,.03);coastalDuck.gain.setTargetAtTime(1,now+duration,.25);}}
    for(let i=0;i<count;i++){const word=words[i%words.length],v=word.charCodeAt(i%word.length)||97,semi=pattern[(i+step)%pattern.length]+(v%3-1),pitch=base*Math.pow(2,semi/12)*(style==="signal"?.78:style==="bubble"?1.18:style==="glass"?.91:1);syllable(bus,pitch,spacing*.94,i*spacing,950+(v%5)*230,style==="petal"?.16:.20,style);}
    setTimeout(()=>{bus.disconnect();if(voiceLine===bus)voiceLine=null;},Math.ceil((duration+.2)*1000));return true;
  }
  function carrier(quality=0,f=143.7){if(!context||!carrierGain)return;const t=context.currentTime,v=Math.max(0,Math.min(1,quality));carrierGain.gain.setTargetAtTime(v*.067,t,.18);carrierA.frequency.setTargetAtTime(270+v*32+(f-143.7)*3,t,.14);carrierB.frequency.setTargetAtTime(404+v*54+(f-143.7)*5,t,.14);}
  async function enable(value=true){
    audioRequested=!!value;
    if(!value){muted=true;stopVoice();stopDeckBeep();tune();return false;}
    if(!context)create();
    if(context.state!=="running"){
      let timer;try{await Promise.race([context.resume(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error("Audio context did not resume")),1800);})]);}finally{clearTimeout(timer);}
      if(context.state!=="running")throw new Error("Audio context is suspended");
    }
    if(!audioRequested)return false;muted=false;tune();return true;
  }
  function recover(){if(context&&!muted&&context.state!=="running")enable(true).catch(()=>{});}
  document.addEventListener("pointerdown",recover,true);document.addEventListener("keydown",recover,true);
  function voiceStyle(speaker,meta={}){
    if(levels.characterVoices===false)return levels.dialogueStyle||"chatter";
    if(meta.stress)return "signal";
    if(speaker==="Fiji")return "chatter";if(meta.object==="jelly")return "bubble";
    if(speaker==="Little ghost")return "petal";
    if(speaker==="???"||speaker==="Nullo")return meta.wonder?"glass":"glitch";
    if(meta.object==="raccoon"||meta.object==="roofRaccoon"||/raccoon/i.test(speaker))return "bubble";
    return "glass";
  }
  function dialogue(speaker,text,meta={}){
    stopVoice();if(muted)return;
    if(context&&context.state!=="running"){enable(true).then(()=>dialogue(speaker,text,meta)).catch(()=>{});return;}
    const ghost=meta.object!=="jelly"&&(speaker==="???"||speaker==="Nullo");
    chatter(speaker,text,meta.thought?"petal":voiceStyle(speaker,meta),!!meta.thought);
    if(meta.thought)return;
    if(!ghost||!levels.signalVoice||!window.speechSynthesis||!window.SpeechSynthesisUtterance||text.includes("[beep]"))return;
    // Nullo is the only speaker with spoken words: they ride on top of his
    // signal chatter. Work with any device voice, named or default.
    const spoken=String(text).replace(/\[[^\]]*\]/g," ").replace(/[\u2014\u2013]/g,", ").trim();
    if(!/\p{L}/u.test(spoken))return;
    const generation=voiceGeneration;
    try{const voices=speechSynthesis.getVoices()||[],english=voices.filter(v=>/^en[-_]/i.test(v.lang)),named=v=>/robot|synthetic|sam|daniel|david|zira|aria|google uk english/i.test(v.name);const voice=english.find(v=>v.localService&&named(v))||english.find(named)||english.find(v=>v.localService)||english[0]||null;const u=new SpeechSynthesisUtterance(spoken);if(voice)u.voice=voice;u.lang=voice?.lang||"en-US";u.rate=.86;u.pitch=.76;u.volume=Math.min(1,levels.volume*(levels.dialogueVolume??.85)*1.65);setTimeout(()=>{if(generation!==voiceGeneration)return;try{speechSynthesis.resume();speechSynthesis.speak(u);}catch{}},60);}catch{}
  }
  const contours={sarcastic:{notes:[0,5,2,7,3,-2,4,-5],rhythm:[.75,.8,1.15,.65,1.25,1.5,.7,1.3],base:440,attack:.018,tail:.78},sincere:{notes:[0,1,2,1,0,-2,-3,-5],rhythm:[1,1.2,1,1.4,1,1.2,1.4,1.6],base:395,attack:.045,tail:.94},nostalgic:{notes:[0,3,5,4,2,0,-2,-3],rhythm:[1.1,.85,1.1,1.4,1,1.2,1.3,1.5],base:415,attack:.035,tail:.9},nervous:{notes:[0,4,-2,6,-1,3,-3,1],rhythm:[.65,.75,1.45,.8,.7,1.5,.8,1.2],base:455,attack:.014,tail:.72},explanatory:{notes:[0,2,0,3,1,-1,2,-2],rhythm:[1,.9,1.1,1,1.2,.9,1.1,1.3],base:430,attack:.025,tail:.85},chatter:{notes:[0,3,-2,5,2,-3,4,0],rhythm:[1,.9,1,1,.9,1,1.1,1],base:630,attack:.02,tail:.8}};
  function quietVoice(r,text,duration,t){
    stopVoice();const generation=voiceGeneration;
    if(!audioRequested||levels.dialogueSounds===false||!levels.dialogueVolume||!levels.volume||r.stage)return;
    // An auto-opening may start before the browser finishes resuming audio.
    // Never replay a stale line after the player advances, exits or mutes.
    if(!context||muted||context.state!=="running"){
      enable(true).then(ok=>{if(ok&&generation===voiceGeneration)playQuietVoice(r,text,duration,t);}).catch(()=>{});return;
    }
    playQuietVoice(r,text,duration,t);
  }
  function playQuietVoice(r,text,duration,t){if(muted||!context||context.state!=="running"||levels.dialogueSounds===false||!levels.dialogueVolume||!levels.volume)return;const ctx=context,channel=ctx.createGain();voiceLine=channel;
    // Match ordinary dialogue peak levels using a local gain trim. Keep all
    // rehearsal note envelopes, contours, bus controls and ambience ducking.
    channel.gain.value=4.5*(r.speaker==='Fiji'?FIJI_VOICE_GAIN:1);channel.connect(dialogueBus);const keeper=r.speaker==='Little ghost',delivery=keeper?(r.delivery||(t<7?'nervous':'explanatory')):'chatter',pr=contours[delivery]||contours.explanatory,count=Math.min(64,Math.max(4,Math.ceil(text.length/6))),total=Math.max(.65,duration/1000,count*.14),now=ctx.currentTime+.035,weights=Array.from({length:count},(_,i)=>{const pos=Math.floor((i+1)*text.length/count);return pr.rhythm[i%pr.rhythm.length]*(/[.!?;:—]/.test(text.slice(Math.max(0,pos-3),pos))?1.5:1)}),sum=weights.reduce((a,b)=>a+b,0);quietDucked=true;ambienceBus.gain.cancelScheduledValues(now);ambienceBus.gain.setTargetAtTime(.24,now,.045);ambienceBus.gain.setTargetAtTime(1,now+total,.25);if(coastalDuck){coastalDuck.gain.cancelScheduledValues(now);coastalDuck.gain.setTargetAtTime(.62,now,.045);coastalDuck.gain.setTargetAtTime(1,now+total,.25);}let cursor=0;for(let i=0;i<count;i++){const space=total*weights[i]/sum,when=now+cursor,span=Math.max(.06,space*pr.tail),mix=keeper?Math.min(1,(t+cursor)/20):0,ending=i===count-1,step=pr.notes[i%pr.notes.length]+(ending?(delivery==='sarcastic'?-4:delivery==='sincere'?-2:0):0);cursor+=space;for(const [style,weight] of keeper?[['signal',1-mix],['petal',mix]]:[['chatter',1]]){if(weight<.005)continue;const osc=ctx.createOscillator(),g=ctx.createGain(),f=ctx.createBiquadFilter(),hz=pr.base*Math.pow(2,step/12)*(style==='signal'?.78:1),attack=Math.min(pr.attack,span*.25),rise=delivery==='sarcastic'?1.17:delivery==='sincere'?1.025:1.09;osc.type=style==='signal'?'sawtooth':style==='petal'?'sine':'triangle';osc.frequency.setValueAtTime(hz*.96,when);osc.frequency.linearRampToValueAtTime(hz*rise,when+span*.38);osc.frequency.exponentialRampToValueAtTime(hz*(delivery==='sarcastic'?.82:.93),when+span);f.type='lowpass';f.frequency.value=delivery==='sincere'?1050:1350;g.gain.setValueAtTime(.0001,when);g.gain.linearRampToValueAtTime(.055*weight*(delivery==='sincere'?.77:1),when+attack);g.gain.exponentialRampToValueAtTime(.0001,when+span);osc.connect(f);f.connect(g);g.connect(channel);osc.start(when);osc.stop(when+span+.02);osc.onended=()=>{osc.disconnect();f.disconnect();g.disconnect()}}}setTimeout(()=>{try{channel.disconnect()}catch{}if(voiceLine===channel)voiceLine=null},(total+.3)*1000);}
  function porcelainChime(strength=1){if(muted||!context||levels.dialogueSounds===false)return;[1174,1568,2093].forEach((hz,i)=>pip(hz,.24,i*.045,"sine",.012*strength));}
  function stopDeckBeep(){
    if(!deckBus||!context)return;
    const old=deckBus;deckBus=null;deckBootEnd=0;
    const t=context.currentTime;if(old.gain.cancelAndHoldAtTime)old.gain.cancelAndHoldAtTime(t);else old.gain.cancelScheduledValues(t);old.gain.setTargetAtTime(0,t,.065);
    setTimeout(()=>{try{old.disconnect();}catch{}},500);
  }
  function deckBeep(variant=-1){
    if(!context||muted||context.state!=="running"||levels.dialogueSounds===false||!levels.dialogueVolume)return;
    // One continuous boot sequence from the physical button through Scene IV.
    // Advancing lines does not restart the sequence or stack audio buses.
    if(variant>=0&&deckBus)return;
    stopDeckBeep();const bus=context.createGain(),t=context.currentTime;deckBus=bus;deckBootEnd=t+9.2;
    bus.connect(dialogueBus);bus.gain.setValueAtTime(.001,t);bus.gain.linearRampToValueAtTime(.78,t+.25);
    for(const [at,amp] of [[1.0,.98],[1.7,.52],[2.5,1.0],[3.3,.62],[4.1,.91],[5.0,.46],[5.9,.75],[6.8,.36],[7.5,.46],[9.0,.001]])bus.gain.linearRampToValueAtTime(amp,t+at);
    const phrases=[[370,555,740,494,880],[520,780,440,660,990],[392,587,784,523,698],[660,495,742,556,880],[440,550,825,620,740]];
    for(let cycle=0;cycle<7;cycle++){
      const notes=phrases[cycle%phrases.length],start=.06+cycle*1.18;
      notes.forEach((hz,i)=>{const offset=start+i*.145;pip(hz,.16,offset,i%3===1?"triangle":"sine",.070,bus);if(i%2===0)pip(hz*1.5,.10,offset+.04,"sine",.020,bus);});
    }
    // Leave the completed session marker until Scene IV exits, preventing late
    // dialogue lines from restarting a finished boot. Disconnect the silent bus.
    setTimeout(()=>{if(deckBus===bus&&context.currentTime>=deckBootEnd-.2)try{bus.disconnect();}catch{}},10000);
  }
  // The Jelly Ghost's bubble voice: a rounded rising bloop with its soft
  // 1.49 overtone, used as the melody of the Chromatic Echo rhythm game.
  function ghostBubble(when,hz,amp,bus,voices){
    const t=Math.max(when,context.currentTime+.005),o=context.createOscillator(),h=context.createOscillator(),hg=context.createGain(),g=context.createGain(),f=context.createBiquadFilter();
    o.type="triangle";o.frequency.setValueAtTime(hz*.82,t);o.frequency.exponentialRampToValueAtTime(hz*1.2,t+.085);o.frequency.exponentialRampToValueAtTime(hz*.94,t+.22);
    h.type="sine";h.frequency.setValueAtTime(hz*1.49,t);h.frequency.exponentialRampToValueAtTime(hz*1.78,t+.085);hg.gain.value=.26;
    f.type="lowpass";f.frequency.value=Math.min(2400,900+hz*2.1);f.Q.value=.8;
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(amp,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+.24);
    o.connect(f);h.connect(hg);hg.connect(f);f.connect(g);g.connect(bus);
    o.start(t);h.start(t);o.stop(t+.27);h.stop(t+.27);
    o.onended=()=>{try{o.disconnect();h.disconnect();hg.disconnect();f.disconnect();g.disconnect();}catch{}};
    voices.push(o,h);
  }
  const GHOST_ECHO_SONG=[[293.66,440,587.33],[329.63,440,659.25],[293.66,659.25,880],[440,587.33,659.25]];
  const GHOST_ANSWER_SONG=[[587.33,440,293.66],[659.25,440,329.63],[880,659.25,293.66],[659.25,587.33,440]];
  function echoTrack(times){
    const start=performance.now(),silent={time:()=>(performance.now()-start)/1000,stop(){},lost:()=>false};
    if(!context||muted||context.state!=="running")return silent;
    const at=context.currentTime,voices=[],bus=context.createGain();bus.connect(master);
    music.gain.setTargetAtTime(levels.music*.37,at,.15);
    // Duck the coast score so the ghost's bubble song and the latch answers stay clear.
    if(coastalDuck){coastalDuck.gain.cancelScheduledValues(at);coastalDuck.gain.setTargetAtTime(.42,at,.18);}
    const answer=times.length>1&&Math.abs(times[1]-times[0]-.9)<.05,song=answer?GHOST_ANSWER_SONG:GHOST_ECHO_SONG;
    for(const [i,time] of times.entries()){
      const hz=song[Math.floor(i/3)%song.length][i%3];
      ghostBubble(at+time,hz,.34,bus,voices);
      ghostBubble(at+time+.105,hz*1.5,.10,bus,voices);
    }
    // The recorded rail & latch motif answers in the pauses between phrases.
    const latchCue=window.TuesdayCoastal?.playLatchCue?.bind(window.TuesdayCoastal);
    if(latchCue){for(const base of [times[0]??2,times[3]??6,times[6]??10]){const cue=latchCue(at+base+1.55,bus,.95);if(cue?.src)voices.push(cue.src);}}
    return {time(){const stamp=context.getOutputTimestamp?.();return stamp?.performanceTime?stamp.contextTime+(performance.now()-stamp.performanceTime)/1000-at:context.currentTime-at-(context.outputLatency||0)},lost:()=>context.state!=="running",stop(){for(const v of voices){try{v.stop()}catch{}}try{bus.disconnect()}catch{} if(coastalDuck){const now=context.currentTime;coastalDuck.gain.cancelScheduledValues(now);coastalDuck.gain.setTargetAtTime(1,now,.25);} tune()}};
  }
  return {echoTrack,quietVoice,porcelainChime,stopVoice,dialogue,voiceStyle,carrier,enable,deckBeep,stopDeckBeep,preview(style){return chatter("???","A little higher. The intervals repeat.",style);},select(){pip(840,.065,0,"sine",.045);},
    async toggle() {
      return enable(muted);
    },
    debug() { return {scene,storm,roofRain:roofRainGain?.gain.value??0,roofCutoff:roofRainFilter?.frequency.value??0,roofTaps:roofTapGain?.gain.value??0,roofTapCutoff:roofTapFilter?.frequency.value??0,roofRainReady:!!roofRainGain,roofTapsReady:!!roofTapGain}; },
    setScene(value) { if(scene!==value){scene=value;scoreStep=0;stormClock=0;} tune(); },
    setListener(state) { if(coastal&&state&&state.room) coastal.setListener(state); },
    setStorm(value) {if(storm!==!!value)stormClock=0;storm=!!value;tune();},
    setLevels(value) { levels=value;if(!levels.signalVoice||!levels.volume)stopVoice();if(!levels.volume||levels.dialogueSounds===false||!levels.dialogueVolume)stopDeckBeep();tune(); },
    chime() {
      if (!context || muted || !levels.notifications) return;
      for (const [index, pitch] of [660, 990].entries()) {
        const tone = context.createOscillator(), gain = context.createGain();
        const t = context.currentTime + index * .09;
        tone.type = "sine"; tone.frequency.value = pitch; gain.gain.setValueAtTime(.001,t);
        gain.gain.exponentialRampToValueAtTime(.095,t+.012);
        gain.gain.exponentialRampToValueAtTime(.001,t+.66);
        tone.connect(gain); gain.connect(master); tone.start(t); tone.stop(t+.69);
        tone.onended = () => { tone.disconnect(); gain.disconnect(); };
      }
    }
  };
})();
