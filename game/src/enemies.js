// Enemy catalogue and intent logic.
// An intent is what the enemy will do on its next turn, shown to the player
// before it happens so every turn is a planning puzzle.
export const ENEMY_DEFS = {
  vacuum: {
    id: 'vacuum', name: 'Vacuum Jahat', art: '🌀', hp: 30,
    moves: [
      { kind: 'attack', amount: 8, label: 'Sedot 8' },
      { kind: 'attack', amount: 5, label: 'Sedot 5', stripBlock: 4 },
      { kind: 'block', amount: 8, label: 'Isi Debu +8 Block' },
    ],
  },
  laserMerah: {
    id: 'laserMerah', name: 'Laser Merah', art: '🔴', hp: 24,
    moves: [
      { kind: 'attack', amount: 7, label: 'Tembak 7' },
      { kind: 'charge', label: 'Mengisi Daya…' },
      { kind: 'attack', amount: 12, label: 'Tembak 12!' },
    ],
  },
  kardus: {
    id: 'kardus', name: 'Kardus Kekecilan', art: '📦', hp: 22,
    moves: [
      { kind: 'block', amount: 9, label: 'Sembunyi +9 Block' },
      { kind: 'attack', amount: 5, label: 'Gigit Kardus 5' },
      { kind: 'attack', amount: 6, label: 'Seruduk 6' },
    ],
  },
  debu: {
    id: 'debu', name: 'Gumpalan Debu', art: '💨', hp: 16,
    moves: [
      { kind: 'attack', amount: 4, label: 'Bersin Debu 4' },
      { kind: 'attack', amount: 6, label: 'Pusaran 6' },
    ],
  },
  remote: {
    id: 'remote', name: 'Remote Hilang', art: '🎮', hp: 26,
    moves: [
      { kind: 'attack', amount: 6, label: 'Timpuk 6' },
      { kind: 'block', amount: 7, label: 'Ngeyel +7 Block' },
      { kind: 'attack', amount: 9, label: 'Lempar Keras 9' },
    ],
  },
  vacuumRaksasa: {
    id: 'vacuumRaksasa', name: 'VACUUM RAKSASA', art: '🌪️', hp: 70,
    moves: [
      { kind: 'attack', amount: 10, label: 'Sedot Raksasa 10' },
      { kind: 'attack', amount: 7, label: 'Sedot 7', stripBlock: 5 },
      { kind: 'block', amount: 12, label: 'Isi Debu +12 Block' },
      { kind: 'attack', amount: 14, label: 'BADAI SEDOT 14!' },
    ],
  },
};

export function makeEnemy(id, rng) {
  const def = ENEMY_DEFS[id];
  if (!def) throw new Error('unknown enemy ' + id);
  return {
    id: def.id, hp: def.hp, maxHp: def.hp, block: 0,
    moveIndex: rng ? rng.int(0, def.moves.length - 1) : 0,
    alive: true,
  };
}

export function enemyDef(enemy) {
  return ENEMY_DEFS[enemy.id];
}

export function currentMove(enemy) {
  const def = ENEMY_DEFS[enemy.id];
  return def.moves[enemy.moveIndex % def.moves.length];
}

export function advanceMove(enemy) {
  const def = ENEMY_DEFS[enemy.id];
  enemy.moveIndex = (enemy.moveIndex + 1) % def.moves.length;
}

export function intentLabel(enemy) {
  const move = currentMove(enemy);
  if (move.kind === 'attack') return '⚔️ ' + move.label;
  if (move.kind === 'block') return '🛡️ ' + move.label;
  if (move.kind === 'charge') return '🔋 ' + move.label;
  return move.label;
}

export function intentClass(enemy) {
  const move = currentMove(enemy);
  if (move.kind === 'block') return 'block';
  if (move.kind === 'charge') return 'buff';
  return '';
}

// Which enemies appear in a normal, elite, or boss room.
export function roomEnemies(kind, floor, rng) {
  if (kind === 'boss') return [makeEnemy('vacuumRaksasa', rng)];
  if (kind === 'elite') {
    return rng.pick([
      [makeEnemy('vacuum', rng), makeEnemy('laserMerah', rng)],
      [makeEnemy('remote', rng), makeEnemy('kardus', rng)],
      [makeEnemy('vacuum', rng), makeEnemy('debu', rng), makeEnemy('debu', rng)],
    ]);
  }
  const pool = [
    [makeEnemy('vacuum', rng)],
    [makeEnemy('laserMerah', rng)],
    [makeEnemy('kardus', rng)],
    [makeEnemy('debu', rng), makeEnemy('debu', rng)],
    [makeEnemy('vacuum', rng), makeEnemy('kardus', rng)],
    [makeEnemy('laserMerah', rng), makeEnemy('debu', rng)],
  ];
  const idx = Math.min(floor - 1, pool.length - 1);
  return pool[rng.int(0, idx)];
}
