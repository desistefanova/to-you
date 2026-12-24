window.SecretGames = (() => {
  'use strict';

  const { t: tr } = window.SecretLang;

  const SENSOR_WAIT_MS = 1800;
  const TILT_MAX_DEG = 28;
  const WIN_DELAY_MS = 500;
  const KEY_AXES = { ArrowLeft: ['x', -1], ArrowRight: ['x', 1], ArrowUp: ['y', -1], ArrowDown: ['y', 1] };
  const reducedMotionQuery = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const games = {};
  const levels = {};
  const titles = {};

  const $ = (id) => document.getElementById(id);

    const christmas = (() => {
      const theme = new URLSearchParams(location.search).get('theme');
      if (theme === 'christmas') return true;
      if (theme === 'plain') return false;
      const now = new Date();
      return now.getMonth() === 11 || (now.getMonth() === 0 && now.getDate() <= 6);
    })();

    function retrigger(el, className) {
      if (reducedMotionQuery.matches) return;
      el.classList.remove(className);
      void el.offsetWidth;
      el.classList.add(className);
    }

  function jiggle() { retrigger($('stage'), 'jiggle'); }

  function ui() {
    const fillEl = $('sensor-fill');
    const meter = $('sensor-meter');
    return {
      progress(fraction, text) {
        const f = Math.max(0, Math.min(1, fraction));
        fillEl.style.transform = 'scaleX(' + f.toFixed(3) + ')';
        meter.setAttribute('aria-valuenow', String(Math.round(f * 100)));
        if (text !== undefined) $('sensor-status').textContent = text;
      },
      error(text) { $('sensor-error').textContent = text || ''; },
      startButton(label, visible) {
        const b = $('sensor-start');
        $('sensor-start-label').textContent = label;
        b.setAttribute('aria-label', label || tr('Start'));
        b.hidden = !visible;
        $('play-stage').classList.toggle('waiting', visible);
      },
      fallbackButton(label, handler) {
        const b = $('sensor-fallback');
        b.hidden = !label;
        b.textContent = label || '';
        b.onclick = handler || null;
      }
    };
  }

  async function permit(EventType) {
    if (!EventType) return false;
    if (typeof EventType.requestPermission === 'function') {
      try { return (await EventType.requestPermission()) === 'granted'; } catch (e) { return false; }
    }
    return true;
  }

  function screenAngle() {
    if (screen.orientation && typeof screen.orientation.angle === 'number') return screen.orientation.angle;
    return typeof window.orientation === 'number' ? window.orientation : 0;
  }

  function axes(beta, gamma) {
    const angle = ((screenAngle() % 360) + 360) % 360;
    if (angle === 90) return [beta, -gamma];
    if (angle === 270) return [-beta, gamma];
    if (angle === 180) return [-gamma, -beta];
    return [gamma, beta];
  }

  function fmt(n) { return n.toFixed(1).replace('.', ','); }

  function tiltInput(canvas, size, onMode) {
    let mode = 'idle';
    let ax = 0;
    let ay = 0;
    let baseline = null;
    let gotSensor = false;
    let touch = null;
    let waitTimer = 0;
    const keys = { x: 0, y: 0 };
    const clamp = (v) => Math.max(-1, Math.min(1, v));

    function setMode(next, message) { mode = next; onMode(next, message || ''); }

    function onOrientation(e) {
      if (e.beta === null || e.gamma === null || e.beta === undefined) return;
      gotSensor = true;
      const [x, y] = axes(e.beta, e.gamma);
      if (!baseline) baseline = [x, y];
      ax = clamp((x - baseline[0]) / TILT_MAX_DEG);
      ay = clamp((y - baseline[1]) / TILT_MAX_DEG);
    }

    function toLocal(e) {
      const rect = canvas.getBoundingClientRect();
      return { x: (e.clientX - rect.left) / rect.width * size, y: (e.clientY - rect.top) / rect.height * size };
    }
    function onDown(e) { if (mode !== 'touch') return; e.preventDefault(); touch = toLocal(e); try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ } }
    function onMove(e) { if (touch) touch = toLocal(e); }
    function onUp() { touch = null; }
    function onKey(e) {
      const m = KEY_AXES[e.key];
      if (!m) return;
      e.preventDefault();
      if (mode === 'idle') setMode('touch', '');
      keys[m[0]] = e.type === 'keydown' ? m[1] : 0;
    }

    async function start() {
      const ok = await permit(window.DeviceOrientationEvent);
      if (!ok) { setMode('touch', tr('No access to the tilt sensor. Play with your finger.')); return; }
      window.addEventListener('deviceorientation', onOrientation);
      baseline = null;
      setMode('sensor', '');
      waitTimer = setTimeout(() => { if (!gotSensor && mode === 'sensor') setMode('touch', tr('This browser gives no sensor data. Play with your finger.')); }, SENSOR_WAIT_MS);
    }

    function force(ball) {
      if (keys.x || keys.y) return [keys.x, keys.y];
      if (mode === 'sensor') return [ax, ay];
      if (mode === 'touch' && touch) return [clamp((touch.x - ball.x) / (size * 0.25)), clamp((touch.y - ball.y) / (size * 0.25))];
      return [0, 0];
    }

    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKey);

    return {
      start,
      force,
      useTouch(message) { setMode('touch', message); },
      get mode() { return mode; },
      destroy() {
        clearTimeout(waitTimer);
        window.removeEventListener('deviceorientation', onOrientation);
        canvas.removeEventListener('pointerdown', onDown);
        canvas.removeEventListener('pointermove', onMove);
        canvas.removeEventListener('pointerup', onUp);
        canvas.removeEventListener('pointercancel', onUp);
        window.removeEventListener('keydown', onKey);
        window.removeEventListener('keyup', onKey);
      }
    };
  }

  function shuffle(list) {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }

  function area() {
    const el = $('puzzle-area');
    el.textContent = '';
    el.hidden = false;
    return el;
  }

  function clear() {
    const el = $('puzzle-area');
    el.textContent = '';
    el.hidden = true;
  }

  function register(kind, game) {
    games[kind] = game.start;
    levels[kind] = game.levels;
  }

  function create(kind, difficulty, onWin) {
    const view = ui();
    view.error('');
    view.fallbackButton('', null);
    return games[kind](difficulty, view, onWin);
  }

  function switchTo(kind, difficulty, view, onWin) {
    $('sensor-title').textContent = titles[kind] || '';
    return games[kind](difficulty, view, onWin);
  }

  return {
    $, christmas, retrigger, jiggle, ui, permit, axes, fmt, tiltInput, shuffle, area, clear,
    SENSOR_WAIT_MS, TILT_MAX_DEG, WIN_DELAY_MS, KEY_AXES,
    levels, titles, register, create, switchTo
  };
})();
