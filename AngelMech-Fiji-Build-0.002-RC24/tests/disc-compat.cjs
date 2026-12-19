const {chromium}=require("playwright");
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const {pathToFileURL}=require("node:url");
const development=path.resolve(__dirname,"../game");
const folder=process.argv[2]||(fs.existsSync(path.join(development,"index.html"))?development:path.resolve(__dirname,".."));
const key="angelmech.fiji.disc01.card",url=pathToFileURL(path.resolve(folder,"index.html")).href;
const results=[],errors=[];const note=t=>{console.log(t);results.push(t);};
(async()=>{
 const browser=await chromium.launch({channel:"chrome",headless:true,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{
  async function tab(options,init,arg){
    const ctx=await browser.newContext(options);if(init)await ctx.addInitScript(init,arg);const page=await ctx.newPage();
    page.on("pageerror",e=>errors.push(e.message));await page.goto(url);page.setDefaultTimeout(8000);return {page,ctx};
  }
  const card=(p)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  {
    const {page:p,ctx}=await tab({viewport:{width:390,height:844},isMobile:true,hasTouch:true},()=>{
      const c={format:2,room:"quay",x:-1.65,z:3.35,yaw:0,face:0,items:["keepsake"],entries:["arrival"],rooms:["quay"],credits:127};
      localStorage.setItem("angelmech.fiji.disc01.card",JSON.stringify(c));localStorage.setItem("angelmech.fiji.disc01.preferences",JSON.stringify({resolution:320}));
    });
    await p.getByRole("button",{name:"Load Memory"}).tap();await p.locator(".touchpad").waitFor({state:"visible"});
    const cdp=await ctx.newCDPSession(p);
    async function touchHold(locator,ms){
      const b=await locator.boundingBox();const pos={x:b.x+b.width/2,y:b.y+b.height/2,radiusX:2,radiusY:2};
      await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[pos]});await p.waitForTimeout(ms);
      await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await p.waitForTimeout(400);
    }
    await touchHold(p.getByRole("button",{name:"Walk forward"}),900);let s=await card(p);assert.ok(s.z>=2.48&&s.z<3.20);
    await touchHold(p.getByRole("button",{name:"Step right"}),610);assert.ok((await card(p)).x>-.6);
    const loc=p.locator("#world"),rect=await loc.boundingBox();
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:rect.width*.40,y:rect.height*.48}]});
    await cdp.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:rect.width*.65,y:rect.height*.48}]});
    await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await p.waitForTimeout(425);assert.ok(Math.abs((await card(p)).yaw)>.2);
    await p.locator("#minimap").tap();
    await p.getByRole("button",{name:"Buried",exact:true}).tap();
    assert.ok(await p.locator(".map-canvas").isVisible());await p.locator("#panel-back").tap();
    await p.locator("#pause-btn").tap();await p.getByRole("button",{name:"Settings",exact:true}).tap();
    await p.locator("#opt-frame").selectOption("classic");await p.locator("#panel-back").tap();await p.getByRole("button",{name:"Resume",exact:true}).tap();
    const frame=await p.locator("#frame").boundingBox();assert.ok(Math.abs(frame.width/frame.height-4/3)<.02);
    await p.screenshot({path:path.join(__dirname,"checked-mobile-classic.png")});await ctx.close();
    note("390×844 touch emulation: held direction pad, physical prop collision, touch orbit, map layer, classic 4:3 framing");
  }
  {
    const {page:p,ctx}=await tab({viewport:{width:740,height:545}},()=>{
      localStorage.setItem("angelmech.ordinary-tuesday.v1",JSON.stringify({started:true,scene:"shop",position:1,entries:["arrival","threshold","gesture","photo","cabinet","resonance"],cup:"",reading:"open",token:"kept",note:"A previous walk."}));
    });
    await p.locator("#load-game").click();let s=await card(p);assert.ok(s.items.includes("token"));assert.equal(s.note,"A previous walk.");
    await p.keyboard.down("d");await p.waitForTimeout(340);await p.keyboard.up("d");await p.waitForTimeout(400);
    for(let i=0;i<5&&!(await p.locator("#interact").textContent()).includes("second cup");i++)await p.keyboard.press("q");
    assert.ok((await p.locator("#interact").textContent()).includes("second cup"),JSON.stringify(await card(p)));
    await p.keyboard.press("e");await p.getByRole("button",{name:"Leave it upside down"}).click();await p.getByRole("button",{name:"Write in Fiji’s journal"}).click();
    assert.equal((await card(p)).cup,"wait");assert.equal(await p.locator("textarea").inputValue(),"A previous walk.");await ctx.close();
    note("Earlier walking memory imports position, owned token and journal. Leaving the cup upside down saves the alternate outcome");
  }
  {
    const {page:p,ctx}=await tab({viewport:{width:700,height:460}},()=>{
      const native=HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext=function(type,...args){return /webgl/.test(type)?null:native.call(this,type,...args);};
      localStorage.setItem("angelmech.fiji.disc01.card","{broken");
    });
    assert.ok(await p.locator("#load-game").isDisabled());await p.locator("#new-game").click();assert.equal(await p.locator("#world").getAttribute("data-renderer"),"Software 3D");
    await p.keyboard.down("w");await p.waitForTimeout(800);await p.keyboard.up("w");await p.waitForTimeout(600);assert.ok((await card(p)).z<7.48);
    await p.keyboard.press("j");assert.ok(await p.locator("textarea").isVisible());await ctx.close();
    note("Malformed save recovery and WebGL-disabled software triangle rendering, movement and journal");
  }
  {
    const {page:p,ctx}=await tab({viewport:{width:760,height:520}},()=>{
      Object.defineProperty(window,"localStorage",{configurable:true,get(){throw new DOMException("Unavailable","SecurityError");}});
    });
    await p.locator("#new-game").click();await p.keyboard.press("j");await p.locator("textarea").fill("Session-only note");
    await p.locator("#panel-back").click();await p.keyboard.press("Escape");await p.getByRole("button",{name:"Return to title"}).click();
    await p.locator("#load-game").click();await p.keyboard.press("j");assert.equal(await p.locator("textarea").inputValue(),"Session-only note");await ctx.close();
    note("Storage denied: new game, journal, title and reload from the in-session card all work");
  }
  {
    const {page:p,ctx}=await tab({viewport:{width:980,height:620}},()=>{
      localStorage.setItem("angelmech.fiji.disc01.card",JSON.stringify({format:2,room:"quay",x:.2,z:-4,yaw:0,face:0,items:["keepsake"],rooms:["quay"],entries:["arrival","signal"]}));
    });
    await p.locator("#load-game").click();await p.keyboard.press("e");await p.getByRole("button",{name:"Turn right & enter"}).click();
    await p.locator("#crossing").waitFor({state:"visible"});assert.ok(await p.locator(".model-loader canvas").isVisible());await p.keyboard.press("Enter");
    await p.waitForFunction(()=>document.querySelector("#world").dataset.room==="shop");await ctx.close();
    note("Centerline approach reaches arcade prompt; full-motion threshold turn, opening door and skippable 3D ghost loader");
  }
  assert.deepEqual(errors,[]);fs.writeFileSync(path.join(__dirname,"disc-compat-results.json"),JSON.stringify({passed:results,errors},null,2));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
