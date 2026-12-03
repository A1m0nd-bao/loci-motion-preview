import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';

const source = await readFile(new URL('./releases/v2/cheers-popup/cheers-popup.html', import.meta.url), 'utf8');
const code = source.slice(source.lastIndexOf('<script>') + 8, source.lastIndexOf('</script>'));

function mount(reduced = false) {
  const animations = [], nodes = new Map();
  function element(selector) {
    if (nodes.has(selector)) return nodes.get(selector);
    const attributes = new Set();
    const node = {
      hidden: false,
      animate(frames, options) {
        const animation = {
          selector, frames, options, currentTime: 0, playbackRate: 1, playState: 'running',
          finished: Promise.resolve(),
          pause() { this.playState = 'paused'; },
          play() { this.playState = 'running'; },
          cancel() { this.playState = 'idle'; },
        };
        animations.push(animation);
        return animation;
      },
      focus() {}, addEventListener() {},
      setAttribute(name) { attributes.add(name); },
      removeAttribute(name) { attributes.delete(name); },
      hasAttribute(name) { return attributes.has(name); },
    };
    nodes.set(selector, node);
    return node;
  }
  const window = {};
  vm.runInNewContext(code, {
    window, matchMedia: () => ({matches: reduced}),
    document: {
      hidden: false,
      querySelector: element,
      querySelectorAll: () => [element('.spark-0'), element('.spark-1'), element('.spark-2')],
      addEventListener() {}, dispatchEvent() {},
    },
  });
  return {api: window.cheersPreview, animations, loops: animations.filter(a => a.options.iterations === Infinity)};
}

const demo = mount();
assert.equal(demo.api.duration, 3900);
assert.equal(demo.loops.length, 9);
for (const animation of demo.loops) {
  assert.equal(animation.options.duration, 3900);
  assert.equal(animation.frames[0].offset, 0);
  assert.equal(animation.frames.at(-1).offset, 1);
  if (animation.frames[0].opacity !== 0) assert.equal(animation.frames[0].transform, animation.frames.at(-1).transform);
  assert.equal(animation.frames[0].opacity, animation.frames.at(-1).opacity);
  for (let i = 1; i < animation.frames.length; i++) assert.ok(animation.frames[i].offset > animation.frames[i - 1].offset);
}
assert.equal(demo.loops[0].frames.find(f => f.offset === 0.22).transform, 'translate(3px,-1px) rotate(1deg)');
assert.equal(demo.loops[1].frames.find(f => f.offset === 0.22).transform, 'translate(-3px,-1px) rotate(-1deg)');
for (const hand of demo.loops.slice(0, 2)) {
  assert.equal(hand.frames.find(f => f.offset === 0.228).transform, hand.frames.find(f => f.offset === 0.22).transform);
}
demo.api.seek(-20);
assert.ok(demo.loops.every(a => a.currentTime === 0 && a.playState === 'paused'));
demo.api.seek(4758);
assert.ok(demo.loops.every(a => a.currentTime === 4758 && a.playState === 'paused'));
demo.api.play(); demo.api.play(); demo.api.play();
assert.ok(demo.loops.every(a => a.currentTime === 0 && a.playState === 'running'));
assert.equal(demo.animations.filter(a => a.options.iterations !== Infinity && a.playState === 'running').length, 1);
assert.equal(mount(true).loops.length, 0);
for (const alias of ['index.html', '碰杯弹窗.html']) {
  assert.equal(await readFile(new URL('./releases/v2/cheers-popup/' + alias, import.meta.url), 'utf8'), source);
}
console.log('cheers: contact pose, loop seams, replay cleanup, reduced motion, and HTML aliases pass');
