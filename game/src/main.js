// Boot and input: screen transitions between map rooms, click/keyboard
// handling, floating combat text, and the screenshot demo states.

import { game, startRun, hasRelic, gainRelic, healPlayer, gainGold } from "./state.js";
import { renderApp, cardName } from "./render.js";
import {
  setCombatHooks, startCombat, clickCard, clickEnemy, cycleTarget, endTurn,
} from "./combat.js";
import { makeCard, rewardChoices, cardPrice } from "./cards.js";
import { makeEnemy, rollIntent } from "./enemies.js";
import { unownedRelics, relicDef } from "./relics.js";
import { randomSeedText } from "./rng.js";
import { playSound, setMuted, isMuted } from "./audio.js";

const stage = document.getElementById("stage");
const app = document.getElementById("app");
const fxLayer = document.getElementById("fx");

function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
}
window.addEventListener("resize", fitStage);
fitStage();

function render() {
  app.innerHTML = renderApp();
}

let floatCount = 0;
function floatText(anchor, text, cls) {
  const el = typeof anchor === "string"
    ? app.querySelector(`[data-anchor="${anchor}"]`)
    : app.querySelector(`[data-anchor="enemy-${game.combat.enemies.indexOf(anchor)}"]`);
  if (!el) return;
  const stageRect = stage.getBoundingClientRect();
  const scale = stageRect.width / 1280;
  const rect = el.getBoundingClientRect();
  const node = document.createElement("div");
  node.className = `float-text ${cls}`;
  node.textContent = text;
  const stagger = (floatCount++ % 3) * 26;
  node.style.left = `${(rect.left + rect.width / 2 - stageRect.left) / scale}px`;
  node.style.top = `${(rect.top + rect.height * 0.32 - stageRect.top) / scale - stagger}px`;
  fxLayer.appendChild(node);
  setTimeout(() => node.remove(), 1100);
}

function shake() {
  stage.classList.remove("shaking");
  void stage.offsetWidth;
  stage.classList.add("shaking");
}

function showBanner(text, ms = 1100) {
  game.banner = text;
  render();
  setTimeout(() => {
    if (game.banner === text) {
      game.banner = "";
      render();
    }
  }, ms);
}

setCombatHooks({
  render,
  floatText,
  shake,
  onCombatEnd(result) {
    if (result === "defeat") {
      showBanner("🌊 The tide takes you", 1400);
      setTimeout(() => {
        game.screen = "defeat";
        render();
      }, 1450);
      return;
    }
    const kind = game.combat.kind;
    if (kind === "boss") {
      showBanner("☀ The lamp is lit!", 1500);
      setTimeout(() => {
        game.screen = "victory";
        render();
      }, 1550);
      return;
    }
    game.stats.battles++;
    if (kind === "elite") game.stats.elites++;
    let gold = game.rng.int(18, 30) + game.floor * 3 + (kind === "elite" ? 35 : 0);
    if (hasRelic("tide_coin")) gold = Math.round(gold * 1.3);
    gainGold(gold);
    let relic = null;
    if (kind === "elite") {
      const pool = unownedRelics(game.relics);
      if (pool.length) {
        relic = game.rng.pick(pool);
        gainRelic(relic);
      }
    }
    let healed = 0;
    if (hasRelic("wax_seal")) {
      healed = Math.min(5, game.maxHp - game.hp);
      healPlayer(5);
    }
    game.reward = { gold, relic, healed, choices: rewardChoices(game.rng, 3) };
    showBanner("⚔ Victory!", 950);
    setTimeout(() => {
      game.screen = "reward";
      render();
    }, 1000);
  },
});

function enterNode(nodeId) {
  const node = game.map.nodes[nodeId];
  if (!node) return;
  game.position = nodeId;
  if (!game.visited.includes(nodeId)) game.visited.push(nodeId);
  game.floor = node.col + 1;
  playSound("click");
  if (node.type === "battle" || node.type === "elite" || node.type === "boss") {
    startCombat(node.type);
    return;
  }
  if (node.type === "rest") {
    game.restMode = null;
    game.screen = "rest";
  } else if (node.type === "shop") {
    openShop();
  } else if (node.type === "treasure") {
    openTreasure();
  }
  render();
}

function shopPrice(base) {
  return hasRelic("keepers_key") ? Math.round(base * 0.75) : base;
}

function openShop() {
  const cards = rewardChoices(game.rng, 3).map((card) => ({
    card,
    price: shopPrice(cardPrice(card)),
    sold: false,
  }));
  const pool = unownedRelics(game.relics);
  const relic = pool.length
    ? { id: game.rng.pick(pool), price: shopPrice(140), sold: false }
    : null;
  game.shop = { cards, relic, removing: false, removePrice: shopPrice(75) };
  game.screen = "shop";
}

