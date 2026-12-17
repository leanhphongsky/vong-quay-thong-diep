const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

function motionHarness() {
  const overlays = [];
  const window = { matchMedia: () => ({ matches: true }) };
  const document = {
    body: { style: {} },
    querySelector: () => overlays.find(el => el.classList.contains('show')) || null,
    documentElement: { classList: { add() {} } }
  };
  const ctx = { window, document, setTimeout };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/animations.js'), 'utf8'), ctx);
  function overlay() {
    const classes = new Set();
    const item = { querySelector: () => null, classList: { add: c => classes.add(c), remove: c => classes.delete(c), contains: c => classes.has(c) } };
    overlays.push(item);
    return item;
  }
  return { animations: window.AppAnimations, document, overlay };
}

test('reduced motion chooses the final wheel angle without animation ticks', () => {
  const { animations } = motionHarness();
  let drawn, completed, ticks = 0;
  animations.spinWheelWithGSAP({ targetAngle: Math.PI * 8 + 0.75, onUpdate: angle => drawn = angle, onComplete: angle => completed = angle, onTick: () => ticks++ });
  assert.equal(drawn, 0.75);
  assert.equal(completed, 0.75);
  assert.equal(ticks, 0);
});

test('closing a nested modal keeps the page locked until the last overlay closes', () => {
  const { animations, document, overlay } = motionHarness();
  const ritual = overlay(), story = overlay();
  animations.openModal(ritual);
  animations.openModal(story);
  animations.closeModal(story);
  assert.equal(document.body.style.overflow, 'hidden');
  animations.closeModal(ritual);
  assert.equal(document.body.style.overflow, '');
});
