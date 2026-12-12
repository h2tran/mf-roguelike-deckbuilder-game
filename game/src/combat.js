// The turn engine: playing cards, enemy intents resolving, Ember burning,
// Block absorbing, and the win/lose checks that end a fight.
//
// UI effects are injected by main.js through setCombatHooks so this module
// never touches the DOM: render(), floatText(anchor, text, cls), shake().

import { cardDef, needsTarget } from "./cards.js";
import { makeEnemy, rollIntent, encounterFor } from "./enemies.js";
import { game, hasRelic, healPlayer } from "./state.js";
import { playSound } from "./audio.js";

let hooks = { render() {}, floatText() {}, shake() {}, onCombatEnd() {} };

export function setCombatHooks(next) {
  hooks = { ...hooks, ...next };
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function startCombat(kind) {
  const rng = game.rng;
  const ids = encounterFor(rng, game.floor, kind);
  const enemies = ids.map((id) => makeEnemy(id, rng, game.floor));
  for (const enemy of enemies) {
    if (hasRelic("ember_jar")) enemy.ember += 3;
    if (hasRelic("cracked_bell")) enemy.cracked += 2;
    rollIntent(enemy, game.floor);
  }
  game.combat = {
    kind,
    enemies,
    drawPile: rng.shuffle(game.deck.map((c) => ({ ...c }))),
    hand: [],
    discardPile: [],
    exhaustPile: [],
    energy: 3,
    maxEnergy: 3,
    block: hasRelic("salt_charm") ? 7 : 0,
    strength: 0,
    weak: 0,
    frail: 0,
    powers: { blockPerTurn: 0, energyPerTurn: 0, emberBonus: 0 },
    turn: 1,
    selected: -1,
    target: 0,
    busy: false,
    over: false,
    log: kind === "boss" ? "The Drowned Keeper rises from the lamp room dark."
      : kind === "elite" ? "An elite spirit bars the stair."
      : "Tide-spirits gather on the stair.",
  };
  if (hasRelic("brass_wick")) game.combat.energy += 1;
  drawCards(5 + (hasRelic("gull_feather") ? 2 : 0));
  game.screen = "combat";
  hooks.render();
}

export function livingEnemies() {
  return game.combat.enemies.filter((e) => e.hp > 0);
}

export function drawCards(n) {
  const c = game.combat;
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) {
      if (!c.discardPile.length) return;
      c.drawPile = game.rng.shuffle(c.discardPile);
      c.discardPile = [];
      c.log = "Discard shuffled back into the deck.";
    }
    if (c.hand.length >= 10) return;
    c.hand.push(c.drawPile.pop());
  }
}

function logLine(text) {
  game.combat.log = text;
}

export function cardPlayable(index) {
  const c = game.combat;
  if (!c || c.busy || c.over) return false;
  const card = c.hand[index];
  return Boolean(card) && cardDef(card).cost <= c.energy;
}

// Clicking a card: play it at once when it needs no choice, otherwise arm it
// and wait for the player to click a foe (or press Tab / arrows + Enter).
export function clickCard(index) {
  const c = game.combat;
  if (!cardPlayable(index)) return;
  const card = c.hand[index];
  if (needsTarget(card) && livingEnemies().length > 1) {
    c.selected = c.selected === index ? -1 : index;
    if (c.selected >= 0) logLine(`Choose a target for ${cardDef(card).name}.`);
    playSound("click");
    hooks.render();
    return;
  }
  const target = livingEnemies()[0];
  playCard(index, target);
}

export function clickEnemy(enemy) {
  const c = game.combat;
  if (!c || c.busy || enemy.hp <= 0) return;
  c.target = c.enemies.indexOf(enemy);
  if (c.selected >= 0) {
    const index = c.selected;
    c.selected = -1;
    playCard(index, enemy);
  } else {
    hooks.render();
  }
}

export function cycleTarget(dir) {
  const c = game.combat;
  const alive = livingEnemies();
  if (!alive.length) return;
  const current = alive.indexOf(c.enemies[c.target]);
  const next = alive[(current + dir + alive.length) % alive.length];
  c.target = c.enemies.indexOf(next);
  hooks.render();
}

