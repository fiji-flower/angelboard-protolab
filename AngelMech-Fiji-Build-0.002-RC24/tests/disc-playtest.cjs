/* Walk through normal controls. Read the memory card only to measure travel
   distances and assert outcomes. No character teleports or debug dispatches. */
const { chromium }=require("playwright");
const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path");
const {pathToFileURL}=require("node:url");
const development=path.resolve(__dirname,"../game");
const folder=process.argv[2]||(fs.existsSync(path.join(development,"index.html"))?development:path.resolve(__dirname,".."));
const url=pathToFileURL(path.resolve(folder,"index.html")).href;
const key="angelmech.fiji.disc01.card",prefsKey="angelmech.fiji.disc01.preferences";
const log=[],errors=[];
(async()=>{
 const browser=await chromium.launch({channel:"chrome",headless:true,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{
  const page=await browser.newPage({viewport:{width:1080,height:720}});page.setDefaultTimeout(6000);
  page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
  const note=m=>{console.log(m);log.push(m);},button=(name)=>page.getByRole("button",{name,exact:true});
  const state=async()=>JSON.parse(await page.evaluate(k=>localStorage.getItem(k),key));
  const qs=s=>page.locator(s);
  async function shot(name){await page.screenshot({path:path.join(__dirname,"checked-"+name+".png")});}
  async function esc(){await page.keyboard.press("Escape");}
  async function driveItem(axis,target){
   for(let i=0;i<9;i++){
    const s=await state(),delta=target-s[axis];if(Math.abs(delta)<.17)return;
    const positive=axis==="x"?"d":"s",negative=axis==="x"?"a":"w",keyName=delta>0?positive:negative;
    await page.keyboard.down(keyName);await page.waitForTimeout(Math.max(60,Math.min(2600,Math.abs(delta)*345)));await page.keyboard.up(keyName);await page.waitForTimeout(392);
   }
   const s=await state();throw Error("Movement blocked reaching "+axis+"="+target+" from "+s.x+","+s.z+" yaw="+s.yaw);
  }
  async function at(x,z,first="x"){
   if(first==="x"){await driveItem("x",x);await driveItem("z",z);}else{await driveItem("z",z);await driveItem("x",x);}
  }
  async function interact(name){
   const sel=qs("#interact");await sel.waitFor({state:"visible"});let attempts=0;
   while(!(await sel.textContent()).includes(name)&&attempts++<7){if(await qs("#cycle").isHidden())break;await page.keyboard.press("q");}
   assert.ok((await sel.textContent()).includes(name),"Expected nearby "+name+", saw "+await sel.textContent());
   await page.keyboard.press("e");
  }
  async function finish(){
   for(let i=0;i<9&&await qs("#speech").isVisible();i++){
    const b=qs("#responses button").first();const s=await b.textContent();if(!s.startsWith("Next")&&s!=="Continue")break;
    await b.click();
   }
  }
  async function room(id){
   await page.waitForFunction(id=>document.querySelector("#world").dataset.room===id,id);
  }
  await page.goto(url);await qs("#new-game").waitFor();assert.ok(await qs("#load-game").isDisabled());
  await button("Instruction Manual").click();assert.match(await qs("#panel-body").textContent(),/third|orbit|Orbit/);await esc();
  await button("World Archive").click();assert.match(await qs("#panel-body").textContent(),/Coonglove & Glass/);await esc();
  await button("Settings").click();await page.locator("#opt-motion").selectOption("still");await page.locator("#opt-resolution").selectOption("320");
  await qs("#opt-sound").click();assert.equal(await qs("#opt-sound").textContent(),"Sound on");await qs("#opt-sound").click();await esc();
  await button("New Game").click();await room("quay");assert.equal(await qs("#world").getAttribute("data-renderer"),"WebGL");
  await page.keyboard.press("i");await button("Counter photograph").click();assert.ok(await qs("img.full-photo").isVisible());await esc();await esc();
  await driveItem("x",-2.75);await interact("tide rail");await finish();
  await page.keyboard.down("a");await page.waitForTimeout(350);await page.keyboard.up("a");await page.waitForTimeout(420);
  assert.ok((await state()).x>=-2.80);await driveItem("x",0);
  await page.mouse.move(500,340);await page.mouse.wheel(0,180);await page.waitForTimeout(1100);assert.ok((await state()).z<7);
  await page.mouse.move(500,340);await page.mouse.down();await page.mouse.move(555,340,{steps:5});await page.mouse.up();await page.waitForTimeout(420);
  assert.ok(Math.abs((await state()).yaw)>.1);await page.keyboard.press("r");await page.waitForTimeout(420);
  // Recenter after a sideways step turns toward its travel direction. Align
  // the camera to the alley with keyboard orbit, then drag the small remainder.
  async function north(){
   const s=await state();let yaw=Math.atan2(Math.sin(s.yaw),Math.cos(s.yaw));
   if(Math.abs(yaw)<.006)return;
   const delta=yaw/.008;
   await page.mouse.move(520,340);await page.mouse.down();await page.mouse.move(520+delta,340,{steps:5});await page.mouse.up();await page.waitForTimeout(400);
  }
  await north();await at(-.72,2.15);await interact("raccoon");await finish();await button("Pocket the tideglass token").click();
  assert.ok((await state()).items.includes("token"));await at(-.72,-4.70);await interact("grate");await finish();
  await at(1.53,-4.02);assert.ok((await state()).entries.includes("signal"));await interact("Sticky Ghosts Arcade");await button("Keep walking").click();
  await interact("Sticky Ghosts Arcade");await button("Turn right & enter").click();await room("shop");note("Physical alley walk, collision, wheel/drag, resident opening, raccoon, grate and arcade entry");
  await at(-2.4,.84);await interact("Tide Tuner");await qs("#tuning-dial").waitFor({state:"visible"});
  for(const num of [50,30,70]){await qs("#tuning-dial").fill(String(num));await button("Lock tone").click();}
  assert.equal((await state()).best,3);await esc();await at(-2.35,-1.29);
  await interact("photograph");await finish();await interact("memory cabinet");await finish();
  await at(-.20,-.28);await at(1.65,.18);await interact("little ghost");await finish();
  assert.ok((await state()).entries.includes("resonance"));await interact("second cup");await button("Turn the cup upright").click();await button("Write in Fiji’s journal").click();
  await button("The kindness survived because someone else can give it.").click();await qs("#reflection").fill("I noticed which way the ghost turned the cup.");await page.waitForTimeout(450);
  await esc();assert.equal((await state()).cup,"turn");assert.equal((await state()).reading,"care");
  note("Three independent evidence objects, cup choice, saved interpretation and personal reflection; Tide Tuner scored 3/3");
  await at(3.57,.28);await at(3.60,-3.38);await interact("merch room");await room("merch");
  for(const [x,action,name,cost] of [[-1.55,"Halo-Tape","Halo-Tape Player",55],[1.55,"Moté","Moté Mini Charm",18]]){
   await at(x,.18);await interact(action);
   const canvas=qs(".item-stage canvas"),start=await canvas.getAttribute("data-angle");await page.keyboard.press("ArrowRight");assert.notEqual(await canvas.getAttribute("data-angle"),start);
   const box=await canvas.boundingBox();await page.mouse.move(box.x+box.width*.45,box.y+box.height*.55);await page.mouse.down();await page.mouse.move(box.x+box.width*.68,box.y+box.height*.57,{steps:6});await page.mouse.up();
   await button("Zoom in").click();await button("Reset preview").click();assert.equal(await canvas.getAttribute("data-angle"),start);
   await shot(action==="Halo-Tape"?"tape":"charm");await button("Acquire for "+cost+" credits").click();
   assert.ok(await button("In Fiji’s inventory").isDisabled());await esc();
  }
  assert.equal((await state()).credits,54);await page.keyboard.press("i");assert.equal(await qs(".gallery button").count(),4);await esc();
  note("Both shelf models inspected by drag and keyboard, zoom/reset and single-charge purchases, inventory 4 items / 54 credits");
  await at(0,2.69);await interact("arcade floor");await room("shop");await north();
  await at(-3.0,-3.42);await interact("upstairs");await room("upstairs");await at(-.12,-.40);await interact("deck");await finish();
  await at(2.52,-2.65);await interact("rooftop");await room("roof");await at(-.65,-.80);await interact("rooftop raccoon");await finish();
  await at(1.89,-2.00);await interact("enamel butterfly");await finish();
  await page.keyboard.press("m");
  for(const name of ["Visible","Hidden","Buried","Remembered"]){await button(name).click();assert.ok(await qs(".map-canvas").isVisible());}
  await button("Hidden").click();assert.match(await qs("#panel-body").textContent(),/Butterfly Gang enamel/);await esc();await shot("roof");
  await at(0,2.66);await interact("listening lounge");await room("upstairs");await north();await at(0,2.96);await interact("Down to the arcade");await room("shop");await north();
  await at(0,.70);await at(0,3.80);await shot("arcade");await page.keyboard.press("Escape");await button("Save Memory").click();
  await page.reload();await button("Load Memory").click();await room("shop");
  const loaded=await state();assert.equal(loaded.credits,54);assert.equal(loaded.best,3);assert.match(loaded.note,/ghost turned/);assert.deepEqual(new Set(loaded.rooms),new Set(["quay","shop","merch","roof","upstairs"]));
  await interact("Return to the coastal alley");await room("quay");
  await page.keyboard.press("Escape");await button("Return to title").click();await button("New Game").click();await button("Keep existing memory").click();assert.ok(await button("Load Memory").isEnabled());
  note("All five room routes in both directions, four map layers, discovery, manual save, reload, title and reset cancellation");
  await button("New Game").click();await button("Start new memory").click();await room("quay");assert.equal((await state()).credits,127);assert.equal((await state()).items.length,1);
  assert.deepEqual(errors,[]);note("New-memory reset restores credits and inventory. Desktop walk completed without page or resource errors.");
  fs.writeFileSync(path.join(__dirname,"disc-results.json"),JSON.stringify({renderer:"WebGL (Chromium SwiftShader)",passed:log,errors},null,2));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
