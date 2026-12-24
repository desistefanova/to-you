(() => {
  'use strict';

  const { t: tr } = window.SecretLang;

  const { $, fmt } = window.SecretGames;
  const LEVELS = { sing: { easy: 3, medium: 6, hard: 10 } };

  const NOTE_NAMES = [tr('C'), tr('C♯'), tr('D'), tr('D♯'), tr('E'), tr('F'), tr('F♯'), tr('G'), tr('G♯'), tr('A'), tr('A♯'), tr('B')];

  const SING = { minRms: 0.012, clarity: 0.8, minHz: 80, maxHz: 1000, fft: 2048 };

  function detectPitch(buf, sampleRate) {
    const n = buf.length;
    let energy = 0;
    for (let i = 0; i < n; i++) energy += buf[i] * buf[i];
    const rms = Math.sqrt(energy / n);
    if (rms < SING.minRms) return { rms, hz: 0 };
    const minLag = Math.floor(sampleRate / SING.maxHz);
    const maxLag = Math.min(n - 64, Math.floor(sampleRate / SING.minHz));
    let e1 = energy;
    let e2 = energy;
    for (let i = 0; i < minLag; i++) { e1 -= buf[n - 1 - i] * buf[n - 1 - i]; e2 -= buf[i] * buf[i]; }
    let best = 0;
    let bestLag = 0;
    for (let lag = minLag; lag <= maxLag; lag++) {
      let sum = 0;
      for (let i = 0; i < n - lag; i++) sum += buf[i] * buf[i + lag];
      const norm = Math.sqrt(Math.max(e1 * e2, 1e-12));
      const r = sum / norm;
      if (r > best) { best = r; bestLag = lag; }
      e1 -= buf[n - 1 - lag] * buf[n - 1 - lag];
      e2 -= buf[lag] * buf[lag];
    }
    if (best < SING.clarity || !bestLag) return { rms, hz: 0 };
    return { rms, hz: sampleRate / bestLag };
  }

  function noteName(hz) {
    const midi = Math.round(69 + 12 * Math.log2(hz / 440));
    return NOTE_NAMES[((midi % 12) + 12) % 12];
  }

  function sing(level, view, onWin, difficulty) {
    const note = $('sing-note');
    let stream = null;
    let audio = null;
    let analyser = null;
    let buf = null;
    let sung = 0;
    let raf = 0;
    let last = 0;
    let skip = false;
    let done = false;
    let fallback = null;

    note.hidden = false;
    note.textContent = '♪';

    async function start() {
      view.error('');
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { offerFallback(tr('This browser gives no access to the microphone. Open the link in Chrome or Safari, or hold the seal instead.')); return; }
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) { offerFallback(tr('This browser can’t listen to sound.')); return; }
      try {
        audio = new AudioCtx();
        stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
        if (audio.state === 'suspended') await audio.resume();
      } catch (e) {
        offerFallback(tr('No access to the microphone. Allow it and try again, or hold the seal instead.'));
        return;
      }
      const source = audio.createMediaStreamSource(stream);
      analyser = audio.createAnalyser();
      analyser.fftSize = SING.fft;
      source.connect(analyser);
      buf = new Float32Array(analyser.fftSize);
      view.startButton('', false);
      view.fallbackButton('', null);
      view.progress(0, tr('Sing! Sung: 0 of ') + level + tr(' s'));
      raf = requestAnimationFrame(frame);
    }

    function offerFallback(message) {
      stopAudio();
      view.error(message);
      view.startButton(tr('Try again'), true);
      view.fallbackButton(tr('Hold the seal instead'), () => {
        stopAudio();
        note.hidden = true;
        view.error('');
        view.fallbackButton('', null);
        fallback = window.SecretGames.switchTo('hold', difficulty, view, onWin);
      });
    }

    function frame(now) {
      raf = requestAnimationFrame(frame);
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      if (done || !analyser) return;
      skip = !skip;
      if (skip) { if (note.dataset.on === '1') sung += dt; return; }
      analyser.getFloatTimeDomainData(buf);
      const p = detectPitch(buf, audio.sampleRate);
      const voiced = p.hz > 0;
      note.dataset.on = voiced ? '1' : '0';
      if (voiced) {
        sung += dt;
        note.textContent = '♪ ' + noteName(p.hz);
      } else {
        note.textContent = p.rms >= SING.minRms ? '…' : '♪';
      }
      view.progress(sung / level, voiced ? tr('Wonderful! Sung: ') + fmt(Math.min(sung, level)) + tr(' of ') + level + tr(' s') : tr('Sing louder and hold a tune. Sung: ') + fmt(Math.min(sung, level)) + tr(' of ') + level + tr(' s'));
      if (sung >= level) {
        done = true;
        note.textContent = '🎶';
        view.progress(1, tr('Your song melted the wax!'));
        stopAudio();
        setTimeout(onWin, 400);
      }
    }

    function stopAudio() {
      cancelAnimationFrame(raf);
      if (stream) { stream.getTracks().forEach((t) => t.stop()); stream = null; }
      if (audio) { try { audio.close(); } catch (e) { /* ignore */ } audio = null; }
      analyser = null;
    }

    view.startButton(tr('🎤 Allow the microphone and start'), true);
    view.progress(0, tr('Sung: 0 of ') + level + tr(' s'));

    return {
      start,
      destroy() {
        stopAudio();
        if (fallback) fallback.destroy();
        note.hidden = true;
      }
    };
  }

  window.SecretGames.register('sing', {
    levels: LEVELS.sing,
    start: (difficulty, view, onWin) => sing(LEVELS.sing[difficulty], view, onWin, difficulty)
  });
})();
