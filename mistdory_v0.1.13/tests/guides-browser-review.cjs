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




const BASE=process.env.MISTDORY_QA_URL||'http://127.0.0.1:8003';
const pause=ms=>new Promise(r=>setTimeout(r,ms));
let chrome,browser,page;let checks=0;const errors=[];
function ok(value,message){if(!value)throw new Error(message);checks++;console.log('PASS '+message);}
async function evalCode(expression){const result=await page.send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(result.exceptionDetails)throw new Error(result.exceptionDetails.exception?.description||result.exceptionDetails.text);return result.result.value;}
async function go(url){await page.send('Page.navigate',{url});for(let i=0;i<100;i++){await pause(80);if(await evalCode("!!document.querySelector('#farms, #crafting') || !!document.querySelector('#poe2Notice:not([hidden])')"))return;}throw new Error('Load timeout '+url);}
(async()=>{
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'mist-guides-browser-'));
chrome=spawn(process.env.MISTDORY_QA_CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--no-first-run','--no-default-browser-check','--disable-extensions','--disable-background-networking','--remote-debugging-address=127.0.0.1','--remote-debugging-port=0','--remote-allow-origins=*','--user-data-dir='+path.join(dir,'profile'),'about:blank'],{windowsHide:true,cwd:os.tmpdir(),stdio:['ignore','ignore','pipe']});
let log='',endpoint;chrome.stderr.on('data',c=>{log+=c;endpoint=/DevTools listening on (ws:\/\/[^\s]+)/.exec(log)?.[1];});for(let i=0;i<150&&!endpoint;i++)await pause(100);if(!endpoint)throw new Error(log);
browser=await CDP.connect(endpoint);const target=await browser.send('Target.createTarget',{url:'about:blank'});const list=await fetch('http://127.0.0.1:'+new URL(endpoint).port+'/json/list').then(r=>r.json());page=await CDP.connect(list.find(t=>t.id===target.targetId).webSocketDebuggerUrl);await page.send('Page.enable');await page.send('Runtime.enable');page.on('Runtime.exceptionThrown',e=>errors.push(e.exceptionDetails.text));
for(const width of [1440,1024,390])for(const lang of ['en','vi']){
await page.send('Emulation.setDeviceMetricsOverride',{width,height:950,deviceScaleFactor:1,mobile:width===390});await go(BASE+'/guides.html?game=poe1&lang='+lang);
ok(await evalCode("document.querySelectorAll('.guide-section').length===5"),width+' '+lang+' five sections');
ok(await evalCode("document.querySelectorAll('#atlasCards article').length===2"),'two current Atlas');
ok(await evalCode("document.documentElement.scrollWidth<=innerWidth"),'no horizontal overflow');
ok(await evalCode("document.documentElement.lang==="+JSON.stringify(lang)),lang+' language');
ok(await evalCode("document.querySelector('#ultimatum-thread').innerText.includes('TESTING DONT FOLLOW YET')"),'experimental warning kept');
ok(await evalCode("!document.querySelector('#crafting')"),'Crafting is not a sixth guide section');
ok(await evalCode("document.querySelector('#ultimatum .ultimatum-mod-summary').children.length===3"),'Ultimatum has three translated modifier groups');
ok(await evalCode("(()=>{const image=document.querySelector('.ultimatum-mod-figure img');return image.complete&&image.naturalWidth===1920&&image.naturalHeight===802&&image.alt.length>30})()"),'original Ultimatum reference decodes at 1920x802');
ok(await evalCode("(()=>{const a=document.querySelector('.ultimatum-mod-open');return a.target==='_blank'&&a.rel.includes('noopener')&&a.href.endsWith('/assets/images/ultimatum-mods.png')&&a.getBoundingClientRect().height>=44})()"),'full-size image action is accessible and opens native image zoom');
ok(await evalCode("document.querySelector('.ultimatum-mod-open').textContent==="+JSON.stringify(lang==='vi'?'Mở ảnh kích thước đầy đủ':'Open full-size image')),'full-size action localized');
await evalCode("document.querySelector('.ultimatum-mod-figure').scrollIntoView({block:'center'})");await pause(100);
ok(await evalCode("document.documentElement.scrollWidth<=innerWidth"),'Ultimatum image does not overflow viewport');
const modsShot=await page.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(dir,'ultimatum-'+width+'-'+lang+'.png'),Buffer.from(modsShot.data,'base64'));
await evalCode("document.querySelector('#atlasPatch').value='3.29';document.querySelector('#atlasPatch').dispatchEvent(new Event('change'))");ok(await evalCode("document.querySelectorAll('#atlasCards article').length===8"),'archive filter');
const screenshot=await page.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(dir,width+'-'+lang+'.png'),Buffer.from(screenshot.data,'base64'));
}
await evalCode("Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw new Error('denied')}}});document.execCommand=()=>false;document.querySelector('#regex button').click()");await pause(150);
ok(await evalCode("document.querySelector('#regex .copy-status').innerText.includes('thất bại')"),'clipboard denial gives failure');
await evalCode("navigator.clipboard.writeText=async v=>{window.copiedValue=v};document.querySelector('#regex button').click()");await pause(100);ok(await evalCode("window.copiedValue===document.querySelector('#regex textarea').value"),'clipboard preserves exact source');
await go(BASE+'/guides.html?game=poe2&lang=vi');ok(await evalCode("!document.querySelector('#poe2Notice').hidden&&!document.querySelector('#atlas')"),'PoE2 scope notice');
await page.send('Page.navigate',{url:BASE+'/index.html?game=poe1&lang=vi'});await pause(800);ok(await evalCode("document.querySelector('[data-guide-link]').href.includes('lang=vi')&&document.querySelector('[data-guide-link]').href.includes('game=poe1')"),'Home links preserve language and realm');ok(await evalCode("document.querySelector('[data-build-game=poe1]').href.includes('17157168')"),'Builds points to 3.30');
await go(BASE+'/guides.html?game=poe1&lang=en#atlas-329-6');ok(await evalCode("document.querySelector('#atlasPatch').value==='3.29' && !!document.getElementById('atlas-329-6')"),'archived Atlas deep link');
await page.send('Network.enable');await page.send('Network.setBlockedURLs',{urls:['*guides-poe1.json*']});await page.send('Page.navigate',{url:BASE+'/guides.html?lang=vi'});await pause(500);ok(await evalCode("document.querySelector('#guideContent').innerText.includes('Không tải được')"),'guide fetch failure localized');await page.send('Network.setBlockedURLs',{urls:[]});await evalCode("document.querySelector('#guideContent button').click()");await pause(400);ok(await evalCode("!!document.querySelector('#farms')"),'guide retry recovers');

