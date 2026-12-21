'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const lib=require('./catalog-lib.cjs');
function dayWindow(until=new Date().toISOString()) {
  assert.ok(lib.dateIsValid(until),'Invalid cutoff');
  const end=Date.parse(until), day=new Date(end+7*3600000).toISOString().slice(0,10);
  return {timeZone:'Asia/Ho_Chi_Minh',date:day,start:new Date(Date.parse(day+'T00:00:00+07:00')).toISOString(),until:new Date(end).toISOString()};
}
function feedEntries(xml) {
  assert.ok(xml.includes('<yt:channelId>'+lib.CHANNEL_ID+'</yt:channelId>'),'Unexpected feed channel');
  const entries=[...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([,entry])=>{
    const id=/<yt:videoId>([^<]+)<\/yt:videoId>/.exec(entry)?.[1];
    const publishedAt=/<published>([^<]+)<\/published>/.exec(entry)?.[1];
    assert.match(id||'',lib.VALID_ID);assert.ok(lib.dateIsValid(publishedAt),'Feed publication timestamp missing');
    assert.match(publishedAt,/T\d{2}:\d{2}:\d{2}(?:Z|[+-]\d{2}:\d{2})$/,'Feed needs absolute time');
    return {id,publishedAt};
  });
  assert.ok(entries.length,'Feed has no entries');return entries;
}
function selectDay(entries,window){return entries.filter(e=>Date.parse(e.publishedAt)>=Date.parse(window.start)&&Date.parse(e.publishedAt)<=Date.parse(window.until));}
async function classifyCandidates(candidates,fetcher){
  const shorts=new Set(),normal=new Set();
  for(const tabName of ['shorts','videos']){
    const response=await fetcher('https://www.youtube.com/channel/'+lib.CHANNEL_ID+'/'+tabName+'?hl=en');assert.equal(response.status,200,'Channel '+tabName+' tab unavailable');
    const body=lib.initialJson(response.text,'ytInitialData');assert.equal(body?.metadata?.channelMetadataRenderer?.externalId,lib.CHANNEL_ID,'Unexpected classification channel');
    const tab=body.contents?.twoColumnBrowseResultsRenderer?.tabs?.find(t=>t.tabRenderer?.selected)?.tabRenderer;
    assert.ok(tab?.content?.richGridRenderer,'Unknown channel classification tab');
    if(tabName==='shorts')require('./shorts-lib.cjs').parseItems(tab.content.richGridRenderer.contents).ids.forEach(id=>shorts.add(id));
    else {
      const walk=node=>{if(!node||typeof node!=='object')return;if(node.videoRenderer?.videoId)normal.add(node.videoRenderer.videoId);if(node.lockupViewModel?.contentType==='LOCKUP_CONTENT_TYPE_VIDEO'&&lib.VALID_ID.test(node.lockupViewModel.contentId||''))normal.add(node.lockupViewModel.contentId);Object.values(node).forEach(walk)};walk(tab.content.richGridRenderer.contents);
    }
  }
  for(const candidate of candidates)assert.ok(shorts.has(candidate.id)||normal.has(candidate.id),'Candidate classification outside bounded channel tabs: '+candidate.id);
  return shorts;
}
function applyDay(realm,old,playlist,selected,results,shorts,window,coverage,startedAt,completedAt){
  const next=structuredClone(old), entries=new Map(playlist.entries.map(e=>[e.id,e]));
  const updated=[],excluded=[];
  for(const record of selected){
    if(!entries.has(record.id))continue;
    const result=results.get(record.id);assert.ok(result&&result.status!=='unverified','Unverified day candidate '+record.id);
    if(result.status!=='public'){assert.ok(!next.cards.some(c=>c.id===record.id),'Existing day candidate is no longer public; full reconciliation required');excluded.push(record.id);continue;}
    assert.ok(Date.parse(result.publishedAt)>=Date.parse(window.start)&&Date.parse(result.publishedAt)<=Date.parse(window.until),'Watch publication is outside the requested day');
    const single={...playlist,entries:[entries.get(record.id)]};
    const scratch={...old,guideRows:Object.fromEntries(Object.entries(old.guideRows).map(([key,group])=>[key,{...group,rows:[]}]))};
    const card=require('./refresh-videos.cjs').makeCatalog(realm,scratch,single,results,startedAt,completedAt).cards[0];
    card.isShort=shorts.has(record.id);card.publishedAt=record.publishedAt;
    const index=next.cards.findIndex(c=>c.id===record.id);if(index<0)next.cards.push(card);else next.cards[index]=card;
    updated.push(record.id);
  }
  // Preserve old cards including their recorded playlist positions; equal positions are valid.
  next.cards.sort((a,b)=>a.playlistPosition-b.playlistPosition);
  next.meta.stats[2]=String(next.cards.length);next.source.publicVideoCount=next.cards.length;
  next.source.lastPartialRefresh={mode:'day',complete:false,window,startedAt,completedAt,discovery:coverage,candidateIds:selected.filter(e=>entries.has(e.id)).map(e=>e.id),updatedIds:updated,excludedIds:excluded};
  return next;
}
async function refreshDay({until,dryRun=false,fetcher,wait=ms=>new Promise(r=>setTimeout(r,ms))}={}) {
  const full=require('./refresh-videos.cjs');fetcher=fetcher||full.fetchPage;
  const window=dayWindow(until),startedAt=new Date().toISOString();
  const bytes=Object.fromEntries(Object.keys(lib.REALMS).map(r=>[r,fs.readFileSync(lib.catalogFilename(r))]));
  const old=Object.fromEntries(Object.entries(bytes).map(([r,b])=>[r,JSON.parse(b)]));lib.verifyCatalogs(old);
  const feedUrl='https://www.youtube.com/feeds/videos.xml?channel_id='+lib.CHANNEL_ID;
  const feed=await fetcher(feedUrl);assert.equal(feed.status,200,'Channel RSS unavailable');
  const entries=feedEntries(feed.text),selected=selectDay(entries,window);
  const coverage={method:'Official channel RSS, bounded recent entries; registered playlist membership',url:feedUrl,entryCount:entries.length,earliestPublishedAt:entries.reduce((a,b)=>Date.parse(a)<Date.parse(b.publishedAt)?a:b.publishedAt,entries[0].publishedAt),coversDayStart:entries.some(e=>Date.parse(e.publishedAt)<=Date.parse(window.start)),exhaustive:false};
  const playlists={};for(const realm of Object.keys(lib.REALMS))playlists[realm]=await full.loadPlaylist(realm,fetcher);
  const candidates=selected.filter(e=>Object.values(playlists).some(p=>p.entries.some(v=>v.id===e.id)));
  const results=new Map();let shorts=new Set();
  if(candidates.length){
    // Only initial channel tabs are read; unknown classification blocks instead of guessing.
    shorts=await classifyCandidates(candidates,fetcher);
    for(const [index,candidate] of candidates.entries()){
      if(index)await wait(1500);
      console.log('Checking today candidate '+candidate.id);
      const response=await fetcher(lib.watchUrl(candidate.id)+'&hl=en');
      results.set(candidate.id,lib.parseWatchPage(response.text,response.status,candidate.id));
    }
  }
  const completedAt=new Date().toISOString();
  const next=Object.fromEntries(Object.keys(lib.REALMS).map(r=>[r,applyDay(r,old[r],playlists[r],selected,results,shorts,window,coverage,startedAt,completedAt)]));
  const summary=lib.verifyCatalogs(next,{requireDayRefresh:true});
  if(!dryRun)full.writeTransaction(next,bytes);
  console.log(JSON.stringify({mode:'day',dryRun,window,discovery:coverage,watchPagesChecked:results.size,summary},null,2));return {catalogs:next,summary};
}
module.exports={dayWindow,feedEntries,selectDay,applyDay,refreshDay,classifyCandidates};