function openTreasure() {
  const gold = game.rng.int(35, 60);
  gainGold(gold);
  const pool = unownedRelics(game.relics);
  const relic = pool.length ? game.rng.pick(pool) : null;
  if (relic) gainRelic(relic);
  game.treasure = { gold, relic };
  game.screen = "treasure";
  playSound("gold");
}

function backToMap() {
  game.screen = "map";
  game.reward = null;
  game.shop = null;
  game.treasure = null;
  game.restMode = null;
  render();
}

function beginRun(seed) {
  startRun(seed || randomSeedText());
  playSound("card");
  render();
}

const actions = {
  start() {
    const input = document.getElementById("seed-input");
    beginRun(input && input.value.trim() ? input.value.trim() : game.seed);
  },
  "new-run": () => beginRun(randomSeedText()),
  "same-seed": () => beginRun(game.seed),
  restart: () => {
    game.screen = "title";
    game.seed = randomSeedText();
    game.showDeck = false;
    render();
  },
  mute: () => {
    setMuted(!isMuted());
    render();
  },
  "show-deck": () => {
    game.showDeck = true;
    render();
  },
  "close-deck": () => {
    game.showDeck = false;
    render();
  },
  node: (el) => enterNode(el.dataset.index),
  card: (el) => clickCard(Number(el.dataset.index)),
  enemy: (el) => clickEnemy(game.combat.enemies[Number(el.dataset.index)]),
  "end-turn": () => endTurn(),
  "reward-card": (el) => {
    const card = game.reward.choices[Number(el.dataset.index)];
    game.deck.push(card);
    playSound("gold");
    backToMap();
  },
  "reward-skip": () => backToMap(),
  "rest-heal": () => {
    healPlayer(Math.round(game.maxHp * 0.35));
    playSound("heal");
    backToMap();
  },
  "rest-choose-upgrade": () => {
    game.restMode = "upgrade";
    render();
  },
  "rest-upgrade": (el) => {
    const card = game.deck[Number(el.dataset.index)];
    if (card) card.up = true;
    playSound("victory");
    backToMap();
  },
  "rest-back": () => {
    game.restMode = null;
    render();
  },
  "shop-card": (el) => {
    const item = game.shop.cards[Number(el.dataset.index)];
    if (!item || item.sold || game.gold < item.price) return;
    game.gold -= item.price;
    item.sold = true;
    game.deck.push(item.card);
    playSound("gold");
    render();
  },
  "shop-relic": () => {
    const item = game.shop.relic;
    if (!item || item.sold || game.gold < item.price) return;
    game.gold -= item.price;
    item.sold = true;
    gainRelic(item.id);
    playSound("gold");
    render();
  },
  "shop-choose-remove": () => {
    game.shop.removing = true;
    render();
  },
  "shop-remove": (el) => {
    if (game.gold < game.shop.removePrice) return;
    game.gold -= game.shop.removePrice;
    game.deck.splice(Number(el.dataset.index), 1);
    game.shop.removing = false;
    playSound("ember");
    render();
  },
  "shop-back": () => {
    game.shop.removing = false;
    render();
  },
  leave: () => backToMap(),
};

app.addEventListener("click", (event) => {
  const el = event.target.closest("[data-action]");
  if (!el) return;
  const handler = actions[el.dataset.action];
  if (handler) handler(el, event);
});

document.addEventListener("keydown", (event) => {
  const key = event.key;
  if (key === "m" || key === "M") {
    actions.mute();
    return;
  }
  if (game.showDeck) {
    if (key === "Escape") actions["close-deck"]();
    return;
  }
  if (game.screen === "title") {
    if (key === "Enter" && document.activeElement?.id !== "seed-input") actions.start();
    else if (key === "Enter") actions.start();
    return;
  }
  if (game.screen !== "combat" || !game.combat) return;
  const c = game.combat;
  if (/^[1-9]$/.test(key)) {
    const index = Number(key) - 1;
    if (index < c.hand.length) clickCard(index);
  } else if (key === "Tab" || key === "ArrowRight" || key === "ArrowDown") {
    event.preventDefault();
    cycleTarget(1);
  } else if (key === "ArrowLeft" || key === "ArrowUp") {
    event.preventDefault();
    cycleTarget(-1);
  } else if (key === "Enter" || key === " ") {
    event.preventDefault();
    if (c.selected >= 0) {
      const index = c.selected;
      c.selected = -1;
      clickEnemy(c.enemies[c.target]);
      void index;
    } else {
      endTurn();
    }
  } else if (key === "Escape") {
    c.selected = -1;
    render();
  }
});

