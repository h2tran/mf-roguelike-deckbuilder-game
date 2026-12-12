// Card definitions for Cinder Sigils.
// A card instance is { id, up } — the definition holds the numbers, and the
// upgraded ("+") version merges the `up` overrides over the base numbers.
// Rules text is generated from the numbers so it can never disagree with them.
//
// Effect fields understood by combat.js:
//   dmg / hits   damage per hit and how many hits (attack cards)
//   aoe          damage and debuffs hit every enemy instead of one
//   block        Block gained (absorbs damage, expires next turn)
//   draw         cards drawn        energy   Energy gained now
//   ember        Ember stacks applied (burns at the start of the enemy turn)
//   cracked      turns the target takes +50% damage
//   weak         turns the target deals 25% less damage
//   strength     permanent +damage on attacks this combat
//   heal         HP restored         exhaust  card leaves the combat when played
//   power        { strength | blockPerTurn | energyPerTurn | emberBonus }
//   special      named one-off effects resolved in combat.js

export const CARD_DEFS = {
  // --- starter deck ---
  ember_jab: {
    name: "Ember Jab", cost: 1, type: "attack", rarity: "starter", icon: "✦", hue: 18,
    dmg: 7, up: { dmg: 10 },
  },
  tide_ward: {
    name: "Tide Ward", cost: 1, type: "skill", rarity: "starter", icon: "◈", hue: 199,
    block: 6, up: { block: 9 },
  },
  lantern_flare: {
    name: "Lantern Flare", cost: 2, type: "attack", rarity: "starter", icon: "☀", hue: 38,
    dmg: 9, ember: 2, up: { dmg: 12, ember: 3 },
  },

  // --- attacks ---
  cinder_arc: {
    name: "Cinder Arc", cost: 1, type: "attack", rarity: "common", icon: "⌒", hue: 12,
    dmg: 8, up: { dmg: 11 },
  },
  twin_sparks: {
    name: "Twin Sparks", cost: 1, type: "attack", rarity: "common", icon: "✧", hue: 45,
    dmg: 4, hits: 2, up: { dmg: 5 },
  },
  gullwing_slash: {
    name: "Gullwing Slash", cost: 0, type: "attack", rarity: "common", icon: "≋", hue: 190,
    dmg: 4, up: { dmg: 6 },
  },
  molten_hook: {
    name: "Molten Hook", cost: 1, type: "attack", rarity: "common", icon: "⚓", hue: 24,
    dmg: 6, draw: 1, up: { dmg: 9 },
  },
  cracking_chime: {
    name: "Cracking Chime", cost: 1, type: "attack", rarity: "common", icon: "♪", hue: 262,
    dmg: 5, cracked: 2, up: { dmg: 7, cracked: 3 },
  },
  bellows_blast: {
    name: "Bellows Blast", cost: 2, type: "attack", rarity: "uncommon", icon: "≫", hue: 8,
    dmg: 13, cracked: 1, up: { dmg: 17, cracked: 2 },
  },
  ember_rain: {
    name: "Ember Rain", cost: 2, type: "attack", rarity: "uncommon", icon: "☂", hue: 30,
    dmg: 7, ember: 1, aoe: true, up: { dmg: 9, ember: 2 },
  },
  backdraft: {
    name: "Backdraft", cost: 1, type: "attack", rarity: "uncommon", icon: "↩", hue: 350,
    special: "dmgEqualsBlock", exhaust: true, up: { exhaust: false },
  },
  pyre_lance: {
    name: "Pyre Lance", cost: 2, type: "attack", rarity: "rare", icon: "†", hue: 16,
    dmg: 18, ember: 2, up: { dmg: 24, ember: 3 },
  },
  flare_serpent: {
    name: "Flare Serpent", cost: 3, type: "attack", rarity: "rare", icon: "∿", hue: 42,
    dmg: 8, hits: 3, up: { dmg: 10 },
  },

  // --- skills ---
  ash_veil: {
    name: "Ash Veil", cost: 1, type: "skill", rarity: "common", icon: "☁", hue: 220,
    block: 8, up: { block: 11 },
  },
  salt_circle: {
    name: "Salt Circle", cost: 1, type: "skill", rarity: "common", icon: "◎", hue: 160,
    block: 4, weak: 2, up: { block: 6, weak: 3 },
  },
  stoke: {
    name: "Stoke the Wick", cost: 1, type: "skill", rarity: "common", icon: "♨", hue: 36,
    draw: 2, up: { draw: 3 },
  },
  lantern_oil: {
    name: "Lantern Oil", cost: 1, type: "skill", rarity: "common", icon: "⚱", hue: 48,
    ember: 4, up: { ember: 6 },
  },
  tideglass: {
    name: "Tideglass", cost: 1, type: "skill", rarity: "uncommon", icon: "⬡", hue: 185,
    block: 7, draw: 1, up: { block: 10 },
  },
  kindle: {
    name: "Kindle", cost: 0, type: "skill", rarity: "uncommon", icon: "♆", hue: 52,
    energy: 1, draw: 1, exhaust: true, up: { exhaust: false },
  },
  oilskin: {
    name: "Oilskin Coat", cost: 2, type: "skill", rarity: "uncommon", icon: "⛨", hue: 205,
    block: 15, up: { block: 19 },
  },
  bellows_breath: {
    name: "Bellows Breath", cost: 1, type: "skill", rarity: "uncommon", icon: "≪", hue: 4,
    special: "doubleEmber", exhaust: true, up: { exhaust: false },
  },
  second_wick: {
    name: "Second Wick", cost: 1, type: "skill", rarity: "rare", icon: "✚", hue: 130,
    heal: 5, block: 5, exhaust: true, up: { heal: 8, block: 8 },
  },
  soot_mirror: {
    name: "Soot Mirror", cost: 1, type: "skill", rarity: "rare", icon: "◐", hue: 275,
    block: 6, cracked: 2, weak: 1, up: { block: 9, cracked: 3, weak: 2 },
  },

  // --- powers (stay in play for the rest of the combat) ---
  furnace_heart: {
    name: "Furnace Heart", cost: 2, type: "power", rarity: "uncommon", icon: "♥", hue: 355,
    power: { strength: 2 }, up: { power: { strength: 3 } },
  },
  ember_mantle: {
    name: "Ember Mantle", cost: 2, type: "power", rarity: "uncommon", icon: "♜", hue: 28,
    power: { blockPerTurn: 4 }, up: { power: { blockPerTurn: 6 } },
  },
  ash_phoenix: {
    name: "Ash Phoenix", cost: 2, type: "power", rarity: "rare", icon: "♞", hue: 20,
    power: { emberBonus: 2 }, up: { power: { emberBonus: 3 } },
  },
  storm_lantern: {
    name: "Storm Lantern", cost: 3, type: "power", rarity: "rare", icon: "⚡", hue: 55,
    power: { energyPerTurn: 1 }, up: { cost: 2 },
  },
};

