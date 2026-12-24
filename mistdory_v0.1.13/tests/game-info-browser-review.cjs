'use strict';
const fs=require('fs'),path=require('path'),os=require('os'),{spawn}=require('child_process');
class CDP {
  constructor(socket) {
    this.socket = socket; this.sequence = 0; this.pending = new Map(); this.listeners = new Map();
    socket.addEventListener('message', ({ data }) => {
      const message = JSON.parse(data);
      if (message.id) {
        const pending = this.pending.get(message.id);
        if (!pending) return;
        this.pending.delete(message.id); clearTimeout(pending.timer);
        if (message.error) pending.reject(new Error(message.error.message)); else pending.resolve(message.result);
      } else {
        for (const listener of this.listeners.get(message.method) || []) listener(message.params, message.sessionId);
      }
    });
  }
  static async connect(url) {
    const socket = new WebSocket(url);
    await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }); });
    return new CDP(socket);
  }
  on(method, listener) { if (!this.listeners.has(method)) this.listeners.set(method, []); this.listeners.get(method).push(listener); }
  send(method, params = {}, sessionId) {
    return new Promise((resolve, reject) => {
      const id = ++this.sequence;
      const timer = setTimeout(() => { this.pending.delete(id); reject(new Error('CDP timeout: ' + method)); }, 20000);
      this.pending.set(id, { resolve, reject, timer });
      this.socket.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
    });
  }
  close() { this.socket.close(); }
}

