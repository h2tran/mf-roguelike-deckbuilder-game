// The climb: a branching map of rooms up the drowned lighthouse.
// Columns are floors; edges say which rooms can be reached from which.
// The final column is the boss — reaching and beating it ends the run.

export const NODE_TYPES = {
  battle: { icon: "⚔", label: "Battle", blurb: "Fight tide-spirits for gold and a card." },
  elite: { icon: "☠", label: "Elite", blurb: "A stronger foe guarding a relic." },
  rest: { icon: "♨", label: "Hearth", blurb: "Rest to heal, or upgrade a card." },
  treasure: { icon: "◆", label: "Treasure", blurb: "A relic and gold, no fight." },
  shop: { icon: "◉", label: "Chandler", blurb: "Buy cards and relics, or thin your deck." },
  boss: { icon: "♜", label: "The Keeper", blurb: "The Drowned Keeper waits at the lamp." },
};

const COLUMNS = 8; // floors 1..8, then the boss on floor 9
const ROWS = 4;

function nodeTypeFor(rng, col) {
  if (col === 0) return "battle";
  if (col === COLUMNS - 1) return "rest";
  const roll = rng.next();
  if (col >= 2 && roll < 0.17) return "elite";
  if (roll < 0.29) return "rest";
  if (roll < 0.39) return "shop";
  if (roll < 0.49) return "treasure";
  return "battle";
}

export function generateMap(rng) {
  const columns = [];
  for (let col = 0; col < COLUMNS; col++) {
    const nodes = [];
    for (let row = 0; row < ROWS; row++) {
      // Skip some rooms so the map branches instead of forming a full grid.
      if (col > 0 && col < COLUMNS - 1 && rng.chance(0.22)) continue;
      nodes.push({
        id: `${col}-${row}`,
        col,
        row,
        type: nodeTypeFor(rng, col),
        x: 72 + col * 128 + rng.int(-13, 13),
        y: 82 + row * 118 + rng.int(-15, 15),
        next: [],
      });
    }
    if (!nodes.length) {
      nodes.push({
        id: `${col}-1`, col, row: 1, type: "battle",
        x: 72 + col * 128, y: 82 + 118, next: [],
      });
    }
    columns.push(nodes);
  }
  const boss = {
    id: "boss", col: COLUMNS, row: 1, type: "boss",
    x: 72 + COLUMNS * 128, y: 259, next: [],
  };
  columns.push([boss]);

  // Wire each room to 1-2 rooms on the next floor, then repair orphans so
  // every room is reachable and every room leads somewhere.
  for (let col = 0; col < COLUMNS; col++) {
    const here = columns[col];
    const there = columns[col + 1];
    for (const node of here) {
      const sorted = there.slice().sort((a, b) => Math.abs(a.row - node.row) - Math.abs(b.row - node.row));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) node.next.push(sorted[1].id);
    }
    for (const target of there) {
      if (!here.some((n) => n.next.includes(target.id))) {
        const nearest = here.slice().sort((a, b) => Math.abs(a.row - target.row) - Math.abs(b.row - target.row))[0];
        nearest.next.push(target.id);
      }
    }
  }
  const all = columns.flat();
  return { columns, nodes: Object.fromEntries(all.map((n) => [n.id, n])), floors: COLUMNS + 1 };
}

export function reachableFrom(map, positionId) {
  if (!positionId) return map.columns[0].map((n) => n.id);
  const node = map.nodes[positionId];
  return node ? node.next.slice() : [];
}
