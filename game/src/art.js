// Original inline-SVG art: the ember-alchemist, the tide-spirits, and the
// drowned lighthouse itself. No image files anywhere in the game.

function eyes(x1, x2, y, r = 5) {
  return `<circle cx="${x1}" cy="${y}" r="${r}" fill="#ffd98a"/>
          <circle cx="${x2}" cy="${y}" r="${r}" fill="#ffd98a"/>
          <circle cx="${x1}" cy="${y}" r="${r * 2.1}" fill="#ffb84d" opacity="0.25"/>
          <circle cx="${x2}" cy="${y}" r="${r * 2.1}" fill="#ffb84d" opacity="0.25"/>`;
}

const BODIES = {
  wisp: (c) => `
    <path d="M100 8 C128 44 146 66 146 98 a46 44 0 1 1 -92 0 C54 66 74 42 100 8Z" fill="${c}"/>
    <path d="M100 34 C116 58 126 74 126 96 a26 26 0 1 1 -52 0 C74 74 86 56 100 34Z" fill="#ffffff" opacity="0.22"/>
    ${eyes(84, 116, 96)}`,
  husk: (c) => `
    <path d="M58 160 C50 104 62 60 84 30 C92 66 88 96 96 128 C104 92 104 58 118 26 C138 62 146 108 140 160 Z" fill="${c}"/>
    <path d="M70 160 C66 116 74 84 88 58 M126 160 C130 118 124 82 112 54" stroke="#0b2e22" stroke-width="5" fill="none" opacity="0.5"/>
    <ellipse cx="100" cy="96" rx="26" ry="32" fill="#07181f" opacity="0.55"/>
    ${eyes(90, 110, 90, 4)}`,
  gull: (c) => `
    <path d="M14 66 C52 30 84 34 100 58 C116 34 148 30 186 66 C150 62 128 72 116 88 L128 148 L104 118 L96 118 L72 148 L84 88 C72 72 50 62 14 66Z" fill="${c}"/>
    <circle cx="100" cy="66" r="17" fill="#e8f4f8"/>
    <path d="M112 66 L136 74 L112 80Z" fill="#f2a541"/>
    ${eyes(94, 106, 62, 3.5)}`,
  eel: (c) => `
    <path d="M34 150 C30 96 70 118 76 78 C80 50 62 40 84 22 C104 6 132 18 134 44 C136 70 112 74 116 102 C119 126 140 132 150 150 L128 150 C120 130 98 124 94 100 C90 76 112 66 108 46 C105 32 88 34 92 52 C96 70 74 78 70 104 C66 128 58 138 58 150Z" fill="${c}"/>
    <circle cx="118" cy="30" r="10" fill="#ffe9a8"/>
    <circle cx="118" cy="30" r="19" fill="#ffb84d" opacity="0.3"/>
    ${eyes(96, 112, 44, 3.5)}`,
  knight: (c) => `
    <path d="M100 14 L138 34 L138 92 C138 128 120 148 100 160 C80 148 62 128 62 92 L62 34Z" fill="${c}"/>
    <path d="M100 26 L126 40 L126 90 C126 118 114 134 100 144 C86 134 74 118 74 90 L74 40Z" fill="#0a2233" opacity="0.45"/>
    <rect x="78" y="66" width="44" height="9" rx="4" fill="#07181f"/>
    ${eyes(90, 110, 70, 4)}
    <circle cx="72" cy="118" r="8" fill="#e8f4f8" opacity="0.7"/><circle cx="128" cy="118" r="8" fill="#e8f4f8" opacity="0.7"/>
    <circle cx="100" cy="130" r="7" fill="#e8f4f8" opacity="0.55"/>
    <path d="M100 14 L100 44" stroke="#ffd98a" stroke-width="5"/>`,
  cantor: (c) => `
    <path d="M100 18 C126 18 140 42 140 74 L152 150 L48 150 L60 74 C60 42 74 18 100 18Z" fill="${c}"/>
    <ellipse cx="100" cy="72" rx="24" ry="30" fill="#0a1420" opacity="0.7"/>
    ${eyes(91, 109, 66, 4)}
    <ellipse cx="100" cy="94" rx="8" ry="12" fill="#ffd98a" opacity="0.85"/>
    <path d="M62 150 q10 -14 19 0 q10 -14 19 0 q10 -14 19 0 q10 -14 19 0 q7 -10 14 0" fill="#0a1420" opacity="0.5"/>`,
  brute: (c) => `
    <path d="M52 58 a48 42 0 0 1 96 0 L140 150 L60 150Z" fill="${c}"/>
    <circle cx="100" cy="34" r="13" fill="none" stroke="#cfd8dc" stroke-width="7"/>
    <path d="M100 44 L100 132 M58 104 C58 132 76 142 100 142 C124 142 142 132 142 104 M58 104 L44 118 M58 104 L72 116 M142 104 L156 118 M142 104 L128 116" stroke="#cfd8dc" stroke-width="8" fill="none" stroke-linecap="round"/>
    ${eyes(84, 116, 74, 5)}`,
  jelly: (c) => `
    <path d="M44 92 a56 52 0 0 1 112 0 C130 104 118 96 104 104 C90 96 70 104 44 92Z" fill="${c}" opacity="0.92"/>
    <path d="M60 100 q-8 26 2 44 M84 104 q-6 28 2 48 M108 104 q6 28 -2 48 M132 100 q8 26 -2 44" stroke="${c}" stroke-width="8" fill="none" stroke-linecap="round" opacity="0.75"/>
    <circle cx="78" cy="62" r="9" fill="#ffffff" opacity="0.35"/><circle cx="118" cy="48" r="6" fill="#ffffff" opacity="0.3"/>
    ${eyes(86, 114, 78, 4.5)}`,
  herald: (c) => `
    <path d="M66 160 C52 108 58 58 78 26 C92 58 90 104 96 160Z" fill="${c}"/>
    <path d="M134 160 C148 108 142 58 122 26 C108 58 110 104 104 160Z" fill="${c}" opacity="0.8"/>
    <circle cx="76" cy="44" r="17" fill="#0a2233"/><circle cx="124" cy="44" r="17" fill="#0a2233"/>
    ${eyes(69, 83, 44, 3.5)}${eyes(117, 131, 44, 3.5)}
    <path d="M40 160 q30 -18 60 0 q30 -18 60 0" stroke="#ffd98a" stroke-width="4" fill="none" opacity="0.7"/>`,
  keeper: (c) => `
    <path d="M74 160 L84 62 L116 62 L126 160Z" fill="${c}"/>
    <path d="M74 160 L84 62 L100 62 L100 160Z" fill="#ffffff" opacity="0.14"/>
    <rect x="78" y="34" width="44" height="30" rx="4" fill="#122b3d"/>
    <rect x="86" y="40" width="28" height="18" rx="3" fill="#ffd98a"/>
    <circle cx="100" cy="49" r="6" fill="#fff3d6"/>
    <path d="M72 34 L100 12 L128 34Z" fill="#0a1c2b"/>
    <path d="M84 92 L44 122 M116 92 L156 122" stroke="${c}" stroke-width="13" stroke-linecap="round"/>
    <path d="M60 160 q40 -16 80 0" stroke="#ffd98a" stroke-width="4" fill="none" opacity="0.6"/>`,
};

