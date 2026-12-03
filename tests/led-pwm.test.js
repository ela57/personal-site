import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { calculatePwm, waveformPath, mountDemo } from '../projects/led-pwm/pwm.js';
import { categoryProjects, projectHref } from '../content/destinations.js';

test('LED PWM is listed as a dedicated case study in Projects', () => {
  const project = categoryProjects('projects').find(({ id }) => id === 'led-pwm');
  assert.equal(projectHref(project), '/projects/led-pwm/');
});

test('the breadboard reference links to the full-size portrait and describes the photo', () => {
  const html = readFileSync(new URL('../projects/led-pwm/index.html', import.meta.url), 'utf8');
  const figure = html.match(/<figure[^>]* id="breadboard">[\s\S]*?<\/figure>/)?.[0];
  assert.ok(figure);
  assert.match(figure, /href="(\/assets\/projects\/led-pwm\/breadboard-reference\.webp)" target="_blank" rel="noopener">\s*<img src="\1" width="1080" height="1386"[^>]*alt="Raspberry Pi Pico on a breadboard with a lit red LED and jumper wires\."/);
});

test('PWM readings match the theoretical table at 1 kHz', () => {
  for (const [percent, on, volts] of [[0, 0, 0], [25, .25, .825], [50, .5, 1.65], [75, .75, 2.475], [100, 1, 3.3]]) {
    const { period, high, low, voltage, current } = calculatePwm(percent, 1000);
    assert.equal(period, 1);
    assert.equal(high, on);
    assert.equal(low, 1 - on);
    assert.ok(Math.abs(voltage - volts) < 1e-12);
    assert.ok(Math.abs(current - (1300 / 330) * percent / 100) < 1e-12);
  }
});

test('reducing the frequency lengthens HIGH and LOW without changing average voltage or current', () => {
  const slow = calculatePwm(25, 1);
  const fast = calculatePwm(25, 1000);
  assert.deepEqual([slow.period, slow.high, slow.low], [1000, 250, 750]);
  assert.equal(slow.voltage, fast.voltage);
  assert.equal(slow.current, fast.current);
});

test('waveform shows three periods, including steady LOW and HIGH at the limits', () => {
  assert.equal(waveformPath(0), 'M0 88H300');
  assert.equal(waveformPath(.25), 'M0 12H25V88H100V12H125V88H200V12H225V88H300');
  assert.equal(waveformPath(.75), 'M0 12H75V88H100V12H175V88H200V12H275V88H300');
  assert.equal(waveformPath(1), 'M0 12H300');
});

test('reset restores the original sliders, readings, LED and waveform', () => {
  const controls = { hidden: true };
  const nodes = new Map();
  const root = new EventTarget();
  root.querySelector = selector => {
    if (selector === '.pwm-controls') return controls;
    if (!nodes.has(selector)) {
      const node = Object.assign(new EventTarget(), {
        setAttribute(key, value) { this[key] = value; }
      });
      Object.defineProperty(node, 'valueAsNumber', { get() { return Number(this.value); } });
      nodes.set(selector, node);
    }
    return nodes.get(selector);
  };
  const get = id => root.querySelector(`#${id}`);
  for (const [id, value] of [['duty', '50'], ['frequency', '1000']]) Object.assign(get(id), { value, defaultValue: value });
  Object.assign(get('led-light'), { style: { setProperty() {} }, classList: { toggle() {} } });
  get('waveform').ownerSVGElement = { setAttribute() {} };
  mountDemo(root);
  assert.equal(controls.hidden, false);
  get('duty').value = '25';
  get('frequency').value = '1';
  root.dispatchEvent(new Event('input'));
  assert.equal(get('voltage').textContent, '0.825 V');
  assert.equal(get('period').textContent, '1000 ms');
  get('pwm-reset').dispatchEvent(new Event('click'));
  assert.deepEqual([get('duty').value, get('frequency').value], ['50', '1000']);
  assert.deepEqual(['voltage', 'period', 'high', 'low', 'current'].map(id => get(id).textContent), ['1.65 V', '1 ms', '0.5 ms', '0.5 ms', '1.97 mA']);
  assert.equal(get('led-light').opacity, .5);
  assert.equal(get('waveform').d, waveformPath(.5));
});
