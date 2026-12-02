const GPIO_VOLTAGE = 3.3;
const PEAK_CURRENT_MA = (GPIO_VOLTAGE - 2.0) / 330 * 1000;

export function calculatePwm(dutyPercent, frequency) {
  const duty = dutyPercent / 100;
  const period = 1000 / frequency;
  const high = period * duty;
  return { duty, period, high, low: period - high, voltage: GPIO_VOLTAGE * duty, current: PEAK_CURRENT_MA * duty };
}

export function waveformPath(duty) {
  if (duty === 0) return 'M0 88H300';
  if (duty === 1) return 'M0 12H300';
  const pulseWidth = duty * 100;
  return `M0 12H${pulseWidth}V88H100V12H${100 + pulseWidth}V88H200V12H${200 + pulseWidth}V88H300`;
}

function mountDemo(root) {
  const select = id => root.querySelector(`#${id}`);
  const dutyInput = select('duty');
  const frequencyInput = select('frequency');
  const light = select('led-light');
  const waveform = select('waveform');
  const format = (value, unit) => `${Number(value.toFixed(3))} ${unit}`;
  const readings = [['voltage', 'V'], ['period', 'ms'], ['high', 'ms'], ['low', 'ms'], ['current', 'mA']];

  function update() {
    const dutyPercent = dutyInput.valueAsNumber;
    const frequency = frequencyInput.valueAsNumber;
    const values = calculatePwm(dutyPercent, frequency);
    select('duty-value').textContent = `${dutyPercent}%`;
    select('frequency-value').textContent = `${frequency} Hz`;
    dutyInput.setAttribute('aria-valuetext', `${dutyPercent} percent`);
    frequencyInput.setAttribute('aria-valuetext', `${frequency} hertz`);
    for (const [key, unit] of readings) select(key).textContent = format(values[key], unit);
    select('time-end').textContent = format(values.period * 3, 'ms');
    waveform.setAttribute('d', waveformPath(values.duty));
    waveform.ownerSVGElement.setAttribute('aria-label', `Three PWM periods: ${dutyPercent} percent HIGH at ${frequency} hertz`);
    light.setAttribute('opacity', values.duty);
    light.style.setProperty('--pwm-duty', `${dutyPercent}%`);
    light.style.setProperty('--pwm-period', `${values.period}ms`);
    light.classList.toggle('pwm-pulse', frequency <= 3 && values.duty > 0 && values.duty < 1);
  }

  root.addEventListener('input', update);
  update();
  root.querySelector('.pwm-controls').hidden = false;
}

function mountScreenshot(figure) {
  const img = figure.querySelector('img');
  const caption = figure.querySelector('figcaption');
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    img.addEventListener('load', () => {
      img.width = img.naturalWidth;
      img.height = img.naturalHeight;
      img.hidden = false;
      caption.classList.remove('pwm-placeholder');
      caption.textContent = 'Wokwi circuit simulation — the serial monitor shows calculated GPIO voltages.';
    }, { once: true });
    img.loading = 'eager';
    img.src = img.dataset.src;
  }, { rootMargin: '300px 0px' });
  observer.observe(figure);
}

if (typeof document !== 'undefined') {
  mountDemo(document.querySelector('[data-pwm-demo]'));
  mountScreenshot(document.querySelector('#wokwi'));
}