function outgoingDamage(base) {
  const c = game.combat;
  let dmg = base + c.strength;
  if (c.weak > 0) dmg = Math.floor(dmg * 0.75);
  return Math.max(0, dmg);
}

export function damageEnemy(enemy, rawAmount, ignoreBlock = false) {
  if (enemy.hp <= 0) return 0;
  let amount = rawAmount;
  if (enemy.cracked > 0 && !ignoreBlock) amount = Math.floor(amount * 1.5);
  let dealt = amount;
  if (!ignoreBlock && enemy.block > 0) {
    const absorbed = Math.min(enemy.block, amount);
    enemy.block -= absorbed;
    dealt = amount - absorbed;
    if (absorbed > 0) hooks.floatText(enemy, `⛨ ${absorbed}`, "blocked");
  }
  enemy.hp = Math.max(0, enemy.hp - dealt);
  enemy.flash = Date.now();
  game.stats.damageDealt += dealt;
  hooks.floatText(enemy, dealt > 0 ? `-${dealt}` : "Blocked", dealt >= 14 ? "crit" : "hurt");
  if (dealt >= 14) hooks.shake();
  return dealt;
}

export function damagePlayer(rawAmount) {
  const c = game.combat;
  let amount = rawAmount;
  if (c.block > 0) {
    const absorbed = Math.min(c.block, amount);
    c.block -= absorbed;
    amount -= absorbed;
    if (absorbed > 0) hooks.floatText("player", `⛨ ${absorbed}`, "blocked");
  }
  if (amount > 0) {
    game.hp = Math.max(0, game.hp - amount);
    hooks.floatText("player", `-${amount}`, amount >= 14 ? "crit" : "hurt");
    if (amount >= 14) hooks.shake();
    playSound("bigHit");
  } else {
    playSound("block");
  }
}

function applyToEnemy(enemy, def) {
  if (def.ember) {
    enemy.ember += def.ember;
    hooks.floatText(enemy, `♨ ${def.ember}`, "ember");
  }
  if (def.cracked) {
    enemy.cracked = Math.max(enemy.cracked, def.cracked);
    hooks.floatText(enemy, "Cracked", "debuff");
  }
  if (def.weak) {
    enemy.weak = Math.max(enemy.weak, def.weak);
    hooks.floatText(enemy, "Weakened", "debuff");
  }
}

export function playCard(index, target) {
  const c = game.combat;
  const card = c.hand[index];
  if (!card || !cardPlayable(index)) return;
  const def = cardDef(card);
  c.energy -= def.cost;
  c.hand.splice(index, 1);
  c.selected = -1;
  game.stats.cardsPlayed++;
  playSound("card");
  logLine(`You play ${def.name}.`);

  const targets = def.aoe ? livingEnemies() : target ? [target] : [];

  if (def.special === "dmgEqualsBlock" && target) {
    damageEnemy(target, outgoingDamage(c.block));
    playSound("hit");
  }
  if (def.special === "doubleEmber" && target) {
    target.ember *= 2;
    hooks.floatText(target, `♨ ${target.ember}`, "ember");
    playSound("ember");
  }
  if (def.dmg) {
    const hits = def.hits || 1;
    for (const enemy of targets) {
      for (let h = 0; h < hits; h++) damageEnemy(enemy, outgoingDamage(def.dmg));
    }
    playSound(def.dmg * hits >= 14 ? "bigHit" : "hit");
  }
  for (const enemy of targets) applyToEnemy(enemy, def);
  if (def.ember) playSound("ember");

  if (def.block) {
    const gained = c.frail > 0 ? Math.floor(def.block * 0.75) : def.block;
    c.block += gained;
    hooks.floatText("player", `⛨ +${gained}`, "blockGain");
    playSound("block");
  }
  if (def.energy) {
    c.energy += def.energy;
    hooks.floatText("player", `+${def.energy} Energy`, "energyGain");
  }
  if (def.heal) {
    healPlayer(def.heal);
    hooks.floatText("player", `✚ +${def.heal}`, "heal");
    playSound("heal");
  }
  if (def.power) {
    if (def.power.strength) c.strength += def.power.strength;
    if (def.power.blockPerTurn) c.powers.blockPerTurn += def.power.blockPerTurn;
    if (def.power.energyPerTurn) c.powers.energyPerTurn += def.power.energyPerTurn;
    if (def.power.emberBonus) c.powers.emberBonus += def.power.emberBonus;
    hooks.floatText("player", def.name, "power");
  }
  if (def.draw) {
    drawCards(def.draw);
    playSound("draw");
  }

  if (def.type === "power") {
    // Powers stay in play; they neither discard nor exhaust.
  } else if (def.exhaust) {
    c.exhaustPile.push(card);
  } else {
    c.discardPile.push(card);
  }

  hooks.render();
  checkCombatEnd();
}

