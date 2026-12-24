(() => {
  'use strict';

  const { t: tr } = window.SecretLang;

  const { $, jiggle, tiltInput } = window.SecretGames;
  const LEVELS = {
    maze: { easy: 5, medium: 7, hard: 9 },
    holes: { easy: { rows: 3, holes: 1 }, medium: { rows: 4, holes: 2 }, hard: { rows: 5, holes: 3 } }
  };

  const BALL = { size: 300, accel: 720, friction: 1.4, bounce: 0.35, maxSpeed: 260, wall: 5, gap: 64, edge: 26, fallSeconds: 0.4, goal: 18 };

  function buildMaze(n) {
    const S = BALL.size;
    const c = S / n;
    const W = BALL.wall;
    const count = n * n;
    const right = new Array(count).fill(true);
    const down = new Array(count).fill(true);
    const seen = new Array(count).fill(false);
    const stack = [0];
    seen[0] = true;
    while (stack.length) {
      const i = stack[stack.length - 1];
      const x = i % n;
      const y = Math.floor(i / n);
      const options = [];
      if (x > 0 && !seen[i - 1]) options.push(i - 1);
      if (x < n - 1 && !seen[i + 1]) options.push(i + 1);
      if (y > 0 && !seen[i - n]) options.push(i - n);
      if (y < n - 1 && !seen[i + n]) options.push(i + n);
      if (!options.length) { stack.pop(); continue; }
      const j = options[Math.floor(Math.random() * options.length)];
      if (j === i + 1) right[i] = false;
      else if (j === i - 1) right[j] = false;
      else if (j === i + n) down[i] = false;
      else down[j] = false;
      seen[j] = true;
      stack.push(j);
    }
    const dist = new Array(count).fill(-1);
    const queue = [count - 1];
    dist[count - 1] = 0;
    while (queue.length) {
      const i = queue.shift();
      const x = i % n;
      const near = [];
      if (x < n - 1 && !right[i]) near.push(i + 1);
      if (x > 0 && !right[i - 1]) near.push(i - 1);
      if (i + n < count && !down[i]) near.push(i + n);
      if (i - n >= 0 && !down[i - n]) near.push(i - n);
      near.forEach((j) => { if (dist[j] < 0) { dist[j] = dist[i] + 1; queue.push(j); } });
    }
    const walls = [];
    for (let i = 0; i < count; i++) {
      const x = i % n;
      const y = Math.floor(i / n);
      if (x < n - 1 && right[i]) walls.push({ x: (x + 1) * c - W / 2, y: y * c - W / 2, w: W, h: c + W });
      if (y < n - 1 && down[i]) walls.push({ x: x * c - W / 2, y: (y + 1) * c - W / 2, w: c + W, h: W });
    }
    const cell = (v) => Math.max(0, Math.min(n - 1, Math.floor(v / c)));
    const start = { x: c / 2, y: c / 2 };
    return {
      walls,
      holes: [],
      radius: c * 0.26,
      start,
      goal: { x: S - c / 2, y: S - c / 2, r: Math.min(BALL.goal, c * 0.34) },
      progress: (b) => 1 - dist[cell(b.y) * n + cell(b.x)] / dist[0],
      checkpoint: () => start
    };
  }

  function buildHoles(level) {
    const S = BALL.size;
    const rows = level.rows;
    const h = S / rows;
    const W = BALL.wall;
    const holeR = Math.min(16, h * 0.27);
    const walls = [];
    const holes = [];
    for (let i = 0; i < rows - 1; i++) {
      const y = (i + 1) * h - W / 2;
      walls.push(i % 2 === 0 ? { x: 0, y, w: S - BALL.gap, h: W } : { x: BALL.gap, y, w: S - BALL.gap, h: W });
    }
    const margin = BALL.gap + 14;
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < level.holes; j++) {
        const x = margin + (S - 2 * margin) * (j + 0.5) / level.holes + (Math.random() - 0.5) * 20;
        const top = (i + j) % 2 === 0;
        holes.push({ x, y: i * h + (top ? holeR + 4 : h - holeR - 4), r: holeR });
      }
    }
    const entry = (i) => ({ x: i % 2 === 0 ? BALL.edge : S - BALL.edge, y: i * h + h / 2 });
    const row = (b) => Math.max(0, Math.min(rows - 1, Math.floor(b.y / h)));
    const last = rows - 1;
    return {
      walls,
      holes,
      radius: Math.min(10, h * 0.17),
      start: entry(0),
      goal: { x: last % 2 === 0 ? S - BALL.edge : BALL.edge, y: last * h + h / 2, r: BALL.goal },
      progress: (b) => {
        const i = row(b);
        const along = Math.max(0, Math.min(1, i % 2 === 0 ? b.x / S : 1 - b.x / S));
        return (i + along) / rows;
      },
      checkpoint: (b) => entry(row(b))
    };
  }

  function rollBall(kind, level, view, onWin) {
    const canvas = $('tilt-canvas');
    const label = canvas.getAttribute('aria-label');
    const ctx = canvas.getContext('2d');
    const S = BALL.size;
    const course = kind === 'maze' ? buildMaze(level) : buildHoles(level);
    const r = course.radius;
    const ball = { x: course.start.x, y: course.start.y, vx: 0, vy: 0 };
    let falling = null;
    let falls = 0;
    let shown = -1;
    let done = false;
    let raf = 0;
    let last = 0;
    let note = '';
    const input = tiltInput(canvas, S, onMode);

    canvas.hidden = false;
    canvas.setAttribute('aria-label', kind === 'maze'
      ? tr('An icy maze with a snowball and a present. Tilt your phone to reach the present.')
      : tr('An ice rink with holes, a snowball and a present. Tilt your phone and steer around the holes.'));

    function size() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = canvas.width;
    }

    function report(force) {
      const pct = Math.round(course.progress(ball) * 100);
      if (pct === shown && !force) return;
      shown = pct;
      const how = input.mode === 'touch' ? tr('Swipe with your finger (or use the arrow keys).') : tr('Tilt your phone.');
      const fell = course.holes.length ? tr(' Falls: ') + falls + '.' : '';
      view.progress(pct / 100, (note || how) + tr(' Distance: ') + pct + '%.' + fell);
    }

    function onMode(mode, message) {
      view.error(message);
      view.startButton('', false);
      view.fallbackButton(mode === 'sensor' ? tr('No sensor — I’ll play with my finger') : '', () => input.useTouch(''));
      note = '';
      report(true);
    }

    function collide() {
      if (ball.x < r) { ball.x = r; ball.vx = Math.abs(ball.vx) * BALL.bounce; }
      if (ball.x > S - r) { ball.x = S - r; ball.vx = -Math.abs(ball.vx) * BALL.bounce; }
      if (ball.y < r) { ball.y = r; ball.vy = Math.abs(ball.vy) * BALL.bounce; }
      if (ball.y > S - r) { ball.y = S - r; ball.vy = -Math.abs(ball.vy) * BALL.bounce; }
      course.walls.forEach((w) => {
        const px = Math.max(w.x, Math.min(ball.x, w.x + w.w));
        const py = Math.max(w.y, Math.min(ball.y, w.y + w.h));
        let nx = ball.x - px;
        let ny = ball.y - py;
        const d = Math.hypot(nx, ny);
        if (d >= r) return;
        if (d > 0.0001) {
          nx /= d;
          ny /= d;
          ball.x = px + nx * r;
          ball.y = py + ny * r;
        } else {
          const left = ball.x - w.x, rightGap = w.x + w.w - ball.x, top = ball.y - w.y, bottom = w.y + w.h - ball.y;
          const min = Math.min(left, rightGap, top, bottom);
          nx = min === left ? -1 : min === rightGap ? 1 : 0;
          ny = nx ? 0 : (min === top ? -1 : 1);
          if (nx) ball.x = (nx < 0 ? w.x : w.x + w.w) + nx * r;
          else ball.y = (ny < 0 ? w.y : w.y + w.h) + ny * r;
        }
        const vn = ball.vx * nx + ball.vy * ny;
        if (vn < 0) {
          ball.vx -= (1 + BALL.bounce) * vn * nx;
          ball.vy -= (1 + BALL.bounce) * vn * ny;
        }
      });
    }

    function update(dt) {
      if (falling) {
        falling.t += dt;
        if (falling.t >= BALL.fallSeconds) {
          const back = course.checkpoint(ball);
          ball.x = back.x;
          ball.y = back.y;
          ball.vx = 0;
          ball.vy = 0;
          falling = null;
          report(true);
        }
        return;
      }
      const [fx, fy] = input.force(ball);
      ball.vx += fx * BALL.accel * dt;
      ball.vy += fy * BALL.accel * dt;
      const drag = Math.max(0, 1 - BALL.friction * dt);
      ball.vx *= drag;
      ball.vy *= drag;
      const speed = Math.hypot(ball.vx, ball.vy);
      if (speed > BALL.maxSpeed) { ball.vx *= BALL.maxSpeed / speed; ball.vy *= BALL.maxSpeed / speed; }
      const steps = Math.max(1, Math.ceil(Math.hypot(ball.vx, ball.vy) * dt / (r * 0.4)));
      for (let s = 0; s < steps; s++) {
        ball.x += ball.vx * dt / steps;
        ball.y += ball.vy * dt / steps;
        collide();
      }
      const hole = course.holes.find((o) => Math.hypot(ball.x - o.x, ball.y - o.y) < o.r - r * 0.3);
      if (hole) {
        falling = { t: 0, x: hole.x, y: hole.y };
        falls += 1;
        note = tr('You fell in! Back to the start of the row.');
        if (navigator.vibrate) { try { navigator.vibrate(120); } catch (e) { /* ignore */ } }
        report(true);
        return;
      }
      if (Math.hypot(ball.x - course.goal.x, ball.y - course.goal.y) < course.goal.r) {
        done = true;
        jiggle();
        if (navigator.vibrate) { try { navigator.vibrate(60); } catch (e) { /* ignore */ } }
        view.progress(1, tr('You reached the present! The seal gives way.'));
        setTimeout(onWin, 500);
        return;
      }
      if (note && speed > 40) note = '';
      report(false);
    }

    function draw() {
      const k = canvas.width / S;
      ctx.setTransform(k, 0, 0, k, 0, 0);
      const dark = matchMedia('(prefers-color-scheme: dark)').matches;
      const ice = ctx.createLinearGradient(0, 0, S, S);
      ice.addColorStop(0, dark ? '#1d3442' : '#eef7fb');
      ice.addColorStop(1, dark ? '#132531' : '#cfe4ee');
      ctx.fillStyle = ice;
      ctx.fillRect(0, 0, S, S);
      ctx.strokeStyle = dark ? 'rgba(200,230,255,.07)' : 'rgba(255,255,255,.7)';
      ctx.lineWidth = 1;
      for (let i = -S; i < S; i += 34) { ctx.beginPath(); ctx.moveTo(i, S); ctx.lineTo(i + S, 0); ctx.stroke(); }
      course.holes.forEach((o) => {
        const g = ctx.createRadialGradient(o.x, o.y, 1, o.x, o.y, o.r);
        g.addColorStop(0, '#04121c');
        g.addColorStop(0.75, dark ? '#0b2433' : '#1d4459');
        g.addColorStop(1, dark ? '#2c5870' : '#6f9fb6');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2); ctx.fill();
      });
      const glow = 1 + Math.sin(performance.now() / 300) * 0.08;
      ctx.fillStyle = 'rgba(201,162,74,.35)';
      ctx.beginPath(); ctx.arc(course.goal.x, course.goal.y, course.goal.r * 1.25 * glow, 0, Math.PI * 2); ctx.fill();
      ctx.font = Math.round(course.goal.r * 1.5) + 'px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🎁', course.goal.x, course.goal.y + 1);
      ctx.fillStyle = dark ? 'rgba(0,0,0,.35)' : 'rgba(40,80,100,.25)';
      course.walls.forEach((w) => ctx.fillRect(w.x + 2, w.y + 3, w.w, w.h));
      ctx.fillStyle = dark ? '#d6e9f3' : '#ffffff';
      course.walls.forEach((w) => ctx.fillRect(w.x, w.y, w.w, w.h));
      ctx.strokeStyle = dark ? '#9cc3d6' : '#8fb8cc';
      ctx.lineWidth = 3;
      ctx.strokeRect(1.5, 1.5, S - 3, S - 3);
      let bx = ball.x;
      let by = ball.y;
      let br = r;
      if (falling) {
        const t = Math.min(1, falling.t / BALL.fallSeconds);
        bx += (falling.x - bx) * t;
        by += (falling.y - by) * t;
        br = r * (1 - t * 0.8);
      } else {
        ctx.fillStyle = 'rgba(20,50,70,.25)';
        ctx.beginPath(); ctx.ellipse(bx + 2, by + 4, br, br * 0.8, 0, 0, Math.PI * 2); ctx.fill();
      }
      const g = ctx.createRadialGradient(bx - br * 0.35, by - br * 0.35, 1, bx, by, br);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.7, '#e6f1f7');
      g.addColorStop(1, '#a9c6d6');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
    }

    function frame(now) {
      raf = requestAnimationFrame(frame);
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      if (!done && input.mode !== 'idle') update(dt);
      draw();
    }

    size();
    window.addEventListener('resize', size);
    view.startButton(tr('Start'), true);
    report(true);
    raf = requestAnimationFrame(frame);

    return {
      start() { view.error(''); return input.start(); },
      destroy() {
        cancelAnimationFrame(raf);
        input.destroy();
        window.removeEventListener('resize', size);
        canvas.setAttribute('aria-label', label);
        canvas.hidden = true;
      }
    };
  }

  for (const kind of ['maze', 'holes']) {
    window.SecretGames.register(kind, {
      levels: LEVELS[kind],
      start: (difficulty, view, onWin) => rollBall(kind, LEVELS[kind][difficulty], view, onWin)
    });
  }
})();