export function cardDef(card) {
  const base = CARD_DEFS[card.id];
  if (!card.up || !base.up) return base;
  return { ...base, ...base.up };
}

export function makeCard(id, up = false) {
  return { id, up };
}

export function starterDeck() {
  const deck = [];
  for (let i = 0; i < 5; i++) deck.push(makeCard("ember_jab"));
  for (let i = 0; i < 4; i++) deck.push(makeCard("tide_ward"));
  deck.push(makeCard("lantern_flare"));
  return deck;
}

export function needsTarget(card) {
  const def = cardDef(card);
  if (def.aoe) return false;
  return Boolean(def.dmg || def.ember || def.cracked || def.weak || def.special);
}

export function cardText(card) {
  const d = cardDef(card);
  const parts = [];
  if (d.special === "dmgEqualsBlock") parts.push("Deal damage equal to your Block.");
  if (d.special === "doubleEmber") parts.push("Double a foe's Ember.");
  if (d.dmg) {
    const hits = d.hits && d.hits > 1 ? ` ${d.hits} times` : "";
    parts.push(d.aoe ? `Deal ${d.dmg} damage to ALL foes${hits}.` : `Deal ${d.dmg} damage${hits}.`);
  }
  if (d.block) parts.push(`Gain ${d.block} Block.`);
  if (d.ember) parts.push(d.aoe ? `Apply ${d.ember} Ember to all.` : `Apply ${d.ember} Ember.`);
  if (d.cracked) parts.push(`Apply ${d.cracked} Cracked.`);
  if (d.weak) parts.push(`Apply ${d.weak} Weakened.`);
  if (d.draw) parts.push(`Draw ${d.draw}.`);
  if (d.energy) parts.push(`Gain ${d.energy} Energy.`);
  if (d.heal) parts.push(`Heal ${d.heal} HP.`);
  if (d.power) {
    if (d.power.strength) parts.push(`Gain ${d.power.strength} Strength.`);
    if (d.power.blockPerTurn) parts.push(`At turn start, gain ${d.power.blockPerTurn} Block.`);
    if (d.power.energyPerTurn) parts.push(`At turn start, gain ${d.power.energyPerTurn} Energy.`);
    if (d.power.emberBonus) parts.push(`Ember burns for +${d.power.emberBonus}.`);
  }
  if (d.exhaust) parts.push("Exhaust.");
  return parts.join(" ");
}

export function rewardChoices(rng, count = 3) {
  const pool = Object.entries(CARD_DEFS)
    .filter(([, d]) => d.rarity !== "starter")
    .map(([id, d]) => ({ id, weight: d.rarity === "rare" ? 1 : d.rarity === "uncommon" ? 3 : 6 }));
  const chosen = [];
  while (chosen.length < count && pool.length) {
    const total = pool.reduce((sum, p) => sum + p.weight, 0);
    let roll = rng.next() * total;
    let idx = 0;
    while (roll > pool[idx].weight) {
      roll -= pool[idx].weight;
      idx++;
    }
    chosen.push(makeCard(pool[idx].id));
    pool.splice(idx, 1);
  }
  return chosen;
}

export function cardPrice(card) {
  const rarity = CARD_DEFS[card.id].rarity;
  return rarity === "rare" ? 150 : rarity === "uncommon" ? 85 : 50;
}
