'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const https = require('node:https');
const { EventEmitter } = require('node:events');
const { request } = require('../scripts/refresh-videos.cjs');

test('YouTube Shorts redirects are upgraded to HTTPS while unsafe destinations reject cleanly', async () => {
  const original = https.request;
  let location = 'http://www.youtube.com/shorts/-kSCPR7QT04?hl=en';
  const seen = [];
  https.request = (target, options, callback) => {
    seen.push(target.href);
    const req = new EventEmitter();req.destroy = () => {};
    req.end = () => queueMicrotask(() => {
      const response = new EventEmitter();response.resume = () => {};
      response.statusCode = seen.length === 1 ? 303 : 200;
      response.headers = seen.length === 1 ? { location } : {};
      callback(response);
      if (response.statusCode === 200) { response.emit('data',Buffer.from('public page'));response.emit('end'); }
    });
    return req;
  };
  try {
    assert.equal((await request('https://www.youtube.com/watch?v=-kSCPR7QT04')).text,'public page');
    assert.deepEqual(seen,['https://www.youtube.com/watch?v=-kSCPR7QT04','https://www.youtube.com/shorts/-kSCPR7QT04?hl=en']);
    for (location of ['https://example.com/watch','http://example.com/watch','http://www.youtube.com:8080/watch','https://user:pass@www.youtube.com/watch']) {
      seen.length = 0;
      await assert.rejects(request('https://www.youtube.com/watch?v=-kSCPR7QT04'),/Unexpected YouTube request destination/);
      assert.equal(seen.length,1);
    }
  } finally { https.request = original; }
});
