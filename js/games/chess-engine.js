window.SecretGames.Chess = (() => {
  'use strict';

  const KNIGHT = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
  const KING = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
  const ROOK = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const BISHOP = [[-1, -1], [-1, 1], [1, -1], [1, 1]];

  const inside = (r, f) => r >= 0 && r < 8 && f >= 0 && f < 8;
  const colorOf = (p) => (p ? (p === p.toUpperCase() ? 'w' : 'b') : '');
  const other = (c) => (c === 'w' ? 'b' : 'w');
  const own = (c, p) => (c === 'w' ? p.toUpperCase() : p.toLowerCase());

  function parse(fen) {
    const [rows, turn] = fen.split(' ');
    const board = [];
    rows.split('/').forEach((row) => {
      for (const ch of row) {
        if (/\d/.test(ch)) for (let i = 0; i < Number(ch); i++) board.push('');
        else board.push(ch);
      }
    });
    return { board, turn: turn || 'w' };
  }

  function attacked(board, sq, by) {
    const r = sq >> 3;
    const f = sq & 7;
    const pr = by === 'w' ? r + 1 : r - 1;
    for (const df of [-1, 1]) if (inside(pr, f + df) && board[pr * 8 + f + df] === own(by, 'p')) return true;
    for (const [dr, df] of KNIGHT) if (inside(r + dr, f + df) && board[(r + dr) * 8 + f + df] === own(by, 'n')) return true;
    for (const [dr, df] of KING) if (inside(r + dr, f + df) && board[(r + dr) * 8 + f + df] === own(by, 'k')) return true;
    const rays = [[ROOK, 'r'], [BISHOP, 'b']];
    for (const [dirs, kind] of rays) {
      for (const [dr, df] of dirs) {
        let rr = r + dr;
        let ff = f + df;
        while (inside(rr, ff)) {
          const p = board[rr * 8 + ff];
          if (p) {
            if (p === own(by, kind) || p === own(by, 'q')) return true;
            break;
          }
          rr += dr;
          ff += df;
        }
      }
    }
    return false;
  }

  function pseudo(pos) {
    const { board, turn } = pos;
    const moves = [];
    const add = (from, to) => moves.push({ from, to });
    board.forEach((p, sq) => {
      if (colorOf(p) !== turn) return;
      const r = sq >> 3;
      const f = sq & 7;
      const kind = p.toLowerCase();
      if (kind === 'p') {
        const dr = turn === 'w' ? -1 : 1;
        const startRow = turn === 'w' ? 6 : 1;
        if (inside(r + dr, f) && !board[(r + dr) * 8 + f]) {
          add(sq, (r + dr) * 8 + f);
          if (r === startRow && !board[(r + 2 * dr) * 8 + f]) add(sq, (r + 2 * dr) * 8 + f);
        }
        for (const df of [-1, 1]) {
          if (inside(r + dr, f + df) && colorOf(board[(r + dr) * 8 + f + df]) === other(turn)) add(sq, (r + dr) * 8 + f + df);
        }
        return;
      }
      const steps = kind === 'n' ? KNIGHT : kind === 'k' ? KING : null;
      if (steps) {
        for (const [dr, df] of steps) {
          if (inside(r + dr, f + df) && colorOf(board[(r + dr) * 8 + f + df]) !== turn) add(sq, (r + dr) * 8 + f + df);
        }
        return;
      }
      const dirs = kind === 'r' ? ROOK : kind === 'b' ? BISHOP : ROOK.concat(BISHOP);
      for (const [dr, df] of dirs) {
        let rr = r + dr;
        let ff = f + df;
        while (inside(rr, ff)) {
          const target = board[rr * 8 + ff];
          if (colorOf(target) === turn) break;
          add(sq, rr * 8 + ff);
          if (target) break;
          rr += dr;
          ff += df;
        }
      }
    });
    return moves;
  }

  function apply(pos, move) {
    const board = pos.board.slice();
    const piece = board[move.from];
    const lastRow = pos.turn === 'w' ? 0 : 7;
    board[move.to] = piece.toLowerCase() === 'p' && (move.to >> 3) === lastRow ? own(pos.turn, 'q') : piece;
    board[move.from] = '';
    return { board, turn: other(pos.turn) };
  }

  function inCheck(pos) {
    const king = pos.board.indexOf(own(pos.turn, 'k'));
    return king >= 0 && attacked(pos.board, king, other(pos.turn));
  }

  function legal(pos) {
    return pseudo(pos).filter((m) => {
      const next = apply(pos, m);
      const king = next.board.indexOf(own(pos.turn, 'k'));
      return !attacked(next.board, king, next.turn);
    });
  }

  function isMate(pos) { return inCheck(pos) && legal(pos).length === 0; }

  function mateInOne(pos) { return legal(pos).filter((m) => isMate(apply(pos, m))); }

  function forcesMate(after, moves) {
    if (isMate(after)) return true;
    if (moves <= 1) return false;
    const replies = legal(after);
    if (!replies.length) return false;
    return replies.every((r) => mateInOne(apply(after, r)).length > 0);
  }

  function square(sq) { return 'abcdefgh'[sq & 7] + (8 - (sq >> 3)); }

  return { parse, legal, apply, inCheck, isMate, mateInOne, forcesMate, square, colorOf };
})();
