(() => {
  'use strict';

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
    button.textContent = fingers === 2 ? 'Задръж с 2 пръста' : 'Задръж';
    $('sensor-text').textContent = fingers === 2
      ? 'Сложи два пръста върху печата и ги задръж ' + level.seconds + ' секунди, докато восъкът омекне. Ако ги вдигнеш, восъкът изстива.'
      : 'Задръж пръст върху печата ' + level.seconds + ' секунди, докато восъкът омекне. Ако го вдигнеш, восъкът изстива.';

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
      let text = active ? 'Восъкът омеква… още ' + fmt(left) + ' сек' : (progress > 0 ? 'Восъкът изстива! Задръж пак.' : 'Задръж печата.');
      if (!active && fingers === 2 && pointers.size === 1) text = 'Нужни са два пръста едновременно.';
      view.progress(progress, text);
      if (progress >= 1) {
        done = true;
        view.progress(1, 'Восъкът омекна!');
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
    view.progress(0, 'Задръж печата.');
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
