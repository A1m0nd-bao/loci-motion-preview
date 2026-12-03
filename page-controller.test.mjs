import assert from 'node:assert/strict';
import vm from 'node:vm';
import {previewRelay} from './page-controller.js';

const parent = {}, stranger = {}, events = [], forwarded = [];
let receive;
vm.runInNewContext(`(${previewRelay.toString()})();`, {
  addEventListener(type, callback) { assert.equal(type, 'message'); receive = callback; },
  parent,
  frames: [{postMessage(data, origin) { forwarded.push({data, origin}); }}],
  window: {__motionPreview: {
    play() { events.push('play'); },
    pause() { events.push('pause'); },
    speed(value) { events.push(value); },
  }},
});

receive({source: stranger, data: {type: 'sipplay-page-preview', command: 'play'}});
receive({source: parent, data: {type: 'other', command: 'play'}});
receive({source: parent, data: {type: 'sipplay-page-preview', command: 'constructor'}});
assert.deepEqual(events, []);
assert.deepEqual(forwarded, []);
for (const [command, value] of [['play'], ['pause'], ['speed', 0.5]]) {
  const data = {type: 'sipplay-page-preview', command, value};
  receive({source: parent, data});
  assert.equal(forwarded.at(-1).data, data);
  assert.equal(forwarded.at(-1).origin, '*');
}
assert.deepEqual(events, ['play', 'pause', 0.5]);
console.log('preview relay validates parent, whitelists commands, and forwards settings');
