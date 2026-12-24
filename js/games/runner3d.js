window.SecretGames.Runner3D = (() => {
  'use strict';

  const { t: tr } = window.SecretLang;

  const CHRISTMAS = window.SecretGames.christmas;

  const W = 400;
  const H = 500;
  const FOCAL = 330;
  const HORIZON = 168;
  const NEAR = 0.8;
  const CLIP_EPSILON = 0.01;
  const FAR = 130;
  const FOG = 28;
  const LANES = [-1.7, 0, 1.7];
  const ROAD_HALF = 2.75;
  const CAM_BACK = 5.5;
  const CAM_Y = 2.4;
  const CAM_FOLLOW = 0.55;
  const GRAVITY = 24;
  const JUMP_SPEED = 8.6;
  const JUMP_BUFFER = 0.15;
  const LANE_EASE = 14;
  const PLAYER = { w: 0.9, h: 0.62, d: 0.3, legs: 0.22 };
  const CHECKPOINTS = 5;
  const INVULNERABLE = 1.3;
  const SHAKE_TIME = 0.35;
  const START_CLEAR = 28;
  const FINISH_CLEAR = 20;
  const RESTART_DELAY_MS = 450;
  const WIN_DELAY_MS = 1100;
  const STATUS_EVERY = 0.25;

  const XMAS_SHARED = {
    hat: { front: '#c62828', side: '#8e1d16', top: '#e0574b' },
    fur: { front: '#ffffff', side: '#e3e8ee', top: '#ffffff' },
    coal: { front: '#2a2a2a', side: '#151515', top: '#3a3a3a' },
    carrot: { front: '#f08a24', side: '#c96d12', top: '#f5a04a' },
    gold: { front: '#f2c14e', side: '#c99a2e', top: '#f7d77e' }
  };

  function christmasPalette(dark) {
    return Object.assign({}, XMAS_SHARED, dark ? {
      skyTop: '#0b1628', skyBottom: '#27405e', sun: '#f3ecd6', hillFar: '#3a5068', hillNear: '#2c3f55',
      ground: '#b9c7d6', groundAlt: '#adbccc', road: '#56667a', roadEdge: '#2d3846', dash: '#e9eef4',
      cactus: { front: '#24573a', side: '#1b4530', top: '#2f6b48' },
      rock: { front: '#d7e1ec', side: '#b4c3d3', top: '#e8eef5' },
      snowman: { front: '#e8eef5', side: '#c3d0de', top: '#f2f6fa' },
      post: { front: '#5b4330', side: '#47331f', top: '#6e533c' },
      env: { front: '#e4d1ad', side: '#c4ab83', top: '#f0e2c6' },
      fenceA: { front: '#c8362b', side: '#8e1d16', top: '#e0574b' },
      fenceB: { front: '#e8eef5', side: '#c3d0de', top: '#f2f6fa' },
      wax: '#d0372c', waxDark: '#8e1d16', waxLight: '#e86a5f', ink: '#f1e3c8', inkSoft: '#c9b394',
      panel: 'rgba(20, 32, 50, .9)', shadow: 'rgba(0, 0, 0, .35)', star: 'rgba(255, 250, 235, .85)', snow: 'rgba(255, 255, 255, .9)', dark: true
    } : {
      skyTop: '#b9d3ea', skyBottom: '#eef4fa', sun: '#fff3d1', hillFar: '#dde8f1', hillNear: '#cbdbe8',
      ground: '#f4f7fa', groundAlt: '#e6edf4', road: '#a7b4c2', roadEdge: '#72808f', dash: '#ffffff',
      cactus: { front: '#2f6b3f', side: '#245832', top: '#3f8250' },
      rock: { front: '#f2f6fa', side: '#d6e0ea', top: '#ffffff' },
      snowman: { front: '#ffffff', side: '#dfe7ef', top: '#ffffff' },
      post: { front: '#7a5634', side: '#5f4126', top: '#94704c' },
      env: { front: '#f6e7c8', side: '#dcc59c', top: '#fff6e3' },
      fenceA: { front: '#c62828', side: '#8e1d16', top: '#e0574b' },
      fenceB: { front: '#ffffff', side: '#e3e8ee', top: '#ffffff' },
      wax: '#b3261e', waxDark: '#7f1713', waxLight: '#e0574b', ink: '#2b2a35', inkSoft: '#5a6270',
      panel: 'rgba(255, 255, 255, .92)', shadow: 'rgba(40, 60, 90, .22)', star: null, snow: 'rgba(255, 255, 255, .95)', dark: false
    });
  }

  function palette() {
    const dark = window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches;
    if (CHRISTMAS) return christmasPalette(dark);
    return dark ? {
      skyTop: '#17122a', skyBottom: '#47304a', sun: '#efe3c2', hillFar: '#2f2533', hillNear: '#241b22',
      ground: '#4a3826', groundAlt: '#423120', road: '#33261b', roadEdge: '#1a120c', dash: '#cbb894',
      cactus: { front: '#4d6b3a', side: '#3c552d', top: '#64854d' },
      rock: { front: '#6d5f52', side: '#584b3f', top: '#857565' },
      post: { front: '#5b4330', side: '#47331f', top: '#6e533c' },
      env: { front: '#e4d1ad', side: '#c4ab83', top: '#f0e2c6' },
      fenceA: { front: '#c8362b', side: '#8e1d16', top: '#e0574b' },
      fenceB: { front: '#e4d1ad', side: '#c4ab83', top: '#f0e2c6' },
      wax: '#d0372c', waxDark: '#8e1d16', waxLight: '#e86a5f', ink: '#f1e3c8', inkSoft: '#c9b394',
      panel: 'rgba(36, 28, 21, .9)', shadow: 'rgba(0, 0, 0, .35)', star: 'rgba(255, 245, 220, .8)', dark: true
    } : {
      skyTop: '#f2cf96', skyBottom: '#f9ead0', sun: '#f2b04f', hillFar: '#ddb684', hillNear: '#cf9f68',
      ground: '#e3c28f', groundAlt: '#dab783', road: '#b98f5d', roadEdge: '#7d5733', dash: '#fbf3e2',
      cactus: { front: '#5d7f45', side: '#4a6a36', top: '#7c9d5d' },
      rock: { front: '#8d7a68', side: '#75634f', top: '#ab9883' },
      post: { front: '#7a5634', side: '#5f4126', top: '#94704c' },
      env: { front: '#f6e7c8', side: '#dcc59c', top: '#fff6e3' },
      fenceA: { front: '#b3261e', side: '#7f1713', top: '#d9453a' },
      fenceB: { front: '#fbf3e2', side: '#ddcaa6', top: '#ffffff' },
      wax: '#b3261e', waxDark: '#7f1713', waxLight: '#e0574b', ink: '#3b2516', inkSoft: '#6b4a33',
      panel: 'rgba(251, 243, 226, .92)', shadow: 'rgba(59, 37, 22, .25)', star: null, dark: false
    };
  }

  function rand(min, max) { return min + Math.random() * (max - min); }
  function randInt(n) { return Math.floor(Math.random() * n); }
  function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

  function create(canvas, config, callbacks) {
    const ctx = canvas.getContext('2d');
    const reducedMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    let pal = palette();
    const goalZ = Math.max(1, Math.round(config.seconds * (config.speedMin + config.speedMax) / 2));
    const checkpointStep = goalZ / CHECKPOINTS;
    const stars = Array.from({ length: 40 }, () => [Math.random() * W, Math.random() * HORIZON * 0.8, Math.random() * 1.4 + 0.4]);
    const flakes = Array.from({ length: 70 }, () => ({ x: Math.random() * W, y: Math.random() * H, r: 0.8 + Math.random() * 1.8, vy: 25 + Math.random() * 45, sp: 0.6 + Math.random(), ph: Math.random() * 6.3 }));

    let state = 'ready';
    let raf = 0;
    let lastTime = 0;
    let time = 0;
    let lane = 1;
    let px = 0;
    let py = 0;
    let vy = 0;
    let pz = 0;
    let speed = config.speedMin;
    let lives = config.lives;
    let invulnerable = 0;
    let shake = 0;
    let seals = 0;
    let checkpoint = 0;
    let nextRowZ = START_CLEAR;
    let lastFree = 1;
    let banner = '';
    let bannerTime = 0;
    let jumpBuffer = 0;
    let crashedAt = 0;
    let statusTimer = 0;
    let objects = [];
    let camX = 0;
    let camY = CAM_Y;
    let camZ = -CAM_BACK;
    let scale = 1;

    function resize() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.round(rect.width * dpr));
      canvas.width = width;
      canvas.height = Math.round(width * H / W);
      scale = canvas.width / W;
    }

    function fixedObjects() {
      const list = [{ kind: 'gate', x: 0, z: goalZ, w: 0, h: 0, d: 0 }];
      for (let i = 1; i < CHECKPOINTS; i++) list.push({ kind: 'flag', x: 0, z: i * checkpointStep, w: 0, h: 0, d: 0 });
      return list.filter((o) => o.z > pz);
    }

    function resetFrom(z) {
      pz = z;
      lane = 1;
      px = LANES[1];
      py = 0;
      vy = 0;
      lives = config.lives;
      jumpBuffer = 0;
      objects = fixedObjects();
      nextRowZ = pz + START_CLEAR;
      lastFree = 1;
      for (let dz = 6; dz < START_CLEAR; dz += rand(5, 9)) addDecor(pz + dz);
      updateCamera();
    }

    function addDecor(z) {
      const side = Math.random() < 0.5 ? -1 : 1;
      objects.push({ kind: 'cactus', decor: true, x: side * rand(4.2, 9), z: z + rand(-2, 2), w: 0.6, h: rand(0.9, 1.6), d: 0.36 });
      if (Math.random() < 0.5) objects.push({ kind: 'rock', decor: true, x: -side * rand(4.5, 10), z: z + rand(-3, 3), w: rand(0.8, 1.8), h: rand(0.5, 1.4), d: rand(0.8, 1.4) });
    }

    function addCactus(laneIndex, z) {
      objects.push({ kind: 'cactus', solid: true, x: LANES[laneIndex], z, w: 0.62, h: rand(0.95, 1.1), d: 0.36 });
    }

    function addRock(laneIndex, z) {
      objects.push({ kind: 'rock', solid: true, x: LANES[laneIndex], z, w: 1.1, h: rand(2.1, 2.5), d: 0.9 });
    }

    function addSeals(laneIndex, z, y) {
      for (let k = 0; k < 3; k++) objects.push({ kind: 'seal', x: LANES[laneIndex], z: z - 7 + k * 1.6, y, w: 0.6, h: 0.6, d: 0.4 });
    }

    function addRow(z) {
      const progress = clamp(z / goalZ, 0, 1);
      const choices = [lastFree - 1, lastFree, lastFree + 1].filter((l) => l >= 0 && l <= 2);
      const free = choices[randInt(choices.length)];
      const others = [0, 1, 2].filter((l) => l !== free);
      const r = Math.random();
      if (progress < 0.08 || r < 0.3) {
        addCactus(randInt(3), z);
        addSeals(free, z, 0.75);
      } else if (r < 0.48 && progress > 0.12) {
        objects.push({ kind: 'fence', solid: true, x: 0, z, w: ROAD_HALF * 2, h: 0.72, d: 0.3 });
        addSeals(lastFree, z + 7.4, 1.6);
      } else if (r < 0.7) {
        addRock(others[0], z);
        addRock(others[1], z);
        addSeals(free, z, 0.75);
        lastFree = free;
      } else if (r < 0.86) {
        addCactus(others[0], z);
        addRock(others[1], z);
        addSeals(free, z, 0.75);
        lastFree = free;
      } else {
        addCactus(others[0], z);
        addCactus(others[1], z);
        addSeals(free, z, 0.75);
      }
    }

    function generate() {
      while (nextRowZ < pz + FAR) {
        if (nextRowZ < goalZ - FINISH_CLEAR) addRow(nextRowZ);
        addDecor(nextRowZ);
        const progress = clamp(nextRowZ / goalZ, 0, 1);
        nextRowZ += rand(config.gapMin, config.gapMax) * (1 - 0.12 * progress);
      }
    }

    function updateCamera() {
      const s = shake > 0 && !reducedMotion ? shake / SHAKE_TIME : 0;
      camX = px * CAM_FOLLOW + (s ? rand(-0.12, 0.12) * s : 0);
      camY = CAM_Y + py * 0.25 + (s ? rand(-0.08, 0.08) * s : 0);
      camZ = pz - CAM_BACK;
    }

    function project(x, y, z) {
      const dz = z - camZ;
      if (dz < NEAR) return null;
      const s = FOCAL / dz;
      return [W / 2 + (x - camX) * s, HORIZON + (camY - y) * s, s];
    }

    function fill(points, color) {
      ctx.beginPath();
      ctx.moveTo(points[0][0], points[0][1]);
      for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
    }

    function groundQuad(x0, x1, z0, z1, color) {
      const n = Math.max(z0, camZ + NEAR + CLIP_EPSILON);
      if (z1 <= n) return;
      fill([project(x0, 0, n), project(x1, 0, n), project(x1, 0, z1), project(x0, 0, z1)], color);
    }

    function box(x0, x1, y0, y1, z0, z1, colors) {
      const n = Math.max(z0, camZ + NEAR + CLIP_EPSILON);
      if (z1 <= n) return null;
      const p = (x, y, z) => project(x, y, z);
      if (y1 < camY) fill([p(x0, y1, n), p(x1, y1, n), p(x1, y1, z1), p(x0, y1, z1)], colors.top);
      if (x0 > camX) fill([p(x0, y0, n), p(x0, y1, n), p(x0, y1, z1), p(x0, y0, z1)], colors.side);
      if (x1 < camX) fill([p(x1, y0, n), p(x1, y1, n), p(x1, y1, z1), p(x1, y0, z1)], colors.side);
      const front = [p(x0, y0, n), p(x1, y0, n), p(x1, y1, n), p(x0, y1, n)];
      fill(front, colors.front);
      return front;
    }

    function boxes(list) {
      list.sort((a, b) => Math.abs((b[0] + b[1]) / 2 - camX) - Math.abs((a[0] + a[1]) / 2 - camX));
      for (const b of list) box(b[0], b[1], b[2], b[3], b[4], b[5], b[6]);
    }

    function drawTree(o) {
      const c = pal.cactus;
      const h = o.h;
      const d = 0.2;
      boxes([[o.x - 0.07, o.x + 0.07, 0, h * 0.18, o.z - 0.07, o.z + 0.07, pal.post]]);
      box(o.x - 0.34, o.x + 0.34, h * 0.15, h * 0.5, o.z - d, o.z + d, c);
      box(o.x - 0.25, o.x + 0.25, h * 0.46, h * 0.78, o.z - d * 0.75, o.z + d * 0.75, c);
      box(o.x - 0.15, o.x + 0.15, h * 0.74, h, o.z - d * 0.5, o.z + d * 0.5, c);
      box(o.x - 0.06, o.x + 0.06, h, h + 0.12, o.z - 0.06, o.z + 0.06, pal.gold);
    }

    function drawSnowman(o) {
      const z = o.z;
      box(o.x - 0.45, o.x + 0.45, 0, 0.85, z - 0.42, z + 0.42, pal.snowman);
      box(o.x - 0.34, o.x + 0.34, 0.85, 1.5, z - 0.32, z + 0.32, pal.snowman);
      box(o.x - 0.25, o.x + 0.25, 1.5, 1.95, z - 0.24, z + 0.24, pal.snowman);
      box(o.x - 0.05, o.x + 0.05, 1.68, 1.77, z - 0.42, z - 0.24, pal.carrot);
      box(o.x - 0.27, o.x + 0.27, 1.95, 2.02, z - 0.27, z + 0.27, pal.coal);
      box(o.x - 0.18, o.x + 0.18, 2.02, 2.3, z - 0.18, z + 0.18, pal.coal);
    }

    function drawCactus(o) {
      if (CHRISTMAS) { drawTree(o); return; }
      const c = pal.cactus;
      const z0 = o.z - 0.18;
      const z1 = o.z + 0.18;
      boxes([
        [o.x - 0.17, o.x + 0.17, 0, o.h, z0, z1, c],
        [o.x - 0.46, o.x - 0.17, o.h * 0.42, o.h * 0.56, z0 + 0.04, z1 - 0.04, c],
        [o.x - 0.46, o.x - 0.32, o.h * 0.42, o.h * 0.82, z0 + 0.04, z1 - 0.04, c],
        [o.x + 0.17, o.x + 0.44, o.h * 0.55, o.h * 0.69, z0 + 0.04, z1 - 0.04, c],
        [o.x + 0.3, o.x + 0.44, o.h * 0.55, o.h * 0.95, z0 + 0.04, z1 - 0.04, c]
      ]);
    }

    function drawRock(o) {
      if (CHRISTMAS && o.solid) { drawSnowman(o); return; }
      box(o.x - o.w / 2, o.x + o.w / 2, 0, o.h, o.z - o.d / 2, o.z + o.d / 2, pal.rock);
      if (o.h > 1.6) box(o.x - o.w * 0.3, o.x + o.w * 0.25, o.h, o.h + 0.3, o.z - o.d * 0.3, o.z + o.d * 0.3, pal.rock);
    }

    function drawFence(o) {
      const parts = [];
      const n = 7;
      const step = o.w / n;
      for (let i = 0; i < n; i++) {
        const x0 = -o.w / 2 + i * step;
        parts.push([x0, x0 + step, 0.12, o.h, o.z - o.d / 2, o.z + o.d / 2, i % 2 ? pal.fenceB : pal.fenceA]);
      }
      parts.push([-o.w / 2 - 0.1, -o.w / 2 + 0.12, 0, o.h + 0.1, o.z - 0.2, o.z + 0.2, pal.post]);
      parts.push([o.w / 2 - 0.12, o.w / 2 + 0.1, 0, o.h + 0.1, o.z - 0.2, o.z + 0.2, pal.post]);
      boxes(parts);
    }

    function drawSealCoin(o) {
      if (o.taken) return;
      const p = project(o.x, o.y + Math.sin(time * 3 + o.z) * 0.08, o.z);
      if (!p) return;
      const r = 0.26 * p[2];
      const squash = 0.35 + 0.65 * Math.abs(Math.cos(time * 3 + o.z * 0.7));
      ctx.save();
      ctx.translate(p[0], p[1]);
      ctx.scale(squash, 1);
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fillStyle = pal.wax;
      ctx.fill();
      ctx.lineWidth = Math.max(1, r * 0.18);
      ctx.strokeStyle = pal.waxDark;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = pal.waxLight;
      ctx.beginPath();
      ctx.arc(-r * 0.3, -r * 0.3, r * 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function drawGate(o, label) {
      const h = o.kind === 'gate' ? 3.4 : 2.4;
      const boxesList = [
        [-ROAD_HALF - 0.45, -ROAD_HALF - 0.15, 0, h, o.z - 0.15, o.z + 0.15, pal.post],
        [ROAD_HALF + 0.15, ROAD_HALF + 0.45, 0, h, o.z - 0.15, o.z + 0.15, pal.post]
      ];
      boxes(boxesList);
      if (o.kind === 'gate') {
        const front = box(-ROAD_HALF - 0.45, ROAD_HALF + 0.45, h - 0.7, h, o.z - 0.12, o.z + 0.12, pal.fenceA);
        if (front) {
          const cx = (front[0][0] + front[1][0]) / 2;
          const cy = (front[0][1] + front[2][1]) / 2;
          const size = Math.abs(front[0][1] - front[2][1]) * 0.62;
          if (size > 3) {
            ctx.fillStyle = '#fff8ef';
            ctx.font = '700 ' + size.toFixed(1) + 'px Rubik, system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(label, cx, cy);
          }
        }
      } else {
        const top = project(ROAD_HALF + 0.3, h, o.z);
        if (top) {
          const s = top[2];
          fill([[top[0], top[1]], [top[0] - 0.9 * s, top[1] + 0.25 * s], [top[0], top[1] + 0.5 * s]], pal.wax);
        }
        const topL = project(-ROAD_HALF - 0.3, h, o.z);
        if (topL) {
          const s = topL[2];
          fill([[topL[0], topL[1]], [topL[0] + 0.9 * s, topL[1] + 0.25 * s], [topL[0], topL[1] + 0.5 * s]], pal.wax);
        }
      }
    }

    function drawPlayer() {
      const shadow = project(px, 0, pz);
      if (shadow) {
        const k = 1 / (1 + py * 0.6);
        ctx.fillStyle = pal.shadow;
        ctx.beginPath();
        ctx.ellipse(shadow[0], shadow[1], PLAYER.w * 0.55 * shadow[2] * k, 0.18 * shadow[2] * k, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      if (invulnerable > 0 && Math.floor(time * 12) % 2 === 0) return;
      const swing = state === 'running' && py === 0 ? Math.sin(time * 18) * 0.12 : 0;
      const base = py;
      const legColors = { front: pal.ink, side: pal.ink, top: pal.ink };
      boxes([
        [px - 0.24, px - 0.14, base, base + PLAYER.legs, pz - 0.05 + swing, pz + 0.05 + swing, legColors],
        [px + 0.14, px + 0.24, base, base + PLAYER.legs, pz - 0.05 - swing, pz + 0.05 - swing, legColors]
      ]);
      const y0 = base + PLAYER.legs;
      const front = box(px - PLAYER.w / 2, px + PLAYER.w / 2, y0, y0 + PLAYER.h, pz - PLAYER.d / 2, pz + PLAYER.d / 2, pal.env);
      if (!front) return;
      const [bl, br, tr, tl] = front;
      const cx = (bl[0] + br[0]) / 2;
      const cy = tl[1] + (bl[1] - tl[1]) * 0.55;
      ctx.strokeStyle = pal.dark ? '#8a6c47' : '#b8935f';
      ctx.lineWidth = Math.max(1, (br[0] - bl[0]) * 0.03);
      ctx.beginPath();
      ctx.moveTo(tl[0], tl[1]);
      ctx.lineTo(cx, cy);
      ctx.lineTo(tr[0], tr[1]);
      ctx.stroke();
      const r = (br[0] - bl[0]) * 0.14;
      ctx.fillStyle = pal.wax;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = pal.waxLight;
      ctx.beginPath();
      ctx.arc(cx - r * 0.35, cy - r * 0.35, r * 0.28, 0, Math.PI * 2);
      ctx.fill();
      if (CHRISTMAS) {
        const top = y0 + PLAYER.h;
        box(px - 0.32, px + 0.32, top, top + 0.08, pz - 0.17, pz + 0.17, pal.fur);
        box(px - 0.22, px + 0.2, top + 0.08, top + 0.3, pz - 0.12, pz + 0.12, pal.hat);
        box(px + 0.08, px + 0.2, top + 0.24, top + 0.36, pz - 0.06, pz + 0.06, pal.fur);
      }
    }

    function drawSnowfall() {
      if (!CHRISTMAS || reducedMotion) return;
      ctx.fillStyle = pal.snow;
      for (const f of flakes) {
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function updateSnowfall(dt) {
      if (!CHRISTMAS || reducedMotion) return;
      const wind = state === 'running' ? (LANES[lane] - px) * 30 : 0;
      for (const f of flakes) {
        f.y += f.vy * dt * (state === 'running' ? 1.6 : 1);
        f.x += (Math.sin(time * f.sp + f.ph) * 14 + wind) * dt;
        if (f.y > H + 4) { f.y = -4; f.x = Math.random() * W; }
        if (f.x < -4) f.x = W + 4;
        if (f.x > W + 4) f.x = -4;
      }
    }

    function drawWorld() {
      const sky = ctx.createLinearGradient(0, 0, 0, HORIZON);
      sky.addColorStop(0, pal.skyTop);
      sky.addColorStop(1, pal.skyBottom);
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, HORIZON + 1);
      if (pal.star) {
        ctx.fillStyle = pal.star;
        for (const s of stars) ctx.fillRect(s[0], s[1], s[2], s[2]);
      }
      ctx.fillStyle = pal.sun;
      ctx.beginPath();
      ctx.arc(W * 0.74 - camX * 3, HORIZON * 0.42, 26, 0, Math.PI * 2);
      ctx.fill();
      drawHills(pal.hillFar, 34, 0.012, 6, 0.6);
      drawHills(pal.hillNear, 20, 0.021, 14, 1.4);
      ctx.fillStyle = pal.ground;
      ctx.fillRect(0, HORIZON, W, H - HORIZON);
      const band = 8;
      for (let z = Math.floor((camZ + NEAR) / band) * band; z < camZ + FAR; z += band * 2) {
        groundQuad(-80, 80, z, z + band, pal.groundAlt);
      }
      groundQuad(-ROAD_HALF - 0.25, ROAD_HALF + 0.25, camZ + NEAR, camZ + FAR, pal.roadEdge);
      groundQuad(-ROAD_HALF, ROAD_HALF, camZ + NEAR, camZ + FAR, pal.road);
      const dash = 6;
      for (let z = Math.floor((camZ + NEAR) / dash) * dash; z < camZ + FAR * 0.8; z += dash) {
        groundQuad(-0.91, -0.79, z, z + 2.6, pal.dash);
        groundQuad(0.79, 0.91, z, z + 2.6, pal.dash);
      }
      const fog = ctx.createLinearGradient(0, HORIZON - 6, 0, HORIZON + 40);
      fog.addColorStop(0, pal.skyBottom);
      fog.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = fog;
      ctx.fillRect(0, HORIZON - 6, W, 46);
    }

    function drawHills(color, height, freq, shift, parallax) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, HORIZON + 1);
      for (let x = 0; x <= W; x += 10) {
        const t = (x + camX * parallax * 10) * freq;
        ctx.lineTo(x, HORIZON - shift - height * (0.5 + 0.3 * Math.sin(t) + 0.2 * Math.sin(t * 2.7 + 1)));
      }
      ctx.lineTo(W, HORIZON + 1);
      ctx.closePath();
      ctx.fill();
    }

    function drawObjects() {
      const list = objects.filter((o) => o.z + 1 > camZ + NEAR && o.z - camZ < FAR);
      list.push({ kind: 'player', z: pz });
      list.sort((a, b) => b.z - a.z);
      for (const o of list) {
        ctx.globalAlpha = clamp((FAR - (o.z - camZ)) / FOG, 0, 1);
        if (o.kind === 'player') { ctx.globalAlpha = 1; drawPlayer(); }
        else if (o.kind === 'cactus') drawCactus(o);
        else if (o.kind === 'rock') drawRock(o);
        else if (o.kind === 'fence') drawFence(o);
        else if (o.kind === 'seal') drawSealCoin(o);
        else if (o.kind === 'gate' || o.kind === 'flag') drawGate(o, tr('FINISH'));
      }
      ctx.globalAlpha = 1;
    }

    function roundRect(x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    }

    function heart(x, y, size, color) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x, y + size * 0.3);
      ctx.bezierCurveTo(x, y, x - size * 0.5, y, x - size * 0.5, y + size * 0.3);
      ctx.bezierCurveTo(x - size * 0.5, y + size * 0.6, x, y + size * 0.75, x, y + size);
      ctx.bezierCurveTo(x, y + size * 0.75, x + size * 0.5, y + size * 0.6, x + size * 0.5, y + size * 0.3);
      ctx.bezierCurveTo(x + size * 0.5, y, x, y, x, y + size * 0.3);
      ctx.fill();
    }

    function drawHud() {
      const progress = clamp(pz / goalZ, 0, 1);
      ctx.fillStyle = pal.panel;
      roundRect(12, 10, W - 24, 12, 6);
      ctx.fill();
      ctx.fillStyle = pal.wax;
      roundRect(12, 10, Math.max(12, (W - 24) * progress), 12, 6);
      ctx.fill();
      ctx.fillStyle = pal.inkSoft;
      for (let i = 1; i < CHECKPOINTS; i++) ctx.fillRect(12 + (W - 24) * i / CHECKPOINTS - 1, 8, 2, 16);
      for (let i = 0; i < config.lives; i++) heart(26 + i * 22, 32, 16, i < lives ? pal.wax : pal.shadow);
      ctx.fillStyle = pal.panel;
      roundRect(W - 86, 30, 74, 24, 12);
      ctx.fill();
      ctx.fillStyle = pal.wax;
      ctx.beginPath();
      ctx.arc(W - 72, 42, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = pal.ink;
      ctx.font = '700 15px Rubik, system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(seals), W - 58, 43);
      if (bannerTime > 0) panel([banner], 112, 0.8);
    }

    function panel(lines, y, alpha) {
      ctx.save();
      ctx.globalAlpha = alpha === undefined ? 1 : alpha;
      const lineHeight = 30;
      const h = lines.length * lineHeight + 24;
      ctx.fillStyle = pal.panel;
      roundRect(28, y - h / 2, W - 56, h, 16);
      ctx.fill();
      ctx.fillStyle = pal.ink;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      lines.forEach((line, i) => {
        ctx.font = (i === 0 ? '700 22px' : '500 16px') + ' Rubik, system-ui, sans-serif';
        ctx.fillText(line, W / 2, y - h / 2 + 12 + lineHeight * i + lineHeight / 2);
      });
      ctx.restore();
    }

    function drawOverlay() {
      if (state === 'ready') {
        const minutes = Math.round(config.seconds / 60);
        panel([tr('Tap to start'), tr('Route: about ') + minutes + tr(' min'), tr('◀ swipe ▶ · tap = jump')], 250);
      } else if (state === 'paused') {
        panel([tr('Paused'), tr('Tap to continue')], 250);
      } else if (state === 'crashed') {
        panel([tr('Ouch! Tap to try again'), checkpoint > 0 ? tr('You continue from checkpoint ') + checkpoint : tr('You start from the beginning')], 250);
      } else if (state === 'won') {
        panel([tr('Well done! You reached the seal 🎉')], 250);
      }
    }

    function draw() {
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.clearRect(0, 0, W, H);
      updateCamera();
      drawWorld();
      drawObjects();
      drawSnowfall();
      drawHud();
      drawOverlay();
    }

    function reportStatus() {
      if (callbacks.onStatus) callbacks.onStatus({ progress: clamp(pz / goalZ, 0, 1), lives, seals, checkpoint, state });
    }

    function hit() {
      lives -= 1;
      invulnerable = INVULNERABLE;
      shake = SHAKE_TIME;
      if (navigator.vibrate) { try { navigator.vibrate(60); } catch (e) { /* ignore */ } }
      if (lives <= 0) {
        state = 'crashed';
        crashedAt = performance.now();
      } else {
        banner = tr('Ouch! ') + lives + (lives === 1 ? tr(' life left') : tr(' lives left'));
        bannerTime = 1.2;
      }
      reportStatus();
    }

    function update(dt) {
      time += dt;
      updateSnowfall(dt);
      bannerTime = Math.max(0, bannerTime - dt);
      shake = Math.max(0, shake - dt);
      if (state !== 'running') return;
      const progress = clamp(pz / goalZ, 0, 1);
      speed = config.speedMin + (config.speedMax - config.speedMin) * progress;
      pz += speed * dt;
      px += (LANES[lane] - px) * Math.min(1, dt * LANE_EASE);
      vy -= GRAVITY * dt;
      py += vy * dt;
      if (py <= 0) {
        py = 0;
        vy = 0;
        if (jumpBuffer > 0) { jumpBuffer = 0; vy = JUMP_SPEED; }
      }
      jumpBuffer = Math.max(0, jumpBuffer - dt);
      invulnerable = Math.max(0, invulnerable - dt);
      generate();
      for (const o of objects) {
        if (o.kind === 'seal') {
          if (!o.taken && Math.abs(o.z - pz) < 0.6 && Math.abs(o.x - px) < 0.7 && Math.abs(o.y - (py + 0.6)) < 0.9) {
            o.taken = true;
            seals += 1;
          }
          continue;
        }
        if (!o.solid || o.hit) continue;
        if (Math.abs(o.z - pz) > o.d / 2 + PLAYER.d / 2) continue;
        if (Math.abs(o.x - px) > o.w / 2 + PLAYER.w / 2 - 0.15) continue;
        if (py >= o.h - 0.05) continue;
        o.hit = true;
        if (invulnerable <= 0) hit();
      }
      objects = objects.filter((o) => o.z > camZ - 2);
      const reached = Math.floor(pz / checkpointStep);
      if (reached > checkpoint && reached < CHECKPOINTS) {
        checkpoint = reached;
        banner = tr('Checkpoint ') + checkpoint + ' ✓';
        bannerTime = 1.6;
        reportStatus();
      }
      if (pz >= goalZ) {
        state = 'won';
        reportStatus();
        setTimeout(() => { if (callbacks.onWin) callbacks.onWin(); }, reducedMotion ? 300 : WIN_DELAY_MS);
      }
      statusTimer += dt;
      if (statusTimer >= STATUS_EVERY) { statusTimer = 0; reportStatus(); }
    }

    function frame(now) {
      raf = requestAnimationFrame(frame);
      const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 0;
      lastTime = now;
      update(dt);
      draw();
    }

    function begin() {
      if (state === 'ready' || state === 'paused') { state = 'running'; reportStatus(); return true; }
      if (state === 'crashed') {
        if (performance.now() - crashedAt < RESTART_DELAY_MS) return true;
        resetFrom(checkpoint * checkpointStep);
        invulnerable = 1;
        state = 'running';
        reportStatus();
        return true;
      }
      return state !== 'running';
    }

    const api = {
      jump() {
        if (begin()) return;
        if (py === 0) vy = JUMP_SPEED;
        else jumpBuffer = JUMP_BUFFER;
      },
      left() { if (begin()) return; lane = Math.max(0, lane - 1); },
      right() { if (begin()) return; lane = Math.min(2, lane + 1); },
      pause() { if (state === 'running') { state = 'paused'; reportStatus(); } },
      resize() { resize(); draw(); },
      refreshPalette() { pal = palette(); },
      destroy() { cancelAnimationFrame(raf); raf = 0; },
      get state() { return state; }
    };

    resize();
    resetFrom(0);
    reportStatus();
    raf = requestAnimationFrame(frame);
    return api;
  }

  return { create };
})();
