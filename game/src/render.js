// Rendering: builds the HTML for whichever screen the run is on.
// main.js owns input; everything clickable carries a data-action.

import { game } from "./state.js";
import { CARD_DEFS, cardDef, cardText } from "./cards.js";
import { intentBadge } from "./enemies.js";
import { relicDef } from "./relics.js";
import { NODE_TYPES, reachableFrom } from "./map.js";
import { enemyArt, playerArt, lighthouseArt } from "./art.js";
import { isMuted } from "./audio.js";

function esc(text) {
  return String(text).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
}

export function hpBar(hp, maxHp, cls = "") {
  const pct = Math.max(0, Math.round((hp / maxHp) * 100));
  return `<div class="hpbar ${cls}"><div class="hpfill" style="width:${pct}%"></div>
    <span class="hptext">♥ ${hp} / ${maxHp}</span></div>`;
}

export function cardHtml(card, opts = {}) {
  const def = cardDef(card);
  const classes = ["card", `rarity-${def.rarity}`, `type-${def.type}`];
  if (opts.selected) classes.push("selected");
  if (opts.unplayable) classes.push("unplayable");
  if (opts.big) classes.push("card-big");
  const style = `--hue:${def.hue};${opts.style || ""}`;
  const attrs = opts.action
    ? `data-action="${opts.action}" data-index="${opts.index ?? ""}"`
    : "";
  const key = opts.keyHint ? `<span class="card-key">${opts.keyHint}</span>` : "";
  const price = opts.price !== undefined
    ? `<div class="card-price ${opts.affordable ? "" : "cant"}">◉ ${opts.price} gold</div>`
    : "";
  return `<button type="button" class="${classes.join(" ")}" style="${style}" ${attrs}
      title="${esc(def.name)} — ${esc(cardText(card))}">
    <span class="card-cost">${def.cost}</span>${key}
    <span class="card-name">${esc(def.name)}${card.up ? "+" : ""}</span>
    <span class="card-art"><span class="card-icon">${def.icon}</span></span>
    <span class="card-type">${def.type} · ${def.rarity}</span>
    <span class="card-text">${esc(cardText(card))}</span>
    ${price}
  </button>`;
}

function relicsRow() {
  if (!game.relics.length) return `<span class="relics-empty">No relics yet</span>`;
  return game.relics.map((id) => {
    const relic = relicDef(id);
    return `<span class="relic" title="${esc(relic.name)} — ${esc(relic.text)}">${relic.icon}</span>`;
  }).join("");
}

function topBar(extra = "") {
  return `<header class="topbar">
    <div class="brand">♨ Cinder Sigils</div>
    <div class="top-stat" title="Floor">♜ Floor ${game.floor} / ${game.map ? game.map.floors : 9}</div>
    <div class="top-stat hp-stat">♥ ${game.hp} / ${game.maxHp}</div>
    <div class="top-stat gold-stat">◉ ${game.gold} gold</div>
    <button type="button" class="top-btn" data-action="show-deck" title="View your deck">
      🂠 Deck (${game.deck.length})</button>
    <div class="top-relics">${relicsRow()}</div>
    ${extra}
    <div class="top-seed" title="Run seed">seed ${esc(game.seed)}</div>
    <button type="button" class="top-btn" data-action="mute" title="Mute (M)">${isMuted() ? "🔇" : "🔊"}</button>
    <button type="button" class="top-btn" data-action="restart" title="Abandon run and start over">↻ New Run</button>
  </header>`;
}

function statusChips(list) {
  const chips = list.filter(([, value]) => value > 0)
    .map(([label, value, cls]) => `<span class="chip ${cls}">${label} ${value}</span>`)
    .join("");
  return chips ? `<div class="chips">${chips}</div>` : "";
}

function miniMap() {
  const reachable = new Set(reachableFrom(game.map, game.position));
  const columns = game.map.columns.map((nodes) => {
    const dots = nodes.map((node) => {
      const cls = ["mini-node", `node-${node.type}`];
      if (node.id === game.position) cls.push("here");
      else if (game.visited.includes(node.id)) cls.push("visited");
      else if (reachable.has(node.id)) cls.push("reachable");
      return `<span class="${cls.join(" ")}" title="${NODE_TYPES[node.type].label}">${NODE_TYPES[node.type].icon}</span>`;
    }).join("");
    return `<div class="mini-col">${dots}</div>`;
  }).join("");
  return `<aside class="road" title="The road up the lighthouse">
    <div class="road-title">The Climb</div>
    <div class="mini-map">${columns}</div>
    <div class="road-legend">⚔ battle · ☠ elite<br>♨ hearth · ◉ shop<br>◆ treasure · ♜ keeper</div>
  </aside>`;
}

