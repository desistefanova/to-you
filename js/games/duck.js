(() => {
  'use strict';

  const { t: tr } = window.SecretLang;

  const { $, jiggle } = window.SecretGames;
  const LEVELS = { duck: { easy: 6, medium: 10, hard: 15 } };

  const DUCK = {
    w: 320, h: 200, ground: 168, x: 70, jump: 360, gravity: 900, speed: 120, speedUp: 3,
    firstGap: 1.6, gapMin: 1.3, gapMax: 2.4, hurtSeconds: 0.8, flakes: 40, fft: 1024,
    minShout: 0.05, minFloor: 0.004, floorFactor: 5,
    sizes: { snowman: [22, 40], gift: [22, 22], ice: [24, 26], tree: [24, 36] }
  };

  function duck(level, view, onWin) {
    const canvas = $('tilt-canvas');
    const label = canvas.getAttribute('aria-label');
    const ctx = canvas.getContext('2d');
    const W = DUCK.w;
    const H = DUCK.h;
    const ground = DUCK.ground;
    const kinds = ['snowman', 'gift', 'ice', 'tree'];
    const flakes = Array.from({ length: DUCK.flakes }, () => ({ x: Math.random() * W, y: Math.random() * ground, s: 0.6 + Math.random() * 1.6 }));
    let mode = 'idle';
    let stream = null;
    let audio = null;
    let analyser = null;
    let buf = null;
    let volume = 0;
    let floor = DUCK.minFloor;
    let loud = false;
    let y = 0;
    let vy = 0;
    let obstacles = [];
    let nextIn = DUCK.firstGap;
    let cleared = 0;
    let hits = 0;
    let hurt = 0;
    let note = '';
    let t = 0;
    let raf = 0;
    let last = 0;
    let done = false;

    canvas.hidden = false;
    canvas.classList.add('wide');
    canvas.setAttribute('aria-label', tr('A duckling in a Santa hat runs through the snow. Shout to make it jump over the obstacles.'));

    function size() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.width * dpr * H / W));
    }

    function report() {
      const how = mode === 'tap' ? tr('Tap to jump.') : tr('Shout to jump!');
      view.progress(cleared / level, (note || how) + tr(' Cleared: ') + cleared + ' / ' + level + (hits ? tr(' · Bumps: ') + hits : ''));
    }

    function jump() {
      if (done || mode === 'idle' || y > 0.5) return;
      vy = DUCK.jump;
    }

    function begin(next) {
      mode = next;
      obstacles = [];
      nextIn = DUCK.firstGap;
      view.startButton('', false);
      report();
      if (!raf) raf = requestAnimationFrame(frame);
    }

    async function start() {
      view.error('');
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { offerTap(tr('This browser gives no access to the microphone.')); return; }
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) { offerTap(tr('This browser can’t listen to sound.')); return; }
      try {
        audio = new AudioCtx();
        stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
        if (audio.state === 'suspended') await audio.resume();
      } catch (e) {
        offerTap(tr('No access to the microphone. Allow it and try again.'));
        return;
      }
      const source = audio.createMediaStreamSource(stream);
      analyser = audio.createAnalyser();
      analyser.fftSize = DUCK.fft;
      source.connect(analyser);
      buf = new Float32Array(analyser.fftSize);
      view.fallbackButton(tr('I can’t shout — I’ll jump by tapping'), useTap);
      begin('voice');
    }

    function offerTap(message) {
      stopAudio();
      view.error(message);
      view.startButton(tr('Try again'), true);
      view.fallbackButton(tr('Jump by tapping instead'), useTap);
    }

    function useTap() {
      stopAudio();
      view.error('');
      view.fallbackButton('', null);
      begin('tap');
    }

    function listen() {
      if (!analyser) return;
      analyser.getFloatTimeDomainData(buf);
      let sum = 0;
      for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
      const rms = Math.sqrt(sum / buf.length);
      volume = Math.max(rms, volume * 0.85);
      const threshold = Math.max(DUCK.minShout, floor * DUCK.floorFactor);
      if (rms < threshold) floor = Math.max(DUCK.minFloor, floor * 0.98 + rms * 0.02);
      const now = rms >= threshold;
      if (now && !loud) jump();
      loud = now;
    }

    function update(dt) {
      t += dt;
      if (mode === 'voice') listen();
      vy -= DUCK.gravity * dt;
      y = Math.max(0, y + vy * dt);
      if (y === 0 && vy < 0) vy = 0;
      hurt = Math.max(0, hurt - dt);
      const speed = DUCK.speed + cleared * DUCK.speedUp;
      nextIn -= dt;
      if (nextIn <= 0) {
        const kind = kinds[Math.floor(Math.random() * kinds.length)];
        obstacles.push({ kind, x: W + 20, w: DUCK.sizes[kind][0], h: DUCK.sizes[kind][1], hit: false, passed: false });
        nextIn = DUCK.gapMin + Math.random() * (DUCK.gapMax - DUCK.gapMin);
      }
      const duckBox = { l: DUCK.x - 13, r: DUCK.x + 13, b: ground - y, t: ground - y - 26 };
      obstacles.forEach((o) => {
        o.x -= speed * dt;
        if (!o.hit && !o.passed && duckBox.r > o.x + 3 && duckBox.l < o.x + o.w - 3 && duckBox.b > ground - o.h + 3) {
          o.hit = true;
          hits += 1;
          hurt = DUCK.hurtSeconds;
          note = mode === 'tap' ? tr('Ouch! Jump a little before the obstacle.') : tr('Ouch! Shout a little before the obstacle.');
          if (navigator.vibrate) { try { navigator.vibrate(100); } catch (e) { /* ignore */ } }
          report();
        }
        if (!o.hit && !o.passed && o.x + o.w < duckBox.l) {
          o.passed = true;
          cleared += 1;
          note = '';
          report();
        }
      });
      obstacles = obstacles.filter((o) => o.x > -40);
      if (cleared >= level) {
        done = true;
        stopAudio();
        jiggle();
        view.fallbackButton('', null);
        view.progress(1, tr('The duckling cleared everything! The seal gives way.'));
        setTimeout(onWin, 600);
      }
    }

    function drawObstacle(o) {
      const x = o.x;
      const b = ground;
      if (o.kind === 'snowman') {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(x + 11, b - 10, 11, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(x + 11, b - 27, 8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#1d130b';
        ctx.fillRect(x + 5, b - 38, 12, 4);
        ctx.fillRect(x + 7, b - 45, 8, 7);
        ctx.fillStyle = '#e8772e';
        ctx.beginPath(); ctx.moveTo(x + 11, b - 28); ctx.lineTo(x + 3, b - 26); ctx.lineTo(x + 11, b - 25); ctx.fill();
      } else if (o.kind === 'gift') {
        ctx.fillStyle = '#b3261e';
        ctx.fillRect(x, b - o.h, o.w, o.h);
        ctx.fillStyle = '#d6b04a';
        ctx.fillRect(x + o.w / 2 - 2, b - o.h, 4, o.h);
        ctx.fillRect(x, b - o.h / 2 - 2, o.w, 4);
        ctx.beginPath(); ctx.ellipse(x + o.w / 2 - 4, b - o.h - 3, 4, 3, 0, 0, Math.PI * 2); ctx.ellipse(x + o.w / 2 + 4, b - o.h - 3, 4, 3, 0, 0, Math.PI * 2); ctx.fill();
      } else if (o.kind === 'ice') {
        ctx.fillStyle = 'rgba(190, 228, 245, .95)';
        ctx.fillRect(x, b - o.h, o.w, o.h);
        ctx.strokeStyle = '#7fb6cf';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 1, b - o.h + 1, o.w - 2, o.h - 2);
        ctx.strokeStyle = 'rgba(255,255,255,.9)';
        ctx.beginPath(); ctx.moveTo(x + 5, b - o.h + 5); ctx.lineTo(x + 11, b - o.h + 11); ctx.stroke();
      } else {
        ctx.fillStyle = '#6b4a2b';
        ctx.fillRect(x + o.w / 2 - 3, b - 6, 6, 6);
        ctx.fillStyle = '#2f6b3f';
        for (let i = 0; i < 3; i++) {
          const top = b - o.h + i * 10;
          const half = 7 + i * 3;
          ctx.beginPath(); ctx.moveTo(x + o.w / 2, top); ctx.lineTo(x + o.w / 2 - half, top + 16); ctx.lineTo(x + o.w / 2 + half, top + 16); ctx.fill();
        }
        ctx.fillStyle = '#d6b04a';
        ctx.beginPath(); ctx.arc(x + o.w / 2, b - o.h, 3, 0, Math.PI * 2); ctx.fill();
      }
    }

    function drawDuck() {
      const x = DUCK.x;
      const b = ground - y;
      const step = y > 0 ? 0 : Math.sin(t * 18) * 3;
      if (hurt > 0 && Math.floor(hurt * 12) % 2 === 0) return;
      ctx.strokeStyle = '#e8772e';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x - 3, b - 6); ctx.lineTo(x - 3 + step, b); ctx.moveTo(x + 4, b - 6); ctx.lineTo(x + 4 - step, b); ctx.stroke();
      ctx.fillStyle = '#f5c518';
      ctx.beginPath(); ctx.ellipse(x, b - 14, 15, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 11, b - 28, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e0a800';
      ctx.beginPath(); ctx.ellipse(x - 3, b - 15, 8, 5, y > 0 ? -0.6 : -0.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e8772e';
      ctx.beginPath(); ctx.moveTo(x + 17, b - 30); ctx.lineTo(x + 26, b - 27); ctx.lineTo(x + 17, b - 24); ctx.fill();
      ctx.fillStyle = '#1d130b';
      ctx.beginPath(); ctx.arc(x + 13, b - 30, 1.6, 0, Math.PI * 2); ctx.fill();
      const flop = Math.sin(t * 6) * 2 - Math.min(6, vy / 60);
      ctx.fillStyle = '#c62828';
      ctx.beginPath(); ctx.moveTo(x + 3, b - 33); ctx.lineTo(x + 18, b - 34); ctx.lineTo(x - 6, b - 46 + flop); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x + 2, b - 36, 17, 4);
      ctx.beginPath(); ctx.arc(x - 6, b - 46 + flop, 3.2, 0, Math.PI * 2); ctx.fill();
    }

    function draw() {
      const k = canvas.width / W;
      ctx.setTransform(k, 0, 0, k, 0, 0);
      const sky = ctx.createLinearGradient(0, 0, 0, ground);
      sky.addColorStop(0, '#12324a');
      sky.addColorStop(1, '#3f6f8c');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(255,255,255,.8)';
      flakes.forEach((f) => {
        f.y += f.s * 0.4;
        f.x -= f.s * 0.3 + (mode === 'idle' ? 0 : 0.6);
        if (f.y > ground) f.y = 0;
        if (f.x < 0) f.x = W;
        ctx.fillRect(f.x, f.y, f.s, f.s);
      });
      ctx.fillStyle = '#f4f8fb';
      ctx.fillRect(0, ground, W, H - ground);
      ctx.fillStyle = '#d7e6ef';
      const shift = (t * (DUCK.speed + cleared * DUCK.speedUp)) % 40;
      for (let x = -shift; x < W; x += 40) ctx.fillRect(x, ground + 8, 18, 2);
      obstacles.forEach(drawObstacle);
      drawDuck();
      if (mode === 'voice') {
        const threshold = Math.max(DUCK.minShout, floor * DUCK.floorFactor);
        const full = threshold * 2.5;
        ctx.fillStyle = 'rgba(0,0,0,.35)';
        ctx.fillRect(10, 10, 70, 8);
        ctx.fillStyle = volume >= threshold ? '#d6b04a' : '#9cc3d6';
        ctx.fillRect(10, 10, Math.min(70, 70 * volume / full), 8);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(10 + 70 / 2.5, 8, 2, 12);
        ctx.font = '11px sans-serif';
        ctx.textBaseline = 'middle';
        ctx.fillText('🎤', 84, 14);
      }
    }

    function frame(now) {
      raf = requestAnimationFrame(frame);
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      if (!done && mode !== 'idle') update(dt);
      draw();
    }

    function onPointer(e) { if (mode !== 'tap') return; e.preventDefault(); jump(); }
    function onKey(e) { if (mode !== 'tap' || (e.key !== ' ' && e.key !== 'ArrowUp')) return; e.preventDefault(); jump(); }

    function stopAudio() {
      if (stream) { stream.getTracks().forEach((tr) => tr.stop()); stream = null; }
      if (audio) { try { audio.close(); } catch (e) { /* ignore */ } audio = null; }
      analyser = null;
    }

    size();
    canvas.addEventListener('pointerdown', onPointer);
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', size);
    view.startButton(tr('🎤 Allow the microphone and start'), true);
    report();
    raf = requestAnimationFrame(frame);

    return {
      start,
      destroy() {
        cancelAnimationFrame(raf);
        stopAudio();
        canvas.removeEventListener('pointerdown', onPointer);
        window.removeEventListener('keydown', onKey);
        window.removeEventListener('resize', size);
        canvas.classList.remove('wide');
        canvas.setAttribute('aria-label', label);
        canvas.hidden = true;
      }
    };
  }

  window.SecretGames.register('duck', {
    levels: LEVELS.duck,
    start: (difficulty, view, onWin) => duck(LEVELS.duck[difficulty], view, onWin)
  });
})();
