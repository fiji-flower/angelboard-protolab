window.TuesdayMemory = (() => {
  "use strict";
  const D=window.TuesdayDisc, card="angelmech.fiji.disc01.card", options="angelmech.fiji.disc01.preferences";
  const oldCard="angelmech.ordinary-tuesday.v1", oldOptions="angelmech.ordinary-tuesday.settings.v1";
  const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
  const finite=(n,d)=>typeof n==="number" && Number.isFinite(n)?n:d;
  const unique=(v,allowed)=>Array.isArray(v)?[...new Set(v.filter(k=>typeof k==="string" && Object.hasOwn(allowed,k)))]:[];
  function get(key){try{const value=window.localStorage.getItem(key);return value?JSON.parse(value):null;}catch{return null;}}
  function put(key,data){try{localStorage.setItem(key,JSON.stringify(data));return true;}catch{return false;}}
  function fresh(){const base={...Object.fromEntries(window.TuesdayExpansion.flags.map(k=>[k,false])),friendshipStage:"",puddleDryStartedAt:0,signalBranchesHeard:[],keeperTopicsHeard:[],receiverFrequency:136.8,receiverGain:32,format:2,room:"quay",x:.18,z:7.55,yaw:0,face:0,credits:127,items:["keepsake"],entries:["arrival"],rooms:["quay"],cup:"",reading:"",note:"",best:0};const s=window.Jelly?Jelly.init(base):base;return window.TuesdayMobility?TuesdayMobility.init(s):s;}
  function restore(raw){
    if(!raw||raw.format!==2||!Object.hasOwn(D.rooms,raw.room))return null;
    const s=fresh(),room=D.rooms[raw.room],b=room.bounds;
    s.room=raw.room;s.x=clamp(finite(raw.x,room.start[0]),b[0],b[1]);s.z=clamp(finite(raw.z,room.start[1]),b[2],b[3]);
    s.yaw=finite(raw.yaw,0)%(2*Math.PI);s.face=finite(raw.face,s.yaw)%(2*Math.PI);
    s.entries=[...new Set(["arrival",...unique(raw.entries,D.entries)])];
    s.items=[...new Set(["keepsake",...unique(raw.items,D.items)])];s.rooms=[...new Set(["quay",s.room,...unique(raw.rooms,D.rooms)])];
    s.credits=clamp(Math.round(finite(raw.credits,127)),0,99999);s.best=clamp(Math.round(finite(raw.best,0)),0,3);
    s.cup=Object.hasOwn(D.ritual,raw.cup)?raw.cup:"";s.reading=Object.hasOwn(D.readings,raw.reading)?raw.reading:"";
    s.note=typeof raw.note==="string"?raw.note.slice(0,1600):"";
    if(["photo","gesture","cabinet"].every(k=>s.entries.includes(k))&&!s.entries.includes("resonance"))s.entries.push("resonance");
    if(window.Jelly)Jelly.init(s,raw);const restored=window.TuesdayExpansion.restore(s,raw);return window.TuesdayMobility?TuesdayMobility.init(restored,raw):restored;
  }
  function readCard(){
    const current=restore(get(card));if(current)return current;
    const old=get(oldCard);if(!old||old.started!==true)return null;
    const s=fresh(),inside=old.scene==="shop",at=clamp(finite(old.position,0),0,1);
    s.room=inside?"shop":"quay";s.z=inside?3.87-at*4.0:7.55-at*11.4;
    s.x=inside?0:at*1.1;s.rooms=inside?["quay","shop"]:["quay"];
    s.entries.push(...unique(old.entries,D.entries));if(old.token==="kept")s.items.push("token");
    return restore({...s,cup:old.cup,reading:old.reading,note:old.note});
  }
  const defaults={resolution:480,sensitivity:1,crt:true,frame:"wide",motion:"system",volume:.65,music:.45,environment:.62,notifications:true,dialogueSounds:true,dialogueVolume:.85,signalVoice:true,audioEnabled:true,characterVoices:true,dialogueStyle:"chatter",dialogueFont:"cyber"};
  function readPrefs(){
    const v=get(options)||{},p={...defaults};
    if([320,480,720].includes(v.resolution))p.resolution=v.resolution;
    p.sensitivity=clamp(finite(v.sensitivity,1),.35,2);
    for(const k of ["volume","music","environment","dialogueVolume"])p[k]=clamp(finite(v[k],defaults[k]),0,1);
    for(const k of ["crt","notifications","dialogueSounds","signalVoice","audioEnabled","characterVoices"])p[k]=typeof v[k]==="boolean"?v[k]:defaults[k];
    if(["glitch","petal","chatter","signal","bubble","glass"].includes(v.dialogueStyle))p.dialogueStyle=v.dialogueStyle;
    if(["cyber","terminal","original"].includes(v.dialogueFont))p.dialogueFont=v.dialogueFont;
    if(v.frame==="classic")p.frame="classic";
    const m=v.motion||get(oldOptions)?.motion;if(["system","still","full"].includes(m))p.motion=m;
    return p;
  }
  return {fresh,readCard,save:s=>put(card,s),readPrefs,savePrefs:p=>put(options,p)};
})();
