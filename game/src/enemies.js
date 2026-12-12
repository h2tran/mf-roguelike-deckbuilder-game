// Tide-spirits of the drowned lighthouse. Each enemy cycles through a move
// pattern; the next move is always shown as an intent badge before it lands,
// so the player plans around what is coming.
//
// Move kinds: attack (dmg, hits), defend (block), buff (strength),
// debuff (weak / frail on the player), attackDebuff (both).

export const ENEMY_DEFS = {
  brine_wisp: {
    name: "Brine Wisp", hp: [20, 26], art: "wisp", hue: 190, tier: "normal",
    moves: [
      { kind: "attack", dmg: 5 },
      { kind: "attack", dmg: 7 },
      { kind: "buff", strength: 2 },
    ],
  },
  kelp_husk: {
    name: "Kelp Husk", hp: [28, 36], art: "husk", hue: 140, tier: "normal",
    moves: [
      { kind: "defend", block: 8 },
      { kind: "attack", dmg: 8 },
      { kind: "attack", dmg: 6 },
    ],
  },
  gull_revenant: {
    name: "Gull Revenant", hp: [19, 25], art: "gull", hue: 210, tier: "normal",
    moves: [
      { kind: "attack", dmg: 3, hits: 2 },
      { kind: "attack", dmg: 9 },
      { kind: "debuff", weak: 2 },
    ],
  },
  lantern_eel: {
    name: "Lantern Eel", hp: [24, 31], art: "eel", hue: 48, tier: "normal",
    moves: [
      { kind: "attack", dmg: 6 },
      { kind: "attackDebuff", dmg: 4, frail: 2 },
      { kind: "attack", dmg: 10 },
    ],
  },
  barnacle_knight: {
    name: "Barnacle Knight", hp: [36, 45], art: "knight", hue: 170, tier: "normal",
    moves: [
      { kind: "attack", dmg: 9 },
      { kind: "defend", block: 11 },
      { kind: "attack", dmg: 12 },
      { kind: "buff", strength: 2 },
    ],
  },
  fog_cantor: {
    name: "Fog Cantor", hp: [26, 33], art: "cantor", hue: 260, tier: "normal",
    moves: [
      { kind: "debuff", weak: 2 },
      { kind: "attack", dmg: 7 },
      { kind: "buff", strength: 2 },
      { kind: "attack", dmg: 11 },
    ],
  },
  anchor_brute: {
    name: "Anchor Brute", hp: [44, 54], art: "brute", hue: 220, tier: "normal",
    moves: [
      { kind: "attack", dmg: 12 },
      { kind: "attack", dmg: 7 },
      { kind: "defend", block: 10 },
      { kind: "attack", dmg: 15 },
    ],
  },
  mirror_jelly: {
    name: "Mirror Jelly", hp: [30, 38], art: "jelly", hue: 300, tier: "normal",
    moves: [
      { kind: "attack", dmg: 5, hits: 2 },
      { kind: "defend", block: 9 },
      { kind: "attackDebuff", dmg: 7, weak: 1 },
    ],
  },
  twin_tide_herald: {
    name: "Twin-Tide Herald", hp: [80, 88], art: "herald", hue: 185, tier: "elite",
    moves: [
      { kind: "attack", dmg: 9, hits: 2 },
      { kind: "buff", strength: 2 },
      { kind: "attack", dmg: 16 },
      { kind: "defend", block: 13 },
    ],
  },
  drowned_keeper: {
    name: "The Drowned Keeper", hp: [132, 132], art: "keeper", hue: 200, tier: "boss",
    moves: [
      { kind: "attack", dmg: 13 },
      { kind: "debuff", weak: 2, frail: 2 },
      { kind: "attack", dmg: 8, hits: 3 },
      { kind: "buff", strength: 2 },
      { kind: "attack", dmg: 20 },
      { kind: "defend", block: 16 },
    ],
  },
};

export function makeEnemy(id, rng, floor) {
  const def = ENEMY_DEFS[id];
  // Normal spirits toughen a little as you climb; the elite and the Keeper
  // are tuned as single fights and do not scale.
  const scale = def.tier === "normal" ? 1 + Math.max(0, floor - 1) * 0.04 : 1;
  const hp = Math.round(rng.int(def.hp[0], def.hp[1]) * scale);
  return {
    id,
    name: def.name,
    art: def.art,
    hue: def.hue,
    tier: def.tier,
    hp,
    maxHp: hp,
    block: 0,
    strength: 0,
    ember: 0,
    cracked: 0,
    weak: 0,
    moveIndex: rng.int(0, def.moves.length - 1),
    intent: null,
    flash: 0,
    lunging: false,
  };
}

export function rollIntent(enemy, floor) {
  const def = ENEMY_DEFS[enemy.id];
  const move = def.moves[enemy.moveIndex % def.moves.length];
  enemy.moveIndex++;
  const bonus = Math.floor(Math.max(0, floor - 1) / 3);
  const intent = { ...move };
  if (intent.dmg) intent.dmg += bonus;
  enemy.intent = intent;
  return intent;
}

export function intentBadge(intent) {
  if (!intent) return { icon: "?", label: "…" };
  switch (intent.kind) {
    case "attack": {
      const hits = intent.hits && intent.hits > 1 ? `×${intent.hits}` : "";
      return { icon: "⚔", label: `${intent.dmg}${hits}`, title: `Attacks for ${intent.dmg}${hits}` };
    }
    case "defend":
      return { icon: "⛨", label: `${intent.block}`, title: `Gains ${intent.block} Block` };
    case "buff":
      return { icon: "⬆", label: `+${intent.strength}`, title: `Gains ${intent.strength} Strength` };
    case "debuff":
      return { icon: "⬇", label: "Hex", title: "Hexes you (Weakened / Frail)" };
    case "attackDebuff": {
      const hits = intent.hits && intent.hits > 1 ? `×${intent.hits}` : "";
      return { icon: "⚔⬇", label: `${intent.dmg}${hits}`, title: `Attacks for ${intent.dmg} and hexes you` };
    }
    default:
      return { icon: "?", label: "…" };
  }
}

export function encounterFor(rng, floor, kind) {
  if (kind === "boss") return ["drowned_keeper"];
  if (kind === "elite") return ["twin_tide_herald"];
  const early = ["brine_wisp", "kelp_husk", "gull_revenant", "lantern_eel"];
  const late = ["barnacle_knight", "fog_cantor", "anchor_brute", "mirror_jelly", "lantern_eel", "kelp_husk"];
  const pool = floor <= 2 ? early : floor <= 5 ? [...early, ...late] : late;
  const count = floor <= 2 ? (rng.chance(0.3) ? 2 : 1)
    : rng.chance(0.5) ? 2 : rng.chance(0.3) ? 3 : 1;
  const picks = [];
  for (let i = 0; i < count; i++) picks.push(rng.pick(pool));
  if (count === 3) {
    // Three at once only from the frailer spirits, so it stays fair.
    return picks.map((id) => (ENEMY_DEFS[id].hp[1] > 44 ? "brine_wisp" : id));
  }
  return picks;
}
