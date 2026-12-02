import test from 'node:test';
import assert from 'node:assert/strict';
import { calculatePwm, waveformPath } from '../projects/led-pwm/pwm.js';
import { categoryProjects, projectHref } from '../content/destinations.js';

test('LED PWM is listed as a dedicated case study in Projects', () => {
  const project = categoryProjects('projects').find(({ id }) => id === 'led-pwm');
  assert.equal(projectHref(project), '/projects/led-pwm/');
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
