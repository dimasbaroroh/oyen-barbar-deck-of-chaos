// Run and combat state: the rules engine. Rendering lives in render.js.
import { CARD_DEFS, REWARD_POOL, STARTER_DECK, makeCard, cardDamage } from './cards.js';
import { makeEnemy, currentMove, advanceMove, roomEnemies } from './enemies.js';
import { buildMap } from './map.js';
import { makeRng } from './random.js';

export const MAX_HP = 60;
export const HAND_SIZE = 5;
export const ENERGY_PER_TURN = 3;

export function newRun(seed) {
  const rng = makeRng(seed);
  return {
    seed,
    rng,
    hp: MAX_HP,
    maxHp: MAX_HP,
    gold: 0,
    deck: STARTER_DECK.map((id) => makeCard(id)),
    nodes: buildMap(rng),
    currentRoom: 0,
    kills: 0,
    turns: 0,
    screen: 'title',
    combat: null,
    log: [],
    rewardChoices: [],
    treasureText: '',
    strength: 0,
    thorns: 0,
  };
}

export function startCombat(run, node) {
  const enemies = roomEnemies(node.kind, node.room, run.rng);
  run.combat = {
    nodeId: node.id,
    kind: node.kind,
    enemies,
    drawPile: run.rng.shuffle(run.deck.map((c) => ({ ...c }))),
    discardPile: [],
    hand: [],
    energy: ENERGY_PER_TURN,
    maxEnergy: ENERGY_PER_TURN,
    turn: 1,
    block: 0,
    strength: 0,
    thorns: 0,
    over: false,
  };
  run.screen = 'combat';
  drawCards(run, HAND_SIZE);
  pushLog(run, `Ruang ${node.room}: <b>${enemies.map((e) => enemyName(e)).join(', ')}</b> menghadang!`);
  return run.combat;
}

function enemyName(e) {
  const names = {
    vacuum: 'Vacuum Jahat', laserMerah: 'Laser Merah', kardus: 'Kardus Kekecilan',
    debu: 'Gumpalan Debu', remote: 'Remote Hilang', vacuumRaksasa: 'VACUUM RAKSASA',
  };
  return names[e.id] || e.id;
}

export function pushLog(run, html) {
  run.log.push(html);
  if (run.log.length > 40) run.log.shift();
}

export function drawCards(run, count) {
  const c = run.combat;
  for (let i = 0; i < count; i++) {
    if (c.drawPile.length === 0) {
      if (c.discardPile.length === 0) break;
      c.drawPile = run.rng.shuffle(c.discardPile);
      c.discardPile = [];
      pushLog(run, 'Deck habis — buangan dikocok jadi deck baru.');
    }
    c.hand.push(c.drawPile.pop());
  }
}

function dealDamageToEnemy(run, enemy, raw) {
  const c = run.combat;
  let dmg = raw + c.strength;
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  dmg -= blocked;
  enemy.hp -= dmg;
  if (enemy.hp <= 0) {
    enemy.hp = 0;
    enemy.alive = false;
    run.kills += 1;
    pushLog(run, `<b>${enemyName(enemy)}</b> kalah! 💥`);
  }
  return dmg;
}

function damagePlayer(run, raw) {
  const c = run.combat;
  let dmg = Math.max(0, raw - (run.combat.weakNext || 0));
  if (run.combat.weakNext) run.combat.weakNext = 0;
  const blocked = Math.min(c.block, dmg);
  c.block -= blocked;
  dmg -= blocked;
  run.hp -= dmg;
  return dmg;
}

export function playCard(run, handIndex) {
  const c = run.combat;
  if (!c || c.over) return false;
  const card = c.hand[handIndex];
  if (!card) return false;
  const def = CARD_DEFS[card.id];
  if (def.cost > c.energy) return false;
  if (def.effect.kind === 'damage' && !c.enemies.some((e) => e.alive)) return false;

  c.energy -= def.cost;
  c.hand.splice(handIndex, 1);
  c.discardPile.push(card);
  const fx = def.effect;
  const dmgOf = (base) => (card.upgraded ? base + 3 : base) + c.strength;

  if (fx.kind === 'damage') {
    const target = c.enemies.find((e) => e.alive);
    let amount = dmgOf(fx.amount);
    if (fx.bonusVsBlock && target.block > 0) amount += fx.bonusVsBlock;
    if (fx.stripBlock) target.block = Math.max(0, target.block - fx.stripBlock);
    const hits = fx.hits || 1;
    let total = 0;
    for (let h = 0; h < hits; h++) total += dealDamageToEnemy(run, target, amount);
    if (fx.weaken) c.weakNext = (c.weakNext || 0) + fx.weaken;
    pushLog(run, `<b>${def.name}</b> → ${total} damage ke ${enemyName(target)}.`);
  } else if (fx.kind === 'damageAll') {
    let total = 0;
    c.enemies.filter((e) => e.alive).forEach((e) => { total += dealDamageToEnemy(run, e, dmgOf(fx.amount)); });
    pushLog(run, `<b>${def.name}</b> → ${total} damage ke semua musuh!`);
  } else if (fx.kind === 'weakenAll') {
    c.enemies.filter((e) => e.alive).forEach((e) => {
      e.block = Math.max(0, e.block - (fx.stripBlock || 0));
      dealDamageToEnemy(run, e, fx.amount);
    });
    pushLog(run, `<b>${def.name}</b> — semua musuh kehilangan ${fx.amount} HP!`);
  } else if (fx.kind === 'block') {
    c.block += card.upgraded ? fx.amount + 3 : fx.amount;
    if (fx.thorns) c.thorns += fx.thorns;
    pushLog(run, `<b>${def.name}</b> → +${card.upgraded ? fx.amount + 3 : fx.amount} Block.`);
  } else if (fx.kind === 'heal') {
    const healed = Math.min(run.maxHp - run.hp, card.upgraded ? fx.amount + 3 : fx.amount);
    run.hp += healed;
    if (fx.block) c.block += fx.block;
    pushLog(run, `<b>${def.name}</b> → pulih ${healed} HP.`);
  } else if (fx.kind === 'draw') {
    drawCards(run, card.upgraded ? fx.amount + 1 : fx.amount);
    pushLog(run, `<b>${def.name}</b> → ambil kartu.`);
  } else if (fx.kind === 'strength') {
    c.strength += fx.amount;
    if (fx.block) c.block += fx.block;
    pushLog(run, `<b>${def.name}</b> → +${fx.amount} Strength!`);
  } else if (fx.kind === 'energy') {
    c.energy += fx.amount;
    if (fx.draw) drawCards(run, fx.draw);
    pushLog(run, `<b>${def.name}</b> → +${fx.amount} Energi.`);
  }

  if (fx.draw && fx.kind !== 'draw' && fx.kind !== 'energy') drawCards(run, fx.draw);

  checkCombatEnd(run);
  return true;
}

