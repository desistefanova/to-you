(() => {
  'use strict';

  const { t: tr } = window.SecretLang;

  const { $, retrigger, shuffle, area, clear, WIN_DELAY_MS } = window.SecretGames;
  const LEVELS = { memory: { easy: 6, medium: 8, hard: 10 } };

  const MEMORY_SYMBOLS = ['⛄', '🎄', '🎁', '🧤', '🧣', '🦌', '⛸️', '🛷', '🔔', '🕯️', '⭐', '🍪'];
  const MEMORY_COLS = { easy: 3, medium: 4, hard: 4 };
  const MISMATCH_MS = 750;

  function memory(difficulty, view, onWin) {
    const pairs = LEVELS.memory[difficulty];
    const symbols = shuffle(MEMORY_SYMBOLS.slice()).slice(0, pairs);
    const deck = shuffle(symbols.concat(symbols));
    const grid = document.createElement('div');
    grid.className = 'memory-grid';
    grid.style.setProperty('--cols', String(MEMORY_COLS[difficulty]));
    let open = [];
    let found = 0;
    let moves = 0;
    let busy = false;
    let timer = 0;

    function report() { view.progress(found / pairs, tr('Pairs: ') + found + ' / ' + pairs + tr(' · Moves: ') + moves); }

    function hide(card) {
      card.b.classList.remove('flipped');
      card.b.textContent = '';
      card.b.setAttribute('aria-label', tr('Card ') + (card.i + 1));
    }

    function flip(b, symbol, i) {
      if (busy || b.classList.contains('flipped') || b.classList.contains('done')) return;
      b.classList.add('flipped');
      b.textContent = symbol;
      b.setAttribute('aria-label', tr('Card ') + (i + 1) + ': ' + symbol);
      open.push({ b, symbol, i });
      if (open.length < 2) return;
      moves += 1;
      const [a, c] = open;
      if (a.symbol === c.symbol) {
        a.b.classList.add('done');
        c.b.classList.add('done');
        open = [];
        found += 1;
        report();
        if (found === pairs) {
          busy = true;
          view.progress(1, tr('All pairs found in ') + moves + tr(' moves!'));
          timer = setTimeout(onWin, WIN_DELAY_MS);
        }
        return;
      }
      busy = true;
      report();
      timer = setTimeout(() => { open.forEach(hide); open = []; busy = false; }, MISMATCH_MS);
    }

    deck.forEach((symbol, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'memory-card';
      b.setAttribute('aria-label', tr('Card ') + (i + 1));
      b.addEventListener('click', () => flip(b, symbol, i));
      grid.appendChild(b);
    });
    area().appendChild(grid);
    view.startButton('', false);
    report();
    return { start() {}, destroy() { clearTimeout(timer); clear(); } };
  }

  window.SecretGames.register('memory', {
    levels: LEVELS.memory,
    start: memory
  });
})();
