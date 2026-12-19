window.Jelly=(()=>{
 const D=TuesdayDisc,route=[[52.05,21.2],[52.6,20.65],[52.6,17.4],[53.4,17.35],[54.8,17.35],[56.35,17.55]];
 const stages=['approach','sighted','topics','light','observed','escort','unlocked','complete'];
 D.entries.jellyVisit=['The Color of Coming Home','she kept the glass. i went inside. i told her i’d come back out.'];
 D.items.meridianCrystal={name:'Unidentified Meridian Crystal',kind:'Gift · Unknown Jelly Ghost',detail:'“this came out of the meridian one day... keep it...”'};
 const fragment={name:'Creamy pink glass',kind:'On loan · Unknown Jelly Ghost',detail:'A tiny fold in the edge catches the light. She keeps the glass.'};
 const anchors=[['jg','Greet the Jelly Ghost',52.05,21.2,3.05],['meridian','Inspect Meridian display',54.875,24.02,2.45],['jgHome','Visit the Jelly Ghost',56.35,17.55,2.85]];
 for(const [id,name,x,z,reach] of anchors)D.rooms.quay.objects.push({id,name,x,z,reach,y:.12});
 function init(s,raw={}){
 const c=raw.cg001||{},d=c.dance||{},gift=s.items.includes('meridianCrystal')||d.crystalGranted===true;
 if(gift&&!s.items.includes('meridianCrystal'))s.items.push('meridianCrystal');
 const stage=stages.includes(c.stage)?c.stage:'approach';
 s.cg001={stage,jellyEncountered:stage==="complete",approachSeen:!!c.approachSeen,firstSpeechSeen:!!c.firstSpeechSeen,topicsSeen:[...'ABC'].filter(k=>Array.isArray(c.topicsSeen)&&c.topicsSeen.includes(k)),dance:{successfulRounds:gift?2:d.successfulRounds===1?1:0,crystalGranted:gift,receiptAcknowledged:gift&&!!d.receiptAcknowledged}};
 s.coonglove={accessUnlocked:['unlocked','complete'].includes(stage),firstVisitComplete:stage==='complete',discovered:stage==='complete'};
 return s;}
 function available(s,id){const i=stages.indexOf(s.cg001?.stage);return id==='jg'?i<=3:id==='jgHome'?i>=5:id==='meridian'?i===3||i===4:true}
 function beats(reverse){return [2,6,10,14].flatMap(t=>[t,t+(reverse?.9:.45),t+1.35]);}
 function score(d,hits,stray){if(hits<9||stray>3)return 'retry';if(d.crystalGranted)return 'again';if(++d.successfulRounds===2){d.crystalGranted=true;return 'gift'}return 'one'}
 const hues=['#88fff0','#9dd9ff','#d2a7ff','#ffaedc','#ffe6a6','#fff4ed'];
 function shard(G,p,pink){
 const q=G.group(p);q.dynamic=true;if(!pink)q.opacity=.84;
 const ring=Array.from({length:7},(_,i)=>{let a=i*6.283/7;return [.17*Math.cos(a),.055*Math.sin(a*2),.12*Math.sin(a)]});
 for(let i=0;i<7;i++){const a=ring[i],b=ring[(i+1)%7];G.tri(q,[a,b,[.065,pink?.17:.316,.021],b,a,[-.08,-.235,0]],pink?['#ffd5cf','#ffc4db','#ffe2de'][i%3]:hues[i%6],{glow:.6});G.tri(q,[a,b,[a[0]*.91,a[1]+.043,a[2]*.91]],hues[i%6],{glow:1});}
 G.ball(q,.02,0,0,.093,.16,.077,pink?'#ff93be':'#95fff2',7,4,{glow:.85});return q}
 function build(G,p){
 const root=G.group(p);root.dynamic=true;const body=G.group(root);body.dynamic=true;
 const ball=(p,x,y,z,r,c)=>G.ball(p,x,y,z,r,r,r,c,7,4,{glow:.78});
 const shell=G.group(body);shell.dynamic=true;shell.opacity=.36;
 const skin=G.ball(shell,0,0,0,1,1,1,'#b5fff2',24,16,{glow:.72});
 skin.vertices=skin.vertices.map(([x,y,z])=>[x*(1-.13*y)+.06*y*y,y,z*(1-.13*y)]);
 skin.options.vertexColors=skin.vertices.map(([x,y,z])=>[.76+.22*Math.sin(4*y+x),.87+.12*Math.cos(4*y),.94+.05*z]);
 const currents=G.group(body);currents.dynamic=true;
 for(let k=0;k<4;k++)for(let i=0;i<20;i++){const a=i*.29+k*1.57,y=(i-10)*.062,r=.55*Math.sqrt(1-y*y);ball(currents,r*Math.cos(a),y,r*Math.sin(a),.043+(i%4)*.008,hues[(k+Math.floor(i/7))%6]);}
 const seed=G.group(body);seed.dynamic=true;shard(G,seed,true);seed.s=[1.5,1.5,1.5];
 const glow=hues.map(c=>{let n=ball(body,0,0,0,.38,c);n.dynamic=true;return n});
 const drops=Array.from({length:8},(_,i)=>{let n=ball(root,0,0,0,.011+i*.002,hues[i%6]);n.dynamic=true;return n});
 const ripple=G.group(root);ripple.dynamic=true;for(let i=0;i<32;i++){let a=i*Math.PI/16;ball(ripple,.47*Math.cos(a),0,.47*Math.sin(a),.014,hues[i%6])}
 let seg=0,u=0,last,was,age=0,first=true;
 return (s,t,still,actor)=>{
 const stage=s.cg001?.stage||'approach',i=stages.indexOf(stage),m=Jelly.cue,dt=Math.min(.1,t-(last??t));last=t;
 if(was!==m){age=0;was=m}age+=dt;
 root.visible=s.x>42||s.room==='coonglove';if(!root.visible)return;
 if(s.room==='coonglove'&&!still&&Jelly.arrival){
 const u=(performance.now()-Jelly.arrival)/1500;
 if(u>=0&&u<1)actor.arms[1].r[0]=1.18*Math.sin(Math.PI*u);
 }
 if(Jelly.dancing&&!still){actor.arms[0].r[0]=-.32+.28*wobble(t);actor.arms[1].r[0]=-.44-.34*wobble(t);actor.head.r[2]=.14*wobble(t)}
 function wobble(t){return Math.sin(t*6.981)}
 const goal=i>=6||s.room==='coonglove'?5:i===5?(s.x>56?5:s.x>54.6?4:s.x>53.3?2:1):i>=3?1:0;
 if(first){seg=i>=6||s.room==="coonglove"?5:i>=3?1:0;first=false}
 if(seg<goal){let a=route[seg],b=route[seg+1];u+=dt*1.68/Math.hypot(a[0]-b[0],a[1]-b[1]);if(u>=1){seg++;u=0}}
 const a=route[seg],b=route[seg+1]||a,x=a[0]+(b[0]-a[0])*u,z=a[1]+(b[1]-a[1])*u;
 const T=still?0:t,feel=m==='laugh'||m==='peach',w=still?0:Math.sin(T*3),pulse=still?0:Math.max(0,1-(performance.now()-Jelly.pulse)/400);
 root.p=[x,(i||m?.08:-.86)+(m==='rise'&&!still?-.68*Math.max(0,1-age*1.6):0)+.055*w-(m==='dive'?.39:0),z];Jelly.pos=root.p;
 const size=.945+.04*w+.05*pulse;body.s=[.344*size,.275*(1-.05*w+(feel?.13:0)+pulse*.17),.304*size];
 body.r[1]=m==="watch"?Math.sin(T)*.55:0;body.r[2]=m==='tilt'?.32:m==='mirror'?-.61:.08*w;body.r[0]=m==='nod'&&!still?.54*Math.sin(Math.min(age*6,Math.PI*2)):0;
 if(m==='tilt'||m==='mirror')actor.head.r[2]=m==='tilt'?-.24:.29;
 currents.r[1]=T*(feel?2.2:.78);seed.visible=m==='glass';seed.r[1]=T;
 glow.forEach((n,j)=>n.visible=!seed.visible&&j===(m==='echo'? [0,2,4][Math.floor(T*2)%3]:feel?3:m==='shelter'?2:0));
 drops.forEach((n,j)=>{let v=(T*.76+j/8)%1;n.visible=feel||m==='mirror'||m==='nod';n.p=[.19*Math.sin(j*12),.18+v*.52,.13*Math.cos(j)];n.opacity=1-v});
 const r=.76+(T*.5%1)*.8+pulse*.36;ripple.p[1]=-1.035-root.p[1];ripple.s=[r,1,r];ripple.opacity=.55;
 }}
 return {init,available,beats,score,build,shard,fragment,cue:'',pulse:-Infinity,pos:[52.05,-.2,21.2]};
})();
