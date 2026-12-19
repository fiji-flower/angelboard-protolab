/* HBL-002 prototype rooftop course: standalone geometry contract for tests and the lab. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.RooftopCourse=api;})(globalThis,function(){
 'use strict';
 const bounds={x:54,z0:-54,z1:114},roof={x0:-12,x1:12,z0:36,z1:102,height:7.2};
 const inRoof=(x,z)=>x>=roof.x0&&x<roof.x1&&z>=roof.z0&&z<roof.z1;
 function hill(x,z){
   const ax=Math.abs(x),a=(ax-24)/24,b=(z+42)/96;
   if(a<=0||a>=1||b<=0||b>=1)return {height:0,slopeX:0,slopeZ:0};
   const X=Math.sin(Math.PI*a),Z=Math.sin(Math.PI*b),height=11*X*X*Z*Z;
   return {height,slopeX:11*Math.PI/24*Math.sin(2*Math.PI*a)*Z*Z*Math.sign(x),slopeZ:11*Math.PI/96*Math.sin(2*Math.PI*b)*X*X};
 }
 function terrain(x,z){
   let t={height:0,magnet:1,grip:1,name:'Standard deck',slopeX:0,slopeZ:0};
   if(x>=-24&&x<-12){t.name='Magnetic rail';t.magnet=1.38;t.grip=1.42;}
   if(x>=12&&x<24){t.name='Drift deck';t.magnet=.70;t.grip=.26;}
   if(Math.abs(x)>24&&Math.abs(x)<48&&z>-42&&z<54){Object.assign(t,hill(x,z));t.name='Tidal ridge';}
   if(x>=-6&&x<6&&z>=12&&z<24){t.height=(z-12)*.235;t.name='Launch ramp';t.slopeZ=.235;t.launch=z>=20.5;t.launchDirection=[0,1];}
   if(inRoof(x,z)){t.roofHeight=roof.height;t.roofName='Rooftop deck';t.solidRoof=true;}
   return t;
 }
 return {terrain,bounds,roof,hill,inRoof};
});
