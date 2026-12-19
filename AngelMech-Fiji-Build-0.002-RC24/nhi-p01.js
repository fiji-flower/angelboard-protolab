// Extracted from Nacre Holographic Laboratory 002. Canvas 2D / orthographic depth renderer.
export const defaults = Object.freeze({opacity:38,duration:90,projection:'surface',letterSweep:true,motion:true,align:true});
export function createNHI(canvas, options={}) {
const c=canvas, config={...defaults,...options};
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const $=id=>({value:config[id],checked:config[id]});
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
let style='phosphor',mode='idle',transitionAt=performance.now(),closing=false,hitMap=null,readout='PROJECTOR / STANDBY';
const tex=document.createElement('canvas');tex.width=840;tex.height=480;const g=tex.getContext('2d',{willReadFrequently:true});
function state(next,now=performance.now()){if(mode!==next){closing=mode==='invite'&&next!=='invite';transitionAt=now;mode=next;hitMap=null;}}
function choose(id){state(id==='yes'?'play':'idle');if(id==='yes')options.onPlay?.();else options.onDismiss?.();}
const styles={phosphor:{title:'Nacre Phosphor',desc:'A cyan raster resolves from a horizontal signal thread. Precise corners and thin strokes keep the glass visible.',light:[115,250,246],opacity:38,duration:90},membrane:{title:'Spectral Membrane',desc:'A pearlescent membrane opens from the center, with a soft chromatic rim and quiet rounded contours.',light:[207,177,255],opacity:34,duration:76},spinal:{title:'Xenospinal Projection',desc:'Mirrored anatomical branches bloom from an axial spine. Fine lavender ribs frame the same invitation.',light:[192,178,255],opacity:30,duration:84}};
const bounds={yes:[216,325,408,401],no:[432,325,624,401]};
function ease(t){return t*t*(3-2*t)}
// NHI-P01 / Phosphor Resolve: persistent contrast, then a glyph-clipped light pass.
function tracked(text,x,y,size,gap,color,font='system-ui',sweep=null,dark=false){
  g.save();g.font=`500 ${size}px ${font}`;g.textBaseline='middle';
  const chars=[...text], widths=chars.map(c=>g.measureText(c).width), width=widths.reduce((a,b)=>a+b,0)+Math.max(0,chars.length-1)*gap;
  const glyphs=[];let xx=x-width/2;for(let i=0;i<chars.length;i++){glyphs.push([chars[i],xx]);xx+=widths[i]+gap;}
  // A quiet, narrow contrast edge keeps translucent type readable over bright glass.
  if(!dark){g.strokeStyle='rgba(9,17,33,.90)';g.lineWidth=Math.max(2.8,size*.085);g.lineJoin='round';for(let [ch,px] of glyphs)g.strokeText(ch,px,y);}
  g.fillStyle=color;for(let [ch,px] of glyphs)g.fillText(ch,px,y);
  if(sweep!==null){const half=108,gradient=g.createLinearGradient(sweep-half,y,sweep+half,y);
    const highlight=dark?'rgba(9,64,78,':'rgba(255,255,255,';
    [[0,0],[.26,.16],[.5,.96],[.74,.16],[1,0]].forEach(([u,a])=>gradient.addColorStop(u,highlight+a+')'));
    g.fillStyle=gradient;for(let [ch,px] of glyphs)g.fillText(ch,px,y);
  }g.restore();
}
function path(points,stroke,width=2){g.beginPath();points.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}
function texture(now,progress){let a=Number($('opacity').value)/100,t=($('motion').checked&&!reduced.matches)?now/1000:0;g.clearRect(0,0,840,480);g.lineJoin='round';g.lineCap='round';let rim=style==='phosphor'?'#a2fff2':style==='membrane'?'#ffdef2':'#dfc8ff';let bg=g.createLinearGradient(80,40,760,440);bg.addColorStop(0,`rgba(12,25,42,${a})`);bg.addColorStop(1,`rgba(37,26,59,${a})`);g.fillStyle=bg;
if(style==='phosphor'){
 g.beginPath();g.moveTo(48,48);g.lineTo(765,48);g.lineTo(797,80);g.lineTo(797,400);g.lineTo(765,432);g.lineTo(75,432);g.lineTo(43,400);g.lineTo(43,48);g.closePath();g.fill();g.strokeStyle='#a2fff296';g.lineWidth=2;g.stroke();
 for(let y=60;y<430;y+=8)path([[49,y],[791,y]],'#b1fff00b',1);for(let side of [-1,1]){let x=420+side*377;path([[x-side*40,70],[x,70],[x,132]],rim,4);path([[x,353],[x,410],[x-side*40,410]],rim,4)}
 let y=60+((t*.19)%1)*350;path([[75,y],[765,y]],'#c3fff326',2);
}else if(style==='membrane'){
 g.beginPath();g.roundRect(41,46,758,388,75);g.fill();let grad=g.createLinearGradient(30,40,800,440);['#ffbddc','#fff2c7','#baffdf','#b4d9ff','#d8baff','#ffbddc'].forEach((c,i)=>grad.addColorStop(i/5,c));g.strokeStyle=grad;g.lineWidth=3;g.stroke();g.beginPath();g.roundRect(55,60,730,360,64);g.strokeStyle='#f7e8ff48';g.lineWidth=1.5;g.stroke();for(let side of [-1,1]){let x=420+side*367;g.beginPath();g.ellipse(x,240,12,34,0,0,Math.PI*2);g.strokeStyle='#ffe5fa99';g.stroke();}
 let u=(t*.08)%1;g.beginPath();g.arc(420+345*Math.cos(u*Math.PI*2),240+175*Math.sin(u*Math.PI*2),4,0,Math.PI*2);g.fillStyle='#fff6dc';g.fill();
}else{
 g.beginPath();g.moveTo(420,25);g.bezierCurveTo(620,30,790,60,791,155);g.lineTo(791,328);g.bezierCurveTo(790,420,610,446,420,456);g.bezierCurveTo(230,446,50,420,49,328);g.lineTo(49,155);g.bezierCurveTo(50,60,220,30,420,25);g.fill();g.strokeStyle='#d5baff70';g.lineWidth=2;g.stroke();
 for(let side of [-1,1]){let x=420+side*333;path([[x,90],[x+side*28,150],[x+side*25,240],[x+side*28,330],[x,390]],'#d9c1ff9c',3);for(let j=0;j<5;j++){let y=112+j*63,flex=8*Math.sin(t*1.6+j*.8),r=side*(52+flex);g.beginPath();g.moveTo(x+side*18,y-24);g.bezierCurveTo(x-r,y-12,x-r*.8,y+18,x+side*18,y+27);g.strokeStyle=j%2?'#b6f8ed94':'#d9b8ffb0';g.lineWidth=2.6;g.stroke();g.beginPath();g.moveTo(x+side*18,y);g.lineTo(x+side*44,y-12);g.strokeStyle='#dfc5ff8f';g.lineWidth=1.3;g.stroke();} }
 for(let y of [32,448]){path([[392,y],[420,y-14],[448,y],[420,y+14],[392,y]],rim,2);}
}
// Common typographic hierarchy makes comparison meaningful.
// A single wave crosses the entire projection; no animated opacity on the base text.
const phase=((now-transitionAt)/1000)%4.2;
const sweep=$('letterSweep').checked&&$('motion').checked&&!reduced.matches&&progress>.90&&phase<2.35? -135+phase/2.35*1110:null;
tracked('✧  STICKY GHOSTS  /  SIGNAL FOUND',420,104,23,2.4,rim,'monospace',sweep);tracked('Would you like to play?',420,184,47,.3,'#eefaff','system-ui',sweep);tracked('ふわふわキャッチャー',420,247,30,4,'#f0e9ff','"Noto Sans CJK JP", "Yu Gothic", sans-serif',sweep);
for(let [key,b] of Object.entries(bounds)){let [x,y,x2,y2]=b;g.beginPath();g.roundRect(x,y,x2-x,y2-y,style==='membrane'?26:style==='spinal'?12:4);g.fillStyle=key==='yes'?'#baf7e5d9':'#171d36b8';g.fill();g.strokeStyle=key==='yes'?'#ecfff7':rim+'b0';g.lineWidth=2;g.stroke();tracked(key==='yes'?'▶ PLAY':'NOT NOW',(x+x2)/2,(y+y2)/2,27,2,key==='yes'?'#202c3b':'#f1e8ff','system-ui',sweep,key==='yes');}
return g.getImageData(0,0,840,480).data;}
function drawProjection(ctx,project,depth,w,h,now,cy){hitMap=null;let animate=$('motion').checked&&!reduced.matches,d=Math.max(1,Number($('duration').value)*10),elapsed=now-transitionAt,raw=mode==='invite'?Math.min(1,elapsed/d):closing?Math.max(0,1-elapsed/(d*.62)):0;if(!animate)raw=mode==='invite'?1:0;if(raw<=0&&mode!=='invite'){closing=false;readout='PROJECTOR / STANDBY';return}if(cy<.035){readout='BACK FACE / HIDDEN';return;}let p=ease(raw),spatial=$('projection').value==='spatial',z=spatial?1.68:1.13,mid=[0,3.14,z],width=2.72,height=1.55;let sx=style==='phosphor'?.06+.94*p:style==='membrane'?.30+.70*p:.55+.45*p,sy=style==='phosphor'?.70+.30*p:style==='membrane'?.20+.80*p:.06+.94*p;let A=project([mid[0]-width*sx/2,mid[1]+height*sy/2,z]),B=project([mid[0]+width*sx/2,mid[1]+height*sy/2,z]),C=project([mid[0]-width*sx/2,mid[1]-height*sy/2,z]),D=project([mid[0]+width*sx/2,mid[1]-height*sy/2,z]);let ux=B[0]-A[0],uy=B[1]-A[1],vx=C[0]-A[0],vy=C[1]-A[1],det=ux*vy-uy*vx;if(Math.abs(det)<1)return;
// Emitter rays drawn first, with depth checks at sampled world-space points.
let emitter=[0,2.28,.90],col=styles[style].light;let rays=[[mid[0]-width*sx*.43,mid[1]-height*sy*.42,z],[mid[0]+width*sx*.43,mid[1]-height*sy*.42,z]];ctx.save();ctx.strokeStyle=`rgba(${col.join(',')},${.48*p})`;ctx.lineWidth=1.0;for(let end of rays){ctx.beginPath();let pen=false;for(let i=0;i<=45;i++){let pt=project(mix(emitter,end,i/45)),x=Math.round(pt[0]),y=Math.round(pt[1]),visible=x>=0&&x<w&&y>=0&&y<h&&pt[2]>=depth[y*w+x]-.015;if(visible){pen?ctx.lineTo(pt[0],pt[1]):ctx.moveTo(pt[0],pt[1]);pen=true}else pen=false}ctx.stroke()}ctx.restore();
let src=texture(now,p),out=ctx.getImageData(0,0,w,h),dst=out.data,inv=(x,y)=>[((x-A[0])*vy-(y-A[1])*vx)/det,(ux*(y-A[1])-uy*(x-A[0]))/det];let x0=Math.max(0,Math.floor(Math.min(A[0],B[0],C[0],D[0]))),x1=Math.min(w-1,Math.ceil(Math.max(A[0],B[0],C[0],D[0]))),y0=Math.max(0,Math.floor(Math.min(A[1],B[1],C[1],D[1]))),y1=Math.min(h-1,Math.ceil(Math.max(A[1],B[1],C[1],D[1])));let covered=0,visible=0;for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){let [u,v]=inv(x+.5,y+.5);if(u<0||u>=1||v<0||v>=1)continue;let i=y*w+x,iz=A[2]+u*(B[2]-A[2])+v*(C[2]-A[2]),k=i*4;let fx=clamp(u*840-.5,0,839),fy=clamp(v*480-.5,0,479),ix=fx|0,iy=fy|0,dx=fx-ix,dy=fy-iy,js=[(iy*840+ix)*4,(iy*840+Math.min(839,ix+1))*4,(Math.min(479,iy+1)*840+ix)*4,(Math.min(479,iy+1)*840+Math.min(839,ix+1))*4],weights=[(1-dx)*(1-dy),dx*(1-dy),(1-dx)*dy,dx*dy],a0=0;for(let n=0;n<4;n++){weights[n]*=src[js[n]+3]/255*p;a0+=weights[n]}if(a0<.004)continue;covered++;if(iz<depth[i]-.004)continue;visible++;let prevA=dst[k+3]/255,outA=a0+prevA*(1-a0);for(let ch=0;ch<3;ch++){let sum=0;for(let n=0;n<4;n++)sum+=src[js[n]+ch]*weights[n];dst[k+ch]=Math.round((dst[k+ch]*prevA*(1-a0)+sum)/outA)}dst[k+3]=Math.round(outA*255)}ctx.putImageData(out,0,0);readout=`${spatial?'EXTENDED':'SURFACE'} / ${covered?Math.round(visible/covered*100):0}% VISIBLE`;if(mode==='invite'&&raw>.92)hitMap={inv,w,h,A,B,C,depth};}
function hitProjection(e){if(mode!=='invite'||!hitMap)return false;let r=c.getBoundingClientRect(),x=(e.clientX-r.left)*hitMap.w/r.width,y=(e.clientY-r.top)*hitMap.h/r.height,[u,v]=hitMap.inv(x,y),{A,B,C,depth,w,h}=hitMap;if(u<0||u>=1||v<0||v>=1||x<0||y<0||x>=w||y>=h)return false;let z=A[2]+u*(B[2]-A[2])+v*(C[2]-A[2]);if(z<depth[(y|0)*w+(x|0)]-.004)return false;for(let [id,[x0,y0,x1,y1]] of Object.entries(bounds))if(u*840>=x0&&u*840<=x1&&v*480>=y0&&v*480<=y1){choose(id);return true}return false;}

return {config,open(now){state('invite',now);if(config.align)options.onAlign?.({yaw:0,pitch:.06});},close(now){state('idle',now);},render:drawProjection,hit:hitProjection,choose,get state(){return mode},get readout(){return readout},get animating(){return mode==='invite'||closing}};
}
