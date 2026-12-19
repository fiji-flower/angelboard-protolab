/* Build 0.002: approved outdoor topology and persistent story flags. */
window.TuesdayExpansion=(()=>{
 const regions=[[-2.79,2.83,-13.75,23.46],[2.79,25.48,10.90,16.52],[2.79,15.50,-10.46,-9.72],[13.71,15.50,-10.46,-4.88]];
 const walls=[[13.33,14.55,-8.95,-7.25]];
 const flags=['gateControlHintSeen','serviceGateUnlocked','firstSignalEncounterComplete','weatherCleared','receiverInteractionUnlocked','transmissionCaptured','hasLeftSignalEncounterArea','familiarAcknowledged','nulloNameRevealed','lightningEventPlayed','signalIntroduced','keeperHintHeard','keeperStormIntro','tideVictorySeen','receiverExamined','receiverIntroPlayed','keeperQuietOpened','keeperQuietTalked','keeperTuesdayHint','keeperAcousticsHeard'];
 const inside=(x,z,r)=>x>=r[0]&&x<=r[1]&&z>=r[2]&&z<=r[3];
 function walkable(x,z,s){if(window.TuesdayCoast?.inExpanded(x,z))return true;return regions.some(r=>inside(x,z,r))&&(s.serviceGateUnlocked||x<=2.83||z>=10.90)&&!walls.some(([a,b,c,d])=>x>a-.32&&x<b+.32&&z>c-.32&&z<d+.32);}
 function friendshipReady(s){return s.serviceGateUnlocked&&s.firstSignalEncounterComplete&&s.hasLeftSignalEncounterArea&&!s.nulloNameRevealed;}
 function keeperIntroduced(s){return s.keeperHintHeard&&(s.entries.includes("gesture")||s.keeperStormIntro===true);}
 function keyReady(s){return keeperIntroduced(s)&&s.best===3;}
 function stormActive(s){return !s.weatherCleared&&(s.best===3||s.serviceGateUnlocked||s.items.includes('serviceKey'));}
 // The accessible gate threshold is the quay-side edge of the connected passage.
 function startPuddleDrying(s,oldX,oldZ,now=Date.now()){
   if(s.room!=="quay"||!s.serviceGateUnlocked||!s.weatherCleared||s.puddleDryStartedAt)return false;
   if(oldX>2.83&&s.x<=2.83&&oldZ>=-10.46&&oldZ<=-9.72){s.puddleDryStartedAt=now;return true;}
   return false;
 }
 function wetness(s,now=Date.now()){
   if(stormActive(s))return 1;
   if(!s.weatherCleared)return 0;
   if(!s.puddleDryStartedAt)return 1;
   return Math.max(0,Math.min(1,1-(now-s.puddleDryStartedAt)/45000));
 }
 function restore(s,raw){s.weatherClearedAt=typeof raw.weatherClearedAt==="number"&&Number.isFinite(raw.weatherClearedAt)?Math.min(Date.now(),Math.max(0,raw.weatherClearedAt)):0;s.signalBranchesHeard=Array.isArray(raw.signalBranchesHeard)?[...new Set(raw.signalBranchesHeard.filter(n=>Number.isInteger(n)&&n>=0&&n<4))]:[];s.receiverFrequency=typeof raw.receiverFrequency==="number"?Math.max(130,Math.min(155,raw.receiverFrequency)):136.8;s.receiverGain=typeof raw.receiverGain==="number"?Math.max(0,Math.min(100,raw.receiverGain)):32;for(const k of flags)s[k]=raw[k]===true;s.keeperTopicsHeard=Array.isArray(raw.keeperTopicsHeard)?[...new Set(raw.keeperTopicsHeard.filter(n=>Number.isInteger(n)&&n>=0&&n<3))]:[];if(s.keeperAcousticsHeard&&!s.keeperTopicsHeard.includes(1))s.keeperTopicsHeard.push(1);
 // Existing saves retain their completed first conversation and perfect score.
 if(raw.keeperHintHeard===undefined&&s.entries.includes('gesture'))s.keeperHintHeard=true;
 if(!s.entries.includes('gesture')&&!s.keeperStormIntro&&!s.items.includes('serviceKey')&&!s.serviceGateUnlocked)s.keeperHintHeard=false;
 if(s.receiverInteractionUnlocked){s.receiverExamined=true;if(raw.receiverIntroPlayed===undefined)s.receiverIntroPlayed=true;if(!s.signalBranchesHeard.includes(0))s.signalBranchesHeard.push(0);}if(s.items.includes('serviceKey')||s.serviceGateUnlocked)s.keeperHintHeard=true;if(s.nulloNameRevealed)s.familiarAcknowledged=true;if(s.familiarAcknowledged)s.firstSignalEncounterComplete=true;if(s.firstSignalEncounterComplete){s.weatherCleared=true;s.transmissionCaptured=true;}// RC14 saves that already exited the alley retain the old drying timestamp.
 const now=Date.now();
 const outside=s.room!=="quay"||s.x<=2.83||s.z>=10.90||s.hasLeftSignalEncounterArea;
 s.puddleDryStartedAt=0;
 if(s.weatherCleared){
   if(typeof raw.puddleDryStartedAt==="number"&&Number.isFinite(raw.puddleDryStartedAt))s.puddleDryStartedAt=Math.min(now,Math.max(0,raw.puddleDryStartedAt));
   else if(outside)s.puddleDryStartedAt=s.weatherClearedAt||Math.max(1,now-45000);
 }
 s.friendshipStage=s.nulloNameRevealed?'Trusting':s.familiarAcknowledged?'Familiar':s.firstSignalEncounterComplete?'Encountered':'';return s;}
 const D=window.TuesdayDisc,q=D.rooms.quay;q.bounds=window.TuesdayCoast?[-2.79,77,-13.75,36.74]:[-2.79,25.48,-13.75,23.46];q.regions=regions;
 q.objects.push({id:'serviceGate',name:'Inspect the service gate',x:3.40,z:-10.09,y:1.15,reach:1.65},{id:'signalGhost',name:'Talk to the Signal ghost',x:14.45,z:-5.10,y:1.15,reach:1.8},{id:'receiver',name:'Use the signal receiver',x:15.15,z:-5.75,y:.85,reach:1.55});
 Object.assign(D.items,{serviceKey:{name:'Service gate key',kind:'Found object',detail:'A small key entrusted to Fiji by the little ghost. Opens the rear service gate.'},receiver:{name:'Homemade Signal Receiver',kind:'Unknown device 002',detail:'PROPERTY OF: ME / IF FOUND: I WAS PROBABLY USING IT.'}});
 Object.assign(D.entries,{serviceKey:['Someone outside','The little ghost gave me a key to the service gate.'],gate:['Beyond the gate','The little passage behind the arcade is open.'],signalDiscovery:['The Other Side of Ordinary','I met someone behind the arcade today. They built a little machine out of things everybody else threw away. We saw what might have been another world. I keep thinking about that house. What if someone lives there? What do they dream about? What do they do when they’re sad? Do they ever wonder if they’re alone? I think I want to find out.'],familiar:['A Familiar Presence','Went back after the storm. He remembered me!!'],nulloName:['A Field of His Own','He picked his own name. Nullo. Apparently the equipment still belongs to me lolol.']});
 return {regions,walls,flags,walkable,restore,keeperIntroduced,keyReady,stormActive,friendshipReady,startPuddleDrying,wetness};
})();