function enemyHtml(enemy, index) {
  const c = game.combat;
  const badge = intentBadge(enemy.intent);
  const dead = enemy.hp <= 0;
  const targeted = c.selected >= 0 && !dead;
  const classes = ["enemy", `tier-${enemy.tier}`];
  if (dead) classes.push("dead");
  if (enemy.lunging) classes.push("lunging");
  if (targeted) classes.push("targetable");
  if (c.target === index && !dead) classes.push("targeted");
  if (Date.now() - enemy.flash < 450) classes.push("flash");
  return `<div class="${classes.join(" ")}" data-action="enemy" data-index="${index}"
      data-anchor="enemy-${index}">
    <div class="intent intent-${enemy.intent ? enemy.intent.kind : "none"}"
        title="Intent: ${esc(badge.title || "")}">
      <span class="intent-icon">${badge.icon}</span>
      <span class="intent-label">${badge.label}</span>
    </div>
    <div class="enemy-art">${enemyArt(enemy.art, enemy.hue)}</div>
    <div class="enemy-name">${esc(enemy.name)}</div>
    ${hpBar(enemy.hp, enemy.maxHp)}
    <div class="enemy-status">
      ${enemy.block > 0 ? `<span class="chip block-chip">⛨ ${enemy.block}</span>` : ""}
      ${statusChips([
        ["♨ Ember", enemy.ember, "ember-chip"],
        ["Cracked", enemy.cracked, "cracked-chip"],
        ["Weakened", enemy.weak, "weak-chip"],
        ["⬆ Str", enemy.strength, "str-chip"],
      ])}
    </div>
  </div>`;
}

function energyOrbs() {
  const c = game.combat;
  const total = Math.max(c.maxEnergy, c.energy);
  let orbs = "";
  for (let i = 0; i < total; i++) {
    orbs += `<span class="orb ${i < c.energy ? "lit" : "spent"}"></span>`;
  }
  return `<div class="energy" title="Energy: spend it to play cards">
    <div class="orbs">${orbs}</div>
    <div class="energy-text">${c.energy} / ${c.maxEnergy} Energy</div>
  </div>`;
}

function handHtml() {
  const c = game.combat;
  const n = c.hand.length;
  if (!n) return `<div class="hand hand-empty">Hand empty — end your turn.</div>`;
  const cards = c.hand.map((card, i) => {
    const offset = i - (n - 1) / 2;
    const style = `transform: rotate(${offset * 3.2}deg) translateY(${Math.abs(offset) * 7}px); z-index:${10 + i}`;
    return cardHtml(card, {
      action: "card",
      index: i,
      keyHint: i + 1,
      selected: c.selected === i,
      unplayable: cardDef(card).cost > c.energy || c.busy,
      style,
    });
  }).join("");
  return `<div class="hand">${cards}</div>`;
}