// --- demo states for screenshots (?setup=combat|map|reward|boss) ---
// Each one builds an ordinary mid-run state through the same code paths a
// player reaches, so the screenshots show the real game.

function enrichRun() {
  game.deck.push(
    makeCard("bellows_blast", true), makeCard("ash_veil"), makeCard("twin_sparks"),
    makeCard("ember_rain"), makeCard("kindle"), makeCard("furnace_heart"),
    makeCard("cracking_chime"), makeCard("tideglass"),
  );
  game.relics = ["salt_charm", "ember_jar", "tide_coin"];
  game.gold = 143;
  game.hp = 58;
}

function walkToFloor(targetCol) {
  let node = game.map.columns[0][0];
  game.visited = [node.id];
  game.position = node.id;
  while (node.col < targetCol) {
    node = game.map.nodes[node.next[0]];
    game.visited.push(node.id);
    game.position = node.id;
  }
  game.floor = node.col + 1;
  return node;
}

function demoCombat() {
  startRun("ember-tide-4242");
  enrichRun();
  walkToFloor(3);
  game.floor = 4;
  startCombat("battle");
  const c = game.combat;
  const knight = makeEnemy("barnacle_knight", game.rng, 4);
  knight.hp = 31;
  knight.ember = 3;
  knight.cracked = 2;
  knight.intent = { kind: "attack", dmg: 13 };
  const eel = makeEnemy("lantern_eel", game.rng, 4);
  eel.hp = 19;
  eel.intent = { kind: "attackDebuff", dmg: 6, frail: 2 };
  c.enemies = [knight, eel];
  c.hand = [
    makeCard("bellows_blast", true), makeCard("ash_veil"), makeCard("twin_sparks"),
    makeCard("kindle"), makeCard("ember_rain"),
  ];
  c.drawPile = game.deck.slice(0, 7).map((card) => ({ ...card }));
  c.discardPile = game.deck.slice(7, 11).map((card) => ({ ...card }));
  c.energy = 2;
  c.block = 9;
  c.turn = 3;
  c.log = "Ember burns the Barnacle Knight. It means to strike for 13 — block, or finish it?";
  render();
}

function demoMap() {
  startRun("ember-tide-4242");
  enrichRun();
  walkToFloor(2);
  game.screen = "map";
  render();
}

function demoReward() {
  startRun("ember-tide-4242");
  enrichRun();
  walkToFloor(4);
  game.floor = 5;
  gainRelic("cracked_bell");
  game.reward = {
    gold: 47,
    relic: "cracked_bell",
    healed: 0,
    choices: [makeCard("flare_serpent"), makeCard("storm_lantern"), makeCard("soot_mirror")],
  };
  game.screen = "reward";
  render();
}

function demoBoss() {
  startRun("ember-tide-4242");
  enrichRun();
  game.deck.push(makeCard("pyre_lance", true), makeCard("flare_serpent"), makeCard("oilskin", true));
  game.relics.push("brass_wick", "anchor_charm");
  game.maxHp = 92;
  game.hp = 66;
  game.gold = 96;
  walkToFloor(8);
  game.floor = 9;
  startCombat("boss");
  const c = game.combat;
  const keeper = c.enemies[0];
  keeper.hp = 104;
  keeper.ember = 4;
  keeper.cracked = 2;
  keeper.intent = { kind: "attack", dmg: 8, hits: 3 };
  c.hand = [
    makeCard("pyre_lance", true), makeCard("oilskin", true), makeCard("twin_sparks"),
    makeCard("stoke"), makeCard("lantern_flare", true),
  ];
  c.drawPile = game.deck.slice(0, 9).map((card) => ({ ...card }));
  c.discardPile = game.deck.slice(9, 14).map((card) => ({ ...card }));
  c.energy = 3;
  c.block = 12;
  c.strength = 2;
  c.turn = 4;
  c.log = "The Keeper raises all three arms — 8×3 incoming. Your Block holds 12.";
  render();
}

const params = new URLSearchParams(location.search);
game.seed = params.get("seed") || randomSeedText();
const setup = params.get("setup");
if (setup === "combat") demoCombat();
else if (setup === "map") demoMap();
else if (setup === "reward") demoReward();
else if (setup === "boss") demoBoss();
else render();

// Small handle for automated playtests (read-only state + card names).
window.CinderSigils = { game, cardName, relicDef, rollIntent };
