// Relics: passive treasures carried for the whole run. Hooks are checked in
// combat.js (combat start, gold, healing) and main.js (shop prices).

export const RELIC_DEFS = {
  brass_wick: {
    name: "Brass Wick", icon: "♆",
    text: "Gain 1 Energy on the first turn of each combat.",
  },
  salt_charm: {
    name: "Salt Charm", icon: "◎",
    text: "Start each combat with 7 Block.",
  },
  gull_feather: {
    name: "Gull Feather", icon: "≋",
    text: "Draw 2 extra cards on the first turn of each combat.",
  },
  ember_jar: {
    name: "Ember Jar", icon: "⚱",
    text: "All foes start combat with 3 Ember.",
  },
  cracked_bell: {
    name: "Cracked Bell", icon: "♪",
    text: "All foes start combat Cracked for 2 turns.",
  },
  tide_coin: {
    name: "Tide Coin", icon: "◉",
    text: "Gain 30% more gold from battles.",
  },
  wax_seal: {
    name: "Wax Seal", icon: "✚",
    text: "Heal 5 HP after each battle.",
  },
  storm_glass: {
    name: "Storm Glass", icon: "⬡",
    text: "Gain 12 Max HP and heal 12 when found.",
  },
  keepers_key: {
    name: "Keeper's Key", icon: "⚿",
    text: "Shop prices are 25% lower.",
  },
  anchor_charm: {
    name: "Anchor Charm", icon: "⚓",
    text: "Block no longer expires at the start of your turn.",
  },
};

export function relicDef(id) {
  return RELIC_DEFS[id];
}

export function unownedRelics(owned) {
  return Object.keys(RELIC_DEFS).filter((id) => !owned.includes(id));
}
