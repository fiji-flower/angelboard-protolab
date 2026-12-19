/* The DOM owns menus, dialogue and input. The explorer owns walk geometry,
   cameras and collision. Only plain story data goes into the memory card. */
(() => {
  "use strict";
  const E=window.TuesdayExpansion,D=window.TuesdayDisc,Memory=window.TuesdayMemory,S=window.TuesdaySound,Chart=window.TuesdayChart,Mob=window.TuesdayMobility;
  const $=id=>document.getElementById(id),frame=$("frame"),world=$("world"),panel=$("panel"),body=$("panel-body");
  let state=Memory.fresh(),card=Memory.readCard(),prefs=Memory.readPrefs(),inGame=false,explorer=null,soundOn=false,storeFailed=false;
  let deckPending=false,deckFocus=false,deckTimer=0,lineFrame=0,quietHold=0;
  let nearby=[],nearIndex=0,speech=null,section="",back=null,closingFocus=null,layer="visible",transition=null;
  let gateHintTimer=0,noteTimer=0,saveTimer=0,mapTimer=0,loadingTimer=0,loaderFrame=0,gameFrame=0,inspection=null,gameAction=null,clawHolo=null,clawDismissed=false;
  const CLAW_URL="https://fiji-flower.github.io/heaven-with-a-coin-slot/";
  const reduced=()=>prefs.motion==="still"||(prefs.motion==="system"&&matchMedia("(prefers-reduced-motion: reduce)").matches);
  function el(tag,text,cls){const n=document.createElement(tag);if(text!==null&&text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;}
  function btn(label,fn,cls="option-button"){const b=el("button",label,cls);b.type="button";b.addEventListener("click",fn);return b;}
  function p(text,cls){const n=el("p",text,cls);body.append(n);return n;}
  function actionRow(container=body){const n=el("div",null,"actions");container.append(n);return n;}
  function owns(id){return state.items.includes(id);}
  function has(id){return state.entries.includes(id);}
  function toast(text){
    const n=$("toast");n.classList.remove("friendship-toast","friendship-burst");n.textContent=text;n.hidden=false;clearTimeout(noteTimer);noteTimer=setTimeout(()=>n.hidden=true,3500);
  }
  function save(){
    clearTimeout(saveTimer);if(!inGame)return true;
    card=structuredClone(state);const ok=Memory.save(state);
    if(!ok&&!storeFailed){storeFailed=true;toast("This browser is keeping Fiji’s memory for this session.");}
    return ok;
  }
  function saveSoon(){clearTimeout(saveTimer);saveTimer=setTimeout(save,320);}
  function record(id){
    if(!id||has(id))return false;state.entries.push(id);
    if(!has("resonance")&&["gesture","photo","cabinet"].every(has)){
      state.entries.push("resonance");S.chime();toast("Resonance · The second cup. The empty stool is worth another look.");
    }
    save();updateMap();explorer?.refresh();return true;
  }
  function updateMap(){if(inGame){Chart.draw($("radar"),state,"visible",true);
      if(state.room==="quay"&&window.TuesdayCoast){const [name,sub]=TuesdayCoast.area(state.x,state.z);$("place").textContent=name;$("zone").textContent=sub;}
      else if(state.room==="coonglove"){$("place").textContent=state.z>=25.71?"Conservatory":"Coonglove & Glass";$("zone").textContent=state.z>=25.71?"Moon Pool · Glasshouse":"Atelier · Black Sand Cove";}
    }}
  function hideGateHint(){clearTimeout(gateHintTimer);$("gate-control-hint").hidden=true;}
  function moved(dryingStarted=false,oldX,oldZ){
    if(!state.gateControlHintSeen&&state.room==="quay"&&state.serviceGateUnlocked&&oldX<=2.83&&state.x>2.83&&oldZ>=-10.46&&oldZ<=-9.72){
      state.gateControlHintSeen=true;save();
      $("gate-control-hint").hidden=false;clearTimeout(gateHintTimer);gateHintTimer=setTimeout(hideGateHint,8000);
    }
    if(dryingStarted===true)save();
    if(state.firstSignalEncounterComplete&&!state.hasLeftSignalEncounterArea&&state.room==="quay"&&state.x<=2.83){state.hasLeftSignalEncounterArea=true;save();}
    shoreStep();saveSoon();if(!mapTimer)mapTimer=setTimeout(()=>{mapTimer=0;updateMap();},55);
  }
  function updatePrompt(){
    const r=$("interact-row");r.classList.toggle("deck-prompt",nearby[nearIndex]?.id==="receiver");r.hidden=!!dance||!inGame||!!speech||panel.open||!!transition||!nearby.length||!!explorer?.isRiding?.();
    $("interact").querySelector("span").textContent=nearby[nearIndex]?.id==="receiver"?(state.transmissionCaptured?"Check the recorded transmission":"SPACE · Activate illuminated control"): nearby[nearIndex]?.name||"Interact";$("cycle").hidden=nearby.length<2;
    $("cycle").title=nearby.length>1?"Next nearby interaction ("+(nearIndex+1)+"/"+nearby.length+") · Q":"";
  }
  function setNearby(list){
    nearby=list;nearIndex=0;updatePrompt();
  }
  function cycle(){if(!nearby.length)return;nearIndex=(nearIndex+1)%nearby.length;updatePrompt();}
  function syncLock(){
    const locked=!!dance||!!speech||panel.open||!!transition||deckPending;explorer?.setBlocked(locked);$("hud").hidden=!!dance||!!speech||!!transition||section==="frequency404";updatePrompt();
  }
  function ensureExplorer(){
    if(explorer)return;
    explorer=window.TuesdayExplorer.create(world,{near:setNearby,moved,ride:rideHUD,covered:()=>panel.open,film(points){const film=$("receiver-film");if(!film)return;const active=speech?.lines[0]?.[1]==="WAIT WAIT WAIT."&&speech.i<6;if(!active||!points){film.hidden=true;return;}const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]),x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,h=Math.max(...ys)-y;if(w<80||h<25){film.hidden=true;return;}film.style.left=x+"px";film.style.top=y+"px";film.style.width=w+"px";film.style.height=h+"px";film.style.clipPath="polygon("+points.map(([a,b])=>`${(a-x)/w*100}% ${(b-y)/h*100}%`).join(",")+")";film.hidden=false;},deck(point){const b=$("deck-target");const allowed=inGame&&state.room==="quay"&&state.receiverInteractionUnlocked&&!state.transmissionCaptured&&!panel.open&&!deckPending&&!transition&&state.x>12.9&&Math.hypot(state.x-15.15,state.z+5.75)<2.6&&(!speech||(speech.choices&&speech.i===speech.lines.length-1));b.hidden=!allowed||!point;if(!b.hidden){b.style.left=point.x+"px";b.style.top=point.y+"px";}},signal(){
      if(record("signal")){S.chime();toast("Warm-up signal · Sticky Ghosts Arcade");}
    },holo(info){clawAuto();clawHolo?.frame(info);}});
    world.addEventListener("pointerdown",e=>{if(!clawHolo||!clawHolo.invite())return;if(clawHolo.hit(e)){e.preventDefault();e.stopImmediatePropagation();}},true);
    explorer.preferences(prefs);
  }
  function applyPrefs(){
    frame.classList.toggle("with-crt",prefs.crt);frame.classList.toggle("classic",prefs.frame==="classic");frame.classList.toggle("still",reduced());
    frame.dataset.dialogueFont=prefs.dialogueFont;S.setLevels(prefs);explorer?.preferences(prefs);
  }
  function setting(k,v){prefs[k]=v;applyPrefs();Memory.savePrefs(prefs);}
  async function toggleSound(b){
    if(b)b.disabled=true;
    try{soundOn=await S.toggle();setting("audioEnabled",soundOn);if(b){b.textContent=soundOn?"Sound on":"Sound off";b.setAttribute("aria-pressed",String(soundOn));}}
    catch{toast("Audio output is unavailable in this browser.");}finally{if(b)b.disabled=false;}
  }
  function changeRoom(id,previous,loading=false,portalSpawn=null){
    hideGateHint();
    if(!loading){
      const target=D.rooms[id],pos=portalSpawn||target.spawn?.[previous]||target.start;
      state.room=id;[state.x,state.z,state.yaw]=pos;state.face=state.yaw;
    }
    if(id!=="quay"&&state.firstSignalEncounterComplete)state.hasLeftSignalEncounterArea=true;
    if(!state.rooms.includes(id))state.rooms.push(id);
    frame.dataset.place=id;$("place").textContent=D.rooms[id].name;$("zone").textContent=D.rooms[id].sub;
    const stormOn=E.stormActive(state);S.setScene(id);storm((id==="quay"||id==="roof"||id==="freeride")&&stormOn);S.setStorm?.(stormOn);explorer.setRoom(state);explorer.setActive(true);updateMap();
    const entry={quay:"arrival",shop:"threshold",upstairs:"upstairs",merch:"merch",roof:"roof"}[id];
    if(!loading&&record(entry))toast(id==="shop"?"Sticky Ghosts Arcade · The kettle is just coming to a boil.":D.rooms[id].name);
    save();syncLock();if(id==="coonglove")homecoming();
  }
  function start(s,fresh){
    if(panel.open)closePanel(false);
    if(prefs.audioEnabled&&!soundOn)S.enable(true).then(v=>soundOn=v).catch(()=>{});
    state=s;inGame=true;$("cover").hidden=true;$("play").hidden=false;ensureExplorer();
    changeRoom(s.room,null,true);world.focus({preventScroll:true});
    if(storeFailed)toast("Session memory only · This browser can hold Fiji’s Tuesday while this tab stays open.");
    else if(fresh)toast("Fiji steps over the loose tile by habit. The arcade’s warm-up chime is flat again.");
    else toast("Memory loaded · "+D.rooms[s.room].name);
  }
  function title(){
    hideGateHint();
    clearTimeout(deckTimer);deckPending=false;stopSpeech(false);finishActivity();save();if(panel.open)closePanel(false);
    inGame=false;Mob?.silence();explorer?.setActive(false);rideHUD(null);$("toast").hidden=true;$("play").hidden=true;$("cover").hidden=false;
    $("load-game").disabled=!card;$("new-game").focus();
  }
  function newGame(){
    if(!card){start(Memory.fresh(),true);return;}
    page("new","Memory card","Begin a new Tuesday",null);
    p("Starting again replaces Fiji’s saved position, inventory and journal on this card.");
    const row=actionRow();row.append(btn("Keep existing memory",()=>closePanel()),btn("Start new memory",()=>start(Memory.fresh(),true),"primary"));
  }
  const inspectDirections={a:[-1,0],d:[1,0],w:[0,1],s:[0,-1],arrowleft:[-1,0],arrowright:[1,0],arrowup:[0,1],arrowdown:[0,-1]};
  const inspectHeld=new Set();let inspectFrame=0,inspectLast=0;
  function stopInspectRotation(){inspectHeld.clear();if(inspectFrame)cancelAnimationFrame(inspectFrame);inspectFrame=0;inspectLast=0;}
  function rotateHeld(now){inspectFrame=0;if(!inspection||!panel.open||section!=="inspect"||!inspectHeld.size){stopInspectRotation();return;}const dt=Math.min(.15,Math.max(0,(now-inspectLast)/1000));inspectLast=now;let x=0,y=0;for(const k of inspectHeld){const v=inspectDirections[k];x+=v[0];y+=v[1];}if(x||y)inspection.change(Math.sign(x)*3.6*dt,0,Math.sign(y)*3.6*dt);inspectFrame=requestAnimationFrame(rotateHeld);}
  function beginInspectRotation(k){if(inspectHeld.has(k))return;inspectHeld.add(k);const [x,y]=inspectDirections[k];inspection.change(x*.17,0,y*.09);if(!inspectFrame){inspectLast=performance.now();inspectFrame=requestAnimationFrame(rotateHeld);}}
  function finishActivity(){stopInspectRotation();S.carrier?.(0);explorer?.receiverReady?.(false);
    if(gameFrame){cancelAnimationFrame(gameFrame);gameFrame=0;}gameAction=null;inspection=null;
  }
  function page(id,tag,titleText,onBack=null){
    if(!panel.open){closingFocus=document.activeElement;if(id==="frequency404")panel.show();else panel.showModal();}
    finishActivity();section=id;back=onBack;panel.dataset.view=id;body.replaceChildren();
    $("section-tag").textContent=tag;$("panel-heading").textContent=titleText;
    $("panel-back").setAttribute("aria-label",back?"Back":"Close panel");panel.scrollTop=0;syncLock();$("panel-back").focus({preventScroll:true});
  }
  function closePanel(restore=true){
    const wasFrequency=section==="frequency404",wasTuner=section==="tuner";finishActivity();panel.close();section="";back=null;if(wasFrequency){S.stopDeckBeep?.();explorer?.cinematic(null);explorer?.expression("social");frame.classList.remove("signal-strike","signal-buildup","signal-cinematic");explorer?.receiverPressure?.(false);}syncLock();
    if(wasTuner&&inGame&&state.room==="shop"&&state.best===3&&!state.tideVictorySeen)showTideVictory();
    if(restore){if(inGame)world.focus({preventScroll:true});else if(closingFocus?.isConnected)closingFocus.focus({preventScroll:true});}
  }
  function goBack(){if(section==="frequency404"){closePanel(false);signalBranches();return;}if(back){const fn=back;fn();}else closePanel();}
  panel.addEventListener("cancel",e=>{e.preventDefault();goBack();});
  $("panel-back").onclick=goBack;
  function typeLine(text,quiet=false){
    cancelAnimationFrame(lineFrame);lineFrame=0;const line=$("line");line.replaceChildren();line.setAttribute("aria-label",text);
    if(reduced()||text.length<3){line.textContent=text;return;}
    const reserve=el("span",text,"line-reserve"),visible=el("span","","line-typing");reserve.setAttribute("aria-hidden","true");visible.setAttribute("aria-hidden","true");line.append(reserve,visible);
    const chars=Array.from(text),duration=quiet?Math.max(550,chars.length*32):Math.min(540,Math.max(100,chars.length*8)),start=performance.now();
    function tick(now){const n=Math.min(chars.length,Math.max(1,Math.ceil((now-start)/duration*chars.length)));visible.textContent=chars.slice(0,n).join("");if(n<chars.length)lineFrame=requestAnimationFrame(tick);else{lineFrame=0;line.textContent=text;}}
    lineFrame=requestAnimationFrame(tick);
  }
  function stopSpeech(focusWorld=true){Jelly.cue="";clearTimeout(quietHold);quietHold=0;explorer?.keeperCue(false);cancelAnimationFrame(lineFrame);lineFrame=0;
    S.stopVoice?.();S.stopDeckBeep?.();$("receiver-film").hidden=true;explorer?.optical?.(false);speech=null;if(clawHolo&&clawHolo.invite()){clawHolo.close();clawDismissed=true;}frame.classList.remove("signal-cinematic");$("speech").hidden=true;if($("signal-optical"))$("signal-optical").hidden=true;explorer?.focus(null);syncLock();
    if(inGame&&focusWorld&&!panel.open&&!transition)world.focus({preventScroll:true});
  }
  function say(lines,{end=null,choices=null,object=null,quiet=false,repeat=false}={}){
    speech={lines,i:0,end,choices,object,quiet,repeat,held:false};if(!$("toast").classList.contains("friendship-toast"))$("toast").hidden=true;$("speech").hidden=false;
    explorer?.focus(object);syncLock();drawLine();
  }
  function drawLine(){
    const q=speech;if(!q)return;
    const [speaker,text,meta={}]=q.lines[q.i];if(q.object?.id==="jelly"){Jelly.cue=meta.cue||"watch";if(meta.cue==="nod"&&!cg().firstSpeechSeen){cg().firstSpeechSeen=true;save()}}$("speech").dataset.quiet=String(q.quiet);$("speech").dataset.stillpoint=String(!!meta.hold);if(q.quiet){explorer.keeperCue(q.repeat||!!meta.hold);if(meta.hint&&!state.keeperTuesdayHint){state.keeperTuesdayHint=true;save();}}$("speech").dataset.speaker=speaker==="Fiji"?"fiji":q.object?.id==="jelly"?"jelly":speaker==="???"||speaker==="Nullo"?"signal":"other";$("speech").dataset.choices=String(!!q.choices&&q.i===q.lines.length-1);$("dialogue-hint").textContent=q.choices&&q.i===q.lines.length-1?(state.receiverInteractionUnlocked&&q.object?.id==="signalGhost"&&!state.transmissionCaptured?"W / S · A / D · ↑ ↓ SELECT · ENTER · MINT BUTTON: CLICK / FOCUS + E":"W / S · A / D · ↑ ↓ SELECT · ENTER CONFIRM"):"SPACE / ENTER · CONTINUE";if(q.object?.id==="signalGhost"&&q.lines[0]?.[1]==="...hello??"){if(q.i===0)explorer.expression("focus");if(q.i===1)explorer.expression("social");if(q.i===9)explorer.expression("curious");if(q.i===13)explorer.expression("social");}if(speaker==="???"&&text==="Nullo."&&state.familiarAcknowledged&&!state.nulloNameRevealed){state.nulloNameRevealed=true;state.friendshipStage="Trusting";record("nulloName");save();milestone("N U L L O","Signal Ghost","TRUSTING");}$("speaker").textContent=speaker;typeLine(text,q.quiet&&!meta.stage);
    if(q.lines[0]?.[1]==="WAIT WAIT WAIT."){if(q.i===0){explorer.optical?.(true);sceneShot("optical");}if(q.i===6){$("receiver-film").hidden=true;sceneShot("wide");explorer.optical?.(false);}if(q.i===7)explorer.expression("excited");if(q.i===11)explorer.expression("social");}
    const optical=$("signal-optical");if(optical){optical.hidden=true;}
    const conversational=["ghost","signalGhost","raccoon","roofRaccoon","jelly"].includes(q.object?.id)&&["Fiji","Little ghost","???","Nullo"].includes(speaker);$("speech").dataset.thought=String(!conversational);
    
    if(q.quiet){if(meta.stage){S.stopVoice();if(/teacup.*chim|teacup chorus/i.test(text))S.porcelainChime?.(.6);}else if(text)S.quietVoice({...meta,speaker},text,Math.max(550,Array.from(text).length*32),explorer.keeperAge());}else S.dialogue?.(speaker,text,{thought:!conversational,object:q.object?.id,stress:speaker==="Little ghost"&&E.stormActive(state),wonder:q.lines[0]?.[1]==="WAIT WAIT WAIT."&&q.i>=7&&q.i<=10});
    if(q.lines[0]?.[1]==="Here. Listen.")S.deckBeep?.(q.i); // continue the existing boot session, never restart per line
    const row=$("responses");row.replaceChildren();
    if(q.i===q.lines.length-1&&q.choices){
      for(const [label,fn,completed] of q.choices){const button=btn(label+(completed?" ✓":""),()=>{stopSpeech(false);fn();});if(completed){button.classList.add("dialogue-completed");button.setAttribute("aria-label",label+" — explored");}row.append(button);}
    }else row.append(btn(q.i===q.lines.length-1?"Continue":"Next  ›",advance,"primary"));
    if(q.quiet&&meta.hold){q.held=true;const b=row.firstElementChild;b.disabled=true;$("dialogue-hint").textContent="";quietHold=setTimeout(()=>{if(speech===q){q.held=false;b.disabled=false;b.focus({preventScroll:true});}},meta.hold*1000);}
    else row.firstElementChild?.focus({preventScroll:true});
  }
  function advance(){
    const q=speech;if(!q||q.held)return;
    if(q.quiet&&lineFrame){cancelAnimationFrame(lineFrame);lineFrame=0;$("line").textContent=q.lines[q.i][1];S.stopVoice();return;}
    if(q.i<q.lines.length-1){q.i++;drawLine();return;}
    if(q.choices){$("responses").querySelector("button")?.click();return;}
    stopSpeech();q.end?.();
  }
  $("end-speech").onclick=()=>stopSpeech();
  function visit(id,door=false,portalSpawn=null){
    stopSpeech(false);const previous=state.room;
    const complete=()=>{
      if(!transition)return;clearTimeout(loadingTimer);cancelAnimationFrame(loaderFrame);transition=null;$("crossing").hidden=true;
      changeRoom(id,previous,false,portalSpawn);world.focus({preventScroll:true});if(id==="shop"&&quietReady()&&!state.keeperQuietOpened&&!state.keeperQuietTalked)quietConversation(D.rooms.shop.objects.find(o=>o.id==="ghost"));
    };
    transition=complete;syncLock();
    const loading=()=>{
      if(!transition)return;$("crossing-name").textContent=D.rooms[id].name;$("crossing").hidden=false;
      if(!reduced()){
        previewSurface();const G=window.Tuesday3D,root=G.group(),figure=window.TuesdayModels.object(G,root,"ghost");
        const slot=$("crossing").querySelector(".loading-ghost");slot.classList.add("model-loader");slot.replaceChildren(modelCanvas);
        modelCanvas.tabIndex=-1;modelCanvas.width=128;modelCanvas.height=115;modelRenderer.setRoot(root);
        const since=performance.now();function spin(t){if(!transition)return;figure.r[1]=.3+(t-since)*.0048;
          modelRenderer.draw([0,.38,1.7],[0,.11,0],{fov:.7,density:0});loaderFrame=requestAnimationFrame(spin);}spin(since);
      }
      loadingTimer=setTimeout(complete,reduced()?70:720);
    };
    if(door&&!reduced()){explorer.openDoor();loadingTimer=setTimeout(loading,810);}else loading();
  }
  $("skip").onclick=()=>transition?.();
  function ritual(o){
    if(!has("resonance")){
      const missing=[["gesture","The little ghost is still arranging the tea."],["photo","A photograph is clipped to the memory cabinet."],["cabinet","The memory cabinet still has a little warmth in it."]].find(([id])=>!has(id));
      say([...D.things.cup.lines,["Fiji",missing?.[1]||"Give it a moment."]],{object:o});return;
    }
    if(state.cup){say([["Fiji’s journal",D.ritual[state.cup].note]],{object:o,choices:[["Read my reflection",()=>journal(true)],["Stand up",()=>world.focus()]]});return;}
    say([["Sticky Ghosts Arcade","The ghost has set a second cup beside the first. This time it waits to see what Fiji will do."]],{object:o,
      choices:Object.entries(D.ritual).map(([id,v])=>[v.label,()=>{
        state.cup=id;save();say([["Sticky Ghosts Arcade",v.text]],{object:o,
          choices:[["Write in Fiji’s journal",()=>journal(true)],["Sit a moment longer",()=>world.focus()]]});
      }])});
  }
  let dance=null,losses=0;
  const cg=()=>state.cg001;
  function stageCG(stage){cg().stage=stage;save();explorer.refresh()}
  function jellySay(lines,end,choices){
    say(lines.map(l=>typeof l==='string'?['Fiji',l]:l),{object:{id:'jelly',x:Jelly.pos[0],z:Jelly.pos[2],y:0},end,choices});
  }
  const fj=(t,cue)=>['Fiji',t,{cue}];
  function shoreStep(){
    if(!inGame||state.room!=='quay'||speech||panel.open||transition||dance)return;
    if(state.x>=43&&!cg().approachSeen){cg().approachSeen=true;save();toast('Oh.   That looks so bizarre...')}
    if(cg().stage==='approach'&&Math.hypot(state.x-51.7,state.z-22.55)<1.5)sight();
  }
  function sight(){stageCG('sighted');jellySay([fj('Hi?','rise'),fj("Oh my god. You're cute.",'peach'),fj('Was that a good thing?','laugh'),fj("Okay. I'm taking that as a good thing.",'peach')],()=>toast('E · Greet the Jelly Ghost'))}
  function contact(){
    if(cg().dance.crystalGranted&&!cg().dance.receiptAcknowledged)return receipt();
    switch(cg().stage){
    case 'approach':return sight();
    case 'sighted':return jellySay(['Are you a ghost?','That was a stupid question. Sorry.',fj("I don't think I've met one like you before.",'tilt'),fj('Wait.','still'),fj("Okay. You're doing that on purpose.",'mirror')],()=>{stageCG('topics');topics()});
    case 'topics':return topics();
    case 'light':return toast('Meridian · Inspect the mint display beside the landing.');
    default:return invite()}
  }
  function topics(){
    const list=[
      [fj('What are you doing down here?','dive'),fj("Oh. You're collecting things?",'glass'),fj('Honestly, same.','peach')],
      [fj('Do you live around here?','shelter'),fj("That's a pretty good spot, actually.",'shelter'),"You've got an ocean view and everything."],
      [fj("Can you understand what I'm saying?",'still'),fj("...Probably should've started with that.",'mirror'),fj("Okay. You're definitely fucking with me.",'laugh')]];
    const opts=list.map((lines,i)=>[lines[0][1],()=>jellySay(lines,()=>{const set=cg().topicsSeen;if(!set.includes('ABC'[i]))set.push('ABC'[i]);save();topics()}),cg().topicsSeen.includes('ABC'[i])]);
    opts.push(['Watch the traveling light',()=>jellySay([fj('Wait. What was that?','echo'),fj('You saw that too?','echo'),fj('Ohhh.','echo'),fj('Do it again.','echo')],()=>{stageCG('light');toast('Inspect the mint Meridian display beside the landing.')})],['Leave',()=>world.focus()]);
    jellySay([['Black Sand Cove','Unknown Jelly Ghost']],null,opts)
  }
  function observe(){
    if(cg().stage==='observed')return contact();
    jellySay([['Meridian','ELECTRICAL ROUTE   /   Coastal branch\nTIMING REFERENCE   /   0.45 s · 0.90 s\nLOCAL REPORT   /   Pulse detected · Read only',{cue:'echo'}],fj("I love the Meridian... it syncs with the harmonies produced from the Tidal Harps to distribute energy production through out our city... It seems like I'm all alone now though..",'echo'),fj('Okay, wait. Are you trying to light up with the meridian? You are so cute.','echo'),fj("That's not quite the same... Yours is prettier, though.",'peach'),fj('Yeah, I said it.','laugh'),"I don't know if you're copying it or if something else is happening.","But that's really cool."],()=>{stageCG('observed');invite()})
  }
  function invite(){
    losses=0;const lines=cg().firstSpeechSeen?[]:['Do you wanna dance with me?'];
    lines.push(['???','the pleasure is mine, my lady. would you like to dance tho?',{cue:'nod'}]);
    jellySay(lines,null,[['Yes',round],['Maybe another time',resumeCG]])
  }
  function resumeCG(){
    if(cg().stage!=='observed'){world.focus();return}
    jellySay([fj('Wait a second.','glass')],()=>inspect('pinkGlass',false,()=>{
      closePanel(false);jellySay([fj('I know this glass.','glass'),fj('We used to make this color. My love, Lance, was a glass sculptor here at his shop...I used to stay here with him all the time. I haven\'t had the heart to come back since the plague hit. Happened so fast... Took everyone away from me...','glass'),fj("I can't bear this pain, lil jelly. I was out of town and I haven't heard back from anyone since last Tuesday...",'glass'),fj('So many memories. I have to take care of Chalk, the cat.','glass'),fj('It looks completely different when you do that.','glass'),fj("That's actually gorgeous.",'glass'),"Oh, you're going that way?","Okay. I'm coming."],()=>{stageCG('escort');toast('She waits beside the inlet.')})
    }))
  }
  function receipt(){inspect('meridianCrystal',false,()=>{cg().dance.receiptAcknowledged=true;save();closePanel(false);resumeCG()},true)}
  function latch(id){
    if(state.coonglove.accessUnlocked)return false;
    if(cg().stage!=='escort'||id!=='coastWest'){toast(cg().stage==='escort'?'The familiar latch is on the west side.':cg().stage==='light'||cg().stage==='observed'?'The mint display is beside the landing.':'Something is moving in the water beside the landing.');return true}
    jellySay(['Huh.','Have you been hanging out here this whole time?',fj("You've got good taste.",'peach'),"Let's see if this still works."],null,[['Open the latch',()=>jellySay(["I'm gonna go inside for a little bit.","I'll come back out, though.","Don't go too far."],()=>{state.coonglove.accessUnlocked=true;stageCG('unlocked');visit('coonglove',false,TuesdayCoast.portals.coastWest.spawn)})],['Stay outside',()=>world.focus()]]);
    return true
  }
  function homecoming(){
    if(cg().stage!=='unlocked')return;
    state.x=70.13;state.z=15.78;state.yaw=state.face=0;explorer.refresh();Jelly.arrival=performance.now();
    state.coonglove.discovered=state.coonglove.firstVisitComplete=cg().jellyEncountered=true;stageCG('complete');record('jellyVisit');
    say([['Fiji','...Okay.']],{end:()=>{milestone('ENCOUNTERED','Unknown Jelly Ghost','JELLY');const owner=state;setTimeout(()=>{if(state===owner&&inGame&&!speech&&!panel.open)toast('LOCATION DISCOVERED · Coonglove & Glass')},5600)}});
    explorer.cinematic({eye:[66.7,3.38,16.7],look:[71.2,1,18.4],fov:1.35});
  }
  function stopRound(){
    const d=dance;if(!d)return;dance=null;Jelly.dancing=false;cancelAnimationFrame(d.frame);d.audio.stop();d.box.remove();Jelly.cue='';explorer.focus(null);syncLock()
  }
  function leaveDance(){if(!dance)return;stopRound();jellySay([['Chromatic Echo','Dance paused · Your wins are safe.']],null,[['Try again',round],['Move on',resumeCG]])}
  function tapDance(){
    const d=dance;if(!d)return;const t=d.audio.time();if(t-d.last<.09||t<0||t>=16.5)return;d.last=t;
    let i=d.times.findIndex((b,i)=>!d.hit.has(i)&&Math.abs(b-t)<=.18);
    if(i<0){d.stray++;d.mark.textContent='○'}else{d.hit.add(i);d.mark.textContent='✓';Jelly.pulse=performance.now();S.select()}
  }
  function round(){
    if(dance)return;
    const stats=cg().dance,times=Jelly.beats(stats.successfulRounds===1);
    const box=el('div',null,'cg-dance'),title=el('div'),rail=el('div',null,'cg-rail'),mark=btn('◇',()=>{},'cg-tap'),info=el('div'),exit=btn('Leave · E',leaveDance);
    box.append(title,rail,mark,info,exit);frame.append(box);mark.setAttribute('aria-label','Tap on the beat');mark.onpointerdown=e=>{e.preventDefault();tapDance()};mark.onclick=e=>{if(e.detail===0)tapDance()};
    const dots=times.map(()=>{const v=el('i');rail.append(v);return v});
    const audio=S.echoTrack(times),d=dance={box,mark,audio,times,hit:new Set(),stray:0,last:-10};
    explorer.focus({id:'jelly',x:Jelly.pos[0],z:Jelly.pos[2]});Jelly.dancing=true;Jelly.cue='echo';syncLock();world.focus();
    function tick(){
      if(dance!==d)return;if(document.hidden||panel.open||audio.lost())return leaveDance();
      const t=audio.time();title.textContent='CHROMATIC ECHO   /   '+(t<1.7?'9 OF 12 · UP TO 3 STRAYS':stats.successfulRounds+' OF 2 WINS');
      info.textContent='Space or tap on ◇   ·   '+d.hit.size+'/12 hits   ·   '+d.stray+' stray';
      dots.forEach((v,i)=>{let delta=times[i]-t;v.hidden=delta<-.18||delta>1.65;v.style.left=(reduced()?10+i*7:50+delta*29)+'%';v.textContent=d.hit.has(i)?'✓':Math.abs(delta)<=.18?'◆':'○'});
      const delta=Math.min(...times.map(b=>Math.abs(t-b)));mark.style.setProperty('--r',reduced()?1:1+Math.max(0,.32-delta));mark.dataset.ready=delta<=.18;
      if(t-d.last>.22)mark.textContent=delta<=.18?'◆':'◇';
      if(t<16.5){d.frame=requestAnimationFrame(tick);return}
      stopRound();const result=Jelly.score(stats,d.hit.size,d.stray);
      if(result==='gift'){state.items.push('meridianCrystal');save();return jellySay([['???','this came out of the meridian one day... keep it...',{cue:'peach'}]],receipt)}
      save();if(result==='retry')losses++;
      const again=()=>{if(losses>=3)losses=0;round()};
      jellySay([['Chromatic Echo',(result==='retry'?'Try another phrase?':result==='one'?'One more win for a gift.':'Beautifully danced.')+'   '+d.hit.size+'/12 hits · '+d.stray+' stray']],null,[[losses>=3?'Keep dancing':'Dance again',again],['Move on',resumeCG]])
    }tick()
  }
  window.addEventListener('blur',leaveDance);document.addEventListener('visibilitychange',()=>{if(document.hidden)leaveDance()});
  window.addEventListener('keydown',e=>{if(!dance)return;e.preventDefault();e.stopImmediatePropagation();if(!e.repeat){if(e.key===' ')tapDance();else if(['escape','e'].includes(e.key.toLowerCase()))leaveDance()}},true);

  function interact(){
    if(panel.open||speech||transition||deckPending||!inGame)return;
    if(clawHolo&&clawHolo.invite()){playClaw();return;}
    const o=nearby[nearIndex];if(!o)return;
    if(Mob){
      const mount=Mob.mounts.find(m=>m.anchor===o.id);if(mount)return boardPanel(mount.id);
      if(o.id===Mob.dock.id&&Mob.available(state,o.id))return launchPier();
    }
    if(o.id==="jg"||o.id==="jgHome")return contact();
    if(o.id==="meridian")return observe();
    if((o.id==="coastWest"||o.id==="coastNorth")&&latch(o.id))return;
    const id=o.id,portal=window.TuesdayCoast?.portals[id];if(portal){visit(portal.room,false,portal.spawn);return;}const passages={stairs:"upstairs",merchDoor:"merch",exit:"quay",downstairs:"shop",roofDoor:"roof",roofExit:"upstairs",merchExit:"shop"};
    if(passages[id]){visit(passages[id]);return;}
    if(id==="door"){
      say([["Fiji",E.stormActive(state)?"Okay, back inside. It’s getting wild out here.":"There it is."]],{object:o,
        choices:[["Turn right & enter",()=>visit("shop",true)],["Keep walking",()=>world.focus()]]});return;
    }
    if(id==="ghost"){keeperConversation(o);return;}
    if(id==="keeperMemory"){const event=D.things.ghost;say(event.lines,{object:{...o,id:"ghost"},end:()=>record(event.entry)});return;}
    if(id==="serviceGate"){serviceGate(o);return;}
    if(id==="signalGhost"){signalGhost(o);return;}
    if(id==="receiver"){activateDeck();return;}
    if(id==="game"){tuner();return;}
    if(id==="cup"){ritual(o);return;}
    if(id==="tape"||id==="charm"){inspect(id,true);return;}
    const event=D.things[id];if(!event)return;
    if(id==="raccoon"){
      if(owns("token")){say([["Coastal Alley","Now it’s polishing a bottle cap. The receipt is still under one paw."]],{object:o});return;}
      say(event.lines,{object:o,choices:[["Pocket the tideglass token",()=>{
        record("raccoon");if(!owns("token"))state.items.push("token");record("token");save();S.chime();inspect("token",false,null,true);
      }],["Leave it here",()=>{record("raccoon");world.focus();}]]});return;
    }
    say(event.lines,{object:o,end:()=>{
      const before=has("resonance"),added=record(event.entry);
      if(added&&(before||!has("resonance")))toast("Journal · "+D.entries[event.entry][0]);
    }});
  }
  // Personal boards are scene objects, not purchasable inventory items.
  const rideKeys=new Set(["w","a","s","d","arrowup","arrowleft","arrowdown","arrowright","q","f","g","e","shift"," ","z","x"]);
  function rideHUD(info){
    if(!Mob||!$("mobility-hud"))return;
    const n=$("mobility-hud"),touch=$("mob-touch"),quay=state.room==="quay";
    n.hidden=!info;touch.hidden=!info;frame.classList.toggle("mob-riding",!!info);
    n.dataset.board=info?.profile.id||"";
    if(info)$("move-tip").textContent="W/S drive · A/D carve · Q thrust · F/G tricks · Shift+F halo · E latch · Z/X spin · Space hop/brace · B "+(quay?"dismount":"return");
    else if(state.room==="quay"&&state.mobility?.selected)$("move-tip").textContent="W A S D / scroll to walk · B ride on eastern coast";
    else $("move-tip").innerHTML='W A S D / scroll to walk <span>·</span> drag to look';
    if(!info){updatePrompt();return;}
    const {profile,sim:t,notice,route}=info,tele=t.telemetry,gs=t.groundSpin;
    $("mob-owner").textContent=profile.owner.toUpperCase()+" / NMF";$("mob-board").textContent=profile.name;$("mob-style").textContent=profile.style;
    $("mob-speed").textContent=Math.round(t.speed*3.6);$("mob-mode").textContent=t.reverse?"REVERSE":(tele.mode||"Hover").toUpperCase();
    const cues=[
      [t.wall||t.rail||tele.cornerReady?"Q · VAULT":"Q · THRUST",!!(t.wall||t.rail||tele.cornerReady)],
      [tele.overheadReady?"SHIFT + F · HALO READY":t.airborne?"F / G · TRICK (W/S/A/D)":"F / G · FLIP / GRAB",!!(tele.overheadReady||t.airborne)],
      [t.wall?"E · WALL LATCHED · RELEASE TO LEAVE":t.rail?"E · RAIL GRIND · RELEASE TO LEAVE":tele.wallReady||tele.railReady?"E NOW · MAGNETIC LATCH":"HOLD E · MAGNETIC LATCH",!!(t.wall||t.rail||tele.wallReady||tele.railReady)],
      [gs?(tele.spinLockReady?"SPACE · LOCK NOW":t.spinName+" · "+Math.round(gs.progress*100)+"% · "+(gs.sign<0?"← LEFT":"RIGHT →")):"Z/X "+(tele.spinReady?"READY":"GAIN SPEED")+" · "+(t.spinDirection<0?"← LEFT":"RIGHT →"),!!(gs||tele.spinReady||t.spinDirection<0)],
      [tele.landingReady?"SPACE · LAND NOW":"SPACE · HOP / LANDING BRACE",!!tele.landingReady],
      [t.reverse?"S · REVERSE ENGAGED":tele.reverseReady?"S · HOLD TO REVERSE "+Math.round((tele.reverseProgress||0)*100)+"%":tele.mode==="Polarity lock"?"W + S · POLARITY LOCK":"S · BRAKE → REVERSE",!!(t.reverse||tele.reverseReady||tele.mode==="Polarity lock")],
      [(t.driftBlend||0)>.13?(tele.counterReady?"COUNTERSTEER · OPPOSITE A/D":(tele.slidePhase||"Slide")+" · "+Math.round(Math.abs(t.slip||0)*180/Math.PI)+"°"):"SHIFT + A/D · POWERSLIDE · S + A/D · BRAKE SLIDE",!!(tele.counterReady||(t.driftBlend||0)>.13)],
      [t.buffUntil>t.time?"CLEAN TRICK · DRIVE +"+Math.round(t.buffPower*100)+"% · "+(t.buffUntil-t.time).toFixed(1)+"s":"W · PROPULSION"+(t.reverse?" · R":t.forwardSpeed<-.1?" · R COAST":""),!!(t.buffUntil>t.time||t.previous&&t.previous.w)]
    ];
    const container=$("mob-cues");if(!container.children.length)cues.forEach(()=>container.append(el("div")));
    cues.forEach(([txt,ready],i)=>{container.children[i].textContent=txt;container.children[i].classList.toggle("mob-ready",ready);});
    $("mob-reward").textContent=(notice?notice+" · ":"")+"TRICK POINTS "+t.score;
    $("mob-flow").textContent=t.flowTags.length?t.flowTags.length+" STAGE FLOW · "+t.flowTags.map(v=>v.label).join(" → "):"";
    $("mob-route-label").hidden=quay;$("mob-reset").hidden=quay;$("mob-exit").textContent=quay?"Dismount · B":"Return to atelier · B";
    if(!quay&&document.activeElement!==$("mob-route"))$("mob-route").value=route;
    updatePrompt();
  }
  function launchPier(id=state.mobility?.board){
    if(!Mob||!Mob.valid(id))return;
    if(state.mobility.board!==id)Mob.select(state,id);
    save();if(panel.open)closePanel(false);
    Mob.unlock?.(prefs);
    visit("freeride",false,Mob.pad(id,state.mobility.route));
  }
  function rideToggle(){
    if(!Mob||!inGame||transition||speech||panel.open||dance)return;
    if(state.room==="freeride"){
      const m=Mob.mounts.find(m=>m.id===state.mobility.board)||Mob.mounts[0];
      Mob.silence();visit("coonglove",false,m.approach);return;
    }
    if(explorer.isRiding?.()){
      if(explorer.endQuayRide()){save();world.focus({preventScroll:true});toast("Dismounted · "+Mob.profiles[state.mobility.board].name);}
      return;
    }
    if(state.room==="quay"&&state.mobility?.selected&&explorer.startQuayRide?.()){
      Mob.unlock?.(prefs);
      world.focus({preventScroll:true});toast(Mob.profiles[state.mobility.board].name+" · "+Mob.profiles[state.mobility.board].style);return;
    }
    if(state.room==="quay")toast(state.mobility?.selected?"Mount on the wide eastern coast, beyond the gold seam.":"Select a board at Coonglove & Glass first.");
  }
  function boardPanel(id){
    if(!Mob||!Mob.valid(id))return;
    const spec=Mob.profiles[id];page("inspect",spec.owner+"’s workstation / "+spec.style,spec.name);
    const stage=el("div",null,"item-stage mob-board-stage");previewSurface();modelCanvas.tabIndex=0;modelCanvas.setAttribute("aria-label","Inspect "+spec.name+"; drag or use arrows to turn");stage.append(modelCanvas);body.append(stage);
    const G=window.Tuesday3D,root=G.group(),pivot=G.group(root);pivot.dynamic=true;const obj=Mob.board(G,pivot,id,"high");obj.s=[.82,.82,.82];modelRenderer.setRoot(root);
    let yaw=.38,pitch=.64,zoom=1,drag=null;
    const draw=()=>{if(!stage.isConnected)return;const h=Math.round(Math.min(420,stage.clientHeight*1.35)),w=Math.max(1,Math.round(h*stage.clientWidth/Math.max(1,stage.clientHeight)));modelCanvas.height=Math.max(1,h);modelCanvas.width=w;
      pivot.r[1]=yaw;pivot.r[0]=pitch-.64;const d=4.3/zoom;modelRenderer.draw([0,d*.72,d*.78],[0,0,0],{fov:.76,density:0});};
    const change=(dy=0,dz=0,dp=0)=>{yaw+=dy;zoom=Math.max(.65,Math.min(1.6,zoom+dz));pitch+=dp;draw();};
    const reset=()=>{yaw=.38;pitch=.64;zoom=1;draw();};inspection={change,reset};
    const controls=el("div",null,"turntable-controls");body.append(controls);for(const [t,fn] of [["↶",()=>change(-.35)],["↷",()=>change(.35)],["−",()=>change(0,-.1)],["+",()=>change(0,.1)],["Reset view",reset]])controls.append(btn(t,fn));
    modelCanvas.onpointerdown=e=>{drag=[e.clientX,e.clientY];modelCanvas.setPointerCapture(e.pointerId);};
    modelCanvas.onpointermove=e=>{if(drag){change((e.clientX-drag[0])*.012,0,(e.clientY-drag[1])*.010);drag=[e.clientX,e.clientY];}};
    modelCanvas.onpointerup=modelCanvas.onlostpointercapture=()=>{drag=null;};modelCanvas.onwheel=e=>{e.preventDefault();change(0,-Math.sign(e.deltaY)*.08);};
    p(spec.description);p(spec.mount+" · Magnetic suspension / "+spec.owner,"small");
    const row=actionRow();
    row.append(btn("Select "+spec.name,()=>{Mob.select(state,id);save();closePanel();explorer.refresh();toast(spec.name+" selected. B mounts on the eastern coast.");},"primary"),btn("Ride at Freeride Pier",()=>{Mob.select(state,id);launchPier(id);}),btn("Leave on mount",()=>closePanel()));
    requestAnimationFrame(draw);
  }
  if(Mob&&$("mob-route")){
    for(const [id,name] of Mob.routes){const op=el("option",name);op.value=id;$("mob-route").append(op);}
    $("mob-route").onchange=()=>{explorer?.resetRide?.($("mob-route").value);save();world.focus({preventScroll:true});};
    $("mob-reset").onclick=()=>{explorer?.resetRide?.($("mob-route").value);save();world.focus({preventScroll:true});};
    $("mob-exit").onclick=rideToggle;
    for(const b of document.querySelectorAll("[data-ride]")){
      b.addEventListener("pointerdown",e=>{e.preventDefault();b.setPointerCapture(e.pointerId);explorer?.key(b.dataset.ride,true);});
      const release=()=>explorer?.key(b.dataset.ride,false);b.onpointerup=b.onpointercancel=b.onlostpointercapture=release;
    }
  }

  function ensureClawHolo(){
    if(!clawHolo&&window.ClawHolo){clawHolo=window.ClawHolo;clawHolo.setup({onPlay:playClaw,onDismiss:dismissClaw});}
    return clawHolo;
  }
  function clawNear(){return Math.hypot(state.x-4.15,state.z-1.25);}
  function clawAuto(){
    if(!inGame||state.room!=="shop"){clawDismissed=false;if(clawHolo&&clawHolo.invite())clawHolo.close();return;}
    const d=clawNear();
    if(d>1.6){clawDismissed=false;if(clawHolo&&clawHolo.invite())clawHolo.close();}
    if(d<1.15&&!clawDismissed&&!speech&&!transition&&!panel.open){
      const h=ensureClawHolo();if(h&&!h.invite())h.open();
    }
  }
  function playClaw(){
    clawDismissed=true;
    clawHolo?.close();
    window.open(CLAW_URL,"_blank","noopener");
    toast("Heaven with a Coin Slot · Ghost Claw opens in a new tab");
    if(inGame&&!panel.open&&!transition)world.focus({preventScroll:true});
  }
  function dismissClaw(){
    clawDismissed=true;
    clawHolo?.close();
    if(inGame&&!panel.open&&!transition)world.focus({preventScroll:true});
  }
  $("deck-target").onclick=activateDeck;$("deck-target").onfocus=()=>deckFocus=true;$("deck-target").onblur=()=>deckFocus=false;$("interact").onclick=interact;$("cycle").onclick=cycle;
  // Build 0.002 narrative. The first ghost and original Tide Tuner are untouched.
  const signalAnchor=()=>D.rooms.quay.objects.find(o=>o.id==="signalGhost");
  function storm(on){frame.classList.toggle("signal-storm",on);S.setStorm?.(on);}
  function milestone(title,name,stage){const n=$("toast");clearTimeout(noteTimer);n.classList.remove("friendship-toast","friendship-burst");void n.offsetWidth;n.classList.add("friendship-toast","friendship-burst");n.replaceChildren(el("small","NEW CONNECTION ESTABLISHED"),el("strong",title),el("span",name),el("small",stage));n.hidden=false;S.chime();noteTimer=setTimeout(()=>{n.hidden=true;n.classList.remove("friendship-toast","friendship-burst");},5500);}
  function showTideVictory(){
    if(state.tideVictorySeen)return;state.tideVictorySeen=true;save();explorer.tideVictory();S.chime();
    toast("Tide Tuner · 3/3 · Ascending resonance");
  }
  const Q=window.TuesdayQuietAfter;
  function quietReady(){return state.weatherCleared&&state.firstSignalEncounterComplete;}
  function quietConversation(o){
    if(state.keeperQuietTalked){say(Q.repeat,{object:o,quiet:true,repeat:true});return;}
    if(state.keeperQuietOpened){quietHub(o);return;}
    explorer.keeperStart();say(Q.opening,{object:o,quiet:true,end:()=>{state.keeperQuietOpened=true;save();quietHub(o);}});
  }
  function quietHub(o){
    const labels=["Were you worried about me?","Have you ever met the ghost back there?","Do you think he'd like it in here?"];
    say([["Fiji","",{stage:true}]],{object:o,quiet:true,choices:[...labels.map((label,i)=>[label,()=>{const key=String(i+1);say(Q[key].filter(r=>!r[2].hint||!state.keeperTuesdayHint),{object:o,quiet:true,end:()=>{if(!state.keeperTopicsHeard.includes(i))state.keeperTopicsHeard.push(i);if(key==="2")state.keeperAcousticsHeard=true;save();quietHub(o);}});},state.keeperTopicsHeard.includes(i)]),["Leave",()=>say(state.nulloNameRevealed?Q.known:Q.closing,{object:o,quiet:true,end:()=>{state.keeperQuietTalked=true;state.keeperQuietOpened=true;record("quietAfter");if(state.keeperAcousticsHeard)record("ghostAcoustics");save();explorer.refresh();}})]]});
  }
  function keeperConversation(o){
    if(quietReady()){quietConversation(o);return;}
    if(!E.keeperIntroduced(state)&&!owns("serviceKey")&&!state.serviceGateUnlocked){
      const event=D.things.ghost,stormIntro=E.stormActive(state);
      const introduction=stormIntro?[
        ["Little ghost","Something paranormal is happening out there."],
        ["Fiji","...Aren't YOU paranormal?"],
        ["Little ghost","Well, yes. But this is different. I don't understand it either."],
        ["Fiji","Pahaha. Okay, what happened?"]
      ]:event.lines;
      say([...introduction,["Little ghost","There’s someone outside again."],["Fiji","Someone?"],["Little ghost","They make the lights flicker. Usually around this time."],["Fiji","Oh god. What are they doing back there?"],["Little ghost","I have a spare key for the service gate."]],{object:o,end:()=>{
        state.keeperHintHeard=true;if(stormIntro)state.keeperStormIntro=true;else record(event.entry);save();explorer.refresh();
        if(E.keyReady(state))explorer.refresh();
      }});return;
    }
    if(E.keyReady(state)&&!owns("serviceKey")&&!state.serviceGateUnlocked){keeperKey(o);return;}
    if(!owns("serviceKey")&&!state.serviceGateUnlocked){say([["Little ghost","I am keeping the spare key safe."],["Fiji","Okay. I'll be back."]],{object:o});return;}
    if(!state.weatherCleared){say([["Little ghost","Is the key working okay? Did you figure out what the noise back there is? I'm scared out of my pants."]],{object:o});return;}
    const event=D.things.ghost;say(event.lines,{object:o,end:()=>record(event.entry)});
  }
  function keeperKey(o){say([["Little ghost","The lights are flickering again. I do not like that sound."],["Fiji","Oh my god. Is that what's happening outside?"],["Little ghost","Here. The spare key for the service gate."],["Fiji","Thank you!! I'll go see what's going on."]],{object:o,end:()=>{if(owns("serviceKey"))return;state.items.push("serviceKey");record("serviceKey");save();explorer.refresh();S.chime();inspect("serviceKey",false,null,true);}});}
  function serviceGate(o){if(state.serviceGateUnlocked){toast("Service gate · Open");return;}if(!owns("serviceKey")){say([["Fiji","I swear there used to be a shortcut through here..."]],{object:o});return;}say([["Fiji","Oh! This must be the gate. The latch sticks unless you lift it a little."]],{object:o,choices:[["Unlock the gate",()=>{state.serviceGateUnlocked=true;record("gate");save();explorer.refresh();storm(E.stormActive(state));toast("Service gate unlocked");}],["Not now",()=>world.focus()]]});}
  function sceneShot(kind){
    const fx=state.x,fz=state.z,midX=(fx+14.45+13.94+15.15)/4,midZ=(fz-5.10-8.10-5.75)/4;
    const shots={talk:{eye:[19.8,3.25,-6.75],look:[midX,.55,midZ],fov:1.02},deck:{eye:[17.0,2.15,-7.05],look:[15.15,.94,-5.75],fov:.83},invite:{eye:[15.15,1.57,-6.71],look:[15.15,.81,-5.78],fov:.76,hideActor:true},wide:{eye:[20.1,3.45,-6.75],look:[midX,.40,midZ],fov:1.04},optical:{eye:[15.15,1.025,-6.69],look:[15.15,.91,-6.025],fov:.55},name:{eye:[17.0,2.1,-7.7],look:[14.45,1.35,-5.10],fov:.83}};const shot=shots[kind];if(shot&&kind!=="deck"&&world.clientWidth/world.clientHeight<1.25)shot.fov=Math.min(1.35,shot.fov+.23);explorer.cinematic(shot||null);frame.classList.add("signal-cinematic");
  }
  function signalSay(lines,opts={},expression="social",shot="talk"){say(lines,{...opts,object:signalAnchor()});explorer.expression(expression);sceneShot(lines[0]?.[1]==="WAIT WAIT WAIT."?"optical":shot);}
  function signalGhost(o){if(state.nulloNameRevealed){signalSay([["Nullo","Oh. Hello."]],{choices:branchChoices(true)});return;}
    if(state.firstSignalEncounterComplete){if(!state.hasLeftSignalEncounterArea){signalSay([["???","I will save anything unusual that I find."]],{choices:branchChoices(false)});return;}if(!state.familiarAcknowledged){signalSay([["???","Oh. You have returned."],["Fiji","Helloooo. It's so nice back here now."],["???","Yes. I can hear the receiver again."],["Fiji","Pahaha. Yeah, I bet."]],{end:()=>{state.familiarAcknowledged=true;state.friendshipStage="Familiar";record("familiar");save();milestone("FAMILIAR","Unknown Signal Ghost","RELATIONSHIP UPDATED");nameReveal();}},"recognition");}else nameReveal();return;}
    storm(E.stormActive(state));
    if(state.transmissionCaptured){discovery();return;}
    if(state.signalIntroduced){if(state.receiverExamined)signalBranches();else receiverIntro();return;}
    signalSay([["Fiji", "...hello??"], ["???", "...tch... [beep]..."], ["Fiji", "Oh my god. Look at you."], ["???", "One moment. I almost have it."], ["Fiji", "Have what?"], ["???", "I don't know yet."], ["Fiji", "LMAO. Okay, fair enough."], ["Fiji", "Wait, did you make that yourself?"], ["???", "Most of it. The other parts were abandoned."], ["Fiji", "That's so sick. I've literally been wanting to make one of these."], ["???", "It is not sick. I fixed that yesterday."], ["Fiji", "Pahaha. No, I mean it's beautiful."], ["???", "...oh."], ["???", "Would you like to see what I found?"]],{end:()=>{state.signalIntroduced=true;save();receiverIntro();}},"focus");
  }
  function receiverIntro(){signalSay([["Fiji", "Oooooh, wait. Can I look at it?"], ["???", "Carefully. The bottom is held together with tape."], ["Fiji", "That's okay. So is half the stuff I own."]],{end:()=>inspect("receiver",false,receiverAfter)},"social","deck");}
  function receiverAfter(){if(panel.open)closePanel(false);signalSay([["Fiji", "Wait, what are you actually trying to pick up? Radio stations? Other people's conversations? Alien television?"], ["???", "The third one."], ["Fiji", "...shut up."], ["???", "Would you prefer that I communicate through the terminal?"], ["Fiji", "NO, no, no. Sorry. I mean that's amazing. Do you actually think there's something out there?"], ["???", "There is something everywhere. The difficult part is listening."], ["Fiji", "...okay. I really like that."]],{end:()=>{state.receiverExamined=true;save();signalBranches();}});}
  const branchText=[[["???", "You want to learn?"], ["Fiji", "Yeah! I don't want to just press buttons and pretend I understand what I'm doing."], ["???", "Good. Most people stop asking questions when something starts working."], ["Fiji", "That's usually when I start asking MORE questions."]], [["???", "When the background interference becomes quieter."], ["Fiji", "Aw. Do you like being out here by yourself?"], ["???", "Usually. Although sometimes I find something beautiful and there is nobody to show."], ["Fiji", "Well... you can show me."]], [["???", "A transmission containing seventeen minutes of liquid moving through a container."], ["Fiji", "...what?"], ["???", "Followed by applause."], ["Fiji", "Okay, now I NEED to know what was happening."]], [["???", "I haven't decided."], ["Fiji", "Wait, you get to choose your own name?"], ["???", "Who else would choose it?"], ["Fiji", "I love that, actually. Let me know when you find one you like."]]];
  const branchLabels=["Can you teach me how it works?","Do you come out here every night?","Have you ever heard anything really weird?","What should I call you?"];
  function branchChoices(named=false){return [...branchLabels.map((label,i)=>[label+(state.signalBranchesHeard.includes(i)?" ✓":""),()=>{const lines=[["Fiji",label],...branchText[i].map(([who,text])=>[named&&who==="???"?"Nullo":who,text])];signalSay(lines,{end:()=>{if(!state.signalBranchesHeard.includes(i))state.signalBranchesHeard.push(i);const newlyLit=i===0&&!state.receiverInteractionUnlocked;if(i===0)state.receiverInteractionUnlocked=true;save();explorer.refresh();signalBranches(named,newlyLit);if(newlyLit)S.chime();}},i===0?"curious":"social");}]).filter((_,i)=>!named||i!==3),["See you in a bit",()=>world.focus()]];}
  function signalBranches(named=state.nulloNameRevealed,deckReveal=false){const ready=state.receiverInteractionUnlocked&&!state.transmissionCaptured;signalSay([["Fiji","What should I ask?"]],{choices:branchChoices(named)},ready?"focus":"social",ready?"invite":"talk");}
  function activateDeck(){if(!inGame||deckPending||panel.open||transition||!state.receiverInteractionUnlocked||!state.serviceGateUnlocked||state.room!=="quay"||state.x<12.9)return;if(speech&&!(speech.choices&&speech.i===speech.lines.length-1))return;if(state.transmissionCaptured){if(!state.firstSignalEncounterComplete)discovery();else toast("Recording preserved · The Other Side of Ordinary");return;}stopSpeech(false);deckPending=true;explorer.setBlocked(true);sceneShot("invite");explorer.pressReceiver?.();S.deckBeep?.();deckTimer=setTimeout(()=>{deckPending=false;if(!inGame||state.room!=="quay"){syncLock();return;}if(state.receiverIntroPlayed)frequency404();else signalSay([["???", "Here. Listen."], ["Fiji", "It sounds almost like music."], ["???", "The intervals repeat."], ["Fiji", "Can I try tuning it?"], ["???", "Yes. Move slowly."], ["???", "If you increase the gain too much, we may become part of the experiment."]],{end:()=>{state.receiverIntroPlayed=true;save();frequency404();}},"focus","deck");},reduced()?100:550);}
  function frequency404(){if(state.firstSignalEncounterComplete){toast("Recording preserved · The Other Side of Ordinary");return;}if(state.transmissionCaptured){discovery();return;}if(!state.receiverInteractionUnlocked)return;
    explorer.expression("focus");sceneShot("wide");page("frequency404","SALVAGE DECK 002 / SIGNAL RESEARCH","Frequency 404");
    const display=el("div",null,"f404-display"),wave=el("div",null,"f404-wave"),readout=el("strong","136.8 MHz"),status=el("p","Ordinary interference","accent");const field=el("div",null,"f404-field");field.append(el("i"),el("i"),el("i"),el("i"),el("i"),wave);display.append(readout,field,status);body.append(display);
    const controls=el("div",null,"f404-controls"),freq=el("input"),gain=el("input");body.append(controls);for(const [control,label,min,max,step,value] of [[freq,"Frequency (MHz)",130,155,.1,state.receiverFrequency],[gain,"Gain (%)",0,100,1,state.receiverGain]]){control.type="range";control.min=min;control.max=max;control.step=step;control.value=value;control.setAttribute("aria-label",label);const row=el("label",label,"f404-control");row.append(control);controls.append(row);}
    const reaction=el("p","","f404-reaction");reaction.setAttribute("aria-live","polite");body.append(reaction);const actions=actionRow();
    const lock=btn("Record transmission",()=>{if(lock.disabled||stable<3)return;state.transmissionCaptured=true;state.weatherCleared=true;state.weatherClearedAt=Date.now();storm(false);save();closePanel(false);discovery();},"primary");lock.classList.add("capture-action");lock.disabled=true;actions.append(lock,btn("Reset tuning",()=>{freq.value=136.8;gain.value=32;stable=over=0;lock.disabled=true;explorer.receiverReady(false);state.receiverFrequency=136.8;state.receiverGain=32;save();}),btn("Return to conversation",goBack));let stable=0,over=0,last=performance.now(),eventUntil=0,previousBand="",lastReaction=-Infinity,priorFreq=+freq.value,rapid=0,priorGood=false;
    function react(text,now,urgent=false){if(now-lastReaction<(urgent?1700:5500))return;reaction.textContent="???  ·  "+text;lastReaction=now;}
    function tick(now){if(section!=="frequency404"||!panel.open)return;const dt=Math.min(.12,(now-last)/1000);last=now;const f=+freq.value,g=+gain.value,d=Math.abs(f-143.7),good=d<=.300001&&g>=35&&g<=70;stable=good&&now>=eventUntil?Math.min(3,stable+dt):0;over=d<=4.2&&g>72&&!state.lightningEventPlayed?over+dt:0;
      const band=d<=.3?"close":d<=1?"pattern":d<=2.8?"detected":"noise";S.carrier?.(d<=2.8?Math.max(0,1-d/3)*Math.min(1,g/45):0,f);if(band!==previousBand){if(now>=eventUntil&&band!=="noise"&&previousBand==="noise")explorer.expression("curious");if(band==="noise"&&previousBand&&previousBand!=="noise")react("It is alright. We know more about where to look now.",now);else if(band==="detected"&&previousBand==="pattern")react("Interesting. We may have been listening to a reflection.",now);previousBand=band;}
      if(f!==priorFreq){rapid+=Math.abs(f-priorFreq);priorFreq=f;}rapid=Math.max(0,rapid-dt*1.8);if(rapid>9){react("You have just visited twelve frequencies. Did you intend to listen to any of them?",now);rapid=0;}
      explorer.receiverPressure?.(over>0);if(over>0){frame.classList.add("signal-buildup");react("...you are amplifying the problem.",now,true);}else frame.classList.remove("signal-buildup");
      if(over>=.8&&!state.lightningEventPlayed){state.lightningEventPlayed=true;save();eventUntil=now+3300;stable=0;explorer.expression("startle");explorer.discharge?.();explorer.receiverPressure?.(false);S.chime();frame.classList.remove("signal-buildup");frame.classList.add("signal-strike");setTimeout(()=>frame.classList.remove("signal-strike"),2800);}
      if(now>=eventUntil&&eventUntil){eventUntil=0;explorer.expression("focus");}
      if(good&&!priorGood)react("...!",now,true);else if(!good&&band==="noise"&&now-lastReaction>10000&&f<140)react("A little higher...",now);priorGood=good;
      const quality=Math.round(Math.max(0,Math.min(100,100-d*10-Math.abs(g-53)*.81-(g>72?35:0))));readout.textContent=f.toFixed(1)+" MHz · GAIN "+g+"% · QUALITY "+quality+"%";wave.style.setProperty("--quality",String(Math.max(.12,quality/100)));display.dataset.band=band;status.textContent=now<eventUntil?"Direct discharge · recoverable":good?"Stable carrier · "+stable.toFixed(1)+" / 3 s":g>72&&d<=4.2&&!state.lightningEventPlayed?"Contact pressure · reduce gain":d<=1?"Repeating pattern · refine tuning":d<=2.8?"Anomalous carrier detected":"Ordinary interference";lock.disabled=stable<3||now<eventUntil;explorer.receiverReady(!lock.disabled);gameFrame=requestAnimationFrame(tick);}
    for(const c of [freq,gain])c.addEventListener("input",()=>{state.receiverFrequency=+freq.value;state.receiverGain=+gain.value;saveSoon();});gameFrame=requestAnimationFrame(tick);
  }
  function discovery(){state.weatherCleared=true;storm(false);save();signalSay([["Fiji", "WAIT WAIT WAIT."], ["???", "I see it."], ["Fiji", "Are those moons??"], ["???", "Possibly."], ["Fiji", "Oh my god. Is that someone's HOUSE?"], ["???", "Possibly."], ["Fiji", "...you're being really calm about this."], ["???", "I am experiencing a significant amount of excitement."], ["Fiji", "Aaaaaaaw. Look at your little halo."], ["Fiji", "Okay, but imagine if that's actually somebody's house somewhere. And they're just having a completely normal day. They have no idea we're sitting here looking at it."], ["???", "They might be looking at us."], ["Fiji", "...I don't know why, but that makes me really happy."], ["???", "Oh."], ["Fiji", "NOOOOO. Come back!"], ["???", "I recorded it."], ["Fiji", "You beautiful little genius."]],{end:()=>{signalSay([["Fiji", "Hey, you're always welcome to come hang out inside, you know. You don't have to sit next to a dumpster all night."], ["???", "The dumpster provides excellent wind protection."], ["Fiji", "Pahaha. I mean, fair enough."], ["???", "And the equipment is difficult to move."], ["Fiji", "Well, maybe we can figure something out eventually. We could make you a little setup in there."], ["???", "With access to the antenna?"], ["Fiji", "We'll figure it out."], ["???", "...I would like that."], ["Fiji", "Cool. I'll come visit you again."], ["???", "I will save anything unusual that I find."]],{end:()=>{state.firstSignalEncounterComplete=true;state.weatherCleared=true;state.friendshipStage="Encountered";storm(false);record("signalDiscovery");save();milestone("FRIENDSHIP UNLOCKED","Unknown Signal Ghost","ENCOUNTERED");}});}},"social","wide");}
  function nameReveal(){signalSay([["???","I have decided."],["Fiji","On what??"],["???","My name."],["Fiji","OH. Oh my god okay. What is it?"],["???","Nullo."],["Fiji","Nullo. Aww. I love it."],["Nullo","Good. I have already labeled my equipment."],["Fiji","LMAOOO. Okay, so it's official then."],["Fiji","Wait. Does it still say ‘property of: me’ on the back?"],["Nullo","Yes. That is still accurate."],["Fiji","Pahahahaha. I love you."]],{end:()=>{explorer.refresh();}},"social","name");}
  function manual(from=null){
    page("manual","Disc booklet","Instruction Manual",from);
    p("Fiji is on her way along the coast. Walk at her pace, drop in at the arcade, or spend the evening by the water.");
    const controls=[
      ["W / S · ↑ / ↓ · scroll","Walk forward or backward"],["A / D · ← / →","Step sideways"],["Drag the scene","Orbit the camera around Fiji"],
      ["[ / ] · R","Orbit by keyboard · recenter behind Fiji"],["E / Enter · Q","Interact · cycle through nearby objects"],
      ["I · J · M","Inventory · journal · four-layer field map"],["W / S · A / D · ↑ / ↓","Select dialogue choices; Enter confirms"],["Esc","Leave dialogue, go back or pause"],
      ["Inspect an item","Drag or use WASD / arrow keys to rotate. Use + / −, wheel or zoom buttons. Press R to reset."]
    ];
    controls.forEach(([key,label])=>{const row=el("div",null,"row");row.append(el("span",key),el("span",label));body.append(row);});
    p("On touchscreens, hold the directional buttons to walk and drag the world to look around. Touch the nearby action to use it.","muted");
    p("The memory card records your position, items and journal in this browser. You can also save from the pause menu.","small");
    if(Mob){p("Hoverboards · Select Moonmilk or Thornscript at the two Coonglove & Glass workstations. B mounts or dismounts on the wide eastern coast; in the Freeride Pier, B returns to the atelier. Access the pier from either board or the launch sign by the cove, and pick a practice route or press R to restart it in the corner panel. W propels; release W to coast; S brakes, then reverses after a stop; W+S locks polarity without reverse; A/D carve. F flips and G grabs: hold a direction for W front / nose, S back / tail, A heel / left rail, D 360 shuvit / right rail, or no direction for Kickflip / Indy. Shift+F spins the halo overhead. Q gives a hop, vertical thrust, timed corner boost or a wall/rail vault; hold Q for a stronger jump. E is the magnetic latch: hold E for a wall ride or rail grind, and release E to leave. Shift+A/D powerslides; S+A/D brake slides; steer opposite when the countersteer cue lights. Tap or hold A for left and D for right before Z (180°) or X (360°); the last press wins, a new ride starts RIGHT, and Space at LOCK NOW earns a perfect spin. Space also hops and braces a landing at LAND NOW. On touch screens use the arrow pad to move and the 13-button ride pad for A, W, S, D, F, G, Hop, Q, Halo, Slide, E, Z and X.","small");}
  }
  function archives(from=null){
    page("archive","Disc booklet","World Archive",from);const grid=el("div",null,"cards");body.append(grid);
    for(const [status,t,b] of D.archive){const c=el("article",null,"tile");c.append(el("small",status),el("h3",t),el("p",b));grid.append(c);}
  }
  function pause(){
    if(!inGame)return;page("pause","Memory card / Disc 01","Tuesday, paused");
    p("Fiji · "+D.rooms[state.room].name+" · "+state.credits+" credits","muted");
    if(storeFailed)p("This browser can keep the memory card for the current tab session.","small");
    const list=el("div",null,"stack");body.append(list);
    const actions=[["Resume",()=>closePanel()],["Save Memory",()=>{const ok=save();toast(ok?"Memory written · "+D.rooms[state.room].name:"Memory held for this session.");closePanel();}],
      ["Instruction Manual",()=>manual(pause)],["Settings",()=>settings(pause)],["World Archive",()=>archives(pause)],["Return to title",title]];
    for(const [label,fn] of actions)list.append(btn(label,fn));
  }
  function settings(from=null){
    page("settings","Disc preferences","Settings",from);
    function line(text,input){const row=el("div",null,"row"),label=el("label",text);label.htmlFor=input.id;row.append(label,input);body.append(row);}
    function select(k,label,choices){const control=el("select");control.id="opt-"+k;for(const [v,t] of choices){const op=el("option",t);op.value=v;control.append(op);}
      control.value=String(prefs[k]);control.onchange=()=>setting(k,k==="resolution"?Number(control.value):control.value);line(label,control);}
    function range(k,label,min,max,step){const input=el("input");input.type="range";input.id="opt-"+k;input.min=min;input.max=max;input.step=step;input.value=prefs[k];input.oninput=()=>setting(k,Number(input.value));line(label,input);}
    function toggle(k,label){const b=btn(prefs[k]?"On":"Off",()=>{setting(k,!prefs[k]);b.textContent=prefs[k]?"On":"Off";b.setAttribute("aria-pressed",String(prefs[k]));});b.id="opt-"+k;b.setAttribute("aria-pressed",String(prefs[k]));line(label,b);}
    const audio=btn(soundOn?"Sound on":"Sound off",()=>toggleSound(audio));audio.id="opt-sound";audio.setAttribute("aria-pressed",String(soundOn));line("Audio output",audio);
    range("volume","Master volume",0,1,.05);range("music","Music / tape",0,1,.05);range("environment","Ambient sound",0,1,.05);toggle("notifications","Notification chime");toggle("dialogueSounds","Dialogue sounds");range("dialogueVolume","Dialogue volume",0,1,.05);toggle("signalVoice","Signal ghost voice (device speech)");
    toggle("characterVoices","Individual character & emotion voices");
    select("dialogueStyle","Dialogue sound texture / audition",[["glitch","01 · Soft computer glitch"],["petal","02 · Petal chimes"],["chatter","03 · Tiny creature chatter"],["signal","04 · Signal syllables"],["bubble","05 · Bubble clicks"],["glass","06 · Glass echoes"]]);
    p("Individual voices use character and mood. Turn that option off to use the selected texture for every line.","small");
    const audioStatus=el("p","Preview plays the selected texture through your device.","small");audioStatus.setAttribute("role","status");audioStatus.id="audio-preview-status";
    const preview=btn("Preview dialogue sound",async()=>{preview.disabled=true;try{
      if(!prefs.dialogueSounds){audioStatus.textContent="Dialogue sounds are off. Switch them on above.";return;}
      if(!prefs.volume||!prefs.dialogueVolume){audioStatus.textContent="Master or dialogue volume is zero. Raise both sliders.";return;}
      soundOn=await S.enable(true);setting("audioEnabled",true);audio.textContent="Sound on";audio.setAttribute("aria-pressed","true");
      const played=S.preview(prefs.dialogueStyle);audioStatus.textContent=played?"Preview sent to audio output. Check browser tab mute and device volume if silent.":"No preview generated. Check audio settings.";
    }catch{audioStatus.textContent="Audio could not start. Check browser sound permissions and try again.";}finally{preview.disabled=false;}});body.append(preview,audioStatus);
    select("resolution","Render resolution",[[320,"320 lines"],[480,"480 lines"],[720,"720 lines"]]);select("frame","Display frame",[["wide","Fit window"],["classic","Classic 4:3"]]);
    select("dialogueFont","Dialogue typography",[["cyber","Cybercore / geometric"],["terminal","Terminal / monospace"],["original","Original / humanist"]]);toggle("crt","CRT scanlines");select("motion","Motion",[["system","Follow device"],["still","Reduced"],["full","Full"]]);range("sensitivity","Camera sensitivity",.35,2,.05);
    if(explorer)p("Renderer · "+explorer.renderer,"small");
  }
  function journal(reflect=false){
    page("journal","Fiji’s field notes","Tuesday journal");
    if(has("resonance")){
      const question=el("h3","If something inherits your memories, does a part of you continue to exist within it?","section-title");body.append(question);
      if(state.cup)p(D.ritual[state.cup].note,"muted");
      const list=el("div",null,"stack");body.append(list);
      for(const [id,label] of Object.entries(D.readings)){
        const item=btn(label,()=>{state.reading=id;save();for(const n of list.children)n.setAttribute("aria-pressed",String(n===item));});
        item.setAttribute("aria-pressed",String(state.reading===id));list.append(item);
      }
    }
    const lab=el("label","Fiji’s own words","block");lab.htmlFor="reflection";const input=el("textarea");input.id="reflection";input.maxLength=1600;input.placeholder="Something worth remembering…";input.value=state.note;
    input.oninput=()=>{state.note=input.value;saveSoon();};input.onchange=save;body.append(lab,input);
    body.append(el("h3","Observations · "+state.entries.length,"section-title"));
    const list=el("div",null,"cards");body.append(list);
    for(const id of [...state.entries].reverse()){const entry=D.entries[id];if(!entry)continue;const tile=el("article",null,"tile");tile.append(el("h3",entry[0]),el("p",entry[1]));if(id==="signalDiscovery"){const note=tile.querySelector("p");note.before(el("small","FIJI’S PERSONAL NOTE"));tile.insertBefore(el("p","A repeating signal was detected. An incomplete visual frame was recovered. Its origin is unknown."),note.previousSibling);tile.insertBefore(el("small","CONFIRMED OBSERVATIONS"),tile.children[1]);const img=el("img",null,"full-photo");img.src="assets/ui/signal-discovery.svg";img.alt="Unverified optical reconstruction";tile.append(img);}list.append(tile);}
    if(reflect)panel.scrollTop=0;
  }
  function map(){
    page("map","Fiji’s field notes","Field map");
    const tabs=el("div",null,"map-tabs");body.append(tabs);
    for(const [id,[name]] of Object.entries(Chart.layers)){
      const b=btn(name,()=>{layer=id;map();});b.setAttribute("aria-pressed",String(layer===id));tabs.append(b);
    }
    p(Chart.layers[layer][1],"muted");const top=el("div",null,"map-top");top.append(el("span",D.rooms[state.room].name),el("span","N ↑"));body.append(top);
    const cv=el("canvas",null,"map-canvas");cv.width=580;cv.height=235;cv.setAttribute("aria-label",D.rooms[state.room].name+" floor plan. The amber arrow marks Fiji and her viewing direction.");body.append(cv);Chart.draw(cv,state,layer);
    const list=el("ul",null,"map-key");const pins=Chart.known(state,layer),local=pins.filter(i=>i[1]===state.room);
    list.append(el("li","Fiji · "+D.rooms[state.room].name));local.forEach((pin,i)=>list.append(el("li",(i+1)+". "+pin[4])));body.append(list);
    const other=pins.filter(i=>i[1]!==state.room);if(other.length)p("Recorded elsewhere · "+other.map(i=>i[4]).join(" / "),"small");
    if(!local.length&&layer!=="visible")p("No trace recorded on this layer here yet.","small");
    p("Visited this Tuesday · "+state.rooms.map(id=>D.rooms[id].name).join(" / "),"small");
  }
  const icons={token:"assets/ui/token.webp",keepsake:"assets/ui/counter.webp",tape:"assets/ui/tape.webp",charm:"assets/ui/charm.webp"};
  function inventory(){
    page("inventory","Fiji’s pocket","Inventory");p(state.items.length+" items   /   "+state.credits+" credits","accent");
    const grid=el("div",null,"gallery");body.append(grid);
    for(const id of state.items){
      const b=btn("",()=>inspect(id,false,inventory));
      const img=el("img");img.src=id==="meridianCrystal"?"assets/ui/meridian-crystal.svg":icons[id]||"assets/ui/service-key.svg";img.alt="";b.append(img);
      b.append(el("strong",D.items[id].name));grid.append(b);
    }
  }
  let modelCanvas=null,modelRenderer=null;
  function previewSurface(){
    if(!modelCanvas){modelCanvas=el("canvas");modelRenderer=window.Tuesday3D.renderer(modelCanvas);}
  }
  function inspect(id,forSale=false,returnTo=null,received=false){
    const item=id==="pinkGlass"?Jelly.fragment:D.items[id];page("inspect",item.kind,item.name,returnTo);
    if(id==="keepsake"){
      const img=el("img",null,"full-photo");img.src="assets/ui/counter.webp";img.alt="Fiji, Lance and the rainbow raccoon at the counter of Coonglove & Glass.";
      body.append(img);p(item.detail);return;
    }
    if(received){
      const notice=el("div",null,"item-received");notice.setAttribute("role","status");notice.append(el("small",id==="serviceKey"?"KEY ITEM / ADDED TO INVENTORY":"FOUND OBJECT / ADDED TO INVENTORY"),el("strong","ITEM RECEIVED"),el("span",item.name));body.append(notice);
    }
    const stage=el("div",null,"item-stage");
    previewSurface();modelCanvas.tabIndex=0;
    modelCanvas.setAttribute("aria-label","3D "+item.name+". Drag to turn, or use WASD / arrow keys.");
    stage.append(modelCanvas);body.append(stage);
    const G=window.Tuesday3D,root=G.group(),cy=id==="charm"?.16:id==="tape"?.13:0;
    const pivot=G.group(root,0,cy,0);pivot.dynamic=true;const obj=window.TuesdayModels.object(G,pivot,id);obj.p[1]=-cy;
    const props={yaw:.26,pitch:.22,zoom:1};modelRenderer.setRoot(root);
    const controls=el("div",null,"turntable-controls");body.append(controls);
    const meter=el("span",null,"small");meter.setAttribute("aria-live","off");
    const draw=()=>{
      if(!stage.isConnected)return;const w=Math.max(1,stage.clientWidth),h=Math.max(1,stage.clientHeight);
      const height=Math.round(Math.min(420,h*1.3)),width=Math.round(height*w/h);if(modelCanvas.height!==height)modelCanvas.height=height;if(modelCanvas.width!==width)modelCanvas.width=width;
      const distance=(id==="receiver"?1.85:id==="tape"?1.68:id==="charm"?1.37:1.05)/props.zoom;
      obj.r[1]=props.yaw;pivot.r[0]=props.pitch-.22;
      modelRenderer.draw([0,cy+Math.sin(.22)*distance,Math.cos(.22)*distance],[0,cy,0],{fov:.82,density:0});
      const degrees=((Math.round(props.yaw*180/Math.PI)%360)+360)%360;
      meter.textContent=String(degrees).padStart(3,"0")+"°  /  "+Math.round(props.zoom*100)+"%";
      modelCanvas.dataset.angle=String(degrees);modelCanvas.dataset.pitch=String(props.pitch);
    };
    const change=(yaw=0,zoom=0,pitch=0)=>{
      props.yaw+=yaw;props.zoom=Math.min(1.8,Math.max(.65,props.zoom+zoom));props.pitch+=pitch;draw();
    };
    const reset=()=>{props.yaw=.26;props.pitch=.22;props.zoom=1;draw();};
    for(const [text,fn,aria] of [["⟲",()=>change(-Math.PI/8),"Rotate left"],["⟳",()=>change(Math.PI/8),"Rotate right"],["−",()=>change(0,-.1),"Zoom out"],["+",()=>change(0,.1),"Zoom in"],["Reset",reset,"Reset preview"]]){
      const b=btn(text,fn);b.setAttribute("aria-label",aria);controls.append(b);
    }
    let pointer=null;modelCanvas.onpointerdown=e=>{pointer=[e.pointerId,e.clientX,e.clientY];modelCanvas.setPointerCapture(e.pointerId);};
    modelCanvas.onpointermove=e=>{if(!pointer||pointer[0]!==e.pointerId)return;
      change((e.clientX-pointer[1])*.013,0,(e.clientY-pointer[2])*.009);pointer[1]=e.clientX;pointer[2]=e.clientY;};
    modelCanvas.onlostpointercapture=()=>{pointer=null;};modelCanvas.onpointerup=()=>{pointer=null;};
    modelCanvas.onwheel=e=>{e.preventDefault();change(0,-Math.sign(e.deltaY)*.08);};
    p("Hold WASD / arrows · Full rotation  ·  Drag · Turn  ·  + / − · Zoom  ·  R · Reset","small");
    const info=el("div",null,"item-info");info.append(meter,el("p",item.detail));body.append(info);
    if(forSale){
      p(item.cost+" credits  /  Fiji has "+state.credits+" credits","accent");
      const b=btn(owns(id)?"In Fiji’s inventory":"Acquire for "+item.cost+" credits",()=>{
        if(owns(id)||state.credits<item.cost)return;
        state.credits-=item.cost;state.items.push(id);save();S.chime();
        inspect(id,true,returnTo);const status=el("p","Item acquired · "+item.name,"accent");status.setAttribute("role","status");body.append(status);
      });
      b.disabled=owns(id)||state.credits<item.cost;
      const actions=actionRow();actions.append(b,btn("Open inventory",inventory));
      if(id==="charm")p("Physical edition in concept development. This exchange uses game credits.","small");
    }
    if(id==="receiver"&&returnTo){actionRow().append(btn("Continue conversation",returnTo,"primary"));p("E / Space · Continue conversation","small");}
    if(returnTo&&(id==="pinkGlass"||received&&id==="meridianCrystal")){actionRow().append(btn("Continue conversation",returnTo,"primary"));inspection={change,reset,draw,continueConversation:returnTo};draw();return}
    if(received){actionRow().append(btn("Continue exploring",()=>closePanel(),"primary"));p("E / Space · Continue exploring","small");}
    inspection={change,reset,draw,continueConversation:received?()=>closePanel():id==="receiver"?returnTo:null};draw();
  }
  function tuner(){
    page("tuner","Cabinet 02 / Sticky Ghosts Arcade","Tide Tuner");
    p("Catch three tones as the needle crosses the lit band. Each press locks one tone.");
    const meter=el("div",null,"meter"),target=el("i",null,"target"),needle=el("i",null,"needle");meter.append(target,needle);body.append(meter);
    const label=el("p","","accent");label.setAttribute("aria-live","polite");body.append(label);
    const row=actionRow(),dial=el("input");dial.type="range";dial.min=0;dial.max=100;dial.step=1;dial.value=12;dial.id="tuning-dial";dial.setAttribute("aria-label","Tuning dial from 0 to 100");body.append(dial);
    let manualMode=reduced(),attempts=0,hits=0,value=12,start=performance.now(),low=40,high=60;
    const lock=btn("Lock tone",check,"primary"),mode=btn("",()=>{manualMode=!manualMode;reset();}),again=btn("Play again",reset);
    row.append(lock,mode,again);
    function paint(){needle.style.left="calc("+value+"% - 2px)";target.style.left=low+"%";target.style.width=(high-low)+"%";}
    function reset(){body.querySelectorAll(".tide-win,.tide-watch").forEach(n=>n.remove());attempts=0;hits=0;low=40;high=60;start=performance.now();value=12;dial.value=12;dial.hidden=!manualMode;
      lock.disabled=false;again.hidden=true;mode.textContent=manualMode?"Use sweeping needle":"Use tuning dial";label.textContent=(manualMode?"Turn dial to ":"Watch for ")+low+"–"+high+" · best "+state.best+"/3";paint();}
    function check(){
      if(attempts>=3){closePanel();return;}const caught=value>=low&&value<=high;attempts++;if(caught){hits++;S.chime();}
      if(attempts===3){
        const firstWin=hits===3&&state.best<3;state.best=Math.max(state.best,hits);record("game");save();explorer.refresh();label.textContent=hits+"/3 tones locked · best "+state.best+"/3";
        if(firstWin&&!state.tideVictorySeen){
          const resonance=el("div",null,"tide-win");resonance.append(el("i"),el("i"),el("i"),el("strong","CARRIER ACQUIRED"),el("small","ASCENDING RESONANCE"));body.append(resonance);
          const watch=btn("Watch the cabinet",()=>closePanel(),"primary tide-watch");body.append(watch);watch.focus();
        }
        lock.disabled=true;again.hidden=false;label.textContent+=" · E to continue exploring";return;
      }
      low=attempts===1?21:62;high=low+20;
      label.textContent=(caught?"Locked. ":"Slipped. ")+"Next band "+low+"–"+high+" · "+hits+"/"+attempts;paint();
    }
    function tick(t){if(section!=="tuner"||!panel.open)return;
      if(!manualMode&&attempts<3){value=(Math.sin((t-start)*.0028)+1)*50;paint();}gameFrame=requestAnimationFrame(tick);}
    dial.oninput=()=>{value=Number(dial.value);paint();};reset();gameAction=check;gameFrame=requestAnimationFrame(tick);
  }
  const movement=new Set(["w","a","s","d","arrowup","arrowleft","arrowdown","arrowright"]);
  window.addEventListener("keydown",e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase();
    if(e.target.matches?.("textarea,input,select")&&!(section==="frequency404"&&k==="escape")&&!(section==="tuner"&&k==="e"))return;
    if(transition){if(["enter","escape","e"," "].includes(k)){e.preventDefault();transition();}return;}
    if(panel.open){
      if(section==="frequency404"&&k==="escape"){e.preventDefault();goBack();return;}
      if(section==="inspect"&&inspection){
        if(["e"," "].includes(k)&&!e.repeat&&inspection.continueConversation){e.preventDefault();inspection.continueConversation();return;}
        if(inspectDirections[k]){e.preventDefault();if(!e.repeat)beginInspectRotation(k);return;}
        const act={"+":()=>inspection.change(0,.1),"=":()=>inspection.change(0,.1),"-":()=>inspection.change(0,-.1),r:inspection.reset}[k];
        if(act){e.preventDefault();act();return;}
      }
      if(section==="tuner"&&k==="e"&&!e.repeat){e.preventDefault();gameAction?.();return;}
      if(inGame&&!e.repeat&&({inventory:"i",journal:"j",map:"m"})[section]===k){e.preventDefault();closePanel();}return;
    }
    if(!inGame){
      if(["arrowup","arrowdown"].includes(k)){e.preventDefault();const options=[...document.querySelectorAll(".title-choice:not(:disabled)")],at=options.indexOf(document.activeElement);
        options[(at+(k==="arrowup"?-1:1)+options.length)%options.length].focus();}
      if(k==="enter"&&!document.activeElement.matches("button")){e.preventDefault();newGame();}return;
    }
    if(speech){
      if(["arrowup","arrowdown","arrowleft","arrowright","a","d","w","s"].includes(k)&&speech.choices&&speech.i===speech.lines.length-1){e.preventDefault();const bs=[...$("responses").querySelectorAll("button")],i=bs.indexOf(document.activeElement),backward=["arrowup","arrowleft","a","w"].includes(k);bs[(i<0?(backward?bs.length-1:0):(i+(backward?-1:1)+bs.length)%bs.length)]?.focus();S.select?.();return;}
      if([" ","enter","e"].includes(k)&&deckFocus&&!e.repeat){e.preventDefault();activateDeck();return;}
      if([" ","enter"].includes(k)&&!e.repeat){e.preventDefault();if(speech.choices&&speech.i===speech.lines.length-1){if($("responses").contains(document.activeElement))document.activeElement.click();else $("responses").firstElementChild?.click();}else advance();return;}
      if(k==="escape"){e.preventDefault();stopSpeech();}else if(k==="e"&&!e.repeat){e.preventDefault();if(speech.choices&&speech.i===speech.lines.length-1&&$("responses").contains(document.activeElement))document.activeElement.click();else advance();}
      else if(k==="enter"&&e.target.tagName!=="BUTTON"){e.preventDefault();advance();}return;
    }
    if(Mob&&explorer?.isRiding?.()){
      if(rideKeys.has(k)){e.preventDefault();explorer.key(k,true);return;}
      if(k==="r"&&!e.repeat&&state.room==="freeride"){e.preventDefault();explorer.resetRide($("mob-route").value);save();return;}
      if(k==="b"&&!e.repeat){e.preventDefault();rideToggle();return;}
    }
    if(Mob&&k==="b"&&!e.repeat&&state.room==="quay"){e.preventDefault();rideToggle();return;}
    if(movement.has(k)){e.preventDefault();explorer.key(k,true);return;}
    if(e.repeat&&!["[","]"].includes(k))return;
    const fn={e:interact," ":()=>{if(deckFocus||nearby[nearIndex]?.id==="receiver")activateDeck();},q:cycle,r:()=>explorer.recenter(),"[":()=>explorer.orbit(.13),"]":()=>explorer.orbit(-.13),i:inventory,j:()=>journal(),m:map,escape:pause}[k];
    if(fn){e.preventDefault();fn();}
    else if(k==="enter"&&(e.target===world||e.target===document.body)){e.preventDefault();interact();}
  });
  window.addEventListener("keyup",e=>{const k=e.key.toLowerCase();if(inspectHeld.delete(k)&&!inspectHeld.size)stopInspectRotation();if(movement.has(k)||Mob&&rideKeys.has(k))explorer?.key(k,false);});
  window.addEventListener("blur",stopInspectRotation);
  for(const b of document.querySelectorAll("[data-dir]")){
    b.addEventListener("pointerdown",e=>{e.preventDefault();b.setPointerCapture(e.pointerId);explorer?.key(b.dataset.dir,true);});
    const release=()=>explorer?.key(b.dataset.dir,false);b.onpointerup=release;b.onpointercancel=release;b.onlostpointercapture=release;
  }
  // A tap after a captured orbit can omit the compatibility click on mobile.
  // Activate the actual button on tap release, retaining native keyboard and
  // mouse activation and leaving scroll gestures and held movement alone.
  let tap=null,recentTap=null;
  document.addEventListener("pointerdown",e=>{
    if(e.pointerType!=="touch"||e.target.closest?.(".cg-tap,[data-ride]"))return;const b=e.target.closest?.("button:not([data-dir]):enabled");
    tap=b?{b,id:e.pointerId,x:e.clientX,y:e.clientY}:null;
  },true);
  document.addEventListener("pointercancel",()=>{tap=null;},true);
  document.addEventListener("pointerup",e=>{
    if(e.pointerType!=="touch"||!tap||tap.id!==e.pointerId)return;const candidate=tap;tap=null;
    if(Math.hypot(candidate.x-e.clientX,candidate.y-e.clientY)>9||document.elementFromPoint(e.clientX,e.clientY)?.closest("button")!==candidate.b)return;
    recentTap={b:candidate.b,t:performance.now()};e.preventDefault();candidate.b.click();
  },true);
  document.addEventListener("click",e=>{
    if(e.isTrusted&&e.detail>0&&recentTap&&performance.now()-recentTap.t<650&&recentTap.b.contains(e.target)){
      e.preventDefault();e.stopImmediatePropagation();
    }
  },true);
  $("new-game").onclick=newGame;$("load-game").disabled=!card;$("load-game").onclick=()=>{if(card)start(structuredClone(card),false);};
  $("manual-title").onclick=()=>manual();$("archive-title").onclick=()=>archives();$("settings-title").onclick=()=>settings();
  $("inventory-btn").onclick=inventory;$("journal-btn").onclick=()=>journal();$("minimap").onclick=map;$("pause-btn").onclick=pause;
  window.addEventListener("resize",()=>inspection?.draw());
  window.addEventListener("pagehide",save);
  document.addEventListener("visibilitychange",()=>{if(document.hidden){stopInspectRotation();save();}});
  matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change",applyPrefs);
  applyPrefs();frame.classList.add("intro");
})();
