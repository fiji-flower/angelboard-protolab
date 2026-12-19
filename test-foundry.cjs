const assert=require('node:assert/strict'),F=require('./nacre-board-foundry.js'),P=require('./hoverboard-physics.js'),crypto=require('node:crypto');
assert.equal(F.models.length,5);const distinct=new Set(),s=P.createState(P.defaults),before=JSON.stringify(s);
for(const m of F.models){
 const hi=F.mesh(m.id,'high'),lo=F.mesh(m.id,'low');assert.ok(hi.length>lo.length&&lo.length>100&&hi.length<1800);
 for(const f of hi){assert.ok(m.mats[f.material]&&f.points.length>=3&&f.points.every(p=>p.length===3&&p.every(Number.isFinite)));}
 const ext=hi.flatMap(f=>f.points);assert.ok(Math.max(...ext.map(p=>Math.abs(p[0])))<.86&&Math.max(...ext.map(p=>Math.abs(p[2])))<1.72);
 distinct.add(crypto.createHash('sha256').update(JSON.stringify(m.profile)).digest('hex'));
 let colors=[],otherColors=[],faces=0;
 const env={detail:'low',eye:[3,3,4],depth:p=>p[2],poly:(p,c)=>{assert.ok(p.every(v=>v.every(Number.isFinite)));assert.ok(/^rgb\(\d+,\d+,\d+\)$/.test(c));colors.push(c);faces++;},time:.6};
 assert.equal(F.render({boardId:m.id},env),lo.length);assert.equal(faces,lo.length);
 F.render({boardId:m.id,glow:0,reflection:0,iridescence:0},{...env,poly:(p,c)=>otherColors.push(c)});
 assert.notDeepEqual(colors,otherColors,'material controls affect displayed colors');
 console.log(m.code,m.name,hi.length+' inspection faces',lo.length+' riding faces');
}
assert.equal(distinct.size,5);assert.deepEqual(F.normalize({boardId:'bad',glow:80,reflection:-2,iridescence:NaN}),{boardId:F.defaults.boardId,glow:1.8,reflection:0,iridescence:1});
assert.equal(JSON.stringify(s),before);
console.log('PASS — five distinct profiles, valid high/low geometry, bounds, material controls, normalization, no physics mutation.');
