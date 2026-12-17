const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// Real local GSAP with a deterministic browser clock. RAF and timer delivery
// can be suspended independently to reproduce background-tab throttling.
function clockHarness() {
  let milliseconds = 0, sequence = 0;
  const frames = new Map(), timers = new Map(), listeners = new Map();
  class ClockDate extends Date { static now() { return milliseconds; } }
  const ctx = {
    Date: ClockDate, performance: { now: () => milliseconds },
    requestAnimationFrame(callback) { const id = ++sequence; frames.set(id, callback); return id; },
    cancelAnimationFrame: id => frames.delete(id),
    setTimeout(callback, delay = 0) { const id = ++sequence; timers.set(id, { callback, due: milliseconds + delay }); return id; },
    clearTimeout: id => timers.delete(id)
  };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/gsap.min.js'), 'utf8'), ctx);
  ctx.window.performance = ctx.performance;
  ctx.window.matchMedia = () => ({ matches: false });
  ctx.document = {
    visibilityState: 'visible', getElementById: () => null,
    addEventListener(name, callback) { if (!listeners.has(name)) listeners.set(name, new Set()); listeners.get(name).add(callback); },
    removeEventListener(name, callback) { listeners.get(name)?.delete(callback); }
  };
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/animations.js'), 'utf8'), ctx);
  function advance(ms, { frame = true, timer = true } = {}) {
    milliseconds += ms;
    if (frame) {
      const scheduled = [...frames.values()];
      frames.clear();
      scheduled.forEach(callback => callback(milliseconds));
    }
    if (timer) {
      const scheduled = [...timers.entries()].filter(([, entry]) => entry.due <= milliseconds);
      scheduled.forEach(([id, entry]) => { timers.delete(id); entry.callback(); });
    }
  }
  function visibility(value) {
    ctx.document.visibilityState = value;
    listeners.get('visibilitychange')?.forEach(callback => callback());
  }
  return {
    animations: ctx.window.AppAnimations, advance, visibility,
    remainingVisibilityHandlers: () => listeners.get('visibilitychange')?.size || 0,
    stop: () => ctx.window.gsap.ticker.sleep()
  };
}

function start(harness) {
  const angles = [], ticks = [], completions = [];
  const targetAngle = Math.PI * 18 + .7;
  const tween = harness.animations.spinWheelWithGSAP({
    startAngle: 0, targetAngle, duration: 5.8,
    onUpdate: angle => angles.push(angle), onTick: progress => ticks.push(progress),
    onComplete: angle => completions.push(angle)
  });
  return { angles, ticks, completions, targetAngle, tween };
}

test('normal frames retain easing, ticks and a single completion at the deadline', () => {
  const h = clockHarness(), spin = start(h);
  for (let i = 0; i < 579; i++) h.advance(10);
  assert.equal(spin.completions.length, 0);
  assert.ok(spin.ticks.length > 10);
  assert.ok(spin.ticks.every(progress => progress >= 0 && progress <= 1));
  h.advance(10);
  assert.equal(spin.completions.length, 1);
  h.advance(1000);
  assert.equal(spin.completions.length, 1);
  assert.equal(h.remainingVisibilityHandlers(), 0);
  h.stop();
});

test('one frame per second follows elapsed time rather than GSAP lag smoothing', () => {
  const h = clockHarness(), spin = start(h);
  h.advance(1000, { timer: false });
  // power4.out is the original GSAP quintic easing, preserved after a stall.
  const expected = spin.targetAngle * (1 - Math.pow(1 - 1 / 5.8, 5));
  assert.ok(Math.abs(spin.angles.at(-1) - expected) < .0001);
  for (let i = 0; i < 4; i++) h.advance(1000, { timer: false });
  assert.equal(spin.completions.length, 0);
  h.advance(800, { timer: false });
  assert.equal(spin.completions.length, 1);
  assert.ok(Math.abs(spin.completions[0] - .7) < .0001);
  assert.equal(h.remainingVisibilityHandlers(), 0);
  h.advance(60000);
  assert.equal(spin.completions.length, 1);
  h.stop();
});

test('deadline completes once when RAF is suspended', () => {
  const h = clockHarness(), spin = start(h);
  h.advance(5799, { frame: false });
  assert.equal(spin.completions.length, 0);
  h.advance(1, { frame: false });
  assert.equal(spin.completions.length, 1);
  assert.equal(h.remainingVisibilityHandlers(), 0);
  h.advance(1000);
  assert.equal(spin.completions.length, 1);
  h.stop();
});

test('returning from a fully suspended tab reveals the result immediately', () => {
  const h = clockHarness(), spin = start(h);
  h.visibility('hidden');
  h.advance(60000, { frame: false, timer: false });
  assert.equal(spin.completions.length, 0);
  h.visibility('visible');
  assert.equal(spin.completions.length, 1);
  h.advance(20);
  assert.equal(spin.completions.length, 1);
  assert.equal(h.remainingVisibilityHandlers(), 0);
  h.stop();
});

test('cancelling a spin removes its deadline and visibility handler', () => {
  const h = clockHarness(), spin = start(h);
  h.advance(250);
  spin.tween.kill();
  h.advance(60000);
  h.visibility('visible');
  assert.equal(spin.completions.length, 0);
  assert.equal(h.remainingVisibilityHandlers(), 0);
  h.stop();
});
