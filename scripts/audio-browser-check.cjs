/* eslint-disable @typescript-eslint/no-require-imports */
/* Optional browser check: npm install --no-save playwright; BASE_URL selects local/staging. */
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const base=process.env.BASE_URL||'http://127.0.0.1:3005';
const output=process.env.QA_OUTPUT||'artifacts/audio';fs.mkdirSync(output,{recursive:true});
let browser;
(async()=>{
 browser=await chromium.launch({headless:true,...(process.env.BROWSER_EXE?{executablePath:process.env.BROWSER_EXE}:{}),args:['--mute-audio','--no-proxy-server','--enable-unsafe-swiftshader']});
 const report=[],errors=[];
 for(const width of [320,390,1440]){
  const context=await browser.newContext({viewport:{width,height:844},isMobile:width<768,hasTouch:width<768,reducedMotion:width===320?'reduce':'no-preference'});
  await context.addInitScript(()=>{
   window.__music=[];window.__contexts=[];window.__cues=0;
   const OriginalAudio=window.Audio,OriginalContext=window.AudioContext;
   window.Audio=class extends OriginalAudio{constructor(...args){super(...args);window.__music.push(this);}};
   window.AudioContext=class extends OriginalContext{constructor(...args){super(...args);window.__contexts.push(this);}createBufferSource(){const voice=super.createBufferSource();const start=voice.start.bind(voice);voice.start=(...args)=>{window.__cues++;return start(...args);};return voice;}};
  });
  const page=await context.newPage();const requested=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('response',response=>{if(response.url().includes('/audio/')&&response.status()>=400)errors.push(response.status()+' '+response.url());});
  page.on('request',request=>{if(/\/audio\/.*\.(mp3|wav)/.test(request.url()))requested.push(request.url());});
  await page.goto(base+'/game');
  await page.getByRole('button',{name:'开启新生',exact:true}).click();
  await page.locator('.awakening[open]').waitFor();
  assert.equal(requested.length,0,'muted visit downloaded audio');
  await page.locator('.awakening').getByRole('button',{name:'开启声音',exact:true}).click();
  await page.waitForFunction(()=>window.__music.some(audio=>!audio.paused&&audio.readyState>=2));
  await page.getByRole('button',{name:'踏入修仙之路',exact:true}).waitFor({timeout:60000});
  assert.equal(await page.evaluate(()=>window.__music.length),2,'unbounded music elements');
  await page.getByRole('button',{name:'声音设置',exact:true}).click();
  await page.getByRole('checkbox',{name:'背景音乐',exact:true}).uncheck();
  await page.waitForFunction(()=>window.__music.every(audio=>audio.paused));
  await page.getByRole('checkbox',{name:'背景音乐',exact:true}).check();
  await page.waitForFunction(()=>window.__music.some(audio=>!audio.paused));
  await page.getByRole('slider',{name:'游戏音量'}).evaluate(element=>{Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(element,'27');element.dispatchEvent(new Event('input',{bubbles:true}));});
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem('fanren-wiki:audio:v1')).volume===.27);
  await page.keyboard.press('Escape');
  await page.getByRole('button',{name:'声音：开',exact:true}).click();
  await page.waitForFunction(()=>window.__music.every(audio=>audio.paused));
  await page.getByRole('button',{name:'开启声音',exact:true}).click();
  // Simulate the browser visibility signal without switching the user's window.
  await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));});
  await page.waitForFunction(()=>window.__music.every(audio=>audio.paused)&&window.__contexts.every(context=>context.state==='suspended'));
  await page.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));});
  await page.waitForFunction(()=>window.__music.some(audio=>!audio.paused)&&window.__contexts.every(context=>context.state==='running'));
  await page.getByRole('button',{name:'踏入修仙之路',exact:true}).click();
  await page.getByRole('button',{name:'跳过介绍'}).click();
  await page.getByRole('button',{name:/求长生/}).click();
  await page.getByRole('button',{name:'不立命誓'}).click();
  await page.getByRole('heading',{name:'这一段人生，你想怎么过？'}).waitFor();
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'horizontal overflow');
  await page.getByRole('button',{name:'声音设置',exact:true}).click();
  await page.screenshot({path:path.join(output,'controls-'+width+'.png'),fullPage:false});
  await page.keyboard.press('Escape');
  // Choose different plans before time advances: only the current scene may keep playing.
  for(const [focus,mood] of [['游历','wander'],['宗门事务','mystery'],['苦修','peace']]){
   await page.getByRole('button',{name:new RegExp('^[坐行炉令缘隐] *'+focus)}).click();
   await page.waitForFunction(mood=>document.querySelector('.game-audio-panel')?.dataset.mood===mood,mood);
   await page.getByRole('button',{name:'← 换一种过法'}).click();
  }
  await page.waitForFunction(()=>window.__music.filter(audio=>!audio.paused).length===1&&window.__music.some(audio=>!audio.paused&&audio.src.endsWith('peace.mp3')));
  for(const [name,mood,file] of [['嗜血妖狼','beast','beast-battle.mp3'],['劫道散修','rival','rival-battle.mp3']]){
   await page.evaluate(name=>{const run=JSON.parse(localStorage.getItem('fanren-wiki:run:v3'));run.state.enemies=[{id:'audio-test',name,realmSlug:'lianqi'}];localStorage.setItem('fanren-wiki:run:v3',JSON.stringify(run));},name);
   await page.reload();await page.getByRole('button',{name:'恢复声音',exact:true}).click();
   await page.getByRole('button',{name:'历练',exact:true}).click();
   await page.waitForFunction(mood=>document.querySelector('.game-audio-panel')?.dataset.mood===mood,mood);
   await page.waitForFunction(file=>window.__music.some(audio=>audio.src.endsWith(file)&&!audio.paused&&audio.readyState>=2),file);
   await page.getByRole('button',{name:'迎战！'}).click();
   const before=await page.evaluate(()=>window.__cues);
   await page.getByRole('button',{name:/全力出击/}).click();
   await page.waitForFunction(before=>window.__cues>before,before);
   await page.getByRole('button',{name:/催动法宝/}).click();
   await page.getByRole('button',{name:/趁胜追击/}).click();
   await page.waitForFunction(()=>document.querySelector('.game-audio-panel')?.dataset.mood==='peace');
  }
  await page.getByRole('dialog',{name:'战斗',exact:true}).getByRole('button',{name:'继续',exact:true}).click();
  const age=await page.evaluate(()=>JSON.parse(localStorage.getItem('fanren-wiki:run:v3')).state.age);
  await page.getByRole('button',{name:/^坐 *苦修/}).click();
  await page.getByRole('button',{name:'推演这 5 年',exact:true}).click();
  await page.waitForFunction(age=>JSON.parse(localStorage.getItem('fanren-wiki:run:v3')).state.age===age+5,age);
  await page.locator('#game-story article').waitFor();
  const pending=await page.evaluate(()=>JSON.parse(localStorage.getItem('fanren-wiki:run:v3')).state);
  assert(pending.pendingEvent);
  await page.getByRole('link',{name:'图鉴',exact:true}).click();
  await page.getByRole('link',{name:'继续此生',exact:true}).click();
  await page.locator('#game-story article').waitFor();
  await page.getByRole('link',{name:'返回主菜单'}).click();
  await page.getByRole('link',{name:'继续此生',exact:true}).click();
  await page.locator('#game-story article').waitFor();
  // Simulate a v3 save from before the game menu stored pending encounters.
  await page.evaluate(()=>{
   const run=JSON.parse(localStorage.getItem('fanren-wiki:run:v3'));
   delete run.state.pendingEvent;
   localStorage.setItem('fanren-wiki:run:v3',JSON.stringify(run));
  });
  await page.reload();
  await page.locator('#game-story article').waitFor();
  const restored=await page.evaluate(()=>JSON.parse(localStorage.getItem('fanren-wiki:run:v3')).state);
  assert.deepEqual(restored.pendingEvent,pending.pendingEvent);
  assert.equal(restored.turn,pending.turn);
  assert.equal(restored.timeline.length,pending.timeline.length);
  await page.getByRole('navigation',{name:'修仙常用功能'}).waitFor();
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('fanren-wiki:run:v3')).state.age),age+5);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'event layout overflow');
  await page.getByRole('button',{name:'恢复声音',exact:true}).click();
  await page.waitForFunction(()=>window.__music.some(audio=>!audio.paused&&audio.readyState>=2));
  assert.equal(await page.evaluate(()=>window.__music.length),2);
  report.push({width,passed:true,musicElements:2,defaultMuted:true,battleContexts:['beast','rival'],volumePersisted:true,visibilitySignal:true,sceneChanges:true,fiveYearSave:true,legacyEventResume:true,reducedMotion:width===320});
  await context.close();console.log('PASS audio '+width);
 }
 assert.deepEqual(errors,[]);
 fs.writeFileSync(path.join(output,'report.json'),JSON.stringify({base,report,errors},null,2));await browser.close();
})().catch(async error=>{console.error(error);const page=browser?.contexts()[0]?.pages()[0];if(page){await page.screenshot({path:path.join(output,'failure.png')}).catch(()=>{});console.error((await page.locator('body').innerText()).slice(0,4000));}await browser?.close();process.exit(1);});
