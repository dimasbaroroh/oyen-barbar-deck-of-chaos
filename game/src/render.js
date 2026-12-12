// DOM rendering: turns run state into the visible screens.
import { CARD_DEFS } from './cards.js';
import { enemyDef, intentLabel, intentClass } from './enemies.js';
import { NODE_LABELS } from './map.js';

const $ = (id) => document.getElementById(id);

export function showScreen(name) {
  const screens = ['title', 'map', 'combat', 'reward', 'rest', 'treasure', 'win', 'lose'];
  screens.forEach((s) => {
    const el = $('screen-' + s);
    if (el) el.classList.toggle('hidden', s !== name);
  });
}

export function renderTopbar(run) {
  $('stat-hp').innerHTML = `❤ HP <b>${run.hp}/${run.maxHp}</b>`;
  $('stat-gold').innerHTML = `🪙 <b>${run.gold}</b>`;
  $('stat-deck').innerHTML = `🂠 DECK <b>${run.deck.length}</b>`;
  $('stat-floor').innerHTML = `🏠 RUANG <b>${Math.max(1, run.currentRoom)}/9</b>`;
}

export function renderMap(run, onPick) {
  const mapEl = $('map');
  mapEl.innerHTML = '';
  const cols = {};
  run.nodes.forEach((n) => {
    (cols[n.column] = cols[n.column] || []).push(n);
  });
  Object.keys(cols).sort().forEach((colKey, ci) => {
    const colEl = document.createElement('div');
    colEl.className = 'map-col';
    cols[colKey].forEach((node) => {
      const label = NODE_LABELS[node.kind];
      const btn = document.createElement('button');
      btn.className = 'map-node' + (node.kind === 'boss' ? ' boss' : '')
        + (node.done ? ' done' : '')
        + (node.available && !node.done ? ' available' : '');
      btn.innerHTML = `${label.icon}<small>${label.name} ${node.room}</small>`;
      btn.disabled = !node.available || node.done;
      btn.addEventListener('click', () => onPick(node));
      colEl.appendChild(btn);
    });
    mapEl.appendChild(colEl);
    if (ci < Object.keys(cols).length - 1) {
      const arrow = document.createElement('div');
      arrow.className = 'map-arrow';
      arrow.textContent = '➜';
      mapEl.appendChild(arrow);
    }
  });
}

export function renderCombat(run, onPlayCard) {
  const c = run.combat;
  if (!c) return;
  $('energy').textContent = `⚡ ${c.energy} / ${c.maxEnergy}`;
  $('turn-label').textContent = `Giliran ${c.turn} — giliranmu!`;
  $('pile-draw').textContent = `Draw ${c.drawPile.length}`;
  $('pile-discard').textContent = `Buang ${c.discardPile.length}`;

  const enemiesEl = $('enemies');
  enemiesEl.innerHTML = '';
  c.enemies.forEach((enemy) => {
    const def = enemyDef(enemy);
    const div = document.createElement('div');
    div.className = 'enemy' + (enemy.alive ? '' : ' dead');
    div.innerHTML = `
      <div class="enemy-face">${def.art}</div>
      <div class="enemy-name">${def.name}</div>
      <div class="intent ${intentClass(enemy)}">${enemy.alive ? intentLabel(enemy) : '💀 KALAH'}</div>
      <div class="hpbar"><div style="width:${(enemy.hp / enemy.maxHp) * 100}%"></div><span>HP ${enemy.hp}/${enemy.maxHp}</span></div>
      <div class="enemy-block">${enemy.block > 0 ? '🛡️ Block ' + enemy.block : ' '}</div>`;
    enemiesEl.appendChild(div);
  });

  $('player-hp-fill').style.width = `${(run.hp / run.maxHp) * 100}%`;
  $('player-hp-text').textContent = `HP ${run.hp}/${run.maxHp}`;
  $('player-block').textContent = `🛡️ Block ${c.block}`
    + (c.strength > 0 ? ` • 💪 Strength ${c.strength}` : '')
    + (c.thorns > 0 ? ` • 🌵 Thorns ${c.thorns}` : '');
  $('player-buffs').textContent = '';

  const logEl = $('log');
  logEl.innerHTML = run.log.slice(-6).map((l) => `<div>${l}</div>`).join('');
  logEl.scrollTop = logEl.scrollHeight;

  const handEl = $('hand');
  handEl.innerHTML = '';
  c.hand.forEach((card, i) => {
    const def = CARD_DEFS[card.id];
    const btn = document.createElement('button');
    btn.className = 'card' + (card.upgraded ? ' upgraded' : '');
    btn.disabled = def.cost > c.energy || c.over;
    btn.innerHTML = `
      <span class="card-cost">${def.cost}</span>
      <div class="card-name">${def.name}${card.upgraded ? ' +' : ''}</div>
      <div class="card-art">${def.art}</div>
      <div class="card-text">${def.text}</div>
      <div class="card-type">${def.type.toUpperCase()} • [${i + 1}]</div>`;
    btn.addEventListener('click', () => onPlayCard(i));
    handEl.appendChild(btn);
  });
}

export function renderReward(run, choices, onPick) {
  const el = $('reward-cards');
  el.innerHTML = '';
  choices.forEach((id) => {
    const def = CARD_DEFS[id];
    const btn = document.createElement('button');
    btn.className = 'card';
    btn.innerHTML = `
      <span class="card-cost">${def.cost}</span>
      <div class="card-name">${def.name}</div>
      <div class="card-art">${def.art}</div>
      <div class="card-text">${def.text}</div>
      <div class="card-type">${def.type.toUpperCase()}</div>`;
    btn.addEventListener('click', () => onPick(id));
    el.appendChild(btn);
  });
}
