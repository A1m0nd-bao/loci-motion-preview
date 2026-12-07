import { previewClock } from './release-runtime.js?v=20261126';
import { fitWebFrame, pagePreviewURL, pageSceneSize } from './page-preview.js?v=christmas-bottom-bar-20261207-clean';

const sources = new Map();

export function previewRelay() {
  addEventListener('message', event => {
    const data = event.data;
    if (event.source !== parent || data?.type !== 'sipplay-page-preview') return;
    if (!['play', 'pause', 'speed', 'loop', 'background'].includes(data.command)) return;
    window.__motionPreview?.[data.command]?.(data.value);
    for (let i = 0; i < frames.length; i++) frames[i].postMessage(data, '*');
  });
}

async function prepare(url, detail, depth = 0) {
  const absolute = new URL(url, document.baseURI);
  if (!sources.has(absolute.href)) {
    sources.set(absolute.href, fetch(absolute).then(response => {
      if (!response.ok) throw new Error('Preview could not load');
      return response.text();
    }).catch(error => {
      sources.delete(absolute.href);
      throw error;
    }));
  }
  return prepareHTML(await sources.get(absolute.href), absolute, detail, depth);
}

async function prepareHTML(html, absolute, detail, depth) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const base = doc.createElement('base');
  base.href = absolute.href;
  const blocksBase = [...doc.querySelectorAll('meta[http-equiv]')].some(meta =>
    meta.httpEquiv.toLowerCase() === 'content-security-policy' && /(?:^|;)\s*base-uri\s+'none'(?:\s*;|\s*$)/.test(meta.content));
  if (!blocksBase) doc.head.prepend(base);
  const script = doc.createElement('script');
  const config = {
    poster: !detail,
    speed: 1,
    background: getComputedStyle(document.documentElement).getPropertyValue('--preview-bg').trim() || '#0a0c10',
    search: absolute.search,
  };
  script.textContent = `(${previewClock.toString()})(${JSON.stringify(config)});(${previewRelay.toString()})();`;
  if (blocksBase) doc.head.prepend(script);
  else base.after(script);
  // Legacy exports hydrate data-srcdoc inside an opaque sandbox. Keep that
  // sandbox and relay commands instead of granting same-origin access.
  if (depth < 3) for (const child of doc.querySelectorAll('iframe')) {
    const inlineAttribute = child.hasAttribute('data-srcdoc') ? 'data-srcdoc' : child.hasAttribute('srcdoc') ? 'srcdoc' : null;
    if (inlineAttribute) {
      child.setAttribute(inlineAttribute, await prepareHTML(child.getAttribute(inlineAttribute), absolute, detail, depth + 1));
    } else if (child.hasAttribute('src')) {
      const childURL = new URL(child.getAttribute('src'), absolute);
      if (childURL.origin !== location.origin) continue;
      child.removeAttribute('src');
      child.srcdoc = await prepare(childURL, detail, depth + 1);
    }
  }
  return '<!doctype html>\n' + doc.documentElement.outerHTML;
}
export function createPageController(host, motion, options = {}) {
  const frame = document.createElement('iframe');
  frame.className = 'web-component-frame';
  frame.title = motion.name + ' · 预览';
  frame.tabIndex = options.detail ? 0 : -1;
  frame.setAttribute('referrerpolicy', 'no-referrer');
  host.dataset.kind = 'web';
  host.classList.toggle('is-composer-preview', motion.id === 'sipplay-input-bar');
  host.append(frame);
  const scene = pageSceneSize(motion.id);
  const releaseFit = fitWebFrame(frame, host, {
    scene: {width: motion.width || scene.width, height: motion.height || scene.height},
    detail: !!options.detail,
  });
  let state = options.detail ? 'play' : 'poster';
  let disposed = false, epoch = 0, timer, speed = 1, loop = true, finishLoad;
  function command(name, value) {
    frame.contentWindow?.postMessage({type: 'sipplay-page-preview', command: name, value}, location.origin);
  }
  let ready;
  function cancelLoad() {
    clearTimeout(timer);
    frame.onload = null;
    finishLoad?.();
    finishLoad = null;
  }
  function load() {
    const current = ++epoch;
    host.querySelector('.web-preview-error')?.remove();
    ready = (async () => {
      const html = await prepare(pagePreviewURL(motion.file, !!options.detail), !!options.detail);
      if (disposed || current !== epoch) return;
      await new Promise(resolve => {
        finishLoad = resolve;
        frame.onload = () => {
          clearTimeout(timer);
          timer = setTimeout(() => {
            if (!disposed && current === epoch) {
              command('speed', speed);
              command('loop', loop);
              command(state === 'play' ? 'play' : 'pause');
            }
            finishLoad = null;
            resolve();
          }, 550);
        };
        frame.srcdoc = html;
      });
    })().catch(() => {
      if (disposed || current !== epoch) return;
      const error = document.createElement('p');
      error.className = 'web-preview-error';
      error.textContent = '预览未载入，请重播或独立打开';
      host.append(error);
    });
  }
  load();
  return {
    element: frame,
    ready: () => ready,
    play() { state = 'play'; command('play'); },
    pause() { state = 'pause'; command('pause'); },
    showPoster() { state = 'poster'; command('pause'); },
    replay() {
      state = 'play';
      cancelLoad();
      command('pause');
      frame.removeAttribute('srcdoc');
      load();
    },
    setLoop(value) { loop = value; command('loop', value); },
    setSpeed(value) { speed = Number(value) || 1; command('speed', speed); },
    destroy() {
      disposed = true;
      epoch++;
      cancelLoad();
      command('pause');
      releaseFit();
      host.classList.remove('is-composer-preview');
      frame.remove();
    },
  };
}
