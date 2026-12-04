function shiftBoard(board, direction) {
  const result = Array(16).fill(0), moves = [], merged = [];
  let gain = 0;
  for (let line = 0; line < 4; line++) {
    const indices = Array.from({length: 4}, (_, i) =>
      direction === "left" || direction === "right" ? 4 * line + i : 4 * i + line);
    if (direction === "down" || direction === "right") indices.reverse();
    const stack = [];
    for (const pos of indices) {
      if (!board[pos]) continue;
      let tile = {value: board[pos], from: [pos]};
      while (stack.length && stack.at(-1).value === tile.value) {
        const prev = stack.pop();
        tile = {value: tile.value * 2, from: prev.from.concat(tile.from)};
        gain += tile.value;
      }
      stack.push(tile);
    }
    stack.forEach((tile, i) => {
      const dest = indices[i];
      result[dest] = tile.value;
      if (tile.from.length > 1) merged.push(dest);
      tile.from.forEach(from => moves.push({from, dest}));
    });
  }
  return {board: result, gain, moves, merged, changed: result.some((v,i) => v !== board[i])};
}
function spawn(board,count) {
  const added = [];
  while (count-- > 0) {
    const free = board.map((v,i) => v ? -1 : i).filter(i => i >= 0);
    if (!free.length) break;
    const i = free[Math.floor(Math.random() * free.length)];
    board[i] = Math.random() < .8 ? 2 : 4;
    added.push(i);
  }
  return added;
}
function finished(board) {
  return ["left","right","up","down"].every(d => !shiftBoard(board,d).changed);
}
