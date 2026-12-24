(() => {
  'use strict';

  const { t: tr } = window.SecretLang;

  const { $, fmt } = window.SecretGames;
  const LEVELS = { hold: { easy: { seconds: 3, fingers: 1 }, medium: { seconds: 6, fingers: 1 }, hard: { seconds: 6, fingers: 2 } } };

  function hold(level, view, onWin) {
    const ring = $('wax-ring');
    const button = $('wax-btn');
    const fingers = level.fingers === 2 && (navigator.maxTouchPoints || 0) > 1 ? 2 : 1;
    const pointers = new Set();
    let keyHeld = false;
    let progress = 0;
    let raf = 0;
    let last = 0;
    let done = false;

    ring.hidden = false;
    button.textContent = fingers === 2 ? tr('Hold with 2 fingers') : tr('Hold');
    $('sensor-text').textContent = fingers === 2
      ? tr('Put two fingers on the seal and hold them there for ') + level.seconds + tr(' seconds until the wax softens. If you lift them, the wax cools down.')
      : tr('Hold a finger on the seal for ') + level.seconds + tr(' seconds until the wax softens. If you lift it, the wax cools down.');

    function down(e) { e.preventDefault(); pointers.add(e.pointerId); try { button.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ } }
    function up(e) { pointers.delete(e.pointerId); }
    function key(e) {
      if (e.key !== ' ' && e.key !== 'Enter') return;
      e.preventDefault();
      keyHeld = e.type === 'keydown';
    }
    function block(e) { e.preventDefault(); }

    function frame(now) {
      raf = requestAnimationFrame(frame);
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      if (done) return;
      const active = pointers.size + (keyHeld ? 1 : 0) >= fingers;
      button.classList.toggle('active', active);
      if (active) progress += dt / level.seconds;
      else progress = Math.max(0, progress - 2 * dt / level.seconds);
      ring.style.setProperty('--p', String(Math.min(1, progress)));
      const left = Math.max(0, level.seconds * (1 - progress));
      let text = active ? tr('The wax is softening… ') + fmt(left) + tr(' s to go') : (progress > 0 ? tr('The wax is cooling! Hold again.') : tr('Hold the seal.'));
      if (!active && fingers === 2 && pointers.size === 1) text = tr('You need two fingers at the same time.');
      view.progress(progress, text);
      if (progress >= 1) {
        done = true;
        view.progress(1, tr('The wax has softened!'));
        setTimeout(onWin, 300);
      }
    }

    button.addEventListener('pointerdown', down);
    button.addEventListener('pointerup', up);
    button.addEventListener('pointercancel', up);
    button.addEventListener('lostpointercapture', up);
    button.addEventListener('keydown', key);
    button.addEventListener('keyup', key);
    button.addEventListener('contextmenu', block);
    view.startButton('', false);
    view.progress(0, tr('Hold the seal.'));
    raf = requestAnimationFrame(frame);

    return {
      start() {},
      destroy() {
        cancelAnimationFrame(raf);
        button.removeEventListener('pointerdown', down);
        button.removeEventListener('pointerup', up);
        button.removeEventListener('pointercancel', up);
        button.removeEventListener('lostpointercapture', up);
        button.removeEventListener('keydown', key);
        button.removeEventListener('keyup', key);
        button.removeEventListener('contextmenu', block);
        button.classList.remove('active');
        ring.hidden = true;
        ring.style.setProperty('--p', '0');
      }
    };
  }

  window.SecretGames.register('hold', {
    levels: LEVELS.hold,
    start: (difficulty, view, onWin) => hold(LEVELS.hold[difficulty], view, onWin)
  });
})();
