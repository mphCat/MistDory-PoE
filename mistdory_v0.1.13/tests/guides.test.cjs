'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const data = require('../data/guides-poe1.json');
const policy = require('../js/url-policy.js');

test('PoE2 written crafts preserve catalog proof, subtitle provenance and timestamp bounds', () => {
  const snapshot=require('../data/crafting-poe2.json');
  const catalog=require('../data/poe2.json');
  assert.equal(snapshot.game,'poe2');
  assert.equal(snapshot.crafting.find(item=>item.itemTarget==='Gloves').deferred,true);
  const visible=snapshot.crafting.filter(item=>!item.deferred);
  assert.deepEqual(visible.map(item=>item.itemTarget),['Amulet','Ring']);
  for(const id of ['RL1iP_FJoRs','2Ky4YnVSPX8','Rkp7T9ScySo'])assert.equal(catalog.cards.find(card=>card.id===id).type,'CRAFTING');
  for(const item of snapshot.crafting) {
    const video=catalog.cards.find(card=>card.id===item.videoId);
    assert.ok(video);assert.equal(item.title,video.title);
    assert.equal(item.videoUrl,video.url);assert.equal(item.verifiedAt,video.privacyVerifiedAt);
    assert.equal(item.privacyStatus,video.privacyStatus);
    if(item.deferred)continue;
    assert.equal(item.patch,'1.0');assert.equal(item.source.type,'owner-supplied-subtitles');
    const source=fs.readFileSync(path.join(__dirname,'..',item.source.file));
    assert.equal(require('node:crypto').createHash('sha256').update(source).digest('hex').toUpperCase(),item.source.sha256);
    const timecodes=[...source.toString('utf8').matchAll(/^(\d+):(\d+):(\d+(?:\.\d+)?),/gm)].map(m=>Number(m[1])*3600+Number(m[2])*60+Number(m[3]));
    assert.ok(timecodes.length>20);
    assert.ok(item.steps.length>=7);let previous=-1;
    for(const step of item.steps){
      assert.ok(step.seconds>=previous&&step.seconds<=Math.max(...timecodes));previous=step.seconds;
      for(const field of ['title','text'])for(const lang of ['en','vi'])assert.ok(step[field][lang]?.length>5);
      assert.equal(policy.safeExternalUrl(item.videoUrl+'&t='+step.seconds+'s'),item.videoUrl+'&t='+step.seconds+'s');
    }
    assert.ok(item.cautions.length>=2);assert.ok(item.uncertainties.length);
  }
});
test('guide sources have safe links, stable unique IDs and explicit patch boundaries', () => {
  const ids = new Set();
  for (const list of [data.atlas, data.builds, data.regex, data.crafting, data.farms]) for (const item of list) {
    assert.ok(item.id && !ids.has(item.id)); ids.add(item.id);
    for (const key of ['url','pob','source']) if (item[key]) assert.equal(policy.safeExternalUrl(item[key]),item[key]);
  }
  assert.equal(data.atlas.length,14);
  assert.equal(data.atlas.filter(item=>item.patch==='3.30').length,2);
  assert.equal(data.atlas.find(item=>item.id==='ultimatum-thread').status,'testing');
  assert.ok(data.atlas.filter(item=>item.patch!=='3.30').every(item=>item.status==='archived'));
});
test('build variants preserve PoB mapping and cross-patch video labels', () => {
  assert.equal(data.builds[0].pob,'https://pobb.in/Mysp1u5S_9kJ');
  assert.equal(data.builds[2].pob,'https://pobb.in/oGzXvuUWDwXk');
  assert.equal(data.builds[3].pob,'https://pobb.in/pFRwMTqydMEc');
  assert.equal(data.builds[7].pob,'https://pobb.in/s8eA2nk9KaG9');
  assert.ok(data.builds.slice(3).every(item=>item.video.patch==='3.29'&&item.patch==='3.30'));
});
test('crafting walkthroughs match verified public catalog entries while Ravage Bomb remains pending',()=>{
  const catalog=require('../data/poe1.json');
  const pending=data.crafting.filter(item=>item.status==='awaiting-video');
  assert.equal(pending.length,1);assert.equal(pending[0].id,'ravage-bomb-gear');assert.equal(pending[0].videoUrl,null);
  const videos=data.crafting.filter(item=>item.status==='verified-video');assert.equal(videos.length,4);
  assert.deepEqual(videos.map(item=>item.itemTarget).sort(),['Boots','Gloves','Helmet','Ring']);
  for(const item of videos){const video=catalog.cards.find(card=>card.id===item.videoId);assert.ok(video);assert.equal(item.title,video.title);assert.equal(item.videoUrl,video.url);assert.equal(item.privacyStatus,video.privacyStatus);assert.equal(item.verifiedAt,video.privacyVerifiedAt);assert.ok(!Object.hasOwn(item,'steps'));}
});

test('crafting proof keeps the individual watch timestamp after a later day refresh replaces candidate IDs',()=>{
  const catalog=structuredClone(require('../data/poe1.json'));
  const guide=data.crafting.find(item=>item.status==='verified-video');
  const video=catalog.cards.find(card=>card.id===guide.videoId);
  const earlierProof=video.privacyVerifiedAt;
  catalog.source.lastPartialRefresh={mode:'day',complete:false,updatedIds:['abcdefghijk'],completedAt:'2026-12-04T08:00:00Z'};
  assert.ok(!catalog.source.lastPartialRefresh.updatedIds.includes(video.id));
  assert.equal(guide.verifiedAt,earlierProof);
  assert.equal(guide.verifiedAt,video.privacyVerifiedAt);
  assert.notEqual(guide.verifiedAt,catalog.source.lastPartialRefresh.completedAt);
});
test('runtime package includes the guide page and no recipe is inferred from farm results',()=>{
  assert.match(fs.readFileSync(path.join(__dirname,'../scripts/prepare-pages.cjs'),'utf8'),/'guides.html'/);
  assert.match(fs.readFileSync(path.join(__dirname,'../scripts/prepare-pages.cjs'),'utf8'),/'crafting.html'/);
  assert.equal(data.builds.length,9);
  assert.equal(data.builds.filter(item=>item.group==='Fire CWS Chieftain').length,1);
  assert.equal(data.builds.filter(item=>item.group==='Fire CWS Gladiator').length,5);
  assert.equal(data.builds.filter(item=>item.group==='Ravage Bomb').length,3);
  assert.equal(data.farms.find(item=>item.id==='ultimatum-t16').jackpot,'x2 Mir');
  assert.ok(data.farms.every(item=>!Object.hasOwn(item,'netProfit')));
  assert.ok(data.regex.every(item=>item.value.length>0));
});
