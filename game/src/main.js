// Game controller: screens, input, and deterministic screenshot states.
import { REWARD_POOL, makeCard } from './cards.js';
import {
  newRun, startCombat, playCard, endTurn, chooseReward,
  enterRoom, restHeal, restUpgrade, pushLog,
} from './state.js';
import { renderTopbar, renderMap, renderCombat, renderReward, showScreen } from './render.js';
import { playClick, playAttack, playBlock, playWin, playLose, playHeal, toggleMute, isMuted } from './audio.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot') || '';
const seed = parseInt(params.get('seed') || '20261212', 10);

let run = newRun(seed);

function refresh() {
  renderTopbar(run);
  const screen = run.screen;
  showScreen(screen);
  if (screen === 'map') renderMap(run, pickRoom);
  if (screen === 'combat') renderCombat(run, onPlayCard);
  if (screen === 'reward') renderReward(run, run.rewardChoices, onRewardPick);
  if (screen === 'win') {
    document.getElementById('win-stats').textContent =
      `Run selesai dalam ${run.currentRoom} ruang • ${run.kills} musuh kalah • ${run.gold} koin • deck ${run.deck.length} kartu.`;
    playWin();
  }
  if (screen === 'lose') {
    document.getElementById('lose-text').textContent =
      `Oyen kehabisan HP di ruang ke-${Math.max(1, run.currentRoom)}.`;
    playLose();
  }
}

function pickRoom(node) {
  playClick();
  const wasCombat = run.screen === 'combat';
  enterRoom(run, node);
  if (run.screen === 'reward') {
    // Should not happen here; rewards come from combat.
  }
  if (run.screen === 'combat' && !wasCombat) {
    pushLog(run, 'Pertarungan dimulai — mainkan kartumu!');
  }
  refresh();
}

function onPlayCard(i) {
  const card = run.combat.hand[i];
  if (!card) return;
  const ok = playCard(run, i);
  if (!ok) return;
  if (card.id === 'selimut' || card.id === 'buluTebal' || card.id === 'purr') playBlock();
  else if (card.id === 'ikanAsin' || card.id === 'ngemil' || card.id === 'tidurSiang') playHeal();
  else playAttack();
  if (run.screen === 'reward') {
    run.rewardChoices = pickRewards();
  }
  refresh();
}

function pickRewards() {
  const pool = run.rng.shuffle(REWARD_POOL.slice());
  const out = [];
  for (const id of pool) {
    if (out.length >= 3) break;
    if (!out.includes(id)) out.push(id);
  }
  return out;
}

function onRewardPick(id) {
  playClick();
  chooseReward(run, id);
  refresh();
}

function startNewRun() {
  run = newRun(seed + Math.floor(Math.random() * 100000));
  run.screen = 'map';
  playClick();
  refresh();
}

// ---- Buttons ----
document.getElementById('btn-start').addEventListener('click', () => {
  run.screen = 'map';
  playClick();
  refresh();
});
document.getElementById('btn-end-turn').addEventListener('click', () => {
  endTurn(run);
  playClick();
  refresh();
});
document.getElementById('btn-skip-reward').addEventListener('click', () => {
  run.rewardChoices = [];
  run.screen = 'map';
  playClick();
  refresh();
});
document.getElementById('btn-rest-heal').addEventListener('click', () => {
  restHeal(run);
  playHeal();
  refresh();
});
document.getElementById('btn-rest-upgrade').addEventListener('click', () => {
  restUpgrade(run);
  playHeal();
  refresh();
});
document.getElementById('btn-treasure-ok').addEventListener('click', () => {
  run.screen = 'map';
  playClick();
  refresh();
});
document.getElementById('btn-again-win').addEventListener('click', startNewRun);
document.getElementById('btn-again-lose').addEventListener('click', startNewRun);
document.getElementById('btn-sound').addEventListener('click', (e) => {
  const m = toggleMute();
  e.target.textContent = m ? '🔇' : '🔊';
});

// ---- Keyboard ----
document.addEventListener('keydown', (e) => {
  if (e.key >= '1' && e.key <= '5' && run.screen === 'combat') {
    onPlayCard(parseInt(e.key, 10) - 1);
  } else if ((e.key === 'e' || e.key === 'E') && run.screen === 'combat') {
    endTurn(run);
    refresh();
  } else if ((e.key === 'r' || e.key === 'R') && (run.screen === 'win' || run.screen === 'lose')) {
    startNewRun();
  } else if (e.key === 'm' || e.key === 'M') {
    const m = toggleMute();
    document.getElementById('btn-sound').textContent = m ? '🔇' : '🔊';
  }
});

// ---- Deterministic screenshot states ----
function applyShot() {
  if (shot === 'start') {
    run.screen = 'title';
    refresh();
    return;
  }
  if (shot === 'map') {
    run.screen = 'map';
    refresh();
    return;
  }
  if (shot === 'play') {
    // Jump straight into a mid-combat state with a full hand.
    run.screen = 'map';
    const first = run.nodes[0];
    startCombat(run, first);
    // Play one card so the log and discard pile show action.
    playCard(run, 0);
    refresh();
    return;
  }
  if (shot === 'end') {
    run.screen = 'win';
    run.kills = 9;
    run.gold = 87;
    run.currentRoom = 9;
    refresh();
    return;
  }
  refresh();
}

applyShot();