export function enemyArt(art, hue) {
  const id = `g-${art}-${hue}`;
  const body = (BODIES[art] || BODIES.wisp)(`url(#${id})`);
  return `<svg viewBox="0 0 200 170" class="enemy-svg" aria-hidden="true">
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="hsl(${hue} 65% 58%)"/>
      <stop offset="1" stop-color="hsl(${hue} 70% 30%)"/>
    </linearGradient></defs>
    <ellipse cx="100" cy="160" rx="58" ry="8" fill="#000" opacity="0.35"/>
    ${body}
  </svg>`;
}

export function playerArt() {
  return `<svg viewBox="0 0 200 220" class="player-svg" aria-hidden="true">
    <defs>
      <linearGradient id="cloak" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#8a4b2a"/><stop offset="1" stop-color="#4a2413"/>
      </linearGradient>
      <radialGradient id="lampGlow" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stop-color="#ffe9a8" stop-opacity="0.95"/>
        <stop offset="0.45" stop-color="#ffb84d" stop-opacity="0.45"/>
        <stop offset="1" stop-color="#ffb84d" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <ellipse cx="100" cy="208" rx="56" ry="8" fill="#000" opacity="0.4"/>
    <circle cx="152" cy="128" r="52" fill="url(#lampGlow)"/>
    <path d="M100 26 C128 26 140 52 138 84 L150 204 L52 204 L62 84 C60 52 72 26 100 26Z" fill="url(#cloak)"/>
    <path d="M100 26 C118 26 130 44 132 70 C116 58 84 58 68 70 C70 44 82 26 100 26Z" fill="#5d3018"/>
    <ellipse cx="100" cy="72" rx="21" ry="25" fill="#e8b48c"/>
    <path d="M79 66 C84 48 116 48 121 66 C110 56 90 56 79 66Z" fill="#3a2415"/>
    <circle cx="92" cy="72" r="3" fill="#2b1a0e"/><circle cx="108" cy="72" r="3" fill="#2b1a0e"/>
    <path d="M93 86 q7 5 14 0" stroke="#8a5a3a" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M66 108 L100 122 L134 108 L138 128 L100 142 L62 128Z" fill="#c97b3f"/>
    <path d="M128 112 C142 112 148 120 150 132" stroke="#e8b48c" stroke-width="11" fill="none" stroke-linecap="round"/>
    <g>
      <rect x="140" y="126" width="26" height="34" rx="4" fill="#2b1a0e"/>
      <rect x="145" y="131" width="16" height="24" rx="3" fill="#ffd98a"/>
      <path d="M153 136 c5 6 5 10 0 15 c-5 -5 -5 -9 0 -15Z" fill="#ff8c3b"/>
      <path d="M144 126 a9 9 0 0 1 18 0" stroke="#2b1a0e" stroke-width="4" fill="none"/>
    </g>
    <path d="M70 150 q30 12 60 0" stroke="#ffd98a" stroke-width="3" fill="none" opacity="0.55"/>
    <circle cx="100" cy="132" r="6" fill="#ffb84d"/>
  </svg>`;
}