export function endTurn(run) {
  const c = run.combat;
  if (!c || c.over) return;
  // Discard hand, enemies act.
  c.discardPile.push(...c.hand);
  c.hand = [];
  pushLog(run, `— Giliran musuh —`);
  c.enemies.filter((e) => e.alive).forEach((enemy) => {
    const move = currentMove(enemy);
    if (move.kind === 'attack') {
      if (move.stripBlock) c.block = Math.max(0, c.block - move.stripBlock);
      const dealt = damagePlayer(run, move.amount);
      pushLog(run, `<b>${enemyName(enemy)}</b> menyerang: ${dealt} damage ke Oyen.`);
      if (c.thorns > 0) {
        dealDamageToEnemy(run, enemy, c.thorns);
        pushLog(run, `Thorns membalas ${c.thorns} damage!`);
      }
    } else if (move.kind === 'block') {
      enemy.block += move.amount;
      pushLog(run, `<b>${enemyName(enemy)}</b> bertahan +${move.amount} Block.`);
    } else if (move.kind === 'charge') {
      pushLog(run, `<b>${enemyName(enemy)}</b> mengisi daya… awas giliran berikut!`);
    }
    advanceMove(enemy);
  });
  if (run.hp <= 0) {
    run.hp = 0;
    c.over = true;
    run.screen = 'lose';
    return;
  }
  checkCombatEnd(run);
  if (c.over) return;
  c.turn += 1;
  run.turns += 1;
  c.energy = c.maxEnergy;
  c.block = 0;
  drawCards(run, HAND_SIZE);
  pushLog(run, `Giliran ${c.turn} — energimu penuh lagi.`);
}

export function checkCombatEnd(run) {
  const c = run.combat;
  if (!c || c.over) return;
  if (!c.enemies.some((e) => e.alive)) {
    c.over = true;
    const gold = c.kind === 'boss' ? 40 : c.kind === 'elite' ? 25 : 12;
    run.gold += gold;
    const node = run.nodes.find((n) => n.id === c.nodeId);
    if (node) node.done = true;
    if (c.kind === 'boss') {
      run.screen = 'win';
      pushLog(run, `🏆 VACUUM RAKSASA kalah! Run selesai!`);
      return;
    }
    // Unlock next column.
    const col = node ? node.column + 1 : 0;
    run.nodes.filter((n) => n.column === col).forEach((n) => { n.available = true; });
    run.currentRoom = node ? node.room : run.currentRoom;
    pushLog(run, `Menang! +${gold} koin. Pilih hadiah kartu.`);
    const pool = run.rng.shuffle(REWARD_POOL.slice());
    run.rewardChoices = pool.filter((id, i, a) => a.indexOf(id) === i).slice(0, 3);
    run.screen = 'reward';
  }
}

export function chooseReward(run, cardId) {
  const card = makeCard(cardId);
  run.deck.push(card);
  run.rewardChoices = [];
  run.screen = 'map';
  return card;
}

export function enterRoom(run, node) {
  if (!node.available || node.done) return false;
  run.currentRoom = node.room;
  if (node.kind === 'battle' || node.kind === 'elite' || node.kind === 'boss') {
    startCombat(run, node);
    return true;
  }
  if (node.kind === 'rest') {
    node.done = true;
    const col = node.column + 1;
    run.nodes.filter((n) => n.column === col).forEach((n) => { n.available = true; });
    run.screen = 'rest';
    return true;
  }
  if (node.kind === 'treasure') {
    node.done = true;
    const col = node.column + 1;
    run.nodes.filter((n) => n.column === col).forEach((n) => { n.available = true; });
    const gold = 30;
    run.gold += gold;
    const bonus = run.rng.pick(['+1 kartu Laser Merah masuk deck!', '+15 HP dari kaleng tuna kalengan!']);
    if (bonus.includes('Laser')) run.deck.push(makeCard('laser'));
    else run.hp = Math.min(run.maxHp, run.hp + 15);
    run.treasureText = `+${gold} koin. ${bonus}`;
    run.screen = 'treasure';
    return true;
  }
  return false;
}

export function restHeal(run) {
  run.hp = Math.min(run.maxHp, run.hp + 18);
  run.screen = 'map';
}

export function restUpgrade(run) {
  if (run.deck.length === 0) return;
  const idx = run.rng.int(0, run.deck.length - 1);
  run.deck[idx].upgraded = true;
  run.screen = 'map';
}
