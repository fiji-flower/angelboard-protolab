/* NHI-P01 / Nacre Phosphor host for the Sticky Ghosts arcade claw machine
   ("Pearl Reliquary" / B2a at the LED dragon wall). The packaged nhi-p01.js
   module renders into an offscreen plane; the result becomes the texture of a
   real in-scene neonPlane on the cabinet, so the normal renderer (WebGL depth
   test or Software 3D painter sort) keeps Fiji in front of the hologram. */
import {createNHI} from './nhi-p01.js';

const W=840,H=480;           // NHI render resolution = lab texturePx [840,480]
const TW=840,TH=480;         // scene texture canvas (same aspect as the lab)
let texCanvas=null,off=null,octx=null,nhi=null,depth=null,last=-1e9,force=false,lastPts=null;
let playCb=null,dismissCb=null,worldCanvas=null;

// Cabinet placement mirrors NacreSideB.build() (nacre-side-b.js) and the
// NHI-P01 parameters (center y 3.14, z 1.13, width 2.72, height 1.55).
const CAB={x:4.15,z:1.25,yaw:-58*Math.PI/180,height:2.32};
const S=CAB.height/5.0511;
const PLANE={y:3.14,z:1.13,w:2.72,h:1.55};

function toWorld(lx,ly,lz){
  const x=lx*S,z=lz*S,c=Math.cos(CAB.yaw),s=Math.sin(CAB.yaw);
  return [CAB.x+x*c+z*s,ly*S,CAB.z-x*s+z*c];
}
const project=([x,y])=>[(x+PLANE.w/2)/PLANE.w*W,((PLANE.y+PLANE.h/2)-y)/PLANE.h*H,0];

export function texture(){
  if(!texCanvas){
    texCanvas=document.createElement('canvas');texCanvas.width=TW;texCanvas.height=TH;texCanvas._nacreRevision=0;
    off=document.createElement('canvas');off.width=W;off.height=H;
    octx=off.getContext('2d',{willReadFrequently:true});
    depth=new Float32Array(W*H).fill(-Infinity);
  }
  return texCanvas;
}
function paintTexture(){
  const g=texCanvas.getContext('2d');
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,TW,TH);g.imageSmoothingEnabled=true;g.drawImage(off,0,0,TW,TH);
  texCanvas._nacreRevision++;
}
export function setup(handlers={}){
  if(!texture())return false;
  if(!nhi){
    worldCanvas=document.getElementById('world');
    nhi=createNHI(worldCanvas,{motion:true,letterSweep:true,align:false,opacity:38,duration:90,
      onPlay:()=>{const fn=playCb;if(fn)fn();},
      onDismiss:()=>{const fn=dismissCb;if(fn)fn();}});
  }
  if(handlers.onPlay)playCb=handlers.onPlay;
  if(handlers.onDismiss)dismissCb=handlers.onDismiss;
  return true;
}
export function corners(){
  return [toWorld(-PLANE.w/2,PLANE.y+PLANE.h/2,PLANE.z),toWorld(PLANE.w/2,PLANE.y+PLANE.h/2,PLANE.z),
    toWorld(PLANE.w/2,PLANE.y-PLANE.h/2,PLANE.z),toWorld(-PLANE.w/2,PLANE.y-PLANE.h/2,PLANE.z)];
}
export function front(eye){
  const c=toWorld(0,PLANE.y,PLANE.z),n=[Math.sin(CAB.yaw),0,Math.cos(CAB.yaw)];
  return (eye[0]-c[0])*n[0]+(eye[1]-c[1])*n[1]+(eye[2]-c[2])*n[2];
}
export function open(handlers={}){
  if(!setup(handlers))return;
  force=true;nhi.open();
}
export function close(){if(nhi)nhi.close();else force=true;}
export function choose(id){if(nhi)nhi.choose(id);}
export function invite(){return !!nhi&&nhi.state==='invite';}
const plane=()=>window.NacreSideB?.holoPlane||null;
export function frame(info){
  if(!nhi)return;
  const p=plane();
  lastPts=null;
  if(!info){if(p)p.visible=false;return;}
  lastPts=info.pts;
  const active=nhi.state==='invite'||nhi.animating;
  if(!active){
    if(p)p.visible=false;
    if(force||last>-1e8&&last!==0){octx.setTransform(1,0,0,1,0,0);octx.clearRect(0,0,W,H);paintTexture();last=0;}
    return;
  }
  if(p)p.visible=true;
  if(!(info.front>0.02)){if(p)p.visible=false;force=true;return;}
  const now=performance.now();
  if(force||now-last>=100){
    force=false;last=now;
    octx.setTransform(1,0,0,1,0,0);octx.clearRect(0,0,W,H);
    nhi.render(octx,project,depth,W,H,now,1);
    paintTexture();
  }
}
function inverseBilinear(p,x,y){
  const [A,B,C,D]=p;let u=.5,v=.5;
  for(let i=0;i<8;i++){
    const px=A[0]*(1-u)*(1-v)+B[0]*u*(1-v)+C[0]*u*v+D[0]*(1-u)*v;
    const py=A[1]*(1-u)*(1-v)+B[1]*u*(1-v)+C[1]*u*v+D[1]*(1-u)*v;
    const ex=px-x,ey=py-y;
    if(Math.abs(ex)<.5&&Math.abs(ey)<.5)break;
    const ux=(B[0]-A[0])*(1-v)+(C[0]-D[0])*v,uy=(B[1]-A[1])*(1-v)+(C[1]-D[1])*v;
    const vx=(D[0]-A[0])*(1-u)+(C[0]-B[0])*u,vy=(D[1]-A[1])*(1-u)+(C[1]-B[1])*u;
    const det=ux*vy-uy*vx;if(Math.abs(det)<1e-6)break;
    u+=(ey*vx-ex*vy)/det;v+=(uy*ex-ux*ey)/det;
  }
  return [u,v];
}
export function hit(event){
  if(!nhi||!worldCanvas||!lastPts||nhi.state!=='invite')return false;
  const r=worldCanvas.getBoundingClientRect(),x=event.clientX-r.left,y=event.clientY-r.top;
  const [u,v]=inverseBilinear(lastPts,x,y);
  if(!(u>=0&&u<=1&&v>=0&&v<=1))return false;
  // nhi.hit() reads its canvas as hitMap.w x hitMap.h, mapped from the world rect.
  return nhi.hit({clientX:r.left+u*r.width,clientY:r.top+v*r.height});
}
export function quad(){return lastPts;}
window.ClawHolo={setup,open,close,choose,invite,corners,front,frame,hit,texture,quad};