await evalCode("localStorage.setItem('mistdory.realm','poe2')");
await go(BASE+'/guides.html?lang=en');
ok(await evalCode("MistSite.getRealm()==='poe2' && !document.querySelector('#poe2Notice').hidden && !document.querySelector('#atlas')"),'saved PoE2 preference scopes direct guide route');
await go(BASE+'/guides.html?game=poe1&lang=en');
ok(await evalCode("MistSite.getRealm()==='poe1' && !!document.querySelector('#atlas')"),'explicit PoE1 overrides saved preference');
await evalCode("localStorage.setItem('mistdory.realm','poe1')");
await page.send('Network.setBlockedURLs',{urls:['*guides-poe1.json*']});
await page.send('Page.navigate',{url:BASE+'/guides.html?game=poe1&lang=en'});await pause(500);
ok(await evalCode("document.querySelector('#guideContent').innerText.includes('Guides could not be loaded')"),'English guide failure');
await evalCode("MistI18n.setLanguage('vi')");
ok(await evalCode("document.querySelector('#guideContent').innerText.includes('Không tải được') && document.querySelector('#guideContent button').textContent==='Thử lại'"),'failure and retry relocalize EN to VN');
await evalCode("MistI18n.setLanguage('en')");
ok(await evalCode("document.querySelector('#guideContent button').textContent==='Try again'"),'failure retry relocalizes VN to EN');
await page.send('Network.setBlockedURLs',{urls:[]});
const injection=await page.send('Page.addScriptToEvaluateOnNewDocument',{source:"const sourceFetch=window.fetch;window.fetch=(url,options)=>String(url).includes('guides-poe1.json')?new Promise(()=>{}):sourceFetch(url,options);"});
await page.send('Page.navigate',{url:BASE+'/guides.html?game=poe1&lang=en'});await pause(400);
ok(await evalCode("document.querySelector('#guideContent').innerText.includes('Loading guides')"),'English loading state');
await evalCode("MistI18n.setLanguage('vi')");
ok(await evalCode("document.querySelector('#guideContent').innerText.includes('Đang tải hướng dẫn') && !document.querySelector('#guideContent button')"),'loading relocalizes while pending without showing retry');
await page.send('Page.removeScriptToEvaluateOnNewDocument',{identifier:injection.identifier});


