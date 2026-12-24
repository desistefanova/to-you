(() => {
  'use strict';

  const { t: tr } = window.SecretLang;

  const { $, jiggle, permit, axes, SENSOR_WAIT_MS, TILT_MAX_DEG } = window.SecretGames;
  const LEVELS = { tilt: { easy: 2, medium: 4, hard: 6 } };

  const TILT = { size: 300, ball: 14, hole: 24, accel: 950, friction: 1.6, bounce: 0.45, settle: 0.5 };

  function tilt(level, view, onWin) {
    const canvas = $('tilt-canvas');
    canvas.hidden = false;
    const ctx = canvas.getContext('2d');
    const S = TILT.size;
    let found = 0;
    let ball = { x: S / 2, y: S / 2, vx: 0, vy: 0 };
    let hole = placeHole();
    let settle = 0;
    let ax = 0;
    let ay = 0;
    let baseline = null;
    let gotSensor = false;
    let touch = null;
    let keys = { x: 0, y: 0 };
    let mode = 'idle';
    let raf = 0;
    let last = 0;
    let waitTimer = 0;
    let done = false;

    function size() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = canvas.width;
    }

    function placeHole() {
      let h;
      do {
        h = { x: TILT.hole + 10 + Math.random() * (S - 2 * TILT.hole - 20), y: TILT.hole + 10 + Math.random() * (S - 2 * TILT.hole - 20) };
      } while (Math.hypot(h.x - ball.x, h.y - ball.y) < S * 0.4);
      return h;
    }

    function onOrientation(e) {
      if (e.beta === null || e.gamma === null || e.beta === undefined) return;
      gotSensor = true;
      const [x, y] = axes(e.beta, e.gamma);
      if (!baseline) baseline = [x, y];
      ax = Math.max(-1, Math.min(1, (x - baseline[0]) / TILT_MAX_DEG));
      ay = Math.max(-1, Math.min(1, (y - baseline[1]) / TILT_MAX_DEG));
    }

    function toLocal(e) {
      const rect = canvas.getBoundingClientRect();
      return { x: (e.clientX - rect.left) / rect.width * S, y: (e.clientY - rect.top) / rect.height * S };
    }
    function onDown(e) { if (mode !== 'touch') return; e.preventDefault(); touch = toLocal(e); try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ } }
    function onMove(e) { if (touch) touch = toLocal(e); }
    function onUp() { touch = null; }
    function onKey(e) {
      if (done) return;
      const down = e.type === 'keydown';
      const map = { ArrowLeft: ['x', -1], ArrowRight: ['x', 1], ArrowUp: ['y', -1], ArrowDown: ['y', 1] };
      const m = map[e.key];
      if (!m) return;
      e.preventDefault();
      if (mode === 'idle') useTouch('');
      keys[m[0]] = down ? m[1] : 0;
    }

    function useTouch(message) {
      mode = 'touch';
      view.error(message);
      view.startButton('', false);
      view.fallbackButton('', null);
      view.progress(found / level, tr('Swipe with your finger (or use the arrow keys) to push the drop. Holes: ') + found + ' / ' + level);
    }

    async function start() {
      view.error('');
      const ok = await permit(window.DeviceOrientationEvent);
      if (!ok) { useTouch(tr('No access to the tilt sensor. Play with your finger.')); return; }
      window.addEventListener('deviceorientation', onOrientation);
      mode = 'sensor';
      baseline = null;
      view.startButton('', false);
      view.fallbackButton(tr('No sensor — I’ll play with my finger'), () => useTouch(''));
      view.progress(found / level, tr('Tilt your phone. Holes: ') + found + ' / ' + level);
      waitTimer = setTimeout(() => { if (!gotSensor && mode === 'sensor') useTouch(tr('This browser gives no sensor data. Play with your finger.')); }, SENSOR_WAIT_MS);
    }

    function update(dt) {
      let fx = 0;
      let fy = 0;
      if (mode === 'sensor') { fx = ax; fy = ay; }
      if (mode === 'touch' && touch) {
        fx = Math.max(-1, Math.min(1, (touch.x - ball.x) / (S * 0.25)));
        fy = Math.max(-1, Math.min(1, (touch.y - ball.y) / (S * 0.25)));
      }
      if (keys.x || keys.y) { fx = keys.x; fy = keys.y; }
      ball.vx += fx * TILT.accel * dt;
      ball.vy += fy * TILT.accel * dt;
      const drag = Math.max(0, 1 - TILT.friction * dt);
      ball.vx *= drag;
      ball.vy *= drag;
      ball.x += ball.vx * dt;
      ball.y += ball.vy * dt;
      const r = TILT.ball;
      if (ball.x < r) { ball.x = r; ball.vx = -ball.vx * TILT.bounce; }
      if (ball.x > S - r) { ball.x = S - r; ball.vx = -ball.vx * TILT.bounce; }
      if (ball.y < r) { ball.y = r; ball.vy = -ball.vy * TILT.bounce; }
      if (ball.y > S - r) { ball.y = S - r; ball.vy = -ball.vy * TILT.bounce; }
      const d = Math.hypot(ball.x - hole.x, ball.y - hole.y);
      if (d < TILT.hole - r * 0.3) {
        ball.vx += (hole.x - ball.x) * 6 * dt;
        ball.vy += (hole.y - ball.y) * 6 * dt;
        settle += dt;
        if (settle >= TILT.settle) {
          found += 1;
          settle = 0;
          jiggle();
          if (navigator.vibrate) { try { navigator.vibrate(40); } catch (e) { /* ignore */ } }
          if (found >= level) {
            done = true;
            view.progress(1, tr('Done! All the holes are filled.'));
            setTimeout(onWin, 500);
            return;
          }
          hole = placeHole();
          view.progress(found / level, tr('Well done! Holes: ') + found + ' / ' + level);
        }
      } else {
        settle = Math.max(0, settle - dt);
      }
    }

    function draw() {
      const k = canvas.width / S;
      ctx.setTransform(k, 0, 0, k, 0, 0);
      const dark = matchMedia('(prefers-color-scheme: dark)').matches;
      ctx.fillStyle = dark ? '#3a2c20' : '#e8cfa3';
      ctx.fillRect(0, 0, S, S);
      ctx.strokeStyle = dark ? 'rgba(255,230,190,.06)' : 'rgba(90,56,26,.08)';
      ctx.lineWidth = 1;
      for (let i = 20; i < S; i += 20) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, S); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(S, i); ctx.stroke();
      }
      const pulse = 1 + Math.sin(performance.now() / 250) * 0.05;
      ctx.fillStyle = dark ? '#120c08' : '#4a2f1b';
      ctx.beginPath(); ctx.arc(hole.x, hole.y, TILT.hole * pulse, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#b3261e';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(hole.x, hole.y, TILT.hole + 5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (settle / TILT.settle)); ctx.stroke();
      ctx.fillStyle = 'rgba(0,0,0,.25)';
      ctx.beginPath(); ctx.ellipse(ball.x + 3, ball.y + 5, TILT.ball, TILT.ball * 0.8, 0, 0, Math.PI * 2); ctx.fill();
      const g = ctx.createRadialGradient(ball.x - 5, ball.y - 5, 2, ball.x, ball.y, TILT.ball);
      g.addColorStop(0, '#e86a5f');
      g.addColorStop(0.6, '#b3261e');
      g.addColorStop(1, '#7f1713');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(ball.x, ball.y, TILT.ball, 0, Math.PI * 2); ctx.fill();
    }

    function frame(now) {
      raf = requestAnimationFrame(frame);
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      if (!done && mode !== 'idle') update(dt);
      draw();
    }

    size();
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKey);
    window.addEventListener('resize', size);
    view.startButton(tr('Start'), true);
    view.progress(0, tr('Holes: 0 / ') + level);
    raf = requestAnimationFrame(frame);

    return {
      start,
      destroy() {
        cancelAnimationFrame(raf);
        clearTimeout(waitTimer);
        window.removeEventListener('deviceorientation', onOrientation);
        canvas.removeEventListener('pointerdown', onDown);
        canvas.removeEventListener('pointermove', onMove);
        canvas.removeEventListener('pointerup', onUp);
        canvas.removeEventListener('pointercancel', onUp);
        window.removeEventListener('keydown', onKey);
        window.removeEventListener('keyup', onKey);
        window.removeEventListener('resize', size);
        canvas.hidden = true;
      }
    };
  }

  window.SecretGames.register('tilt', {
    levels: LEVELS.tilt,
    start: (difficulty, view, onWin) => tilt(LEVELS.tilt[difficulty], view, onWin)
  });
})();