export function lighthouseArt() {
  return `<svg viewBox="0 0 520 560" class="lighthouse-svg" aria-hidden="true">
    <defs>
      <linearGradient id="tower" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#274b63"/><stop offset="0.5" stop-color="#3d6b8a"/><stop offset="1" stop-color="#1b3549"/>
      </linearGradient>
      <radialGradient id="beamGlow" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stop-color="#ffe9a8" stop-opacity="0.9"/>
        <stop offset="1" stop-color="#ffb84d" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <circle cx="260" cy="92" r="120" fill="url(#beamGlow)"/>
    <path d="M260 92 L520 30 L520 150Z" fill="#ffd98a" opacity="0.14"/>
    <path d="M260 92 L0 40 L0 160Z" fill="#ffd98a" opacity="0.10"/>
    <path d="M196 540 L224 150 L296 150 L324 540Z" fill="url(#tower)"/>
    <path d="M212 330 L308 330 L314 408 L206 408Z" fill="#c95f3b" opacity="0.85"/>
    <path d="M220 206 L300 206 L304 262 L216 262Z" fill="#c95f3b" opacity="0.85"/>
    <rect x="212" y="132" width="96" height="20" rx="4" fill="#122b3d"/>
    <rect x="228" y="78" width="64" height="56" rx="5" fill="#122b3d"/>
    <rect x="238" y="86" width="44" height="40" rx="4" fill="#ffd98a"/>
    <circle cx="260" cy="106" r="13" fill="#fff3d6"/>
    <path d="M218 78 L260 38 L302 78Z" fill="#0a1c2b"/>
    <rect x="248" y="452" width="24" height="40" rx="11" fill="#0a1c2b"/>
    <circle cx="260" cy="370" r="9" fill="#ffd98a" opacity="0.9"/>
    <circle cx="258" cy="292" r="8" fill="#ffd98a" opacity="0.75"/>
    <path d="M0 540 q65 -26 130 0 q65 26 130 0 q65 -26 130 0 q65 26 130 0 L520 560 L0 560Z" fill="#0e2a3d"/>
    <path d="M0 522 q65 -22 130 0 q65 22 130 0 q65 -22 130 0 q65 22 130 0" stroke="#4d93b8" stroke-width="4" fill="none" opacity="0.6"/>
  </svg>`;
}