await go(BASE+'/guides.html?game=poe1&lang=en#builds');
ok(await evalCode("document.querySelectorAll('.guide-sidebar-links a').length===5 && [...document.querySelectorAll('.guide-sidebar-links a')].map(a=>a.textContent).join('|')==='Atlas|Ultimatum|Build Progress|Regex|Farm Experiments'"),'exact five sidebar sections');
ok(await evalCode("document.querySelector('.build-guide-tree ul ul').innerText.includes('CWS Chieftain') && document.querySelector('.build-guide-tree ul ul').innerText.includes('CWS Gladiator') && !document.querySelector('.build-snapshots')"),'CWS parent exposes nested children without flattened snapshots');
for(const [view,count,ascendancy] of [['ravagebomb',3,'Chieftain'],['cws-chieftain',1,'Chieftain'],['cws-gladiator',5,'Gladiator']]){
await go(BASE+'/guides.html?game=poe1&lang=en&build='+view+'#builds');
ok(await evalCode("document.querySelectorAll('.build-snapshots article').length==="+count),'leaf '+view+' preserves source record count');
ok(await evalCode("[...document.querySelectorAll('.build-snapshots .guide-meta:first-child')].every(p=>p.innerText.includes('"+ascendancy+"'))"),'leaf '+view+' has correct ascendancy');
ok(await evalCode("document.querySelector('.build-guide-tree a[aria-current=page]').href.includes('build='+"+JSON.stringify(view)+")"),'leaf '+view+' active hierarchy URL');
}
for(const width of [1440,1024,390]){
await page.send('Emulation.setDeviceMetricsOverride',{width,height:950,deviceScaleFactor:1,mobile:width===390});await go(BASE+'/guides.html?game=poe1&lang=vi');
await evalCode("document.querySelector('#regex').scrollIntoView()");await pause(120);
ok(await evalCode("document.documentElement.scrollWidth<=innerWidth"),'sidebar '+width+' has no horizontal overflow');
ok(await evalCode("document.querySelector('.guide-sidebar-links a[aria-current]').hash==='#regex' && document.querySelector('#guideSectionSelect').value==='regex'"),'sidebar '+width+' active section follows scroll');
ok(await evalCode("document.querySelector('#regex').getBoundingClientRect().top>=document.querySelector('.nav').getBoundingClientRect().bottom"),'section '+width+' is below sticky header');
if(width>760){ok(await evalCode("document.querySelector('.guide-sidebar').getBoundingClientRect().right<document.querySelector('#guideContent').getBoundingClientRect().left"),'sidebar '+width+' stays on left');await evalCode("document.querySelector('.guide-sidebar-links a[href=\"#farms\"]').focus()");await page.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});await page.send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});await pause(100);ok(await evalCode("location.hash==='#farms'"),'sidebar '+width+' keyboard Enter navigates');}
else {await evalCode("document.querySelector('#guideSectionSelect').focus()");await page.send('Input.dispatchKeyEvent',{type:'keyDown',key:'End',code:'End',windowsVirtualKeyCode:35});await page.send('Input.dispatchKeyEvent',{type:'keyUp',key:'End',code:'End',windowsVirtualKeyCode:35});await page.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});await pause(100);ok(await evalCode("location.hash==='#farms' && document.querySelector('#guideSectionSelect').value==='farms'"),'mobile selector keyboard changes section');}
const shot=await page.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(dir,width+'-sidebar-vi.png'),Buffer.from(shot.data,'base64'));
}
for(const width of [1440,390])for(const lang of ['en','vi']) {
  await page.send('Emulation.setDeviceMetricsOverride',{width,height:950,deviceScaleFactor:1,mobile:width===390});
  await go(BASE+'/crafting.html?game=poe2&lang='+lang);
  ok(await evalCode("document.querySelector('#poe2Notice').hidden && document.querySelectorAll('#crafting article').length===2 && !document.querySelector('#energy-shield-gloves-05') && !document.querySelector('#cws-gladiator-ring')"),'PoE2 craft is populated and separate '+width+' '+lang);
  ok(await evalCode("document.querySelector('#semi-temporalis-amulet-10 h3').textContent==='PoE 2 - 1.0 | Early Semi Temporalis 2.0 - Amulet Craft' && document.querySelectorAll('#semi-temporalis-amulet-10 ol li').length===7 && document.querySelectorAll('#semi-temporalis-ring-10 ol li').length===8 && !document.querySelector('#crafting ol a') && !document.querySelector('#crafting a[href*=\"&t=\"]') && !/\\b\\d{1,2}:\\d{2}\\b/.test(document.querySelector('#crafting').innerText)"),'original title and numbered guides without timecodes '+width+' '+lang);
  ok(await evalCode("document.querySelector('#crafting').innerText.includes('1.0') && document.querySelector('#crafting').innerText.includes('Omen of Abyssal Echoes') && document.documentElement.scrollWidth<=innerWidth"),'patch, cost caveat and layout '+width+' '+lang);
  const shot=await page.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(dir,width+'-poe2-crafting-'+lang+'.png'),Buffer.from(shot.data,'base64'));
}
await go(BASE+'/crafting.html?game=poe1&lang=vi');ok(await evalCode("document.body.dataset.page==='crafting' && document.querySelectorAll('#crafting article').length===5 && document.querySelectorAll('#crafting a').length===4 && document.querySelectorAll('#crafting iframe').length===0 && !document.querySelector('#ravage-bomb-gear a')"),'dedicated crafting has four walkthroughs and pending Ravage Bomb');
for(const lang of ['en','vi']){
await go(BASE+'/crafting.html?game=poe1&lang='+lang);
ok(await evalCode("[...document.querySelectorAll('#crafting a')].every(a=>a.href.startsWith('https://www.youtube.com/watch?v=') && a.target==='_blank' && a.rel.includes('noopener'))"),lang+' crafting links use verified YouTube destinations');
ok(await evalCode("document.querySelector('#cws-gladiator-ring').innerText.includes('PoE - 3.30 | How I craft my CWS Gladiator Ring')"),lang+' crafting preserves original title');
ok(await evalCode("document.querySelector('#crafting a').textContent==="+JSON.stringify(lang==='vi'?'Xem video hướng dẫn':'Watch walkthrough')),lang+' crafting action localized');
ok(await evalCode("!document.querySelector('#ravage-bomb-gear a') && document.documentElement.scrollWidth<=innerWidth"),lang+' pending craft remains unavailable and layout fits');
}
ok(await evalCode("document.querySelector('[data-crafting-link]').pathname.endsWith('/crafting.html') && document.querySelector('[data-crafting-link]').href.includes('lang=vi')"),'Crafting menu points dedicated localized page');
await evalCode("localStorage.setItem('mistdory.realm','poe2')");await go(BASE+'/crafting.html?lang=vi');ok(await evalCode("(!document.querySelector('#poe2Notice').hidden || !!document.querySelector('#semi-temporalis-amulet-10')) && document.querySelector('#poe2Notice').hidden && !!document.querySelector('#semi-temporalis-amulet-10')"),'Crafting respects stored PoE2 scope');
await go(BASE+'/guides.html?game=poe1&lang=vi#crafting');ok(await evalCode("location.pathname.endsWith('/crafting.html') && document.querySelectorAll('#crafting article').length===5"),'legacy crafting anchor reaches dedicated page');