function checkCombatEnd() {
  const c = game.combat;
  if (!c || c.over) return false;
  if (game.hp <= 0) {
    c.over = true;
    playSound("defeat");
    hooks.onCombatEnd("defeat");
    return true;
  }
  if (!livingEnemies().length) {
    c.over = true;
    playSound("victory");
    hooks.onCombatEnd("victory");
    return true;
  }
  return false;
}

async function enemyActs(enemy) {
  const c = game.combat;
  const intent = enemy.intent;
  enemy.lunging = true;
  hooks.render();
  await wait(340);
  enemy.lunging = false;

  if (intent.kind === "attack" || intent.kind === "attackDebuff") {
    let dmg = intent.dmg + enemy.strength;
    if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
    const hits = intent.hits || 1;
    for (let h = 0; h < hits; h++) {
      damagePlayer(Math.max(0, dmg));
      hooks.render();
      if (checkCombatEnd()) return;
      await wait(180);
    }
    logLine(`${enemy.name} strikes you.`);
  }
  if (intent.kind === "defend") {
    enemy.block += intent.block;
    hooks.floatText(enemy, `⛨ +${intent.block}`, "blockGain");
    logLine(`${enemy.name} braces behind the tide.`);
    playSound("block");
  }
  if (intent.kind === "buff") {
    enemy.strength += intent.strength;
    hooks.floatText(enemy, `⬆ +${intent.strength}`, "power");
    logLine(`${enemy.name} gathers strength.`);
  }
  if (intent.kind === "debuff" || intent.kind === "attackDebuff") {
    if (intent.weak) c.weak = Math.max(c.weak, intent.weak);
    if (intent.frail) c.frail = Math.max(c.frail, intent.frail);
    hooks.floatText("player", "Hexed", "debuff");
    logLine(`${enemy.name} hexes you.`);
  }
  hooks.render();
  await wait(260);
}

export async function endTurn() {
  const c = game.combat;
  if (!c || c.busy || c.over) return;
  c.busy = true;
  c.selected = -1;
  c.discardPile.push(...c.hand);
  c.hand = [];
  hooks.render();
  await wait(220);

  // Ember burns at the start of the enemy turn, straight through Block.
  for (const enemy of livingEnemies()) {
    if (enemy.ember > 0) {
      const burn = enemy.ember + c.powers.emberBonus;
      logLine(`Ember burns ${enemy.name} for ${burn}.`);
      damageEnemy(enemy, burn, true);
      enemy.ember = Math.max(0, enemy.ember - 1);
      playSound("ember");
      hooks.render();
      await wait(320);
    }
  }
  if (checkCombatEnd()) return;

  for (const enemy of livingEnemies()) {
    await enemyActs(enemy);
    if (c.over) return;
  }

  // A fresh turn: Block expires (unless the Anchor Charm holds it),
  // durations tick down, Energy refills, a new hand is drawn.
  c.turn++;
  if (!hasRelic("anchor_charm")) c.block = 0;
  if (c.powers.blockPerTurn) c.block += c.powers.blockPerTurn;
  c.energy = c.maxEnergy + c.powers.energyPerTurn;
  if (c.weak > 0) c.weak--;
  if (c.frail > 0) c.frail--;
  for (const enemy of c.enemies) {
    enemy.block = 0;
    if (enemy.cracked > 0) enemy.cracked--;
    if (enemy.weak > 0) enemy.weak--;
    if (enemy.hp > 0) rollIntent(enemy, game.floor);
  }
  drawCards(5);
  c.busy = false;
  logLine(`Turn ${c.turn} — the lantern flares.`);
  playSound("draw");
  hooks.render();
}
