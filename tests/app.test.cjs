const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const source = name => fs.readFileSync(path.join(root, name), 'utf8');

// Run the real app, data, storage and animation functions without a network or
// browser. Only rendering, audio and the GSAP clock are replaced. This does not
// replace the separate visual/keyboard checks in a browser.
function appHarness({ reducedMotion = false, url = 'http://localhost/spin.html?topic=tri-tam-khai-sang', savedTopic = null } = {}) {
  const elements = [], tweens = [], downloads = [], storyCalls = [];
  const storage = () => {
    const values = new Map();
    return { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, String(value)), removeItem: key => values.delete(key) };
  };
  const localStore = storage();
  if (savedTopic) localStore.setItem('vqtd_selected_topic', savedTopic);

  const canvasContext = () => new Proxy({}, {
    get(target, key) {
      if (key in target) return target[key];
      if (key === 'measureText') return text => ({ width: String(text).length * 16 });
      if (String(key).startsWith('create') && String(key).endsWith('Gradient')) return () => ({ addColorStop() {} });
      return () => {};
    }
  });
  const matches = (element, selector) => {
    if (selector === ':disabled') return !!element.disabled;
    if (selector.includes(' ')) return false;
    const classes = [...selector.matchAll(/\.([\w-]+)/g)].map(match => match[1]);
    if (!classes.every(name => element.classList.contains(name))) return false;
    if (selector.startsWith('#')) return element.id === selector.slice(1).split('.')[0];
    if (selector.startsWith('.')) {
      const attribute = selector.match(/\[([\w-]+)="([^"]+)"\]/);
      return !attribute || element.getAttribute(attribute[1]) === attribute[2];
    }
    if (selector.startsWith('[id$="Modal"]')) return element.id.endsWith('Modal') && element.classList.contains('show');
    return element.tagName === selector.toUpperCase();
  };
  const queryAll = selector => elements.filter(element => selector.split(',').some(part => matches(element, part.trim())));
  function element(tag = 'div', attrs = '') {
    const attributes = Object.fromEntries([...attrs.matchAll(/([\w-]+)="([^"]*)"/g)].map(match => [match[1], match[2]]));
    const classes = new Set((attributes.class || '').split(/\s+/).filter(Boolean));
    const item = {
      id: attributes.id || '', tagName: tag.toUpperCase(), attributes, children: [], dataset: {},
      style: { setProperty(key, value) { this[key] = value; } }, value: '', checked: false, disabled: false,
      textContent: '', clientWidth: 420, width: 420, height: 420,
      classList: { add: (...names) => names.forEach(name => classes.add(name)), remove: (...names) => names.forEach(name => classes.delete(name)), contains: name => classes.has(name), toggle(name, force) { const add = force ?? !classes.has(name); if (add) classes.add(name); else classes.delete(name); return add; } },
      setAttribute(key, value) { attributes[key] = String(value); }, getAttribute: key => attributes[key] ?? null,
      removeAttribute(key) { delete attributes[key]; }, addEventListener() {}, querySelectorAll: queryAll,
      querySelector: selector => queryAll(selector)[0] || null, getContext: canvasContext,
      toDataURL: () => 'data:image/png;base64,test-canvas', getBoundingClientRect: () => ({ width: 420, left: 0 }),
      appendChild(child) { child.parentNode = this; this.children.push(child); },
      removeChild(child) { this.children = this.children.filter(item => item !== child); },
      insertBefore(child) { this.appendChild(child); }, focus() {}, scrollIntoView() {},
      click() { if (this.tagName === 'A') downloads.push({ href: this.href, download: this.download }); }
    };
    Object.defineProperty(item, 'className', { get: () => [...classes].join(' '), set: value => { classes.clear(); String(value).split(/\s+/).filter(Boolean).forEach(name => classes.add(name)); } });
    Object.defineProperty(item, 'innerHTML', { get: () => item.html || '', set: value => { item.html = value; item.children = []; } });
    for (const [key, value] of Object.entries(attributes)) if (key.startsWith('data-')) item.dataset[key.slice(5)] = value;
    elements.push(item);
    return item;
  }

  const body = element('body');
  for (const match of source('spin.html').matchAll(/<([a-z][\w-]*)([^>]*\bid="[^"]+"[^>]*)>/gi)) body.appendChild(element(match[1], match[2]));
  body.appendChild(element('div', 'class="wheel-arena"'));
  const document = {
    body, documentElement: element('html'), title: '', fonts: { ready: Promise.resolve() },
    getElementById: id => elements.find(item => item.id === id) || null,
    querySelectorAll: queryAll, querySelector: selector => queryAll(selector)[0] || null,
    createElement: tag => element(tag), addEventListener() {}
  };
  const gsap = {
    to(target, options) { const tween = { target, options, finished: false }; tweens.push(tween); return tween; },
    from() {}, fromTo() {}, set() {}, killTweensOf() {},
    timeline() { return { from() { return this; }, to() { return this; }, call() { return this; } }; }
  };
  const location = new URL(url);
  let timerId = 0;
  const ctx = {
    document, gsap, location, URL, URLSearchParams, Math, Date, performance, Promise,
    localStorage: localStore, sessionStorage: storage(), sbClient: null,
    console: { log() {}, warn() {}, error(...args) { throw new Error(args.join(' ')); } },
    innerWidth: 1440, innerHeight: 900, devicePixelRatio: 1,
    addEventListener() {}, scrollTo() {},
    history: { replaceState(_state, _unused, nextUrl) { location.href = String(nextUrl); } },
    setTimeout: () => ++timerId, clearTimeout() {}, setInterval: () => ++timerId, clearInterval() {},
    requestAnimationFrame: () => ++timerId, cancelAnimationFrame() {},
    matchMedia: query => ({ matches: query.includes('prefers-reduced-motion') && reducedMotion }),
    navigator: { clipboard: { writeText: async () => {} } },
    Icons: { get: name => `<svg data-name="${name}"></svg>`, renderAll() {} },
    sounds: { init() {}, playClick() {}, playTick() {}, playSingingBowl() {}, playChime() {}, playWaxCrack() {} },
    initBackgroundPaths: () => ({ pause() {}, resume() {} }),
    bgMusic: { audio: { volume: .3, duration: 120, currentTime: 0 }, currentSong: null, isPlaying: false, updateUI() {} }, SONG_LIST: []
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  for (const file of ['js/data.js', 'js/storage.js', 'js/story-generator.js', 'js/animations.js', 'js/app.js']) {
    vm.runInContext(source(file), ctx, { filename: file });
  }
  const run = code => vm.runInContext(code, ctx);
  run("currentUser = {id:'guest', name:'Test'}; saveLocalUser(currentUser); initTopicSystem(); checkTodaySpinStatus(); refreshStatsStrip();");
  ctx.generateStoryCard = async args => { storyCalls.push(args); return 'data:image/png;base64,test-story'; };
  function finish(tween) {
    tween.finished = true;
    if (typeof tween.options.angle === 'number') tween.target.angle = tween.options.angle;
    tween.options.onUpdate?.call({ progress: () => 1 });
    tween.options.onComplete?.();
  }
  return { run, ctx, tweens, downloads, storyCalls, node: document.getElementById, finish };
}

test('per-topic image folders exist for all 7 topics and only topics with artwork are unlocked', () => {
  const h = appHarness();
  const topics = JSON.parse(h.run('JSON.stringify(getAllTopics())'));
  assert.equal(topics.length, 7);
  assert.equal(h.run('getTotalMessagesCount()'), 66);

  for (const topic of topics) {
    assert.equal(topic.imageDir, `images/topics/${topic.id}`);
    assert.equal(fs.existsSync(path.join(root, topic.imageDir, 'cards')), true);
    assert.equal(fs.existsSync(path.join(root, topic.imageDir, 'thumbs')), true);

    if (topic.id === 'tri-tam-khai-sang') {
      assert.equal(h.run(`isTopicLocked(${JSON.stringify(topic.id)})`), false);
      assert.equal(topic.messages.length, 66);
      for (const msg of topic.messages) {
        const cardUrl = h.run(`getTopicCardUrl(${JSON.stringify(msg)}, 'tri-tam-khai-sang')`);
        const thumbUrl = h.run(`getTopicThumbUrl(${JSON.stringify(msg)}, 'tri-tam-khai-sang')`);
        assert.match(cardUrl, /^images\/topics\/tri-tam-khai-sang\/cards\/\d{2}\.webp$/);
        assert.match(thumbUrl, /^images\/topics\/tri-tam-khai-sang\/thumbs\/\d{2}\.webp$/);
        assert.equal(fs.existsSync(path.join(root, cardUrl)), true);
        assert.equal(fs.existsSync(path.join(root, thumbUrl)), true);
      }
    } else {
      assert.equal(topic.messages.length, 0);
      assert.equal(h.run(`isTopicLocked(${JSON.stringify(topic.id)})`), true);
    }
  }
});

test('locked topics display locked page state, block spinning, and unlock cleanly when switched to an active topic', () => {
  const h = appHarness({ url: 'http://localhost/spin.html?topic=su-nghiep' });
  assert.equal(h.run('activeTopic.id'), 'su-nghiep');
  assert.equal(h.run('isTopicLocked(activeTopic)'), true);
  assert.equal(h.node('topicLockedBox').style.display, 'block');
  assert.equal(h.node('spinBtnWrapper').style.display, 'none');
  assert.equal(h.node('wheelDiscWrap').classList.contains('is-locked'), true);
  assert.equal(h.node('wheelDiscWrap').getAttribute('aria-disabled'), 'true');

  // Attempting to spin a locked topic must not start a spin or write history
  h.run('handleSpinStart();');
  assert.equal(h.run('isWheelSpinning'), false);
  assert.equal(h.tweens.filter(tween => typeof tween.options.angle === 'number').length, 0);
  assert.equal(h.run('getHistory().length'), 0);
  assert.equal(h.node('ritualModal').classList.contains('show'), false);

  // Library view on a locked topic shows locked placeholder state
  h.run('renderLibrary();');
  assert.match(h.node('libCardGrid').innerHTML, /lib-locked-empty/);

  // Switching to the unlocked topic restores normal spinning
  h.run("selectTopic('tri-tam-khai-sang');");
  assert.equal(h.run('activeTopic.id'), 'tri-tam-khai-sang');
  assert.equal(h.node('topicLockedBox').style.display, 'none');
  assert.equal(h.node('spinBtnWrapper').style.display, 'block');
  assert.equal(h.node('wheelDiscWrap').classList.contains('is-locked'), false);
});

test('visiting spin.html without explicit query param falls back from a saved locked topic to an unlocked topic', () => {
  const h = appHarness({ url: 'http://localhost/spin.html', savedTopic: 'tam-linh' });
  assert.equal(h.run('activeTopic.id'), 'tri-tam-khai-sang');
  assert.equal(h.run('isTopicLocked(activeTopic)'), false);
});

test('spin locks its topic, records exactly one result and opens without waiting for cloud', () => {
  const h = appHarness();
  h.run('const recordLocally = recordSpinToCloud; recordSpinToCloud = (...args) => { recordLocally(...args); return new Promise(() => {}); };');
  h.run('handleSpinStart(); selectTopic("hon-nhan"); handleSpinStart();');
  assert.equal(h.run('activeTopic.id'), 'tri-tam-khai-sang');
  assert.equal(h.node('spinBtn').disabled, true);
  const spins = h.tweens.filter(tween => typeof tween.options.angle === 'number');
  assert.equal(spins.length, 1);
  h.finish(spins[0]);
  assert.equal(h.run('getHistory().length'), 1);
  assert.equal(h.run('getHistory()[0].topicId'), 'tri-tam-khai-sang');
  assert.equal(h.node('ritualModal').classList.contains('show'), true);
  assert.match(h.node('letterCardImg').src, /^images\/topics\/tri-tam-khai-sang\/cards\/\d{2}\.webp$/);
  assert.equal(h.node('spinBtn').disabled, false);
  assert.equal(h.run('isWheelSpinning'), false);
});

test('rapid navigation ends on the last requested view with one active panel', () => {
  const h = appHarness();
  h.run("switchTab('library'); switchTab('spin'); switchTab('chill');");
  for (let i = 0; i < 5; i++) {
    const pending = h.tweens.find(tween => !tween.finished && tween.target.classList?.contains('view-panel') && tween.options.onComplete);
    if (!pending) break;
    h.finish(pending);
    const active = ['viewSpin', 'viewLibrary', 'viewChill'].filter(id => h.node(id).classList.contains('active'));
    assert.equal(active.length, 1);
  }
  assert.equal(h.run('activeTab'), 'chill');
  assert.equal(h.node('viewChill').classList.contains('active'), true);
  assert.equal(h.run('tabTransitioning'), false);
});

test('reduced motion completes the whole spin flow without scheduling a wheel tween', () => {
  const h = appHarness({ reducedMotion: true });
  h.run('handleSpinStart();');
  assert.equal(h.tweens.filter(tween => typeof tween.options.angle === 'number').length, 0);
  assert.equal(h.node('ritualModal').classList.contains('show'), true);
  assert.equal(h.run('getHistory().length'), 1);
  assert.equal(h.run('isWheelSpinning'), false);
});

test('editing a historical reflection preserves today and other topics', () => {
  const h = appHarness({ reducedMotion: true });
  h.run("saveLocalHistory([{date:getTodayStr(),messageId:2,topicId:'tri-tam-khai-sang',note:'Today'},{date:'2026-01-01',messageId:1,topicId:'tri-tam-khai-sang',note:'Old'},{date:'2026-01-01',messageId:201,topicId:'hon-nhan',note:'Other'}]); openRitualModal(getMessageById(1,'tri-tam-khai-sang'));");
  assert.equal(h.node('reflectionNoteInput').value, 'Old');
  h.node('reflectionNoteInput').value = 'Revisited';
  h.node('actionCheckbox').checked = true;
  h.run('onSaveJournal();');
  assert.equal(h.run("getHistory().find(item=>item.messageId===1).note"), 'Revisited');
  assert.equal(h.run("getHistory().find(item=>item.messageId===1).actionDone"), true);
  assert.equal(h.run("getHistory().find(item=>item.messageId===2).note"), 'Today');
  assert.equal(h.run("getHistory().find(item=>item.messageId===201).note"), 'Other');
});

test('cloud refresh preserves an open historical card until its dialog closes', async () => {
  const h = appHarness({ reducedMotion: true });
  h.run("saveLocalHistory([{date:getTodayStr(),messageId:2,topicId:'tri-tam-khai-sang'},{date:'2026-01-01',messageId:1,topicId:'tri-tam-khai-sang'}]); openRitualModal(getMessageById(1,'tri-tam-khai-sang')); currentUser={id:'cloud-user'};");
  h.ctx.syncDataFromSupabase = async () => {};
  await h.run('autoSyncCloudData();');
  assert.equal(h.run('currentMessageId'), 1);
  h.node('ritualModal').classList.remove('show');
  await h.run('autoSyncCloudData();');
  assert.equal(h.run('currentMessageId'), 2);
});

test('unlocked topic uses per-topic WebP artwork across lightbox, download, custom share and Story 9:16', async () => {
  const h = appHarness({ reducedMotion: true });
  h.run("activeTopic=getTopic('tri-tam-khai-sang'); openRitualModal(activeTopic.messages[0]); currentRecordDate='2026-01-02';");
  await h.run('onCardStageClick();');
  const image = h.node('lightboxImg').src;
  assert.equal(image, 'images/topics/tri-tam-khai-sang/cards/01.webp');
  assert.equal(fs.existsSync(path.join(root, image)), true);

  await h.run('downloadCurrentCard();');
  assert.equal(h.downloads.at(-1).href, image);
  assert.match(h.downloads.at(-1).download, /\.webp$/);

  await h.run('openCustomShareModal(currentMessageId);');
  assert.equal(h.node('shareModalImg').src, image);
  await h.run('downloadMessagePhoto();');
  assert.equal(h.downloads.at(-1).href, image);

  await h.run('exportTodayStory();');
  const story = h.storyCalls.at(-1);
  assert.equal(story.topic.id, 'tri-tam-khai-sang');
  assert.equal(story.message.id, 1);
  assert.equal(story.dateStr, new Date('2026-01-02T12:00:00').toLocaleDateString('vi-VN'));
});

test('a failed image copy restores the button and offers the text fallback', async () => {
  const h = appHarness({ reducedMotion: true });
  h.run('openRitualModal(activeTopic.messages[0]);');
  await h.run('openCustomShareModal(currentMessageId);');
  h.ctx.getShareableCardImageUrl = async () => { throw new Error('Image unavailable'); };
  let fallback;
  h.ctx.navigator.clipboard.writeText = async text => { fallback = text; };
  await h.run('copyMessagePhotoToClipboard();');
  assert.equal(h.node('copyPhotoBtn').disabled, false);
  assert.match(fallback, /Thông điệp hôm nay/);
});

test('home page renders 1 active topic with per-topic images and 6 temporarily locked topics', () => {
  const grid = { innerHTML: '' };
  const totalEl = { textContent: '' };
  const themeBtn = { setAttribute() {}, addEventListener() {} };
  const themeIcon = { innerHTML: '' };
  const themeMeta = { setAttribute() {} };
  const ctx = {
    document: {
      documentElement: { classList: { contains: () => false, toggle: () => false } },
      getElementById: id => (id === 'topicsGrid' ? grid : id === 'homeTotalMessages' ? totalEl : id === 'themeToggleBtn' ? themeBtn : id === 'themeIcon' ? themeIcon : null),
      querySelector: sel => (sel === 'meta[name="theme-color"]' ? themeMeta : null)
    },
    localStorage: { getItem: () => null, setItem() {} },
    matchMedia: () => ({ matches: false }),
    Icons: { get: name => `<svg data-icon="${name}"></svg>`, renderAll() {} },
    initBackgroundPaths() {}
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(source('js/data.js'), ctx, { filename: 'js/data.js' });
  vm.runInContext(source('js/home.js'), ctx, { filename: 'js/home.js' });

  assert.equal(totalEl.textContent, '66');
  const cards = [...grid.innerHTML.matchAll(/class="topic-portal-card([^"]*)"/g)].map(m => m[1]);
  assert.equal(cards.length, 7);
  assert.equal(cards.filter(c => c.includes('is-featured')).length, 1);
  assert.equal(cards.filter(c => c.includes('is-locked')).length, 6);
  assert.doesNotMatch(grid.innerHTML, /images\/thumbs\//);
  assert.match(grid.innerHTML, /images\/topics\/tri-tam-khai-sang\/thumbs\/01\.webp/);
  assert.match(grid.innerHTML, /Tạm khóa/);
});

test('adding image messages to a locked topic automatically unlocks its wheel and resolves its own topic folder', () => {
  const h = appHarness({ url: 'http://localhost/spin.html?topic=su-nghiep' });
  assert.equal(h.run('isTopicLocked("su-nghiep")'), true);

  h.run(`
    TOPICS['su-nghiep'].messages = [
      { id: 101, image: '01.webp', name: 'Mục Tiêu Rõ Ràng', category: 'discipline', desc: 'Kiên định tiến bước.', action: 'Hoàn thành việc quan trọng nhất.' }
    ];
    TOPICS['su-nghiep'].totalCards = 1;
    selectTopic('su-nghiep');
  `);

  assert.equal(h.run('isTopicLocked("su-nghiep")'), false);
  assert.equal(h.node('topicLockedBox').style.display, 'none');
  assert.equal(h.node('spinBtnWrapper').style.display, 'block');
  assert.equal(h.node('wheelDiscWrap').classList.contains('is-locked'), false);
  assert.equal(
    h.run("getTopicCardUrl(TOPICS['su-nghiep'].messages[0], 'su-nghiep')"),
    'images/topics/su-nghiep/cards/01.webp'
  );
  assert.equal(
    h.run("getTopicThumbUrl(TOPICS['su-nghiep'].messages[0], 'su-nghiep')"),
    'images/topics/su-nghiep/thumbs/01.webp'
  );
});