await go(BASE+'/guides.html?game=poe1&lang=en&build=cws-gladiator#builds');
await evalCode("MistI18n.setLanguage('vi')");
ok(await evalCode("new URL(location.href).searchParams.get('build')==='cws-gladiator' && location.hash==='#builds' && document.querySelectorAll('.build-snapshots article').length===5"),'leaf guide survives language switch');
await go(BASE+'/guides.html?game=poe2&lang=vi&build=cws-chieftain#builds');
ok(await evalCode("document.querySelector('[data-poe1-guide]').href.includes('build=cws-chieftain') && document.querySelector('[data-poe1-guide]').href.includes('lang=vi')"),'realm scope return link preserves leaf and language');
await evalCode("document.querySelector('[data-poe1-guide]').click()");await pause(450);
ok(await evalCode("MistSite.getRealm()==='poe1' && document.querySelectorAll('.build-snapshots article').length===1"),'realm return opens correct leaf');
await evalCode("history.back()");await pause(450);
ok(await evalCode("MistSite.getRealm()==='poe2' && !document.querySelector('#poe2Notice').hidden && new URL(location.href).searchParams.get('build')==='cws-chieftain'"),'Back restores scoped leaf URL');
// Shared navigation must retain the current page and library scope.
await page.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
for(const width of [1440,390,320]) for(const route of ['index.html','videos.html','guides.html','crafting.html','about.html','font-preview.html']) {
  await page.send('Emulation.setDeviceMetricsOverride',{width,height:950,deviceScaleFactor:1,mobile:width===390});
  await page.send('Page.navigate',{url:BASE+'/'+route+'?game=poe2&lang=vi'});
  for(let i=0;i<80;i++){if(await evalCode("document.readyState==='complete' && !!document.querySelector('.quick-top') && (!document.querySelector('#guideContent') || (!document.querySelector('#poe2Notice').hidden || !!document.querySelector('#semi-temporalis-amulet-10')))"))break;await pause(80);}
  await pause(100);
  ok(await evalCode("document.querySelectorAll('[data-quick-realm]').length===2 && document.querySelector('[data-quick-realm=poe2]').getAttribute('aria-pressed')==='true' && document.querySelector('.quick-top').getAttribute('aria-label')==='Về đầu trang' && document.querySelector('.quick-top').title==='Về đầu trang' && !document.querySelector('.quick-controls .quick-top') && !!document.querySelector('.quick-top svg[aria-hidden=true]')"),'independent icon and game rail selected/localized '+route+' '+width);
  const pathBefore=await evalCode('location.pathname');
  await evalCode("window.scrollTo(0,document.documentElement.scrollHeight)");await pause(80);
  ok(await evalCode("(()=>{const rail=document.querySelector('.quick-controls').getBoundingClientRect(),top=document.querySelector('.quick-top').getBoundingClientRect(),dock=document.querySelector('.resource-dock')?.getBoundingClientRect();return Math.abs((rail.top+rail.bottom)/2-innerHeight/2)<2 && rail.bottom<top.top && top.bottom<=(dock?.top ?? innerHeight) && rail.right<=innerWidth && document.documentElement.scrollWidth<=innerWidth && [...document.querySelectorAll('[data-quick-realm],.quick-top')].every(b=>b.getBoundingClientRect().width>=44 && b.getBoundingClientRect().height>=44)})()"),'middle rail and separate top clear dock with touch targets '+route+' '+width);
  if(width<1360) ok(await evalCode("(()=>{const rail=document.querySelector('.quick-controls').getBoundingClientRect(),main=document.querySelector('main'),contentRight=main.getBoundingClientRect().right-parseFloat(getComputedStyle(main).paddingRight);return contentRight<rail.left && [...main.querySelectorAll('.guide-sidebar:not([hidden]),.guide-notice:not([hidden]),.game-status-card,.guide-card,.card')].every(n=>n.getBoundingClientRect().right<rail.left)})()"),'reserved mobile gutter clears text/cards/sidebar '+route+' '+width);
  await evalCode("document.querySelector('[data-quick-realm=poe1]').click()");await pause(180);
  ok(await evalCode("location.pathname==="+JSON.stringify(pathBefore)+" && new URL(location.href).searchParams.get('game')==='poe1' && MistSite.getRealm()==='poe1' && document.documentElement.dataset.realm==='poe1' && new URL(location.href).searchParams.get('lang')==='vi' && document.querySelector('[data-quick-realm=poe1]').getAttribute('aria-pressed')==='true'"),'floating switch keeps page and language '+route+' '+width);
  if(route==='guides.html'||route==='crafting.html') {
    ok(await evalCode("document.querySelector('#poe2Notice').hidden && !!document.querySelector('#atlas,#crafting') && document.querySelector('[data-guide-workbook]').href.includes('1nMhuegf') && document.title.includes('PoE 1')"),'PoE1 library and source restored '+route+' '+width);
  }
  await evalCode('history.back()');await pause(180);
  ok(await evalCode("MistSite.getRealm()==='poe2' && document.querySelector('[data-quick-realm=poe2]').getAttribute('aria-pressed')==='true'"),'Back restores game '+route+' '+width);
  if(route==='guides.html'||route==='crafting.html') {
    ok(await evalCode("(!document.querySelector('#poe2Notice').hidden || !!document.querySelector('#semi-temporalis-amulet-10')) && (!document.querySelector('#atlas,#crafting') || !!document.querySelector('#semi-temporalis-amulet-10')) && document.querySelector('[data-guide-workbook]').href.includes('1aGhWarz') && document.querySelector('[data-guide-kicker]').textContent.includes('PoE 2') && document.title.includes('PoE 2')"),'PoE2 library separate with correct source/title '+route+' '+width);
  }
  await evalCode('history.forward()');await pause(150);
  ok(await evalCode("MistSite.getRealm()==='poe1'"),'Forward restores game '+route+' '+width);
  await evalCode("window.scrollTo(0,document.documentElement.scrollHeight);document.querySelector('.quick-top').click()");await pause(60);
  ok(await evalCode('scrollY<2'),'back to top works '+route+' '+width);
  if(['guides.html','crafting.html','videos.html'].includes(route)) {
    await evalCode("document.querySelector('[data-quick-realm=poe2]').click();window.scrollTo(0,0);document.activeElement?.blur()");await pause(100);
    if(route==='videos.html') { await evalCode("document.querySelector('#videosTitle').scrollIntoView()");await pause(100); }
    const shot=await page.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(dir,'realm-'+route.replace('.html','')+'-vi-'+width+'.png'),Buffer.from(shot.data,'base64'));
  }
}
await page.send('Page.navigate',{url:BASE+'/index.html?game=poe2&lang=en'});await pause(250);
for(const target of ['guide','crafting']) {
  await evalCode("document.querySelector('[data-"+target+"-link]').click()");await pause(250);
  ok(await evalCode("MistSite.getRealm()==='poe2' && (!document.querySelector('#poe2Notice').hidden || !!document.querySelector('#semi-temporalis-amulet-10')) && document.documentElement.lang==='en'"),'PoE2 header '+target+' link keeps actual game');
  await page.send('Page.navigate',{url:BASE+'/index.html?game=poe2&lang=en'});await pause(180);
}
await go(BASE+'/guides.html?game=poe1&lang=en&build=cws-gladiator#builds');
await evalCode("document.querySelector('[data-quick-realm=poe2]').focus()");
await page.send('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowRight',code:'ArrowRight',windowsVirtualKeyCode:39});await pause(80);
ok(await evalCode("MistSite.getRealm()==='poe2' && new URL(location.href).searchParams.get('build')==='cws-gladiator' && location.hash==='#builds'"),'keyboard switch retains guide selection');
await evalCode("MistI18n.setLanguage('vi')");
ok(await evalCode("document.title.includes('Hướng dẫn PoE 2') && document.querySelector('#poe2Notice').innerText.includes('Chưa có hướng dẫn PoE 2') && document.querySelector('.quick-top').title==='Về đầu trang' && !!document.querySelector('.quick-top svg')"),'PoE2 library title, empty state and icon relocalize');
await page.send('Network.setBlockedURLs',{urls:['*guides-poe1.json*']});await go(BASE+'/crafting.html?game=poe2&lang=vi');
ok(await evalCode("(!document.querySelector('#poe2Notice').hidden || !!document.querySelector('#semi-temporalis-amulet-10')) && !document.querySelector('#guideContent button') && document.querySelector('#poe2Notice').hidden && !!document.querySelector('#semi-temporalis-amulet-10')"),'PoE2 crafting independent of PoE1 data availability');
await page.send('Network.setBlockedURLs',{urls:[]});
await evalCode("MistI18n.setLanguage('en')");
ok(await evalCode("document.querySelector('.quick-top').title==='Return to top' && document.querySelector('.quick-top').getAttribute('aria-label')==='Return to top' && document.querySelector('.quick-top-tooltip').textContent==='Return to top' && document.querySelector('.quick-top path').getAttribute('d').match(/[mM]/g).length===2"),'English tooltip and accessible icon retain two upward chevrons');
const beforeHover=await evalCode("(()=>{const b=document.querySelector('.quick-top');return {color:getComputedStyle(b).color,rect:b.getBoundingClientRect().toJSON()}})()");
await page.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:beforeHover.rect.x+22,y:beforeHover.rect.y+22});await pause(80);
ok(await evalCode("getComputedStyle(document.querySelector('.quick-top-tooltip')).visibility==='visible' && getComputedStyle(document.querySelector('.quick-top')).color!=="+JSON.stringify(beforeHover.color)+" && getComputedStyle(document.querySelector('.quick-top svg')).animationName==='none'"),'hover reveals tooltip and color without icon animation');
await go(BASE+'/guides.html?game=poe1&lang=vi');
await evalCode('document.fonts.ready');await pause(100);
await evalCode("window.scrollTo(0,document.documentElement.scrollHeight);document.querySelector('.quick-top').focus()");
await page.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
await page.send('Input.dispatchKeyEvent',{type:'char',key:'Enter',code:'Enter',text:'\r',unmodifiedText:'\r',windowsVirtualKeyCode:13});
await page.send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});await pause(80);
const keyboardTopState=await evalCode("({scroll:scrollY,icon:!!document.querySelector('.quick-top svg'),focus:document.activeElement?.tagName,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches})");
ok(keyboardTopState.scroll<2&&keyboardTopState.icon,'icon supports keyboard top action '+JSON.stringify(keyboardTopState));
ok(errors.length===0,'no JS exceptions');console.log(JSON.stringify({checks,dir,errors}));
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(async()=>{try{page?.close();await browser?.send('Browser.close');browser?.close();}catch{}chrome?.kill();});