function combatScreen() {
  const c = game.combat;
  const powers = [
    ["⬆ Strength", c.strength, "str-chip"],
    ["⛨/turn", c.powers.blockPerTurn, "block-chip"],
    ["Energy/turn", c.powers.energyPerTurn, "energy-chip"],
    ["♨ Ember+", c.powers.emberBonus, "ember-chip"],
    ["Weakened", c.weak, "weak-chip"],
    ["Frail", c.frail, "weak-chip"],
  ];
  return `<div class="screen combat-screen">
    ${topBar(`<div class="top-stat">Turn ${c.turn}</div>`)}
    <div class="battle">
      <section class="player-side" data-anchor="player">
        <div class="player-art">${playerArt()}</div>
        <div class="player-name">The Ember-Alchemist</div>
        ${hpBar(game.hp, game.maxHp, "player-hp")}
        <div class="player-status">
          ${c.block > 0 ? `<span class="block-badge">⛨ ${c.block} Block</span>` : `<span class="block-badge none">⛨ 0 Block</span>`}
          ${statusChips(powers)}
        </div>
        <div class="player-relics">${relicsRow()}</div>
      </section>
      <section class="enemy-side enemy-count-${c.enemies.length}">
        ${c.enemies.map((enemy, i) => enemyHtml(enemy, i)).join("")}
      </section>
      ${miniMap()}
    </div>
    <div class="log-line">${esc(c.log)}</div>
    <div class="hand-row">
      <div class="pile draw-pile" title="Draw pile — your deck">
        <div class="pile-card">🂠</div>
        <div class="pile-label">Deck<br><strong>${c.drawPile.length}</strong></div>
      </div>
      ${energyOrbs()}
      ${handHtml()}
      <div class="pile discard-pile" title="Discard pile">
        <div class="pile-card discard">🂡</div>
        <div class="pile-label">Discard<br><strong>${c.discardPile.length}</strong></div>
      </div>
      <div class="turn-controls">
        <button type="button" class="end-turn" data-action="end-turn" ${c.busy || c.over ? "disabled" : ""}>
          End Turn ⏎</button>
        <div class="controls-hint">1–5 play · Tab target<br>Enter end turn · Esc cancel</div>
      </div>
    </div>
    ${game.banner ? `<div class="banner">${esc(game.banner)}</div>` : ""}
  </div>`;
}

function mapScreen() {
  const reachable = new Set(reachableFrom(game.map, game.position));
  let lines = "";
  for (const node of Object.values(game.map.nodes)) {
    for (const nextId of node.next) {
      const target = game.map.nodes[nextId];
      const walked = game.visited.includes(node.id) && game.visited.includes(nextId);
      const open = node.id === game.position && reachable.has(nextId);
      lines += `<line x1="${node.x}" y1="${node.y}" x2="${target.x}" y2="${target.y}"
        class="map-edge ${walked ? "walked" : ""} ${open ? "open" : ""}"/>`;
    }
  }
  const nodes = Object.values(game.map.nodes).map((node) => {
    const meta = NODE_TYPES[node.type];
    const cls = ["map-node", `node-${node.type}`];
    if (node.id === game.position) cls.push("here");
    else if (game.visited.includes(node.id)) cls.push("visited");
    else if (reachable.has(node.id)) cls.push("reachable");
    else cls.push("locked");
    const canClick = reachable.has(node.id);
    return `<button type="button" class="${cls.join(" ")}"
        style="left:${node.x}px; top:${node.y}px"
        ${canClick ? `data-action="node" data-index="${node.id}"` : "disabled"}
        title="${meta.label} — ${meta.blurb}">
      <span class="map-node-icon">${meta.icon}</span>
      <span class="map-node-label">${meta.label}</span>
    </button>`;
  }).join("");
  const heading = game.position
    ? "Choose the next room up the stair"
    : "The tide is in. Choose your first room.";
  return `<div class="screen map-screen">
    ${topBar()}
    <div class="map-heading">
      <h2>${heading}</h2>
      <div class="map-legend">
        ${Object.values(NODE_TYPES).map((m) => `<span>${m.icon} ${m.label}</span>`).join("")}
      </div>
    </div>
    <div class="map-board">
      <svg class="map-lines" viewBox="0 0 1180 540" preserveAspectRatio="none">${lines}</svg>
      ${nodes}
      <div class="map-you" title="You are here">♨</div>
    </div>
    <div class="map-foot">Every road ends at the lamp room. Beat the Drowned Keeper to relight it.
      Deck: ${game.deck.length} cards · Relics: ${game.relics.length}</div>
  </div>`;
}

function rewardScreen() {
  const r = game.reward;
  const cards = r.choices.map((card, i) =>
    cardHtml(card, { action: "reward-card", index: i, big: true })).join("");
  return `<div class="screen panel-screen">
    ${topBar()}
    <div class="panel reward-panel">
      <h2>⚔ Victory on floor ${game.floor}</h2>
      <p class="panel-sub">You gather <strong class="gold-text">◉ ${r.gold} gold</strong>
        ${r.relic ? `and claim the <strong>${relicDef(r.relic).icon} ${esc(relicDef(r.relic).name)}</strong> — ${esc(relicDef(r.relic).text)}` : ""}
        ${r.healed ? `· Wax Seal mends ${r.healed} HP` : ""}</p>
      <h3>Choose a card for your deck</h3>
      <div class="choice-row">${cards}</div>
      <button type="button" class="ghost-btn" data-action="reward-skip">Skip — keep the deck lean</button>
    </div>
  </div>`;
}

