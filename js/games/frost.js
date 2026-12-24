(() => {
  'use strict';

  const { t: tr } = window.SecretLang;

  const { $, retrigger, shuffle, area, clear, WIN_DELAY_MS } = window.SecretGames;
  const LEVELS = { frost: { easy: 0.5, medium: 0.7, hard: 0.85 } };

  const FROST = { w: 320, h: 240, brush: 24, checkMs: 250, sampleStep: 4 };

  function frost(difficulty, view, onWin) {
    const goal = LEVELS.frost[difficulty];
    const wrap = document.createElement('div');
    wrap.className = 'frost-wrap';
    const under = document.createElement('div');
    under.className = 'frost-under';
    const emoji = document.createElement('span');
    emoji.className = 'frost-emoji';
    emoji.textContent = '🕯️';
    const label = document.createElement('span');
    label.textContent = tr('It’s warm inside');
    under.append(emoji, label);
    const canvas = document.createElement('canvas');
    canvas.className = 'frost-canvas';
    canvas.tabIndex = 0;
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', tr('Frosted glass. Rub it with your finger or press Space to clear it.'));
    wrap.append(under, canvas);
    area().appendChild(wrap);

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    let scale = 1;
    let last = null;
    let dirty = false;
    let done = false;
    let timer = 0;

    function paint() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      scale = canvas.width / FROST.w;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      const g = ctx.createLinearGradient(0, 0, FROST.w, FROST.h);
      g.addColorStop(0, '#f3f8fc');
      g.addColorStop(1, '#c7d9e7');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, FROST.w, FROST.h);
      ctx.strokeStyle = 'rgba(255, 255, 255, .9)';
      ctx.lineWidth = 1.2;
      for (let k = 0; k < 40; k++) {
        const x = Math.random() * FROST.w;
        const y = Math.random() * FROST.h;
        const r = 4 + Math.random() * 10;
        for (let a = 0; a < 6; a++) {
          const ang = a * Math.PI / 3;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + Math.cos(ang) * r, y + Math.sin(ang) * r);
          ctx.stroke();
        }
      }
      ctx.fillStyle = '#5f7d95';
      ctx.font = '600 18px Rubik, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(tr('Rub here'), FROST.w / 2, FROST.h / 2 + 6);
    }

    function local(e) {
      const rect = canvas.getBoundingClientRect();
      return { x: (e.clientX - rect.left) / rect.width * FROST.w, y: (e.clientY - rect.top) / rect.height * FROST.h };
    }

    function scrub(from, to) {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineCap = 'round';
      ctx.lineWidth = FROST.brush * 2;
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
      ctx.globalCompositeOperation = 'source-over';
      dirty = true;
    }

    function cleared() {
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      const step = FROST.sampleStep;
      let total = 0;
      let clear = 0;
      for (let y = 0; y < canvas.height; y += step) {
        for (let x = 0; x < canvas.width; x += step) {
          total += 1;
          if (data[(y * canvas.width + x) * 4 + 3] < 128) clear += 1;
        }
      }
      return total ? clear / total : 0;
    }

    function check() {
      if (!dirty || done) return;
      dirty = false;
      const fraction = cleared();
      view.progress(fraction / goal, tr('Cleared: ') + Math.round(fraction * 100) + tr('% of ') + Math.round(goal * 100) + '%');
      if (fraction >= goal) {
        done = true;
        canvas.classList.add('cleared');
        view.progress(1, tr('The glass is clear!'));
        clearInterval(timer);
        setTimeout(onWin, WIN_DELAY_MS + 300);
      }
    }

    function down(e) {
      if (done) return;
      e.preventDefault();
      last = local(e);
      scrub(last, last);
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    }
    function moveTo(e) {
      if (!last || done) return;
      const p = local(e);
      scrub(last, p);
      last = p;
    }
    function up() { last = null; }
    function key(e) {
      if (done || (e.key !== ' ' && e.key !== 'Enter')) return;
      e.preventDefault();
      const p = { x: Math.random() * FROST.w, y: Math.random() * FROST.h };
      scrub(p, { x: p.x + 30, y: p.y + 10 });
    }

    canvas.addEventListener('pointerdown', down);
    canvas.addEventListener('pointermove', moveTo);
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('keydown', key);
    paint();
    timer = setInterval(check, FROST.checkMs);
    view.startButton('', false);
    view.progress(0, tr('Cleared: 0% of ') + Math.round(goal * 100) + '%');
    return { start() {}, destroy() { clearInterval(timer); clear(); } };
  }

  window.SecretGames.register('frost', {
    levels: LEVELS.frost,
    start: frost
  });
})();
