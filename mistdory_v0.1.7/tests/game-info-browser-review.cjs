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
async function go(route){await page.send('Page.navigate',{url:BASE+route});await waitFor("document.querySelectorAll('[data-status-game]').length===2");}
(async()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'mist-game-info-browser-'));
  chrome=spawn(process.env.MISTDORY_QA_CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--no-first-run','--no-default-browser-check','--disable-extensions','--disable-background-networking','--remote-debugging-address=127.0.0.1','--remote-debugging-port=0','--remote-allow-origins=*','--user-data-dir='+path.join(dir,'profile'),'about:blank'],{windowsHide:true,cwd:os.tmpdir(),stdio:['ignore','ignore','pipe']});
  let log='',endpoint;chrome.stderr.on('data',chunk=>{log+=chunk;endpoint=/DevTools listening on (ws:\/\/[^\s]+)/.exec(log)?.[1];});for(let i=0;i<150&&!endpoint;i++)await pause(100);if(!endpoint)throw new Error(log);
  browser=await CDP.connect(endpoint);const target=await browser.send('Target.createTarget',{url:'about:blank'});const list=await fetch('http://127.0.0.1:'+new URL(endpoint).port+'/json/list').then(response=>response.json());page=await CDP.connect(list.find(item=>item.id===target.targetId).webSocketDebuggerUrl);await page.send('Page.enable');await page.send('Runtime.enable');page.on('Runtime.exceptionThrown',event=>errors.push(event.exceptionDetails.text));
  for(const width of [1440,1024,390])for(const lang of ['en','vi'])for(const game of ['poe1','poe2']){
    await page.send('Emulation.setDeviceMetricsOverride',{width,height:950,deviceScaleFactor:1,mobile:width===390});
    await go('/index.html?game='+game+'&lang='+lang);
    ok(await evaluate("document.querySelector('[data-status-game=poe1]').textContent.includes('3.30') && document.querySelector('[data-status-game=poe2]').textContent.includes('0.5.5') && document.querySelector('[data-status-game=poe2]').textContent.includes('Runes of Aldur') && document.querySelector('[data-status-game=poe2]').textContent.includes('Forbidden Rites')"),'Home statuses '+width+' '+lang+' '+game);
    ok(await evaluate("document.querySelector('.game-status-card.is-selected').dataset.statusGame==='"+game+"'"),'Selected realm '+width+' '+lang+' '+game);
    ok(await evaluate("document.querySelector('[data-release-banner]').textContent.includes('PST') && document.querySelector('[data-release-clock]').textContent.includes('"+(lang==='vi'?'ngày lịch':'calendar days')+"')"),'Date-only timezone label '+width+' '+lang+' '+game);
    ok(await evaluate("document.querySelector('[data-release-banner]').textContent.includes('"+(lang==='vi'?'Chưa xác minh giờ':'Launch hour not verified')+"')"),'Unknown hour remains explicit '+width+' '+lang+' '+game);
    ok(await evaluate("document.documentElement.scrollWidth<=innerWidth+1"),'No horizontal overflow '+width+' '+lang+' '+game);
    ok(await evaluate("new URL(document.querySelector('[data-poe2-hub-link]').href).searchParams.get('lang')==='"+lang+"' && new URL(document.querySelector('[data-poe2-hub-link]').href).searchParams.get('game')==='poe2'"),'Hub link language/game '+width+' '+lang+' '+game);
  }
  for(const width of [1440,390])for(const lang of ['en','vi']){
    await page.send('Emulation.setDeviceMetricsOverride',{width,height:950,deviceScaleFactor:1,mobile:width===390});
    await go('/poe2.html?lang='+lang+'#commanders');await waitFor("!!document.querySelector('#commanders')");
    ok(await evaluate("['army','strongholds','commanders'].every(id=>!!document.getElementById(id))"),'Three sourced topics '+width+' '+lang);
    ok(await evaluate("MistSite.getRealm()==='poe2' && new URL(document.querySelector('.nav-logo').href).searchParams.get('game')==='poe2'"),'Hub returns to PoE2 '+width+' '+lang);
    ok(await evaluate("document.querySelector('#sources').textContent.includes('"+(lang==='vi'?'thuật lại gián tiếp':'secondhand recaps')+"')"),'Source confidence labels '+width+' '+lang);
    ok(await evaluate("document.documentElement.scrollWidth<=innerWidth+1"),'Hub mobile/desktop width '+width+' '+lang);
    ok(await evaluate("Array.from(document.querySelectorAll('.game-source-links a')).every(a=>a.protocol==='https:'&&a.rel.includes('noopener'))"),'Safe source actions '+width+' '+lang);
    await waitFor("document.querySelector('#commanders').getBoundingClientRect().top >= document.querySelector('.nav').getBoundingClientRect().bottom-1 && document.querySelector('#commanders').getBoundingClientRect().top < innerHeight");
    ok(true,'Async deep link clears sticky header '+width+' '+lang);
    if(width===390){const shot=await page.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(dir,'hub-'+lang+'.png'),Buffer.from(shot.data,'base64'));}
  }
  await go('/index.html?game=poe1&lang=en');await evaluate("switchRealm('poe2')");
  ok(await evaluate("document.querySelector('.game-status-card.is-selected').dataset.statusGame==='poe2'"),'Realm switch updates status');
  await evaluate("MistI18n.setLanguage('vi')");ok(await evaluate("document.querySelector('[data-release-banner]').textContent.includes('Chưa xác minh giờ') && document.querySelector('[data-status-game=poe1]').textContent.includes('Patch hiện hành')"),'Language change rerenders status and release');
  await evaluate("window.realNow=Date.now;Date.now=()=>Date.parse('2026-12-12T09:00:00Z');document.dispatchEvent(new Event('visibilitychange'));window.dispatchEvent(new Event('pageshow'))");
  ok(await evaluate("document.querySelector('[data-release-clock]').textContent.includes('Đã qua ngày') && !document.querySelector('[data-release-clock]').textContent.includes('-1')"),'Resumed clock recalculates elapsed target without claiming live');
  await evaluate('Date.now=window.realNow');
  await evaluate("localStorage.setItem('mistdory.realm','poe2')");await go('/index.html?game=poe1&lang=en');ok(await evaluate("document.querySelector('.game-status-card.is-selected').dataset.statusGame==='poe1'"),'Explicit realm beats saved preference');
  await go('/index.html?lang=en');ok(await evaluate("document.querySelector('.game-status-card.is-selected').dataset.statusGame==='poe1'"),'Direct Home follows updated saved realm');
  await go('/videos.html?game=poe2&lang=vi');ok(await evaluate("document.querySelector('[data-status-game=poe2]').textContent.includes('0.5.5') && !!document.querySelector('#cardGrid .card')"),'Archive retains video integration');
  for(const route of ['index.html','videos.html','about.html','guides.html','crafting.html','poe2.html']){
    await page.send('Page.navigate',{url:BASE+'/'+route+'?game=poe1&lang=vi'});await waitFor("document.readyState==='complete' && !!document.querySelector('.footer-version')");await evaluate("document.fonts.ready.then(()=>{window.scrollTo(0,document.documentElement.scrollHeight)})");await pause(100);
    ok(await evaluate("document.querySelector('.footer-version').getBoundingClientRect().bottom <= document.querySelector('.resource-dock').getBoundingClientRect().top+1"),'Mobile footer clears resource dock '+route);
    ok(await evaluate("document.querySelector('[data-site-version]').textContent==='v0.1.7'"),'Source footer version '+route);
  }
  await page.send('Page.navigate',{url:BASE+'/font-preview.html?lang=vi'});await waitFor("document.readyState==='complete'");ok(await evaluate("document.querySelector('[data-home-link]').textContent.includes('v0.1.7') && document.documentElement.scrollWidth<=innerWidth+1"),'Typography preview version and mobile width');
  await page.send('Fetch.enable',{patterns:[{urlPattern:'*data/game-info.json*',requestStage:'Request'}]});
  const requestListener=event=>{page.send('Fetch.fulfillRequest',{requestId:event.requestId,responseCode:503,body:''}).catch(()=>{});};page.on('Fetch.requestPaused',requestListener);
  await page.send('Page.navigate',{url:BASE+'/poe2.html?lang=vi'});await waitFor("!!document.querySelector('.game-info-retry')");
  ok(await evaluate("document.querySelector('[data-release-banner]').textContent.includes('Không tải được')"),'Translated failure state');
  await page.send('Fetch.disable');await evaluate("document.querySelector('[data-release-banner] .game-info-retry').click()");await waitFor("!!document.querySelector('#army')");ok(true,'Retry restores launch overview');
  ok(errors.length===0,'No uncaught JavaScript exceptions');
  console.log(JSON.stringify({checks,artifacts:dir},null,2));
})().catch(error=>{console.error(error.stack);process.exitCode=1;}).finally(async()=>{if(browser){try{await browser.send('Browser.close');}catch{}browser.close();}if(page)page.close();if(chrome)chrome.kill();});
