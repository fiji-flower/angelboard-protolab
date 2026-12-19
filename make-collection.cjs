const fs=require('node:fs'),{createCanvas}=require('@napi-rs/canvas'),F=require('./nacre-board-foundry.js'),S=require('./nacre-board-studio.js');
const w=1920,h=1300,c=createCanvas(w,h),ctx=c.getContext('2d');
const grad=ctx.createLinearGradient(0,0,w,h);grad.addColorStop(0,'#30233b');grad.addColorStop(.5,'#131725');grad.addColorStop(1,'#173039');ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
const rule=ctx.createLinearGradient(50,0,w-50,0);rule.addColorStop(0,'#e1bfff');rule.addColorStop(.5,'#f4d4ac');rule.addColorStop(1,'#9cecd6');
ctx.fillStyle=rule;ctx.fillRect(60,43,w-120,2);ctx.fillStyle='#baedda';ctx.font='20px monospace';ctx.fillText('ANGELMECH  /  COONGLOVE & GLASS',60,88);
ctx.fillStyle='#f8ebf0';ctx.font='64px Georgia';ctx.fillText('Nacre Mobility Foundry',60,158);ctx.font='23px sans-serif';ctx.fillStyle='#c3b9d2';ctx.fillText('NMF–001 · Five original cosmetic shells · HBL–007 RC1',62,200);
const cardW=580,cardH=476,gap=22,top=242;
for(let i=0;i<F.models.length;i++){
 const m=F.models[i],row=i<3?0:1,col=i<3?i:i-3,x=row===0?60+col*(cardW+gap):(w-(2*cardW+gap))/2+col*(cardW+gap),y=top+row*(cardH+gap);
 ctx.fillStyle='#151824';ctx.strokeStyle='#746780';ctx.lineWidth=1.5;ctx.beginPath();ctx.roundRect(x,y,cardW,cardH,12);ctx.fill();ctx.stroke();
 ctx.save();ctx.beginPath();ctx.roundRect(x+3,y+3,cardW-6,348,10);ctx.clip();
 const tmp=createCanvas(900,570);S.draw(tmp,{boardId:m.id},{...S.defaultView,distance:4.35},1.25);ctx.drawImage(tmp,x+3,y+3,cardW-6,348);ctx.restore();
 ctx.fillStyle=m.accent;ctx.font='16px monospace';ctx.fillText(m.code+'  /  '+m.family.toUpperCase(),x+19,y+380);
 ctx.font='34px Georgia';ctx.fillStyle='#f6e7f1';ctx.fillText(m.name,x+19,y+424);
 ctx.font='16px sans-serif';ctx.fillStyle='#bcb7cd';ctx.fillText(m.tag,x+19,y+455);
}
ctx.fillStyle='#bac8ca';ctx.font='16px monospace';ctx.textAlign='center';ctx.fillText('SAME MOVEMENT SYSTEM  ·  FIVE DIFFERENT IDENTITIES',w/2,h-23);
fs.writeFileSync('Nacre-Mobility-Foundry-001.png',c.toBuffer('image/png'));
console.log('Collection sheet rendered:',w+' × '+h);
