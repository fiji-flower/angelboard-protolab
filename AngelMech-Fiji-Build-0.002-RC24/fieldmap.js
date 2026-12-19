window.TuesdayChart = (() => {
  const D=window.TuesdayDisc;
  const layers={
    visible:["Visible","Fiji’s position, public rooms and the doors she can use."],
    hidden:["Hidden","Small routes her neighbors have been using all along."],
    buried:["Buried","Sounds and fittings that lead below the surface."],
    remembered:["Remembered","Traces of a place that linger in an object."]
  };
  const pins=[
    ["visible","quay","jgHome","jellyVisit","Unknown Jelly Ghost"],["visible","quay","door","signal","Arcade door"],["visible","quay","serviceGate","gate","Service gate"],["hidden","quay","signalGhost","signalDiscovery","Signal research nest"],["visible","quay","rail","tide","Tide rail"],
    ["visible","shop","stairs","threshold","Lounge stairs"],["visible","shop","merchDoor","threshold","Merch room door"],
    ["visible","shop","game","threshold","Tide Tuner"],["visible","shop","exit","threshold","Alley door"],
    ["visible","upstairs","roofDoor","upstairs","Roof access"],["visible","upstairs","downstairs","upstairs","Arcade stairs"],
    ["visible","merch","merchExit","merch","Arcade door"],["visible","roof","roofExit","roof","Lounge hatch"],
    ["hidden","quay","raccoon","raccoon","Rain-market raccoon"],["hidden","roof","roofRaccoon","roofRaccoon","Rainbow raccoon’s perch"],
    ["hidden","roof","butterfly","butterfly","Butterfly Gang enamel"],["buried","quay","drain","wing","A knock below the grate"],
    ["buried","roof","butterfly","butterfly","Salt inside the hinge"],["remembered","shop","cabinet","cabinet","The cabinet’s borrowed sensation"],
    ["remembered","shop","photo","photo","The uncut lip"],["remembered","shop","cup","resonance","The chair opposite"]
  ];
  const colors={visible:"#c89ed5",hidden:"#9de2d8",buried:"#eab891",remembered:"#f1a0d5"};
  function known(state,layer){return pins.filter(([l,,,entry])=>l===layer&&state.entries.includes(entry));}
  function draw(canvas,state,layer="visible",small=false){
    const ctx=canvas.getContext("2d");if(!ctx)return;
    const W=canvas.width,H=canvas.height,b=D.rooms[state.room].bounds;
    const sx=b[1]-b[0]+2,sz=b[3]-b[2]+2;
    const a=small?Math.min(W/12,H/9):Math.min((W-30)/sx,(H-22)/sz);
    const cx=small?state.x:(b[0]+b[1])/2,cz=small?state.z:(b[2]+b[3])/2;
    const x=n=>Math.round(W/2+(n-cx)*a),z=n=>Math.round(H/2+(n-cz)*a);
    ctx.fillStyle="#251b31";ctx.fillRect(0,0,W,H);
    if(state.room==="quay"){ctx.fillStyle="#3c3a5a";ctx.fillRect(0,0,Math.max(0,x(-3.2)),H);}
    ctx.lineWidth=1;ctx.strokeStyle="#463451";
    for(let col=(x(0)%a+a)%a;col<W;col+=a){ctx.beginPath();ctx.moveTo(Math.floor(col)+.5,0);ctx.lineTo(Math.floor(col)+.5,H);ctx.stroke();}
    for(let row=(z(0)%a+a)%a;row<H;row+=a){ctx.beginPath();ctx.moveTo(0,Math.floor(row)+.5);ctx.lineTo(W,Math.floor(row)+.5);ctx.stroke();}
    const X=x(b[0]-.22),Z=z(b[2]-.22),width=x(b[1]+.22)-X,height=z(b[3]+.22)-Z;
    ctx.fillStyle="#513c5c";ctx.strokeStyle="#c09ec7";ctx.lineWidth=small?1:2;
    if(state.room==="quay"){for(const [a,b,c,d] of D.rooms.quay.regions){ctx.fillRect(x(a),z(c),x(b)-x(a),z(d)-z(c));ctx.strokeRect(x(a),z(c),x(b)-x(a),z(d)-z(c));}}else{ctx.fillRect(X,Z,width,height);ctx.strokeRect(X,Z,width,height);}
    for(const [x0,x1,z0,z1] of D.rooms[state.room].walls){ctx.fillStyle="#82698a";ctx.fillRect(x(x0),z(z0),Math.max(2,x(x1)-x(x0)),Math.max(2,z(z1)-z(z0)));}
    if(window.TuesdayCoast){const C=TuesdayCoast;
      if(state.room==="quay"){ctx.fillStyle="#61506b";ctx.strokeStyle="#bb9cb3";for(const [a,b,c,d] of C.decks){ctx.fillRect(x(a),z(c),x(b)-x(a),z(d)-z(c));ctx.strokeRect(x(a),z(c),x(b)-x(a),z(d)-z(c));}
        ctx.fillStyle="#64525f";ctx.beginPath();C.shore.forEach(([a,b],i)=>i?ctx.lineTo(x(a),z(b)):ctx.moveTo(x(a),z(b)));ctx.closePath();ctx.fill();ctx.stroke();
        const [a,b,c,d]=C.shell;ctx.fillStyle="#4b746f";ctx.fillRect(x(a),z(c),x(b)-x(a),z(d)-z(c));ctx.strokeStyle="#a4ddcc";ctx.strokeRect(x(a),z(c),x(b)-x(a),z(d)-z(c));
        if(!small){ctx.font="11px monospace";ctx.fillStyle="#f2dbb5";ctx.fillText("Coonglove & Glass",x(58),z(13.71)-5);}}
      else if(state.room==="coonglove"){for(const p of C.circles){ctx.fillStyle="#76969e";ctx.beginPath();ctx.arc(x(p.x),z(p.z),p.r*a,0,Math.PI*2);ctx.fill();}}
      for(const o of D.rooms[state.room].objects.filter(o=>Object.hasOwn(C.portals,o.id))){ctx.fillStyle="#f4d8a6";ctx.beginPath();ctx.arc(x(o.x),z(o.z),small?3:4,0,Math.PI*2);ctx.fill();}
    }
    if(window.TuesdayMobility&&state.room==="freeride"){
      const C=RooftopCourse,S=TuesdayMobility.SCALE;ctx.fillStyle="#847393";ctx.strokeStyle="#d9bed8";
      for(const r of C.roofs){ctx.fillRect(x(r.x0*S),z(r.z0*S),Math.max(2,x(r.x1*S)-x(r.x0*S)),Math.max(2,z(r.z1*S)-z(r.z0*S)));}
      for(const r of C.rails){ctx.strokeStyle=r.color;ctx.beginPath();r.points.forEach((pt,i)=>i?ctx.lineTo(x(pt[0]*S),z(pt[2]*S)):ctx.moveTo(x(pt[0]*S),z(pt[2]*S)));ctx.stroke();}
    }
    if(window.TuesdayMobility&&state.room==="coonglove"){for(const m of TuesdayMobility.mounts){ctx.fillStyle=TuesdayMobility.profiles[m.id].color;ctx.beginPath();ctx.arc(x(m.x),z(m.z),small?3:5,0,Math.PI*2);ctx.fill();}}
    if(window.TuesdayMobility&&state.room==="quay"&&TuesdayMobility.available(state,TuesdayMobility.dock.id)){const d=TuesdayMobility.dock;ctx.fillStyle="#caffda";ctx.beginPath();ctx.arc(x(d.x),z(d.z),small?3:5,0,Math.PI*2);ctx.fill();}
    const markers=known(state,layer).filter(p=>p[1]===state.room);
    markers.forEach(([,room,id],i)=>{
      const point=D.rooms[room].objects.find(o=>o.id===id),px=x(point.x),py=z(point.z);
      ctx.fillStyle=colors[layer];ctx.save();ctx.translate(px,py);ctx.rotate(Math.PI/4);ctx.fillRect(-3,-3,6,6);ctx.restore();
      if(!small){ctx.font="bold 11px monospace";ctx.fillStyle="#f9e2f1";ctx.fillText(String(i+1),px+5,py-3);}
    });
    ctx.save();ctx.translate(x(state.x),z(state.z));ctx.rotate(-state.yaw);ctx.fillStyle="#ffd797";ctx.strokeStyle="#38273f";ctx.lineWidth=1.4;
    ctx.beginPath();ctx.moveTo(0,-8);ctx.lineTo(5,5);ctx.lineTo(0,3);ctx.lineTo(-5,5);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
  }
  return {layers,known,draw};
})();
