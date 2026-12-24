(() => {
  'use strict';

  const { t: tr } = window.SecretLang;

  const { $, retrigger, shuffle, area, clear, WIN_DELAY_MS } = window.SecretGames;
  const LEVELS = { slide: { easy: { n: 3, shuffle: 20 }, medium: { n: 3, shuffle: 70 }, hard: { n: 4, shuffle: 90 } } };

  function slide(difficulty, view, onWin) {
    const { n, shuffle: steps } = LEVELS.slide[difficulty];
    const size = n * n;
    const tiles = Array.from({ length: size }, (_, i) => (i + 1) % size);
    let blank = size - 1;
    let moves = 0;
    let done = false;
    let timer = 0;

    const neighbors = (i) => {
      const r = Math.floor(i / n);
      const c = i % n;
      const out = [];
      if (r > 0) out.push(i - n);
      if (r < n - 1) out.push(i + n);
      if (c > 0) out.push(i - 1);
      if (c < n - 1) out.push(i + 1);
      return out;
    };
    const solved = () => tiles.every((t, i) => t === (i + 1) % size);
    const move = (i) => { tiles[blank] = tiles[i]; tiles[i] = 0; blank = i; };

    let previous = -1;
    for (let k = 0; k < steps || solved(); k++) {
      const options = neighbors(blank).filter((x) => x !== previous);
      const pick = options[Math.floor(Math.random() * options.length)];
      previous = blank;
      move(pick);
    }

    const grid = document.createElement('div');
    grid.className = 'slide-grid';
    grid.style.setProperty('--n', String(n));
    const buttons = tiles.map((_, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'slide-tile';
      b.addEventListener('click', () => press(i));
      grid.appendChild(b);
      return b;
    });

    function render() {
      let home = 0;
      buttons.forEach((b, i) => {
        const t = tiles[i];
        const atHome = t !== 0 && t === i + 1;
        if (atHome) home += 1;
        b.textContent = t ? String(t) : '';
        b.classList.toggle('blank', t === 0);
        b.classList.toggle('home', atHome);
        b.setAttribute('aria-label', t ? tr('Tile ') + t + (atHome ? tr(', in place') : '') : tr('Empty space'));
        b.tabIndex = t ? 0 : -1;
      });
      view.progress(home / (size - 1), tr('Moves: ') + moves + tr(' · In place: ') + home + ' / ' + (size - 1));
    }

    function press(i) {
      if (done || !neighbors(blank).includes(i)) return;
      move(i);
      moves += 1;
      render();
      if (solved()) {
        done = true;
        view.progress(1, tr('Solved in ') + moves + tr(' moves!'));
        timer = setTimeout(onWin, WIN_DELAY_MS);
      }
    }

    area().appendChild(grid);
    view.startButton('', false);
    render();
    return { start() {}, destroy() { clearTimeout(timer); clear(); } };
  }

  window.SecretGames.register('slide', {
    levels: LEVELS.slide,
    start: slide
  });
})();
