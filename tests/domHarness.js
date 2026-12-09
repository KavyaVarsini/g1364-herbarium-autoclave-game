'use strict';

const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');

function createClassList(initial = []) {
  const set = new Set(initial.filter(Boolean));
  return {
    add(...names) {
      for (const n of names) if (n) set.add(n);
    },
    remove(...names) {
      for (const n of names) set.delete(n);
    },
    toggle(name, force) {
      if (force === undefined) {
        if (set.has(name)) {
          set.delete(name);
          return false;
        }
        set.add(name);
        return true;
      }
      if (force) {
        set.add(name);
        return true;
      }
      set.delete(name);
      return false;
    },
    contains(name) {
      return set.has(name);
    },
    toString() {
      return Array.from(set).join(' ');
    }
  };
}

function createCanvasCtx() {
  const noop = () => {};
  const grad = () => ({ addColorStop: noop });
  return {
    save: noop,
    restore: noop,
    setTransform: noop,
    clearRect: noop,
    fillRect: noop,
    strokeRect: noop,
    beginPath: noop,
    closePath: noop,
    moveTo: noop,
    lineTo: noop,
    arc: noop,
    arcTo: noop,
    ellipse: noop,
    quadraticCurveTo: noop,
    bezierCurveTo: noop,
    rect: noop,
    clip: noop,
    fill: noop,
    stroke: noop,
    translate: noop,
    rotate: noop,
    scale: noop,
    setLineDash: noop,
    fillText: noop,
    strokeText: noop,
    measureText: (txt) => ({ width: String(txt || '').length * 7 }),
    createLinearGradient: grad,
    createRadialGradient: grad,
    font: '',
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    lineCap: 'butt',
    lineJoin: 'miter',
    textAlign: 'left',
    textBaseline: 'alphabetic',
    globalAlpha: 1,
    shadowColor: 'transparent',
    shadowBlur: 0
  };
}

class MockElement {
  constructor(tagName = 'div', attrs = {}) {
    this.tagName = tagName.toUpperCase();
    this.id = attrs.id || '';
    this.attributes = { ...attrs };
    this.classList = createClassList((attrs.class || '').split(/\s+/));
    this.dataset = {};
    for (const [k, v] of Object.entries(attrs)) {
      if (k.startsWith('data-')) {
        const camel = k.slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase());
        this.dataset[camel] = v;
      }
    }
    this.children = [];
    this.parentNode = null;
    this.listeners = new Map();
    this.style = { cssText: '' };
    this.textContent = attrs.textContent || '';
    this._innerHTML = '';
    this.disabled = Object.prototype.hasOwnProperty.call(attrs, 'disabled');
    this.checked = Object.prototype.hasOwnProperty.call(attrs, 'checked');
    this.value = attrs.value !== undefined ? String(attrs.value) : '';
    this.type = attrs.type || '';
    this.width = attrs.width ? Number(attrs.width) : 1100;
    this.height = attrs.height ? Number(attrs.height) : 580;
    this._ctx = null;
  }

  get className() {
    return this.classList.toString();
  }

  set className(val) {
    this.classList = createClassList(String(val || '').split(/\s+/));
  }

  get innerHTML() {
    return this._innerHTML;
  }

  set innerHTML(val) {
    this._innerHTML = String(val || '');
    if (this._innerHTML === '') {
      this.children = [];
    }
  }

  appendChild(child) {
    child.parentNode = this;
    this.children.push(child);
    return child;
  }

  append(...nodes) {
    for (const n of nodes) this.appendChild(n);
  }

  addEventListener(type, fn) {
    if (!this.listeners.has(type)) this.listeners.set(type, []);
    this.listeners.get(type).push(fn);
  }

  dispatchEvent(evt) {
    const list = this.listeners.get(evt.type) || [];
    evt.target = evt.target || this;
    evt.preventDefault = evt.preventDefault || (() => {});
    for (const fn of list) fn.call(this, evt);
    return true;
  }

  click() {
    if (this.disabled) return;
    this.dispatchEvent({ type: 'click', target: this });
  }

  setAttribute(k, v) {
    this.attributes[k] = String(v);
    if (k === 'id') this.id = String(v);
    if (k === 'class') this.className = String(v);
  }

  getAttribute(k) {
    return Object.prototype.hasOwnProperty.call(this.attributes, k) ? this.attributes[k] : null;
  }

  getBoundingClientRect() {
    if (this.id === 'game-canvas') {
      return { left: 20, top: 80, width: this.width || 1100, height: this.height || 580, right: 1120, bottom: 660 };
    }
    return { left: 100, top: 20, width: 200, height: 48, right: 300, bottom: 68 };
  }

  getContext(type) {
    if (type !== '2d') return null;
    if (!this._ctx) this._ctx = createCanvasCtx();
    return this._ctx;
  }

  setPointerCapture() {}
}