function deckGrid(action, filter) {
  const cards = game.deck.map((card, i) => {
    if (filter && !filter(card)) return "";
    return cardHtml(card, { action, index: i });
  }).join("");
  return `<div class="deck-grid">${cards}</div>`;
}

function restScreen() {
  const heal = Math.round(game.maxHp * 0.35);
  if (game.restMode === "upgrade") {
    return `<div class="screen panel-screen">${topBar()}
      <div class="panel wide-panel">
        <h2>♨ Stoke a sigil</h2>
        <p class="panel-sub">Choose a card to upgrade permanently.</p>
        ${deckGrid("rest-upgrade", (card) => !card.up)}
        <button type="button" class="ghost-btn" data-action="rest-back">Back</button>
      </div></div>`;
  }
  return `<div class="screen panel-screen">${topBar()}
    <div class="panel">
      <h2>♨ A hearth on the stair</h2>
      <p class="panel-sub">Dry your coat by the fire, or work the bellows on a sigil.</p>
      <div class="big-choices">
        <button type="button" class="big-choice" data-action="rest-heal">
          <span class="big-choice-icon">✚</span>
          <strong>Rest</strong><span>Heal ${heal} HP (now ${game.hp}/${game.maxHp})</span>
        </button>
        <button type="button" class="big-choice" data-action="rest-choose-upgrade">
          <span class="big-choice-icon">⬆</span>
          <strong>Upgrade</strong><span>Improve one card in your deck</span>
        </button>
      </div>
    </div></div>`;
}

function shopScreen() {
  const shop = game.shop;
  if (shop.removing) {
    return `<div class="screen panel-screen">${topBar()}
      <div class="panel wide-panel">
        <h2>◉ Thin the deck</h2>
        <p class="panel-sub">The chandler burns one card for ◉ ${shop.removePrice} gold. Choose it.</p>
        ${deckGrid("shop-remove")}
        <button type="button" class="ghost-btn" data-action="shop-back">Back</button>
      </div></div>`;
  }
  const cards = shop.cards.map((item, i) => item.sold
    ? `<div class="sold-slot">Sold</div>`
    : cardHtml(item.card, {
        action: "shop-card", index: i, big: true,
        price: item.price, affordable: game.gold >= item.price,
      })).join("");
  const relic = shop.relic && !shop.relic.sold
    ? `<button type="button" class="shop-relic" data-action="shop-relic">
         <span class="shop-relic-icon">${relicDef(shop.relic.id).icon}</span>
         <strong>${esc(relicDef(shop.relic.id).name)}</strong>
         <span>${esc(relicDef(shop.relic.id).text)}</span>
         <span class="card-price ${game.gold >= shop.relic.price ? "" : "cant"}">◉ ${shop.relic.price} gold</span>
       </button>`
    : `<div class="sold-slot">Relic sold</div>`;
  return `<div class="screen panel-screen">${topBar()}
    <div class="panel wide-panel">
      <h2>◉ The Chandler's Nook</h2>
      <p class="panel-sub">“Sigils, salt and lamp oil, keeper. Mind the tide.” You carry ◉ ${game.gold} gold.</p>
      <div class="choice-row">${cards}${relic}</div>
      <div class="panel-actions">
        <button type="button" class="ghost-btn" data-action="shop-choose-remove"
          ${game.gold >= shop.removePrice ? "" : "disabled"}>
          Burn a card from my deck — ◉ ${shop.removePrice}</button>
        <button type="button" class="primary-btn" data-action="leave">Climb on ↑</button>
      </div>
    </div></div>`;
}

function treasureScreen() {
  const t = game.treasure;
  const relic = t.relic ? relicDef(t.relic) : null;
  return `<div class="screen panel-screen">${topBar()}
    <div class="panel">
      <h2>◆ A drowned strongbox</h2>
      <p class="panel-sub">Inside, wrapped in oilcloth: <strong class="gold-text">◉ ${t.gold} gold</strong>
        ${relic ? `and the <strong>${relic.icon} ${esc(relic.name)}</strong>.` : "."}</p>
      ${relic ? `<div class="treasure-relic"><span>${relic.icon}</span><p>${esc(relic.text)}</p></div>` : ""}
      <button type="button" class="primary-btn" data-action="leave">Take it and climb ↑</button>
    </div></div>`;
}

