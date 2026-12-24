(() => {
  'use strict';

  const { t: tr } = window.SecretLang;

  const { $, jiggle, permit, SENSOR_WAIT_MS } = window.SecretGames;
  const LEVELS = { shake: { easy: 15, medium: 30, hard: 50 } };

  const SHAKE_THRESHOLD = 11;
  const SHAKE_GAP_MS = 170;
  const SHAKE_DECAY = 0.8;

  function shake(level, view, onWin) {
    const ring = $('wax-ring');
    const button = $('wax-btn');
    let count = 0;
    let lastShake = 0;
    let gotSensor = false;
    let mode = 'idle';
    let raf = 0;
    let last = 0;
    let waitTimer = 0;
    let done = false;

    function bump() {
      if (done) return;
      lastShake = performance.now();
      count = Math.min(level, Math.floor(count) + 1);
      jiggle();
      if (count >= level) {
        done = true;
        view.progress(1, tr('The seal cracked!'));
        setTimeout(onWin, 400);
        return;
      }
      report();
    }

    function report() {
      const n = Math.floor(count);
      view.progress(count / level, (mode === 'tap' ? tr('Tap fast! ') : tr('Shakes: ')) + n + ' / ' + level);
      ring.style.setProperty('--p', String(count / level));
    }

    function onMotion(e) {
      let magnitude = null;
      const a = e.acceleration;
      if (a && a.x !== null && a.x !== undefined) {
        magnitude = Math.hypot(a.x, a.y || 0, a.z || 0);
      } else if (e.accelerationIncludingGravity && e.accelerationIncludingGravity.x !== null) {
        const g = e.accelerationIncludingGravity;
        magnitude = Math.abs(Math.hypot(g.x, g.y || 0, g.z || 0) - 9.81);
      }
      if (magnitude === null) return;
      gotSensor = true;
      const now = performance.now();
      if (magnitude > SHAKE_THRESHOLD && now - lastShake > SHAKE_GAP_MS) bump();
    }

    function useTap(message) {
      mode = 'tap';
      window.removeEventListener('devicemotion', onMotion);
      ring.hidden = false;
      button.textContent = tr('Tap!');
      view.error(message);
      view.startButton('', false);
      view.fallbackButton('', null);
      report();
    }

    function onTap(e) { e.preventDefault(); if (mode === 'tap') bump(); }
    function onTapKey(e) { if (e.detail === 0 && mode === 'tap') bump(); }

    async function start() {
      view.error('');
      const ok = await permit(window.DeviceMotionEvent);
      if (!ok) { useTap(tr('No access to the motion sensor. Tap the seal fast.')); return; }
      window.addEventListener('devicemotion', onMotion);
      mode = 'sensor';
      view.startButton('', false);
      view.fallbackButton(tr('No sensor — I’ll tap the screen'), () => useTap(''));
      report();
      waitTimer = setTimeout(() => { if (!gotSensor && mode === 'sensor') useTap(tr('This browser gives no sensor data. Tap the seal fast.')); }, SENSOR_WAIT_MS);
    }

    function frame(now) {
      raf = requestAnimationFrame(frame);
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      if (!done && mode !== 'idle' && count > 0 && now - lastShake > 1000) {
        count = Math.max(0, count - SHAKE_DECAY * dt * (mode === 'tap' ? 3 : 1));
        report();
      }
    }

    button.addEventListener('pointerdown', onTap);
    button.addEventListener('click', onTapKey);
    view.startButton(tr('Start'), true);
    view.progress(0, tr('Shakes: 0 / ') + level);
    raf = requestAnimationFrame(frame);

    return {
      start,
      destroy() {
        cancelAnimationFrame(raf);
        clearTimeout(waitTimer);
        window.removeEventListener('devicemotion', onMotion);
        button.removeEventListener('pointerdown', onTap);
        button.removeEventListener('click', onTapKey);
        ring.hidden = true;
        ring.style.setProperty('--p', '0');
      }
    };
  }

  window.SecretGames.register('shake', {
    levels: LEVELS.shake,
    start: (difficulty, view, onWin) => shake(LEVELS.shake[difficulty], view, onWin)
  });
})();
