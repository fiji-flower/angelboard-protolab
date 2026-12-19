/* Chromatic pointer: native fallback, miniature CRT terminal arrow, bounded sparkle trail. */
(()=>{
  const frame=document.getElementById('frame'),play=document.getElementById('play'),panel=document.getElementById('panel');
  const canvas=document.createElement('canvas');canvas.id='chromatic-trail';canvas.setAttribute('aria-hidden','true');document.body.append(canvas);
  const ctx=canvas.getContext('2d');if(!ctx)return;
  const media=matchMedia('(prefers-reduced-motion: reduce)'),reduced=()=>frame.classList.contains('still')||media.matches;
  const palette=['#ff83b9','#ffb77b','#fff3a0','#8bf5bd','#7cdbff','#a6a0ff','#e4a1ff'];
  const arrow=new Path2D('M3 2 L3 19 L8 14.8 L12.3 22 L15.4 20.1 L11.2 13.5 L19.2 13.5 Z');
  let points=[],raf=0,last=null,sequence=0,scale=1,active=false,nextSpark=0;
  // Modal dialogs occupy the browser top layer, above every ordinary z-index.
  // Put the same transparent, non-interactive canvas in that layer while a
  // modal is open, without changing the dialog's focus or input semantics.
  const modalOpen=()=>panel.open&&(panel.dataset.view!=="frequency404");
  const hasPopover=typeof canvas.showPopover==='function';
  function syncLayer(){
    const modal=modalOpen()&&hasPopover;
    const parent=modal?panel:document.body;
    if(canvas.parentNode===parent)return;
    if(hasPopover&&canvas.matches(':popover-open'))canvas.hidePopover();
    canvas.removeAttribute('popover');parent.append(canvas);
    if(modal){
      canvas.setAttribute('popover','manual');
      try{canvas.showPopover();}catch{canvas.removeAttribute('popover');}
    }
  }
  new MutationObserver(()=>{syncLayer();if(last&&eligible(document.elementFromPoint(last.x,last.y))){active=true;frame.classList.add('chromatic-pointer-active');if(!raf)raf=requestAnimationFrame(tick);}else clear();}).observe(panel,{attributes:true,attributeFilter:['open']});
  function eligible(el){return (!modalOpen()||(hasPopover&&canvas.matches(':popover-open')))&&!!el&&frame.contains(el)&&!el.closest('input,textarea,select,[contenteditable],button:disabled,[disabled]')&&!play.hidden&&!reduced();}
  function clear(){points=[];last=null;active=false;nextSpark=0;frame.classList.remove('chromatic-pointer-active');if(raf)cancelAnimationFrame(raf);raf=0;ctx.clearRect(0,0,innerWidth,innerHeight);}
  function resize(){clear();scale=Math.min(2,devicePixelRatio||1);canvas.width=Math.ceil(innerWidth*scale);canvas.height=Math.ceil(innerHeight*scale);ctx.setTransform(scale,0,0,scale,0,0);}
  // Both the arrow and each tiny star are clipped microterminals: animated
  // carrier and sweep beneath fixed raster, with the glow outside the shell.
  function terminalFill(left,top,w,h,now,spacing){
    const period=h,phase=(now*.008)%period,start=top+phase-period;
    const g=ctx.createLinearGradient(0,start,0,start+period*2);
    for(let i=0;i<=palette.length*2;i++)g.addColorStop(i/(palette.length*2),palette[i%palette.length]);
    ctx.fillStyle=g;ctx.fillRect(left,top,w,h);
    const scan=top+(now*.016)%(h+10)-5,band=Math.max(.8,h*.125),shine=ctx.createLinearGradient(0,scan-band,0,scan+band);
    shine.addColorStop(0,'#ffffff00');shine.addColorStop(.5,'#efffff99');shine.addColorStop(1,'#ffffff00');
    ctx.fillStyle=shine;ctx.fillRect(left,scan-band,w,band*2);
    ctx.fillStyle='rgba(25,34,64,.24)';
    for(let y=top+spacing;y<top+h;y+=spacing)ctx.fillRect(left,y,w,spacing*.24);
    ctx.fillStyle='rgba(235,255,255,.20)';
    for(let y=top+spacing*1.33;y<top+h;y+=spacing)ctx.fillRect(left,y,w,spacing*.18);
  }
  function star(x,y,r,color,alpha,now){
    ctx.save();ctx.globalAlpha=alpha;ctx.translate(x,y);
    const shape=new Path2D();shape.moveTo(0,-r);shape.quadraticCurveTo(r*.18,-r*.18,r,0);shape.quadraticCurveTo(r*.18,r*.18,0,r);shape.quadraticCurveTo(-r*.18,r*.18,-r,0);shape.quadraticCurveTo(-r*.18,-r*.18,0,-r);
    shape.closePath();ctx.fillStyle=color;ctx.shadowColor=color;ctx.shadowBlur=3;ctx.fill(shape);ctx.shadowBlur=0;
    ctx.save();ctx.clip(shape);terminalFill(-r,-r,r*2,r*2,now,1.5);ctx.restore();
    ctx.strokeStyle='#f1ffffa0';ctx.lineWidth=.35;ctx.stroke(shape);ctx.restore();
  }
  function drawArrow(x,y,now){
    ctx.save();ctx.translate(x,y);ctx.scale(20/24,20/24);ctx.translate(-3,-2);ctx.lineJoin='round';
    ctx.save();ctx.clip(arrow);terminalFill(0,0,24,24,now,3);ctx.restore();
    // No dark outline; only the thin existing pearl edge.
    ctx.strokeStyle='#f1ffff';ctx.lineWidth=.75;ctx.stroke(arrow);ctx.restore();
  }
  function tick(now){raf=0;ctx.clearRect(0,0,innerWidth,innerHeight);if(!active||!last||!eligible(document.elementFromPoint(last.x,last.y))){clear();return;}
    points=points.filter(p=>now-p.t<p.life);
    if(now>=nextSpark){const n=sequence++,ang=n*2.39996,rad=10+n%3*4;points.push({x:last.x+Math.cos(ang)*rad+4,y:last.y+Math.sin(ang)*rad+6,t:now,i:n,life:520+n%3*85,spark:true});nextSpark=now+180;}
    for(const p of points){const age=(now-p.t)/p.life,u=Math.max(0,1-age);if(p.spark){const alpha=Math.sin(Math.PI*Math.min(1,age*1.15))*.82;star(p.x,p.y,1.1+3.1*Math.sin(Math.PI*age),palette[p.i%7],Math.max(0,alpha),now+p.i*137);}else{ctx.globalAlpha=.22*u*u;ctx.fillStyle=palette[p.i%7];ctx.beginPath();ctx.arc(p.x,p.y,1+2.5*u,0,Math.PI*2);ctx.fill();}}
    ctx.globalAlpha=1;drawArrow(last.x,last.y,now);star(last.x+13,last.y+3,2.1+Math.sin(now*.007)*.55,'#d5ffff',.72+.22*Math.sin(now*.006),now);raf=requestAnimationFrame(tick);
  }
  document.addEventListener('pointermove',e=>{syncLayer();if(e.pointerType!=='mouse'||!eligible(e.target)){clear();return;}const x=e.clientX,y=e.clientY,t=performance.now();if(last){const d=Math.hypot(x-last.x,y-last.y);if(d>=4){const n=Math.min(12,Math.ceil(d/8));for(let i=1;i<=n;i++)points.push({x:last.x+(x-last.x)*i/n,y:last.y+(y-last.y)*i/n,t,i:sequence++,life:280});if(d>12&&sequence%3===0)points.push({x:last.x+5,y:last.y+6,t,i:sequence++,life:490,spark:true});}}last={x,y};if(points.length>48)points.splice(0,points.length-48);active=true;frame.classList.add('chromatic-pointer-active');if(!raf)raf=requestAnimationFrame(tick);},{passive:true});
  document.addEventListener('pointerout',e=>{if(!e.relatedTarget||!frame.contains(e.relatedTarget))clear();});window.addEventListener('blur',clear);window.addEventListener('resize',resize);document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();});media.addEventListener?.('change',clear);resize();
})();