const BASE=process.env.MISTDORY_QA_URL||'http://127.0.0.1:8017';
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
let chrome,browser,page,checks=0;const errors=[];
function ok(value,message){if(!value)throw new Error(message);checks++;console.log('PASS '+message);}
async function evaluate(expression){const value=await page.send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(value.exceptionDetails)throw new Error(value.exceptionDetails.exception?.description||value.exceptionDetails.text);return value.result.value;}
async function waitFor(expression){for(let i=0;i<100;i++){if(await evaluate(expression))return;await pause(80);}throw new Error('Timeout: '+expression);}
async function go(route){await page.send('Page.navigate',{url:BASE+route});await waitFor("document.querySelectorAll('[data-status-game]').length===1");}
(async()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'mist-inline-game-browser-'));
  chrome=spawn(process.env.MISTDORY_QA_CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--no-first-run','--no-default-browser-check','--disable-extensions','--disable-background-networking','--remote-debugging-address=127.0.0.1','--remote-debugging-port=0','--remote-allow-origins=*','--user-data-dir='+path.join(dir,'profile'),'about:blank'],{windowsHide:true,cwd:os.tmpdir(),stdio:['ignore','ignore','pipe']});
  let log='',endpoint;chrome.stderr.on('data',chunk=>{log+=chunk;endpoint=/DevTools listening on (ws:\/\/[^\s]+)/.exec(log)?.[1];});for(let i=0;i<150&&!endpoint;i++)await pause(100);if(!endpoint)throw new Error(log);
  browser=await CDP.connect(endpoint);const target=await browser.send('Target.createTarget',{url:'about:blank'});const list=await fetch('http://127.0.0.1:'+new URL(endpoint).port+'/json/list').then(response=>response.json());page=await CDP.connect(list.find(item=>item.id===target.targetId).webSocketDebuggerUrl);await page.send('Page.enable');await page.send('Runtime.enable');page.on('Runtime.exceptionThrown',event=>errors.push(event.exceptionDetails.text));
  await page.send('Page.addScriptToEvaluateOnNewDocument',{source:"Date.now=()=>Date.parse('2026-12-10T09:00:00Z')"});
  const fixture = structuredClone(require('../data/game-info.json'));
  fixture.releases = ['poe1','poe2'].map(game => ({ ...fixture.release, game, precision:'instant', instant:'2026-12-11T19:00:00Z' }));
  let fixtureActive = true;
  await page.send('Fetch.enable',{patterns:[{urlPattern:'*data/game-info.json*',requestStage:'Request'}]});
  page.on('Fetch.requestPaused', event => {
    if (fixtureActive) page.send('Fetch.fulfillRequest',{requestId:event.requestId,responseCode:200,responseHeaders:[{name:'Content-Type',value:'application/json'}],body:Buffer.from(JSON.stringify(fixture)).toString('base64')}).catch(()=>{});
  });
  for (const game of ['poe1','poe2']) for (const lang of ['en','vi']) {
    await go('/index.html?game='+game+'&lang='+lang);
    ok(await evaluate("document.querySelector('[data-release-banner] h3').textContent.includes('Conquerors') && document.querySelector('[data-release-banner]').closest('[data-status-game]').dataset.statusGame==='"+game+"'"),'Synthetic future release belongs to selected game '+game+' '+lang);
    await evaluate("Date.now=()=>Date.parse('2026-12-11T19:00:00Z');window.dispatchEvent(new Event('pageshow'))");
    ok(await evaluate("!document.querySelector('[data-release-banner]')"),'Exact expiry removes banner '+game+' '+lang);
  }
  fixture.releases = [];
  await go('/index.html?game=poe2&lang=en');
  ok(await evaluate("!document.querySelector('[data-release-banner]') && !!document.querySelector('#poe2-details')"),'No scheduled releases leaves no empty banner');
  fixture.releases = [fixture.release]; // Keep legacy date-only scenarios independent of current production schedules.
  for(const width of [1440,1024,390])for(const lang of ['en','vi'])for(const game of ['poe1','poe2']){
    await page.send('Emulation.setDeviceMetricsOverride',{width,height:950,deviceScaleFactor:1,mobile:width===390});await go('/index.html?game='+game+'&lang='+lang);
    ok(await evaluate("document.querySelector('[data-status-game]').dataset.statusGame==='"+game+"'"),'Only selected game '+width+' '+lang+' '+game);
    ok(await evaluate("!!(document.querySelector('#heroSection').compareDocumentPosition(document.querySelector('#game-status')) & Node.DOCUMENT_POSITION_FOLLOWING) && !!(document.querySelector('#game-status').compareDocumentPosition(document.querySelector('[data-league-game]')) & Node.DOCUMENT_POSITION_FOLLOWING)"),'Status after hero and before personal roadmap '+width+' '+lang+' '+game);
    ok(await evaluate("!document.querySelector('.nav-links a[href*=\"poe2.html\"]') && !document.body.textContent.includes('Around Wraeclast')"),'No separate hub navigation/global heading '+width+' '+lang+' '+game);
    ok(await evaluate("document.documentElement.scrollWidth<=innerWidth+1"),'No horizontal overflow '+width+' '+lang+' '+game);
    if(game==='poe1'){
      ok(await evaluate("document.querySelector('[data-status-game]').textContent.includes('3.30') && !document.querySelector('[data-release-banner], [data-poe2-topics]')"),'PoE1 card excludes PoE2 launch '+width+' '+lang);
    }else{
      ok(await evaluate("document.querySelector('[data-status-game] .game-patch').textContent.includes('1.0.1') && document.querySelector('.game-league-list').textContent.includes('Conquerors of Wraeclast') && !document.querySelector('.game-league-list').textContent.includes('Forbidden Rites')"),'Verified current PoE2 status '+width+' '+lang);
      ok(await evaluate("document.querySelector('[data-release-banner]').closest('[data-status-game]').dataset.statusGame==='poe2' && document.querySelector('[data-poe2-topics]').closest('[data-status-game]').dataset.statusGame==='poe2'"),'Release and topics nested inside PoE2 card '+width+' '+lang);
      ok(await evaluate("document.querySelector('[data-release-banner]').textContent.includes('PST') && document.querySelector('[data-release-clock]').textContent.includes('"+(lang==='vi'?'ngày lịch':'calendar days')+"') && !document.querySelector('#poe2-details').open"),'Date precision and compact default '+width+' '+lang);
    }
    if(width!==1024){await evaluate("document.querySelector('#game-status').scrollIntoView()");await pause(80);const shot=await page.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(dir,game+'-'+lang+'-'+width+'.png'),Buffer.from(shot.data,'base64'));}
  }
  await go('/index.html?game=poe2&lang=en');await evaluate("document.querySelector('#poe2-details').open=true;document.querySelector('#commanders').scrollIntoView()");await pause(80);
  await evaluate("MistI18n.setLanguage('vi')");await pause(100);
  ok(await evaluate("document.querySelector('#poe2-details').open && document.querySelector('#commanders').textContent.includes('Chỉ huy')"),'Language change preserves expanded topic');
  ok(await evaluate("document.querySelector('#commanders').getBoundingClientRect().top>=document.querySelector('.nav').getBoundingClientRect().bottom-1 && document.querySelector('#commanders').getBoundingClientRect().top<innerHeight"),'Language change retains topic scroll context');
  const topicShot=await page.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(dir,'poe2-topics-vi-390.png'),Buffer.from(topicShot.data,'base64'));
  await evaluate("switchRealm('poe1')");ok(await evaluate("document.querySelectorAll('[data-status-game]').length===1 && document.querySelector('[data-status-game]').dataset.statusGame==='poe1' && !document.querySelector('[data-release-clock]')"),'Switch clears PoE2 banner and clock');
  await evaluate('history.back()');await waitFor("document.querySelector('[data-status-game]').dataset.statusGame==='poe2'");ok(await evaluate("document.querySelectorAll('[data-release-clock]').length===1 && document.querySelector('#poe2-details').open"),'Back restores one inline PoE2 clock and expansion');
  await evaluate('history.forward()');await waitFor("document.querySelector('[data-status-game]').dataset.statusGame==='poe1'");ok(true,'Forward restores selected PoE1 card');
  await evaluate("localStorage.setItem('mistdory.realm','poe1')");await go('/index.html?lang=vi#commanders');await waitFor("document.querySelector('#poe2-details')?.open");ok(await evaluate("document.querySelector('[data-status-game]').dataset.statusGame==='poe2'"),'Implicit topic deep link chooses PoE2 over saved PoE1');
  await go('/index.html?game=poe1&lang=vi');ok(await evaluate("document.querySelector('[data-status-game]').dataset.statusGame==='poe1'"),'Explicit realm wins over saved PoE2');
  for(const anchor of ['launch','army','strongholds','commanders','campaign','classes','reforging','release-updates','sources','unknown']){
    await go('/poe2.html?lang=vi&game=poe1&next=https://evil.test/#'+anchor);const expected=anchor==='unknown'?'launch':anchor;await waitFor("location.pathname.endsWith('/index.html') && location.hash==='#"+expected+"'");ok(await evaluate("new URL(location.href).searchParams.get('game')==='poe2' && new URL(location.href).searchParams.get('lang')==='vi' && !new URL(location.href).searchParams.has('next')"),'Legacy safe inline redirect '+anchor);
  }
  await evaluate("window.realNow=Date.now;Date.now=()=>Date.parse('2026-12-12T09:00:00Z');document.dispatchEvent(new Event('visibilitychange'));window.dispatchEvent(new Event('pageshow'))");ok(await evaluate("!document.querySelector('[data-release-banner], [data-release-clock]') && !!document.querySelector('#poe2-details')"),'Resumed expired release disappears while topics remain');await evaluate('Date.now=window.realNow');
  await go('/videos.html?game=poe2&lang=vi');ok(await evaluate("document.querySelectorAll('[data-status-game]').length===1 && !!document.querySelector('#cardGrid .card') && document.querySelector('[data-release-banner]').closest('[data-status-game]')"),'Archive selected-game integration');
  for(const route of ['index.html','videos.html','about.html','guides.html','crafting.html']){
    await page.send('Page.navigate',{url:BASE+'/'+route+'?game=poe1&lang=vi'});await waitFor("document.readyState==='complete' && !!document.querySelector('.footer-version')");await evaluate("document.fonts.ready.then(()=>window.scrollTo(0,document.documentElement.scrollHeight))");await pause(100);ok(await evaluate("!document.querySelector('.nav-links a[href*=\"poe2.html\"]') && document.querySelector('.footer-version').getBoundingClientRect().bottom<=document.querySelector('.resource-dock').getBoundingClientRect().top+1"),'No hub menu and footer clearance '+route);
  }
  fixtureActive = false;
  await page.send('Fetch.enable',{patterns:[{urlPattern:'*data/game-info.json*',requestStage:'Request'}]});page.on('Fetch.requestPaused',event=>{page.send('Fetch.fulfillRequest',{requestId:event.requestId,responseCode:503,body:''}).catch(()=>{});});await page.send('Page.navigate',{url:BASE+'/index.html?game=poe2&lang=vi'});await waitFor("!!document.querySelector('.game-info-retry')");ok(await evaluate("document.querySelector('#game-status').textContent.includes('Không tải được') && !document.querySelector('[data-release-clock]')"),'Translated failure clears inline data');
  await evaluate("switchRealm('poe1')");await page.send('Fetch.disable');await evaluate("document.querySelector('.game-info-retry').click()");await waitFor("document.querySelector('[data-status-game]')?.dataset.statusGame==='poe1'");ok(await evaluate("!document.querySelector('[data-release-banner]')"),'Retry uses latest selected game');await evaluate("switchRealm('poe2')");ok(await evaluate("document.querySelectorAll('[data-release-clock]').length===1"),'Recovered PoE2 has exactly one clock');
  for(const lang of ['en','vi']) {
    await go('/index.html?game=poe2&lang='+lang+'#classes');
    await waitFor("document.querySelector('#poe2-details')?.open");
    ok(await evaluate("document.querySelectorAll('[data-poe2-topics] .game-topic:not(.game-source-notes)').length===7 && document.querySelector('#classes').textContent.includes('Shadow')"),'Seven sourced bilingual release topics '+lang);
    ok(await evaluate("document.querySelector('#commanders').textContent.includes('Waystones') && document.querySelector('#reforging').textContent.includes('fractured')"),'Official commander and reforging details '+lang);
    ok(await evaluate("document.querySelector('[data-poe2-topics]').textContent.includes('2026-12-03') && document.querySelector('[data-status-game] .game-inspected').textContent.includes('2026-12-24') && document.querySelector('#classes a').href==='https://pathofexile2.com/fullrelease'"),'Refreshed inspection dates and official links '+lang);
    for(const width of [1440,390]) {
      await page.send('Emulation.setDeviceMetricsOverride',{width,height:950,deviceScaleFactor:1,mobile:width===390});
      await pause(120);
      await evaluate("document.querySelector('#campaign').scrollIntoView()");await pause(120);
      ok(await evaluate("document.documentElement.scrollWidth<=innerWidth+1"),'Expanded new topics fit '+lang+' '+width);
      const shot=await page.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(dir,'fullrelease-'+lang+'-'+width+'.png'),Buffer.from(shot.data,'base64'));
    }
  }
  for(const anchor of ['campaign','classes','reforging','release-updates']) {
    await evaluate("localStorage.setItem('mistdory.realm','poe1')");await go('/index.html?lang=vi#'+anchor);
    await waitFor("document.querySelector('#poe2-details')?.open");
    ok(await evaluate("document.querySelector('[data-status-game]').dataset.statusGame==='poe2' && document.querySelector('#"+anchor+"').getBoundingClientRect().top>=document.querySelector('.nav').getBoundingClientRect().bottom-1"),'New implicit deep link selects PoE2 and clears header '+anchor);
  }
  ok(errors.length===0,'No uncaught JavaScript exceptions');console.log(JSON.stringify({checks,artifacts:dir},null,2));
})().catch(error=>{console.error(error.stack);process.exitCode=1;}).finally(async()=>{if(browser){try{await browser.send('Browser.close');}catch{}browser.close();}if(page)page.close();if(chrome)chrome.kill();});
