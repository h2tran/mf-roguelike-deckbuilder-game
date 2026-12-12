// One mutable run state, shared by combat, rendering and input.

import { makeRng } from "./rng.js";
import { starterDeck } from "./cards.js";
import { generateMap } from "./map.js";

export const game = {
  screen: "title", // title | map | combat | reward | rest | shop | treasure | victory | defeat
  seed: "",
  rng: null,
  hp: 80,
  maxHp: 80,
  gold: 60,
  deck: [],
  relics: [],
  map: null,
  position: null, // node id the player stands on (null = before floor 1)
  visited: [],
  floor: 1,
  combat: null,
  reward: null,
  shop: null,
  treasure: null,
  restMode: null,
  showDeck: false,
  banner: "",
  startedAt: 0,
  stats: { battles: 0, elites: 0, cardsPlayed: 0, damageDealt: 0, goldEarned: 0 },
};

export function startRun(seed) {
  game.seed = seed;
  game.rng = makeRng(seed);
  game.hp = 80;
  game.maxHp = 80;
  game.gold = 60;
  game.deck = starterDeck();
  game.relics = [];
  game.map = generateMap(game.rng);
  game.position = null;
  game.visited = [];
  game.floor = 1;
  game.combat = null;
  game.reward = null;
  game.shop = null;
  game.treasure = null;
  game.restMode = null;
  game.showDeck = false;
  game.banner = "";
  game.startedAt = Date.now();
  game.stats = { battles: 0, elites: 0, cardsPlayed: 0, damageDealt: 0, goldEarned: 0 };
  game.screen = "map";
}

export function hasRelic(id) {
  return game.relics.includes(id);
}

export function gainRelic(id) {
  if (!game.relics.includes(id)) game.relics.push(id);
  if (id === "storm_glass") {
    game.maxHp += 12;
    healPlayer(12);
  }
}

export function healPlayer(amount) {
  game.hp = Math.min(game.maxHp, game.hp + amount);
}

export function gainGold(amount) {
  game.gold += amount;
  game.stats.goldEarned += amount;
}

export function runTimeText() {
  const secs = Math.max(0, Math.floor((Date.now() - game.startedAt) / 1000));
  return `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`;
}