function endScreen(victory) {
  const s = game.stats;
  const rows = [
    ["Floors climbed", `${game.floor} / ${game.map.floors}`],
    ["Battles won", s.battles],
    ["Elites felled", s.elites],
    ["Cards in deck", game.deck.length],
    ["Cards played", s.cardsPlayed],
    ["Damage dealt", s.damageDealt],
    ["Gold gathered", s.goldEarned],
    ["Relics carried", game.relics.length],
    ["Seed", game.seed],
  ].map(([label, value]) => `<div class="stat-row"><span>${label}</span><strong>${esc(value)}</strong></div>`).join("");
  return `<div class="screen end-screen ${victory ? "won" : "lost"}">
    <div class="end-art">${lighthouseArt()}</div>
    <div class="end-panel">
      <h1>${victory ? "☀ The lamp is lit" : "🌊 The tide takes you"}</h1>
      <p>${victory
        ? "The Drowned Keeper dissolves into foam. Above the drowned town, the light turns again — and every ship finds its way home."
        : "Your lantern gutters on the stair. The spirits keep the light a little longer… but sigils can always be redrawn."}</p>
      <div class="stat-grid">${rows}</div>
      <div class="panel-actions">
        <button type="button" class="primary-btn" data-action="new-run">↻ New Run</button>
        <button type="button" class="ghost-btn" data-action="same-seed">Retry seed ${esc(game.seed)}</button>
      </div>
    </div>
  </div>`;
}

function titleScreen() {
  const features = [
    ["🂠", "Build the deck", "24 sigil cards — Ember, Cracked, Weakened, Strength — that combine into plans."],
    ["⚔", "Read the intent", "Every spirit shows its next move. Block the blow, or race it down first."],
    ["♜", "Climb the map", "Branching rooms: battles, elites, hearths, shops, treasure — and the Keeper at the lamp."],
  ].map(([icon, title, text]) => `<div class="feature"><span>${icon}</span><strong>${title}</strong><p>${text}</p></div>`).join("");
  return `<div class="screen title-screen">
    <div class="title-copy">
      <div class="title-kicker">A ROGUELIKE DECKBUILDER</div>
      <h1>Cinder<br>Sigils</h1>
      <p class="title-sub">You are the ember-alchemist. The lighthouse drowned, its keeper
        with it, and the tide-spirits hold every stair. Climb nine floors with a deck of
        burning sigils and relight the lamp.</p>
      <div class="seed-row">
        <label for="seed-input">Seed</label>
        <input id="seed-input" type="text" value="${esc(game.seed)}" maxlength="32" spellcheck="false">
        <button type="button" class="primary-btn big" data-action="start">♨ Start the Climb</button>
      </div>
      <div class="feature-row">${features}</div>
      <p class="controls-line">Mouse: click a card, then a foe · Keys: 1–5 play, Tab target,
        Enter end turn, Esc cancel, M mute</p>
    </div>
    <div class="title-art">${lighthouseArt()}</div>
  </div>`;
}

function deckOverlay() {
  if (!game.showDeck) return "";
  return `<div class="overlay" data-action="close-deck">
    <div class="overlay-panel">
      <h2>🂠 Your deck (${game.deck.length} cards)</h2>
      ${deckGrid(null)}
      <button type="button" class="primary-btn" data-action="close-deck">Close</button>
    </div>
  </div>`;
}

export function renderApp() {
  let html;
  switch (game.screen) {
    case "map": html = mapScreen(); break;
    case "combat": html = combatScreen(); break;
    case "reward": html = rewardScreen(); break;
    case "rest": html = restScreen(); break;
    case "shop": html = shopScreen(); break;
    case "treasure": html = treasureScreen(); break;
    case "victory": html = endScreen(true); break;
    case "defeat": html = endScreen(false); break;
    default: html = titleScreen();
  }
  return html + deckOverlay();
}

export function cardName(card) {
  return CARD_DEFS[card.id].name + (card.up ? "+" : "");
}
