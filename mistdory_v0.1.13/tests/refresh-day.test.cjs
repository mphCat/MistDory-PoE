'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const lib=require('../scripts/catalog-lib.cjs');
const {dayWindow,feedEntries,selectDay,applyDay,refreshDay,classifyCandidates}=require('../scripts/refresh-day.cjs');
const window=dayWindow('2026-12-03T08:09:00Z');
test('daily window follows Vietnam midnight and the fixed request cutoff inclusively',()=>{
  assert.equal(window.start,'2026-12-02T17:00:00.000Z');
  const entries=['2026-12-02T16:59:59Z','2026-12-02T17:00:00Z','2026-12-03T08:09:00Z','2026-12-03T08:09:01Z'].map((publishedAt,i)=>({id:String(i),publishedAt}));
  assert.deepEqual(selectDay(entries,window).map(e=>e.id),['1','2']);
  assert.equal(dayWindow('2026-12-03T16:59:59Z').date,'2026-12-03');
  assert.equal(dayWindow('2026-12-03T17:00:00Z').date,'2026-12-04');
});
test('RSS rejects missing absolute dates and wrong channel ownership',()=>{
  const xml='<feed><yt:channelId>'+lib.CHANNEL_ID+'</yt:channelId><entry><yt:videoId>abcdefghijk</yt:videoId><published>2026-12-03T01:00:00Z</published></entry></feed>';
  assert.equal(feedEntries(xml)[0].publishedAt,'2026-12-03T01:00:00Z');
  assert.throws(()=>feedEntries(xml.replace('2026-12-03T01:00:00Z','2 hours ago')));
  assert.throws(()=>feedEntries(xml.replace(lib.CHANNEL_ID,'other')));
});
test('day merge preserves older records, guide rows and full-audit timestamps exactly',()=>{
  const old=lib.readCatalogs().poe1;
  // The partial inspection must be newer than the full audit, even after a catalog refresh.
  const startedAt=new Date(Date.parse(old.source.refreshedAt)+60000).toISOString();
  const completedAt=new Date(Date.parse(startedAt)+60000).toISOString();
  const next=applyDay('poe1',old,{entries:[]},[],new Map(),new Set(),dayWindow(startedAt),{exhaustive:false},startedAt,completedAt);
  assert.deepEqual(next.cards,old.cards);assert.deepEqual(next.guideRows,old.guideRows);
  for(const key of Object.keys(old.source).filter(k=>k!=='lastPartialRefresh'))assert.deepEqual(next.source[key],old.source[key]);
  assert.equal(next.source.lastPartialRefresh.complete,false);
  assert.equal(next.source.lastPartialRefresh.discovery.exhaustive,false);
  assert.throws(()=>lib.verifyCatalogs({poe1:next,poe2:lib.readCatalogs().poe2},{requireRefresh:true}),/stale|full release audit/);
});
test('a new public day video is added without mutating older cards or full-audit metadata',()=>{
  const old=lib.readCatalogs().poe1,id='abcdefghijk',publishedAt='2026-12-03T03:00:00Z',checkedAt='2026-12-03T08:11:00Z';
  const proof={isUnlisted:false,isPrivate:false,playabilityStatus:'OK',channelId:lib.CHANNEL_ID,videoId:id};
  const result={status:'public',title:'Original title',viewCount:128,publishedAt,duration:'12:34',checkedAt,verification:proof};
  const playlist={entries:[{id,playlistPosition:0}]},selected=[{id,publishedAt}];
  const next=applyDay('poe1',old,playlist,selected,new Map([[id,result]]),new Set(),window,{exhaustive:false},'2026-12-03T08:10:00Z',checkedAt);
  assert.equal(next.cards.length,old.cards.length+1);assert.equal(next.cards.find(c=>c.id===id).title,'Original title');
  for(const card of old.cards)assert.deepEqual(next.cards.find(c=>c.id===card.id),card);
  assert.deepEqual(next.guideRows,old.guideRows);assert.deepEqual(next.source.lastRefresh,old.source.lastRefresh);
  assert.equal(next.source.visibilityCheckedAt,old.source.visibilityCheckedAt);
  assert.deepEqual(next.source.lastPartialRefresh.updatedIds,[id]);
  const unverified=new Map([[id,{...result,status:'unverified'}]]);
  assert.throws(()=>applyDay('poe1',old,playlist,selected,unverified,new Set(),window,{exhaustive:false},'2026-12-03T08:10:00Z',checkedAt),/Unverified/);
});
test('empty today discovery never opens old watch pages or Shorts tabs',async()=>{
  const full=require('../scripts/refresh-videos.cjs'),original=full.loadPlaylist,urls=[];
  full.loadPlaylist=async()=>({entries:[]});
  try {
    const result=await refreshDay({until:window.until,dryRun:true,fetcher:async url=>{urls.push(url);return {status:200,text:'<feed><yt:channelId>'+lib.CHANNEL_ID+'</yt:channelId><entry><yt:videoId>abcdefghijk</yt:videoId><published>2026-12-02T00:00:00Z</published></entry></feed>'}}});
    assert.equal(urls.length,1);assert.ok(urls[0].includes('/feeds/videos.xml'));
    assert.deepEqual(result.catalogs.poe1.cards,lib.readCatalogs().poe1.cards);
  }finally{full.loadPlaylist=original;}
});
test('bounded channel classification supports current video lockups and fails unknown candidates',async()=>{
  const fixture=tab=>({metadata:{channelMetadataRenderer:{externalId:lib.CHANNEL_ID}},contents:{twoColumnBrowseResultsRenderer:{tabs:[{tabRenderer:{selected:true,content:{richGridRenderer:{contents:tab==='shorts'?[]:[{richItemRenderer:{content:{lockupViewModel:{contentId:'abcdefghijk',contentType:'LOCKUP_CONTENT_TYPE_VIDEO'}}}}]}}}}]}}});
  const urls=[],fetcher=async url=>{urls.push(url);return {status:200,text:'<script>var ytInitialData = '+JSON.stringify(fixture(url.includes('/shorts')?'shorts':'videos'))+';</script>'}};
  assert.equal((await classifyCandidates([{id:'abcdefghijk'}],fetcher)).size,0);
  assert.equal(urls.length,2);assert.ok(urls.every(url=>!url.includes('watch')));
  await assert.rejects(classifyCandidates([{id:'unknown_123'}],fetcher),/outside bounded/);
});
test('explicit full refresh supersedes partial coverage without weakening full proof checks',()=>{
  const full=require('../scripts/refresh-videos.cjs'),catalogs=lib.readCatalogs(),time=new Date().toISOString();
  const next={};
  for(const [realm,old] of Object.entries(catalogs)){
    const results=new Map(old.cards.map(card=>[card.id,{status:'public',title:card.title,viewCount:card.viewCount,publishedAt:card.publishedAt,duration:card.duration,checkedAt:time,verification:card.publicVerification}]));
    for(const row of Object.values(old.guideRows).flatMap(g=>g.rows)){const id=lib.videoId(row.url);if(id&&!results.has(id))results.set(id,{status:'public',checkedAt:time,verification:row.publicVerification});}
    const playlist={entries:old.cards.map(c=>({id:c.id,playlistPosition:c.playlistPosition})),title:'Fixture',hiddenCount:0,reportedCount:old.cards.length,visibleOccurrences:old.cards.length,pages:1};
    next[realm]=full.makeCatalog(realm,old,playlist,results,time,time);
  }
  assert.doesNotThrow(()=>lib.verifyCatalogs(next,{requireRefresh:true}));
  const bad=structuredClone(next);bad.poe1.cards[0].publicVerification.isUnlisted=true;
  assert.throws(()=>lib.verifyCatalogs(bad,{requireRefresh:true}),/unlisted/);
});
