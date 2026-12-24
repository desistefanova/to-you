(() => {
  'use strict';

  const { t: tr } = window.SecretLang;

  const { $, retrigger, shuffle, area, clear, WIN_DELAY_MS, Chess } = window.SecretGames;
  const LEVELS = { chess: { easy: [1], medium: [2], hard: [2, 2] } };

  const CHESS = { replyMs: 700, wrongMs: 900, nextMs: 1200 };
  const CHESS_GLYPHS = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
  const CHESS_NAMES = {
    k: [tr('white king'), tr('black king'), tr('king')],
    q: [tr('white queen'), tr('black queen'), tr('queen')],
    r: [tr('white rook'), tr('black rook'), tr('rook')],
    b: [tr('white bishop'), tr('black bishop'), tr('bishop')],
    n: [tr('white knight'), tr('black knight'), tr('knight')],
    p: [tr('white pawn'), tr('black pawn'), tr('pawn')]
  };
  const CHESS_MATE_IN_ONE = [
    '6k1/5ppp/8/8/8/8/8/R5K1 w',
    '6k1/8/6K1/8/8/8/8/7Q w',
    '6rk/6pp/8/6N1/8/8/8/6K1 w',
    '7k/R7/5N2/8/8/8/8/6K1 w',
    'rnbqkbnr/ppppp2p/5p2/6p1/4P3/8/PPPP1PPP/RNBQKBNR w',
    'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w',
    '6k1/5ppp/8/8/8/8/5PPP/3Q2K1 w',
    'k7/7R/8/8/8/8/8/6RK w',
    'k7/2K5/8/8/8/8/8/5BB1 w',
    '3r2k1/5ppp/8/8/8/8/5PPP/3R2K1 w',
    '6k1/5p1p/6pB/8/8/8/8/3R2K1 w',
    '6k1/5ppp/8/8/8/8/Q4PPP/4R1K1 w'
  ];
  const CHESS_MATE_IN_TWO = [
    '7k/8/8/8/8/8/R7/1R4K1 w',
    '3k4/8/4K3/8/8/8/8/7R w',
    'k7/8/2K5/8/8/8/8/7R w',
    '5r1k/6pp/7N/8/8/1Q6/8/6K1 w',
    '4k3/1Q6/8/4K3/8/8/8/8 w',
    '3k4/1Q6/8/3K4/8/1n6/8/8 w',
    'k7/1p6/8/5R2/2Q5/8/8/5K2 w',
    '8/7k/8/8/8/4R3/Q6K/8 w',
    '6k1/3QK3/1P6/8/8/8/8/8 w',
    '7k/8/8/1K1p4/1R6/R7/8/8 w',
    'k7/B7/8/8/8/7n/2K2Q2/8 w',
    '8/k4N2/8/1K6/8/8/8/1Q6 w'
  ];

  function chess(difficulty, view, onWin) {
    const rounds = LEVELS.chess[difficulty];
    const used = [];
    const wrap = document.createElement('div');
    wrap.className = 'chess-wrap';
    const board = document.createElement('div');
    board.className = 'chess-board';
    board.setAttribute('role', 'group');
    board.setAttribute('aria-label', tr('Chessboard. White is at the bottom and to move.'));
    const cells = [];
    let round = 0;
    let depth = 1;
    let movesLeft = 1;
    let pos = null;
    let selected = -1;
    let targets = [];
    let lastMove = null;
    let focusSq = 52;
    let busy = false;
    let timer = 0;

    function pickPuzzle(pool) {
      const fresh = pool.filter((fen) => !used.includes(fen));
      const fen = (fresh.length ? fresh : pool)[Math.floor(Math.random() * (fresh.length || pool.length))];
      used.push(fen);
      return fen;
    }

    function report(note) {
      const task = depth === 1 || movesLeft === 1
        ? (depth === 1 ? tr('White to play: mate in 1.') : tr('Now mate in 1.'))
        : tr('White to play: mate in 2.');
      const prefix = rounds.length > 1 ? tr('Puzzle ') + (round + 1) + ' / ' + rounds.length + ' · ' : '';
      view.progress(round / rounds.length, prefix + (note ? note + ' ' : '') + task);
    }

    function pieceName(p) {
      const names = CHESS_NAMES[p.toLowerCase()];
      return Chess.colorOf(p) === 'w' ? names[0] : names[1];
    }

    function render() {
      cells.forEach((cell, sq) => {
        const p = pos.board[sq];
        const dark = ((sq >> 3) + (sq & 7)) % 2 === 1;
        cell.piece.textContent = p ? CHESS_GLYPHS[p.toLowerCase()] + '︎' : '';
        cell.b.className = 'chess-sq ' + (dark ? 'dark' : 'light')
          + (p ? (Chess.colorOf(p) === 'w' ? ' white-piece' : ' black-piece') : '')
          + (sq === selected ? ' selected' : '')
          + (targets.includes(sq) ? ' target' : '')
          + (lastMove && (sq === lastMove.from || sq === lastMove.to) ? ' last' : '');
        cell.b.setAttribute('aria-label', Chess.square(sq) + (p ? ', ' + pieceName(p) : '') + (targets.includes(sq) ? tr(', possible move') : ''));
        cell.b.tabIndex = sq === focusSq ? 0 : -1;
      });
    }

    function load() {
      depth = rounds[round];
      pos = Chess.parse(pickPuzzle(depth === 1 ? CHESS_MATE_IN_ONE : CHESS_MATE_IN_TWO));
      movesLeft = depth;
      selected = -1;
      targets = [];
      lastMove = null;
      busy = false;
      render();
      report('');
    }

    function bestReply() {
      const replies = shuffle(Chess.legal(pos));
      let best = replies[0];
      let fewest = Infinity;
      replies.forEach((r) => {
        const count = Chess.mateInOne(Chess.apply(pos, r)).length;
        if (count < fewest) { fewest = count; best = r; }
      });
      return best;
    }

    function solved() {
      round += 1;
      busy = true;
      if (navigator.vibrate) { try { navigator.vibrate(60); } catch (e) { /* ignore */ } }
      if (round >= rounds.length) {
        view.progress(1, tr('Checkmate! The seal is yours.'));
        timer = setTimeout(onWin, WIN_DELAY_MS);
        return;
      }
      view.progress(round / rounds.length, tr('Checkmate! Next up: puzzle ') + (round + 1) + ' / ' + rounds.length + '.');
      timer = setTimeout(load, CHESS.nextMs);
    }

    function play(move) {
      const before = pos;
      const beforeLast = lastMove;
      const after = Chess.apply(pos, move);
      selected = -1;
      targets = [];
      pos = after;
      lastMove = move;
      if (Chess.isMate(after)) { render(); solved(); return; }
      if (movesLeft === 2 && Chess.forcesMate(after, 2)) {
        movesLeft = 1;
        busy = true;
        render();
        report(tr('Strong move! Black is thinking…'));
        timer = setTimeout(() => {
          const reply = bestReply();
          const piece = pos.board[reply.from];
          pos = Chess.apply(pos, reply);
          lastMove = reply;
          busy = false;
          render();
          report(tr('Black: ') + CHESS_NAMES[piece.toLowerCase()][2] + ' ' + Chess.square(reply.from) + ' → ' + Chess.square(reply.to) + '.');
        }, CHESS.replyMs);
        return;
      }
      busy = true;
      render();
      report(movesLeft === 2 ? tr('This move doesn’t lead to mate in 2.') : tr('That’s not checkmate.'));
      timer = setTimeout(() => {
        pos = before;
        lastMove = beforeLast;
        busy = false;
        render();
        report(tr('Try again.'));
      }, CHESS.wrongMs);
    }

    function onCell(sq) {
      focusSq = sq;
      if (busy) return;
      if (selected >= 0 && targets.includes(sq)) { play({ from: selected, to: sq }); return; }
      const p = pos.board[sq];
      if (p && Chess.colorOf(p) === 'w' && sq !== selected) {
        selected = sq;
        targets = Chess.legal(pos).filter((m) => m.from === sq).map((m) => m.to);
      } else {
        selected = -1;
        targets = [];
      }
      render();
    }

    function onKey(e) {
      const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -8, ArrowDown: 8 }[e.key];
      if (step === undefined) return;
      e.preventDefault();
      const next = focusSq + step;
      if (next < 0 || next > 63 || (Math.abs(step) === 1 && (next >> 3) !== (focusSq >> 3))) return;
      focusSq = next;
      render();
      cells[next].b.focus();
    }

    for (let sq = 0; sq < 64; sq++) {
      const b = document.createElement('button');
      b.type = 'button';
      const piece = document.createElement('span');
      piece.className = 'chess-piece';
      piece.setAttribute('aria-hidden', 'true');
      b.appendChild(piece);
      if ((sq >> 3) === 7 || (sq & 7) === 0) {
        const coord = document.createElement('span');
        coord.className = 'chess-coord';
        coord.setAttribute('aria-hidden', 'true');
        coord.textContent = ((sq >> 3) === 7 ? 'abcdefgh'[sq & 7] : '') + ((sq & 7) === 0 ? String(8 - (sq >> 3)) : '');
        b.appendChild(coord);
      }
      b.addEventListener('click', () => onCell(sq));
      board.appendChild(b);
      cells.push({ b, piece });
    }
    board.addEventListener('keydown', onKey);
    wrap.appendChild(board);
    area().appendChild(wrap);
    view.startButton('', false);
    load();
    return { start() {}, destroy() { clearTimeout(timer); clear(); } };
  }

  window.SecretGames.register('chess', {
    levels: LEVELS.chess,
    start: chess
  });
})();
