// Card catalogue for Oyen Barbar: Deck of Chaos.
// Each card: id, name, art, cost, type, text, and an effect descriptor.
// Effects are resolved in state.js so cards stay pure data.
export const CARD_DEFS = {
  cakar: {
    id: 'cakar', name: 'Cakar Barbar', art: '🐾', cost: 1, type: 'Serang',
    text: 'Beri 6 damage. Kalau musuh punya Block, beri 9.',
    effect: { kind: 'damage', amount: 6, bonusVsBlock: 3 },
  },
  gigitan: {
    id: 'gigitan', name: 'Gigitan Ngeyel', art: '😾', cost: 1, type: 'Serang',
    text: 'Beri 4 damage, lalu ambil 1 kartu.',
    effect: { kind: 'damage', amount: 4, draw: 1 },
  },
  laser: {
    id: 'laser', name: 'Laser Merah', art: '🔴', cost: 2, type: 'Serang',
    text: 'Beri 11 damage. Oyen tidak bisa menahan godaan titik merah.',
    effect: { kind: 'damage', amount: 11 },
  },
  tendangan: {
    id: 'tendangan', name: 'Tendangan Belakang', art: '🦵', cost: 1, type: 'Serang',
    text: 'Beri 7 damage. Musuh kehilangan 2 Block.',
    effect: { kind: 'damage', amount: 7, stripBlock: 2 },
  },
  cakarGanda: {
    id: 'cakarGanda', name: 'Cakar Ganda', art: '🐾🐾', cost: 1, type: 'Serang',
    text: 'Beri 3 damage, dua kali.',
    effect: { kind: 'damage', amount: 3, hits: 2 },
  },
  selimut: {
    id: 'selimut', name: 'Selimut Ajaib', art: '🛏️', cost: 1, type: 'Skill',
    text: 'Dapat 7 Block.',
    effect: { kind: 'block', amount: 7 },
  },
  buluTebal: {
    id: 'buluTebal', name: 'Bulu Tebal', art: '🧶', cost: 1, type: 'Skill',
    text: 'Dapat 5 Block dan 2 Thorns.',
    effect: { kind: 'block', amount: 5, thorns: 2 },
  },
  ikanAsin: {
    id: 'ikanAsin', name: 'Ikan Asin', art: '🐟', cost: 1, type: 'Skill',
    text: 'Pulih 6 HP dan ambil 1 kartu.',
    effect: { kind: 'heal', amount: 6, draw: 1 },
  },
  ngemil: {
    id: 'ngemil', name: 'Ngemil Tengah Malam', art: '🍗', cost: 0, type: 'Skill',
    text: 'Pulih 4 HP.',
    effect: { kind: 'heal', amount: 4 },
  },
  zoomies: {
    id: 'zoomies', name: 'Zoomies 3 Pagi', art: '💨', cost: 0, type: 'Skill',
    text: 'Ambil 2 kartu.',
    effect: { kind: 'draw', amount: 2 },
  },
  mengaum: {
    id: 'mengaum', name: 'Mengaum', art: '📢', cost: 1, type: 'Skill',
    text: 'Dapat 3 Strength dan 4 Block.',
    effect: { kind: 'strength', amount: 3, block: 4 },
  },
  kejarEkor: {
    id: 'kejarEkor', name: 'Kejar Ekor Sendiri', art: '🌀', cost: 1, type: 'Skill',
    text: 'Dapat 2 Energi dan ambil 1 kartu.',
    effect: { kind: 'energy', amount: 2, draw: 1 },
  },
  mataLaser: {
    id: 'mataLaser', name: 'Mata Laser Oyen', art: '👁️', cost: 2, type: 'Serang',
    text: 'Beri 14 damage. Hanya bisa dipakai sekali per giliran.',
    effect: { kind: 'damage', amount: 14 },
  },
  garukSofa: {
    id: 'garukSofa', name: 'Garuk Sofa', art: '🛋️', cost: 1, type: 'Serang',
    text: 'Beri 5 damage ke SEMUA musuh.',
    effect: { kind: 'damageAll', amount: 5 },
  },
  kentut: {
    id: 'kentut', name: 'Kentut Misterius', art: '💨', cost: 1, type: 'Skill',
    text: 'Semua musuh kehilangan 4 HP dan 3 Block.',
    effect: { kind: 'weakenAll', amount: 4, stripBlock: 3 },
  },
  tidurSiang: {
    id: 'tidurSiang', name: 'Tidur Siang', art: '😴', cost: 1, type: 'Skill',
    text: 'Pulih 9 HP, dapat 3 Block.',
    effect: { kind: 'heal', amount: 9, block: 3 },
  },
  purr: {
    id: 'purr', name: 'Purr Menenangkan', art: '💛', cost: 0, type: 'Skill',
    text: 'Dapat 4 Block. Ambil 1 kartu.',
    effect: { kind: 'block', amount: 4, draw: 1 },
  },
  lompatKaget: {
    id: 'lompatKaget', name: 'Lompat Kaget', art: '😱', cost: 1, type: 'Serang',
    text: 'Beri 8 damage. Musuh berikutnya menyerang 2 lebih lemah.',
    effect: { kind: 'damage', amount: 8, weaken: 2 },
  },
};

export const STARTER_DECK = [
  'cakar', 'cakar', 'cakar', 'gigitan', 'gigitan', 'tendangan',
  'selimut', 'selimut', 'ikanAsin', 'zoomies', 'purr', 'laser',
];

export const REWARD_POOL = [
  'cakarGanda', 'laser', 'mengaum', 'kejarEkor', 'mataLaser',
  'garukSofa', 'buluTebal', 'tidurSiang', 'lompatKaget', 'kentut',
  'tendangan', 'gigitan', 'ikanAsin',
];

export function makeCard(id, upgraded = false) {
  const def = CARD_DEFS[id];
  if (!def) throw new Error('unknown card ' + id);
  return { id: def.id, upgraded };
}

export function cardDef(card) {
  return CARD_DEFS[card.id];
}

export function cardDamage(card) {
  const def = CARD_DEFS[card.id];
  const base = def.effect.amount || 0;
  return card.upgraded ? base + 3 : base;
}
