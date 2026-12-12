// Map generation: 9 rooms in 4 columns, from the front door to the boss.
// Column layout: 1 battle, 2 rooms, 3 rooms, 2 rooms, 1 boss = 9 rooms.
export const MAP_COLUMNS = [
  [{ kind: 'battle' }],
  [{ kind: 'battle' }, { kind: 'battle' }],
  [{ kind: 'battle' }, { kind: 'rest' }, { kind: 'treasure' }],
  [{ kind: 'elite' }, { kind: 'battle' }],
  [{ kind: 'boss' }],
];

export const NODE_LABELS = {
  battle: { icon: '⚔️', name: 'Lawan' },
  elite: { icon: '👹', name: 'Elite' },
  rest: { icon: '💤', name: 'Istirahat' },
  treasure: { icon: '🎁', name: 'Harta' },
  boss: { icon: '👑', name: 'BOS' },
};

export function buildMap(rng) {
  const nodes = [];
  let roomNo = 0;
  MAP_COLUMNS.forEach((col, colIndex) => {
    col.forEach((cell) => {
      roomNo += 1;
      nodes.push({
        id: 'room-' + roomNo,
        room: roomNo,
        column: colIndex,
        kind: cell.kind,
        done: false,
        available: colIndex === 0,
      });
    });
  });
  // Small flavour: shuffle which middle rooms are rest/treasure.
  const mid = nodes.filter((n) => n.column === 2);
  const kinds = rng.shuffle(mid.map((n) => n.kind));
  mid.forEach((n, i) => { n.kind = kinds[i]; });
  return nodes;
}

export function nextRooms(nodes) {
  return nodes.filter((n) => n.available && !n.done);
}
