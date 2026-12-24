(() => {
  'use strict';

  const { t: tr } = window.SecretLang;

  const { $, retrigger, shuffle, area, clear, WIN_DELAY_MS } = window.SecretGames;
  const LEVELS = { bells: { easy: 4, medium: 6, hard: 8 } };

  const BELL_TONES = [523.25, 659.25, 783.99, 1046.5];
  const BELL_NAMES = [tr('Red bell'), tr('Green bell'), tr('Gold bell'), tr('Blue bell')];
  const BELL_FIRST_MS = 500;
  const BELL_STEP_MS = 560;
  const BELL_LIT_MS = 380;
  const BELL_RETRY_MS = 1000;
  const BELL_NEXT_MS = 700;

  function bells(difficulty, view, onWin) {
    const target = LEVELS.bells[difficulty];
    const sequence = [];
    const timers = [];
    let input = 0;
    let completed = 0;
    let phase = 'idle';
    let audio = null;

    const later = (fn, ms) => { timers.push(setTimeout(fn, ms)); };
    const report = (text) => view.progress(completed / target, text);

    const grid = document.createElement('div');
    grid.className = 'bells';
    const pads = BELL_NAMES.map((name, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'bell bell-' + i;
      b.textContent = '🔔';
      b.setAttribute('aria-label', name);
      b.addEventListener('click', () => press(i));
      grid.appendChild(b);
      return b;
    });

    function tone(i) {
      if (!audio) return;
      const t = audio.currentTime;
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = 'triangle';
      osc.frequency.value = BELL_TONES[i];
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.35, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
      osc.connect(gain);
      gain.connect(audio.destination);
      osc.start(t);
      osc.stop(t + 0.65);
    }

    function light(i) {
      pads[i].classList.add('lit');
      tone(i);
      later(() => pads[i].classList.remove('lit'), BELL_LIT_MS);
    }

    function play() {
      phase = 'play';
      report(tr('Listen…'));
      sequence.forEach((pad, k) => later(() => light(pad), BELL_FIRST_MS + k * BELL_STEP_MS));
      later(() => {
        phase = 'input';
        input = 0;
        report(tr('Your turn: repeat ') + sequence.length + (sequence.length === 1 ? tr(' bell.') : tr(' bells.')));
      }, BELL_FIRST_MS + sequence.length * BELL_STEP_MS);
    }

    function nextRound() {
      sequence.push(Math.floor(Math.random() * pads.length));
      play();
    }

    function press(i) {
      if (phase !== 'input') return;
      light(i);
      if (sequence[input] !== i) {
        phase = 'play';
        view.error(tr('Oops! Listen again.'));
        retrigger($('sensor-card'), 'shake');
        later(() => { view.error(''); play(); }, BELL_RETRY_MS);
        return;
      }
      input += 1;
      if (input < sequence.length) return;
      completed = sequence.length;
      if (completed >= target) {
        phase = 'done';
        view.progress(1, tr('Well done! You repeated all ') + target + tr(' bells.'));
        later(onWin, WIN_DELAY_MS);
        return;
      }
      phase = 'wait';
      report(tr('That’s right!'));
      later(nextRound, BELL_NEXT_MS);
    }

    function start() {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        try {
          audio = new AudioCtx();
          if (audio.state === 'suspended') audio.resume().catch(() => {});
        } catch (e) {
          audio = null;
        }
      }
      view.startButton('', false);
      nextRound();
    }

    area().appendChild(grid);
    view.startButton(tr('Start'), true);
    report(tr('Press “Start” and listen to the bells.'));
    return {
      start,
      destroy() {
        timers.forEach(clearTimeout);
        if (audio) { try { audio.close(); } catch (e) { /* ignore */ } audio = null; }
        clear();
      }
    };
  }

  window.SecretGames.register('bells', {
    levels: LEVELS.bells,
    start: bells
  });
})();
