/* NMF-001 interactive product photography / simple perspective renderer. */
(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./nacre-board-foundry.js'):root.NacreBoardFoundry);if(typeof module==='object'&&module.exports)module.exports=api;else root.NacreBoardStudio=api;})(globalThis,function(F){
'use strict';
const sub=(a,b)=>a.map((v,j)=>v-b[j]),dot=(a,b)=>a.reduce((s,v,j)=>s+v*b[j],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>a.map(v=>v/(Math.hypot(...a)||1));
const defaultView={yaw:.92,pitch:.80,distance:4.6};
function draw(canvas,spec,cam=defaultView,time=0,options={}){
 const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height,m=F.byId[F.normalize(spec).boardId],mini=!!options.mini,detail=options.detail||'high';
 ctx.clearRect(0,0,w,h);
 if(!options.transparent){
  const g=ctx.createRadialGradient(w*.50,h*.45,0,w*.50,h*.45,w*.70);g.addColorStop(0,'#3b3746');g.addColorStop(.44,'#232432');g.addColorStop(1,'#0e101b');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  const a=ctx.createLinearGradient(0,0,w,h);a.addColorStop(0,m.accent+'18');a.addColorStop(.53,'#10101c00');a.addColorStop(1,m.trail+'0d');ctx.fillStyle=a;ctx.fillRect(0,0,w,h);
  // Generous dark studio with a softly grounded floating specimen.
  const sx=w*.50,sy=h*.72,rx=Math.min(w,h)*.38,ry=rx*.16;
  ctx.save();ctx.translate(sx,sy);ctx.scale(1,ry/rx);let sh=ctx.createRadialGradient(0,0,0,0,0,rx);sh.addColorStop(0,'#03040ccc');sh.addColorStop(.45,'#0e0d1966');sh.addColorStop(1,'#03040c00');ctx.fillStyle=sh;ctx.fillRect(-rx,-rx,2*rx,2*rx);ctx.restore();
 }
 const distance=cam.distance||4.6,py=cam.pitch??.80,yaw=cam.yaw??.92,eye=[Math.sin(yaw)*Math.cos(py)*distance,Math.sin(py)*distance,Math.cos(yaw)*Math.cos(py)*distance],forward=norm(eye.map(x=>-x)),right=norm(cross(forward,[0,1,0])),up=norm(cross(right,forward)),focal=Math.min(w,h)*(mini?1.13:1.48);
 const depth=p=>dot(sub(p,eye),forward),project=p=>{const v=sub(p,eye),z=dot(v,forward);return [w/2+dot(v,right)*focal/z,h*.49-dot(v,up)*focal/z,z]};
 // Perspective-correct depth buffer for the product view: raised engravings remain
 // in front of the deck even where a long low-poly face spans multiple inlays.
 const glow=F.normalize(spec).glow;
 const image=ctx.getImageData(0,0,w,h),pixels=image.data,zb=new Float32Array(w*h),light=new Uint8ClampedArray(w*h);
 const triangle=(a,b,c,col,emissive)=>{
  let x0=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0]))),x1=Math.min(w-1,Math.ceil(Math.max(a[0],b[0],c[0]))),y0=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1]))),y1=Math.min(h-1,Math.ceil(Math.max(a[1],b[1],c[1])));
  const ax=a[0],ay=a[1],bx=b[0],by=b[1],cx=c[0],cy=c[1],den=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);if(Math.abs(den)<1e-6)return;
  const iz0=1/a[2],iz1=1/b[2],iz2=1/c[2],uStep=(by-cy)/den,vStep=(cy-ay)/den;
  for(let y=y0;y<=y1;y++){let u=((by-cy)*(x0+.5-cx)+(cx-bx)*(y+.5-cy))/den,v=((cy-ay)*(x0+.5-cx)+(ax-cx)*(y+.5-cy))/den;
   for(let x=x0,i=y*w+x0;x<=x1;x++,i++,u+=uStep,v+=vStep){const t=1-u-v;if(u<-.0001||v<-.0001||t<-.0001)continue;
    const iz=u*iz0+v*iz1+t*iz2;if(iz<=zb[i])continue;zb[i]=iz;const k=i*4;if(a[3]&&b[3]&&c[3]){const ua=u*iz0/iz,ub=v*iz1/iz,uc=t*iz2/iz;pixels[k]=a[3][0]*ua+b[3][0]*ub+c[3][0]*uc;pixels[k+1]=a[3][1]*ua+b[3][1]*ub+c[3][1]*uc;pixels[k+2]=a[3][2]*ua+b[3][2]*ub+c[3][2]*uc;}else{pixels[k]=col[0];pixels[k+1]=col[1];pixels[k+2]=col[2];}pixels[k+3]=255;light[i]=Math.min(255,Math.round(emissive*glow*145));
   }
  }
 };
 const triangulate=(p)=>{let a=p.map((_,j)=>j),res=[],signed=0;for(let j=0;j<p.length;j++){const u=p[j],v=p[(j+1)%p.length];signed+=u[0]*v[1]-u[1]*v[0];}let s=Math.sign(signed)||1;
  const cross2=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  for(let pass=0;pass<p.length&&a.length>3;pass++){let found=false;for(let j=0;j<a.length;j++){let i0=a[(j+a.length-1)%a.length],i1=a[j],i2=a[(j+1)%a.length],v0=p[i0],v1=p[i1],v2=p[i2];if(cross2(v0,v1,v2)*s<=0)continue;
   let inside=a.some(i=>i!==i0&&i!==i1&&i!==i2&&cross2(v0,v1,p[i])*s>=0&&cross2(v1,v2,p[i])*s>=0&&cross2(v2,v0,p[i])*s>=0);
   if(!inside){res.push([v0,v1,v2]);a.splice(j,1);found=true;break;}}if(!found)break;}
  if(a.length===3)res.push(a.map(i=>p[i]));else for(let j=1;j<a.length-1;j++)res.push([p[a[0]],p[a[j]],p[a[j+1]]]);return res;
 };
 const poly=(points,color,emissive,colors)=>{const p=points.map((v,j)=>{let q=project(v);if(colors)q.push(colors[j].match(/\d+/g).map(Number));return q;});if(p.some(v=>v[2]<.2))return;const col=color.match(/\d+/g).map(Number);for(const tr of triangulate(p))triangle(...tr,col,emissive);};
 const count=F.render(spec,{detail,eye,depth,poly,time,vertexColors:detail==='high'});
 ctx.putImageData(image,0,0);
 // A soft additive light halo follows visible emissive edges, not hidden inlays.
 if(!mini&&F.normalize(spec).glow>0){
   const step=Math.max(3,Math.floor(Math.min(w,h)/160));ctx.save();ctx.globalCompositeOperation='screen';
   const col=m.trail;ctx.fillStyle=col;for(let y=0;y<h;y+=step)for(let x=0;x<w;x+=step){const v=light[y*w+x];if(v>50){ctx.globalAlpha=v/255*.14;ctx.fillRect(x-step*.35,y-step*.35,step*1.7,step*1.7);}}ctx.restore();
 }
 return count;
}
return {draw,defaultView};
});