function parseAttributes(attrStr) {
  const attrs = {};
  const re = /([a-zA-Z0-9:-]+)(?:="([^"]*)")?/g;
  let m;
  while ((m = re.exec(attrStr))) {
    attrs[m[1]] = m[2] !== undefined ? m[2] : '';
  }
  return attrs;
}

function loadApp(options = {}) {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const byId = new Map();
  const allElements = [];

  const tagRe = /<(meta|section|header|main|div|span|button|input|select|option|canvas|h1|h2|h3|p|label)\b([^>]*)>/gi;
  let match;
  while ((match = tagRe.exec(html))) {
    const tag = match[1];
    const attrs = parseAttributes(match[2] || '');
    const el = new MockElement(tag, attrs);
    allElements.push(el);
    if (attrs.id) {
      byId.set(attrs.id, el);
    }
  }

  // Populate initial inner text for simple single-line elements like buttons/spans/h1
  const textRe = /<([a-zA-Z0-9]+)\b[^>]*\bid="([^"]+)"[^>]*>([^<]*)<\/\1>/g;
  while ((match = textRe.exec(html))) {
    const el = byId.get(match[2]);
    if (el && !el.textContent) {
      el.textContent = match[3].trim();
    }
  }

  const storageMap = new Map(Object.entries(options.initialStorage || {}));
  const localStorage = {
    getItem: (k) => (storageMap.has(k) ? storageMap.get(k) : null),
    setItem: (k, v) => {
      storageMap.set(k, String(v));
    },
    removeItem: (k) => {
      storageMap.delete(k);
    },
    clear: () => {
      storageMap.clear();
    }
  };

  const docListeners = new Map();
  const winListeners = new Map();
  const body = new MockElement('body');
  let rafQueue = [];

  const document = {
    body,
    getElementById: (id) => byId.get(id) || null,
    querySelector: (sel) => {
      if (sel === 'meta[name="theme-color"]') {
        return allElements.find((e) => e.tagName === 'META' && e.getAttribute('name') === 'theme-color') || null;
      }
      return null;
    },
    querySelectorAll: (sel) => {
      if (sel === '[data-codex-filter]') {
        return allElements.filter((e) => Object.prototype.hasOwnProperty.call(e.attributes, 'data-codex-filter'));
      }
      return [];
    },
    createElement: (tag) => new MockElement(tag),
    addEventListener: (type, fn) => {
      if (!docListeners.has(type)) docListeners.set(type, []);
      docListeners.get(type).push(fn);
    }
  };

  let perfNow = 1000;
  const window = {
    document,
    localStorage,
    innerWidth: options.innerWidth || 1280,
    innerHeight: options.innerHeight || 800,
    devicePixelRatio: options.devicePixelRatio || 1,
    location: { protocol: 'http:', hostname: '127.0.0.1' },
    PointerEvent: function PointerEvent() {},
    matchMedia: () => ({ matches: Boolean(options.prefersReducedMotion) }),
    addEventListener: (type, fn) => {
      if (!winListeners.has(type)) winListeners.set(type, []);
      winListeners.get(type).push(fn);
    },
    dispatchEvent: (evt) => {
      const list = winListeners.get(evt.type) || [];
      evt.preventDefault = evt.preventDefault || (() => {});
      for (const fn of list) fn(evt);
    },
    Herbarium: {}
  };
  window.window = window;

  const context = vm.createContext({
    window,
    document,
    localStorage,
    navigator: { serviceWorker: { register: () => Promise.resolve() } },
    performance: { now: () => perfNow },
    requestAnimationFrame: (cb) => {
      rafQueue.push(cb);
      return rafQueue.length;
    },
    ResizeObserver: class {
      observe() {}
      disconnect() {}
    },
    Math,
    JSON,
    Number,
    String,
    Boolean,
    Array,
    Object,
    Promise,
    Error,
    console
  });

  const scripts = [
    'js/audio.js',
    'js/tideSystem.js',
    'js/contamination.js',
    'js/autoclave.js',
    'js/levels.js',
    'js/game.js',
    'js/ui.js',
    'js/main.js'
  ];

  for (const rel of scripts) {
    const code = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    vm.runInContext(code, context, { filename: rel });
  }

  for (const fn of docListeners.get('DOMContentLoaded') || []) {
    fn();
  }

  return {
    window,
    document,
    localStorage,
    byId,
    app: window.__herbariumApp,
    tickFrames(count = 1, dtMs = 16.67) {
      for (let i = 0; i < count; i++) {
        perfNow += dtMs;
        const next = rafQueue.splice(0, rafQueue.length);
        for (const cb of next) cb(perfNow);
      }
    },
    pressKey(key) {
      window.dispatchEvent({ type: 'keydown', key });
    },
    getActiveScreens() {
      return ['menu', 'levels', 'codex', 'howto', 'settings', 'pause', 'victory', 'gameover'].filter((name) =>
        byId.get(`screen-${name}`).classList.contains('active')
      );
    }
  };
}

module.exports = { loadApp };
