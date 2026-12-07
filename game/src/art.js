// Art: every picture in the game is drawn here as SVG, so the game ships
// no image files and loads nothing over the network. Each scene painter
// returns one SVG string in a 1280 by 800 viewBox, in a warm dawn palette.
// The pictures are composed for the top 545 pixels: the dialogue bar and
// the inventory strip cover the bottom of the stage, so every boat,
// character and hotspot sits above them.

function defs() {
  return `<defs>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#ff9e5e"/><stop offset=".45" stop-color="#ffc98a"/>
    <stop offset=".75" stop-color="#ffe3b3"/><stop offset="1" stop-color="#fff3d0"/>
  </linearGradient>
  <linearGradient id="river" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#3d9aa0"/><stop offset=".5" stop-color="#1f7a80"/>
    <stop offset="1" stop-color="#14555e"/>
  </linearGradient>
  <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#a06a35"/><stop offset="1" stop-color="#6e4419"/>
  </linearGradient>
  <radialGradient id="sunGlow" cx=".5" cy=".5" r=".5">
    <stop offset="0" stop-color="#fff6c9" stop-opacity=".95"/>
    <stop offset=".6" stop-color="#ffd76e" stop-opacity=".55"/>
    <stop offset="1" stop-color="#ffd76e" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="aoDai" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#f06292"/><stop offset="1" stop-color="#c2185b"/>
  </linearGradient>
  </defs>`;
}

function skyAndRiver(sunX = 1010, sunY = 130, sunR = 64, horizon = 380) {
  return `
  <rect width="1280" height="${horizon}" fill="url(#sky)"/>
  <circle cx="${sunX}" cy="${sunY}" r="${sunR + 90}" fill="url(#sunGlow)"/>
  <circle cx="${sunX}" cy="${sunY}" r="${sunR}" fill="#fff3b0" stroke="#ffdf6b" stroke-width="4"/>
  <g fill="#fff" opacity=".85">
    <ellipse cx="260" cy="100" rx="90" ry="22"/><ellipse cx="330" cy="85" rx="70" ry="18"/>
    <ellipse cx="640" cy="70" rx="80" ry="18"/><ellipse cx="700" cy="56" rx="55" ry="14"/>
    <ellipse cx="150" cy="200" rx="70" ry="16"/>
  </g>
  <g fill="#2e6b34" opacity=".9">
    <path d="M0 ${horizon - 50} Q120 ${horizon - 80} 260 ${horizon - 58} T560 ${horizon - 62} T860 ${horizon - 54} T1280 ${horizon - 68} V${horizon} H0 Z"/>
  </g>
  <g fill="#245c2c" opacity=".95">
    <path d="M0 ${horizon - 28} Q200 ${horizon - 50} 420 ${horizon - 32} T900 ${horizon - 36} T1280 ${horizon - 30} V${horizon} H0 Z"/>
  </g>
  <rect y="${horizon}" width="1280" height="${800 - horizon}" fill="url(#river)"/>
  <g stroke="#ffe9a8" stroke-width="5" stroke-linecap="round" opacity=".5">
    <line x1="880" y1="${horizon + 40}" x2="1120" y2="${horizon + 40}"/>
    <line x1="920" y1="${horizon + 90}" x2="1080" y2="${horizon + 90}"/>
    <line x1="120" y1="${horizon + 80}" x2="330" y2="${horizon + 80}"/>
    <line x1="180" y1="${horizon + 140}" x2="380" y2="${horizon + 140}"/>
    <line x1="600" y1="${horizon + 180}" x2="820" y2="${horizon + 180}"/>
    <line x1="60" y1="${horizon + 210}" x2="260" y2="${horizon + 210}"/>
  </g>
  <g stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity=".28">
    <line x1="700" y1="${horizon + 60}" x2="900" y2="${horizon + 60}"/>
    <line x1="420" y1="${horizon + 120}" x2="620" y2="${horizon + 120}"/>
    <line x1="980" y1="${horizon + 160}" x2="1180" y2="${horizon + 160}"/>
    <line x1="300" y1="${horizon + 240}" x2="520" y2="${horizon + 240}"/>
  </g>`;
}

function boatHull(x, y, w, h) {
  return `
  <g>
    <path d="M${x} ${y} L${x + w} ${y} Q${x + w - 18} ${y + h} ${x + w - 60} ${y + h}
      L${x + 60} ${y + h} Q${x + 18} ${y + h} ${x} ${y} Z" fill="url(#wood)" stroke="#4e2f0e" stroke-width="4"/>
    <path d="M${x + 14} ${y + 16} L${x + w - 14} ${y + 16}" stroke="#4e2f0e" stroke-width="3" opacity=".6"/>
    <path d="M${x + 30} ${y + 34} L${x + w - 30} ${y + 34}" stroke="#4e2f0e" stroke-width="3" opacity=".45"/>
    <path d="M${x} ${y} L${x + w} ${y} L${x + w - 8} ${y + 10} L${x + 8} ${y + 10} Z" fill="#d8a45e"/>
  </g>`;
}

function fruitPile(x, y, s = 1) {
  const c = (cx, cy, r, fill) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="#00000022" stroke-width="1.5"/>`;
  return `<g>
    ${c(x, y, 26 * s, '#ff9f1c')}${c(x + 42 * s, y + 4 * s, 24 * s, '#ffb830')}
    ${c(x + 20 * s, y - 22 * s, 22 * s, '#ff8c1a')}${c(x + 58 * s, y - 18 * s, 20 * s, '#f77f00')}
    ${c(x + 88 * s, y + 2 * s, 18 * s, '#ff9f1c')}
    <g transform="translate(${x + 110 * s} ${y - 8 * s}) scale(${s})">
      <ellipse cx="0" cy="0" rx="14" ry="18" fill="#ffd23f"/>
      <path d="M-10 -12 q10 -16 20 0 q-10 6 -20 0" fill="#57a639"/>
      <path d="M-6 -16 q4 -10 8 -12 q0 10 -8 12" fill="#2e7d32"/>
    </g>
    <g transform="translate(${x - 24 * s} ${y - 2 * s}) scale(${s})">
      <circle cx="0" cy="0" r="15" fill="#e91e63"/>
      <path d="M-8 -8 q8 -12 16 0 q-8 -4 -16 0" fill="#4caf50"/>
      <circle cx="-5" cy="2" r="2" fill="#ad1457"/><circle cx="5" cy="-3" r="2" fill="#ad1457"/>
    </g>
  </g>`;
}

function mai(x, y, s = 1, wave = false) {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <ellipse cx="0" cy="118" rx="34" ry="8" fill="#00000033"/>
    <path d="M-16 118 L-13 62 Q-12 44 0 44 Q12 44 13 62 L16 118 Q0 126 -16 118 Z" fill="url(#aoDai)"/>
    <path d="M-13 62 Q-26 ${wave ? 30 : 52} -34 ${wave ? 26 : 44}" stroke="#f2c89b" stroke-width="9" stroke-linecap="round" fill="none"/>
    <path d="M13 62 Q28 48 38 34" stroke="#f2c89b" stroke-width="9" stroke-linecap="round" fill="none"/>
    <circle cx="0" cy="28" r="17" fill="#f2c89b"/>
    <path d="M-16 26 Q-14 10 0 8 Q14 10 16 26 Q10 4 0 4 Q-10 4 -16 26" fill="#3e2723"/>
    <circle cx="-6" cy="28" r="2.2" fill="#3e2723"/><circle cx="6" cy="28" r="2.2" fill="#3e2723"/>
    <path d="M-4 36 Q0 39 4 36" stroke="#b5651d" stroke-width="2" fill="none" stroke-linecap="round"/>
    <circle cx="-12" cy="34" r="3.5" fill="#f48fb1" opacity=".7"/><circle cx="12" cy="34" r="3.5" fill="#f48fb1" opacity=".7"/>
    <path d="M-46 -2 L0 -52 L46 -2 Q0 12 -46 -2 Z" fill="#e8c96a" stroke="#b8860b" stroke-width="3"/>
    <path d="M0 -52 L0 -2" stroke="#b8860b" stroke-width="2" opacity=".6"/>
    <path d="M-30 -18 L30 -18" stroke="#b8860b" stroke-width="2" opacity=".5"/>
  </g>`;
}

function grandma(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <ellipse cx="0" cy="86" rx="30" ry="7" fill="#00000033"/>
    <path d="M-15 86 L-12 34 Q-11 20 0 20 Q11 20 12 34 L15 86 Q0 92 -15 86 Z" fill="#7e57c2"/>
    <path d="M-12 40 Q-24 58 -30 52" stroke="#f2c89b" stroke-width="8" stroke-linecap="round" fill="none"/>
    <circle cx="0" cy="8" r="15" fill="#f2c89b"/>
    <circle cx="-5" cy="8" r="2" fill="#3e2723"/><circle cx="5" cy="8" r="2" fill="#3e2723"/>
    <path d="M-3 15 Q0 18 3 15" stroke="#b5651d" stroke-width="2" fill="none" stroke-linecap="round"/>
    <circle cx="-9" cy="13" r="3" fill="#f48fb1" opacity=".6"/><circle cx="9" cy="13" r="3" fill="#f48fb1" opacity=".6"/>
    <circle cx="0" cy="-10" r="8" fill="#cfd8dc"/>
    <path d="M-14 -2 Q0 -14 14 -2" stroke="#90a4ae" stroke-width="3" fill="none"/>
    <path d="M-30 52 q10 4 16 0" stroke="#6d4c41" stroke-width="3" fill="none"/>
  </g>`;
}

function vendor(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <ellipse cx="0" cy="122" rx="32" ry="8" fill="#00000033"/>
    <path d="M-15 122 L-12 64 Q-11 46 0 46 Q11 46 12 64 L15 122 Q0 128 -15 122 Z" fill="#2e7d32"/>
    <path d="M-12 64 Q-26 84 -34 76" stroke="#e8b98a" stroke-width="9" stroke-linecap="round" fill="none"/>
    <path d="M12 64 Q26 80 34 70" stroke="#e8b98a" stroke-width="9" stroke-linecap="round" fill="none"/>
    <circle cx="0" cy="30" r="16" fill="#e8b98a"/>
    <circle cx="-6" cy="30" r="2.2" fill="#3e2723"/><circle cx="6" cy="30" r="2.2" fill="#3e2723"/>
    <path d="M-4 38 Q0 41 4 38" stroke="#795548" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M-14 26 q14 -10 28 0 l-2 -6 q-12 -8 -24 0 z" fill="#37474f"/>
    <path d="M-42 0 L0 -46 L42 0 Q0 12 -42 0 Z" fill="#e8c96a" stroke="#b8860b" stroke-width="3"/>
  </g>`;
}

function cat(x, y, s = 1, awake = false) {
  if (awake) {
    return `<g transform="translate(${x} ${y}) scale(${s})">
      <ellipse cx="0" cy="26" rx="26" ry="7" fill="#00000030"/>
      <ellipse cx="0" cy="10" rx="20" ry="13" fill="#ff8c42"/>
      <circle cx="18" cy="-4" r="10" fill="#ff8c42"/>
      <path d="M12 -12 l3 -8 4 7 M20 -13 l3 -8 4 7" fill="#ff8c42" stroke="#d35400" stroke-width="1.5"/>
      <circle cx="15" cy="-5" r="1.8" fill="#3e2723"/><circle cx="21" cy="-5" r="1.8" fill="#3e2723"/>
      <path d="M-18 12 q-16 -4 -14 -18" stroke="#ff8c42" stroke-width="7" fill="none" stroke-linecap="round"/>
      <path d="M-8 18 l-4 8 M6 20 l2 8" stroke="#ff8c42" stroke-width="6" stroke-linecap="round"/>
    </g>`;
  }
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <ellipse cx="0" cy="16" rx="30" ry="9" fill="#00000030"/>
    <ellipse cx="0" cy="6" rx="26" ry="13" fill="#ff8c42"/>
    <circle cx="20" cy="0" r="11" fill="#ff8c42"/>
    <path d="M13 -9 l3 -8 4 7 M21 -10 l3 -8 4 7" fill="#ff8c42" stroke="#d35400" stroke-width="1.5"/>
    <path d="M15 -2 q3 2 6 0" stroke="#3e2723" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    <path d="M-24 8 q-14 -2 -12 -14" stroke="#ff8c42" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M-8 -4 q8 -4 14 2" stroke="#d35400" stroke-width="2" fill="none" opacity=".7"/>
  </g>`;
}

function engine(x, y, s = 1, running = false) {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <rect x="-46" y="-10" width="92" height="62" rx="10" fill="#607d8b" stroke="#37474f" stroke-width="4"/>
    <rect x="-46" y="-10" width="92" height="18" rx="9" fill="#78909c"/>
    <circle cx="-20" cy="20" r="12" fill="#455a64" stroke="#263238" stroke-width="3"/>
    <circle cx="-20" cy="20" r="5" fill="#90a4ae"/>
    <rect x="8" y="4" width="26" height="16" rx="4" fill="#ff7043" stroke="#bf360c" stroke-width="2"/>
    <path d="M34 12 q22 2 20 16" stroke="#37474f" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M-8 -10 v-14 M-8 -24 h14" stroke="#37474f" stroke-width="5" fill="none" stroke-linecap="round"/>
    <circle cx="8" cy="-24" r="7" fill="#ffd75e" stroke="#b8860b" stroke-width="2"/>
    ${running ? `<g opacity=".8">
      <circle cx="58" cy="-6" r="9" fill="#eceff1"/><circle cx="72" cy="-22" r="13" fill="#eceff1" opacity=".8"/>
      <circle cx="88" cy="-40" r="17" fill="#eceff1" opacity=".6"/>
    </g>` : ''}
  </g>`;
}

function lotus(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <ellipse cx="0" cy="0" rx="26" ry="8" fill="#2e7d32"/>
    <ellipse cx="24" cy="4" rx="20" ry="7" fill="#388e3c"/>
    <path d="M0 -6 q-8 -22 0 -30 q8 8 0 30" fill="#f48fb1"/>
    <path d="M-8 -8 q-14 -14 -6 -26 q10 6 6 26" fill="#f06292"/>
    <path d="M8 -8 q14 -14 6 -26 q-10 6 -6 26" fill="#f06292"/>
    <circle cx="0" cy="-14" r="4" fill="#ffd75e"/>
  </g>`;
}

function backButton() {
  return `<g transform="translate(30 70)">
    <rect width="190" height="52" rx="12" fill="#123038" stroke="#ffd75e" stroke-width="3" opacity=".94"/>
    <text x="95" y="34" text-anchor="middle" font-size="22" font-weight="700" fill="#ffd75e" font-family="Segoe UI, sans-serif">◀ Về thuyền</text>
  </g>`;
}

// The market at dawn: the main scene. Flags change the picture: the cat
// moves when fed, the engine smokes when it runs, the sun climbs on a win.
export function paintMarket(st) {
  const fed = st.flags.fedCat;
  const running = st.won;
  const sunY = running ? 100 : 130;
  return `<svg viewBox="0 0 1280 800" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Chợ nổi Bình An lúc bình minh">
  ${defs()}
  ${skyAndRiver(1010, sunY, 64, 380)}
  ${boatHull(880, 400, 330, 85)}
  <g transform="translate(905 335)">${vendor(0, 0, 1.0)}</g>
  ${fruitPile(950, 390, 0.8)}
  <g transform="translate(1120 355)">
    <rect x="-14" y="-34" width="5" height="52" fill="#6d4c41"/>
    <circle cx="-11" cy="-40" r="12" fill="#ff5252" opacity=".9"/>
    <circle cx="-11" cy="-40" r="7" fill="#ff8a65"/>
    <rect x="8" y="-34" width="5" height="52" fill="#6d4c41"/>
    <circle cx="11" cy="-40" r="12" fill="#ffb300" opacity=".9"/>
    <circle cx="11" cy="-40" r="7" fill="#ffe082"/>
  </g>
  ${boatHull(120, 420, 660, 90)}
  ${fruitPile(210, 415, 1.0)}
  ${fruitPile(430, 420, 0.85)}
  <g transform="translate(620 385)">${engine(0, 0, 1.15, running)}</g>
  <g transform="translate(300 360)">${grandma(0, 0, 1.15)}</g>
  <g transform="translate(520 290)">${mai(0, 0, 1.25, !st.won)}</g>
  <g transform="translate(185 440)">
    <rect x="-34" y="-14" width="68" height="40" rx="6" fill="#eceff1" stroke="#78909c" stroke-width="3"/>
    <rect x="-34" y="-14" width="68" height="12" rx="6" fill="#4fc3f7"/>
    <rect x="-10" y="-26" width="20" height="14" rx="3" fill="#90a4ae"/>
  </g>
  <g transform="translate(560 450)">
    <rect x="-40" y="-16" width="80" height="34" rx="5" fill="#8d6e63" stroke="#5d4037" stroke-width="3"/>
    <rect x="-40" y="-16" width="80" height="10" rx="5" fill="#a1887f"/>
    <rect x="-6" y="-24" width="12" height="10" rx="2" fill="#ffd75e"/>
  </g>
  ${fed
    ? `<g transform="translate(700 480)">${cat(0, 0, 0.9, true)}</g>`
    : `<g transform="translate(560 425)">${cat(0, 0, 0.95, false)}</g>`}
  ${lotus(60, 535, 1.1)}
  ${lotus(1220, 530, 0.95)}
  </svg>`;
}

// The vendor's boat, close up: lanterns, crates and Mr. Loc.
export function paintVendor(st) {
  return `<svg viewBox="0 0 1280 800" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Thuyền của chú Lộc">
  ${defs()}
  ${skyAndRiver(300, 130, 58, 380)}
  ${backButton()}
  <g transform="translate(180 370)">
    <rect x="0" y="-120" width="6" height="130" fill="#6d4c41"/>
    <circle cx="3" cy="-132" r="15" fill="#ff5252"/><circle cx="3" cy="-132" r="8" fill="#ff8a65"/>
  </g>
  <g transform="translate(1100 360)">
    <rect x="0" y="-120" width="6" height="130" fill="#6d4c41"/>
    <circle cx="3" cy="-132" r="15" fill="#ffb300"/><circle cx="3" cy="-132" r="8" fill="#ffe082"/>
  </g>
  ${boatHull(90, 420, 1100, 120)}
  ${fruitPile(180, 410, 1.3)}
  ${fruitPile(900, 405, 1.2)}
  <g transform="translate(430 400)">
    <rect x="-70" y="-30" width="140" height="60" rx="8" fill="#a1887f" stroke="#6d4c41" stroke-width="4"/>
    <rect x="-70" y="-30" width="140" height="14" rx="7" fill="#bcaaa4"/>
    <circle cx="-40" cy="0" r="14" fill="#ff9f1c"/><circle cx="0" cy="4" r="13" fill="#ffd23f"/>
    <circle cx="40" cy="0" r="14" fill="#e91e63"/>
  </g>
  <g transform="translate(700 400)">
    <rect x="-30" y="-24" width="60" height="48" rx="6" fill="#37474f" stroke="#263238" stroke-width="3"/>
    <rect x="-30" y="-24" width="60" height="12" rx="6" fill="#546e7a"/>
    <rect x="-18" y="-6" width="36" height="16" rx="3" fill="#ffb830"/>
    <path d="M0 -24 v-14" stroke="#37474f" stroke-width="5" stroke-linecap="round"/>
  </g>
  <g transform="translate(560 290)">${vendor(0, 0, 1.5)}</g>
  ${lotus(120, 540, 1.1)}
  ${lotus(1180, 535, 1)}
  </svg>`;
}

// The engine, close up: oil cap, spark plug socket and pull cord.
export function paintEngine(st) {
  const oiled = st.flags.oiled;
  const plugged = st.flags.plugged;
  return `<svg viewBox="0 0 1280 800" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Máy nổ nhìn gần">
  ${defs()}
  <rect width="1280" height="800" fill="#3d6b5e"/>
  ${backButton()}
  <rect y="470" width="1280" height="330" fill="url(#wood)"/>
  <path d="M0 470 H1280" stroke="#4e2f0e" stroke-width="6"/>
  <g stroke="#4e2f0e" stroke-width="3" opacity=".5">
    <line x1="0" y1="560" x2="1280" y2="560"/><line x1="0" y1="660" x2="1280" y2="660"/>
    <line x1="0" y1="750" x2="1280" y2="750"/>
  </g>
  <g transform="translate(640 310) scale(3.4)">
    <rect x="-46" y="-10" width="92" height="62" rx="10" fill="#607d8b" stroke="#37474f" stroke-width="4"/>
    <rect x="-46" y="-10" width="92" height="18" rx="9" fill="#78909c"/>
    <circle cx="-20" cy="20" r="12" fill="#455a64" stroke="#263238" stroke-width="3"/>
    <circle cx="-20" cy="20" r="5" fill="${oiled ? '#ffb830' : '#90a4ae'}"/>
    <rect x="8" y="4" width="26" height="16" rx="4" fill="#ff7043" stroke="#bf360c" stroke-width="2"/>
    <path d="M34 12 q22 2 20 16" stroke="#37474f" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M-8 -10 v-14 M-8 -24 h14" stroke="#37474f" stroke-width="5" fill="none" stroke-linecap="round"/>
    <circle cx="8" cy="-24" r="7" fill="#ffd75e" stroke="#b8860b" stroke-width="2"/>
    ${plugged ? `<g transform="translate(20 -30)">
      <path d="M-6 0 h12 v10 h-12 z" fill="#b0bec5"/>
      <path d="M-4 10 l-2 12 h12 l-2 -12" fill="#78909c"/>
    </g>` : `<g transform="translate(20 -30)" opacity=".45">
      <circle cx="0" cy="4" r="9" fill="none" stroke="#eceff1" stroke-width="3" stroke-dasharray="5 4"/>
    </g>`}
    ${st.won ? `<g opacity=".85">
      <circle cx="58" cy="-6" r="9" fill="#eceff1"/><circle cx="74" cy="-24" r="13" fill="#eceff1" opacity=".8"/>
      <circle cx="90" cy="-44" r="17" fill="#eceff1" opacity=".6"/>
    </g>` : ''}
  </g>
  <g transform="translate(150 530)">
    <rect x="-40" y="-16" width="80" height="34" rx="5" fill="#8d6e63" stroke="#5d4037" stroke-width="3"/>
    <rect x="-40" y="-16" width="80" height="10" rx="5" fill="#a1887f"/>
    <rect x="-6" y="-24" width="12" height="10" rx="2" fill="#ffd75e"/>
  </g>
  <g transform="translate(1080 525)">${cat(0, 0, 1.2, st.flags.fedCat)}</g>
  <g transform="translate(950 600)">
    <path d="M-14 10 L14 -10 M-8 -12 a10 10 0 1 0 14 14" stroke="#90a4ae" stroke-width="7" fill="none" stroke-linecap="round"/>
  </g>
  <text x="640" y="90" text-anchor="middle" font-size="34" font-weight="800" fill="#ffe9a8" font-family="Segoe UI, sans-serif">MÁY NỔ NHÀ BÀ NGOẠI</text>
  <text x="640" y="130" text-anchor="middle" font-size="19" fill="#d8f0e8" font-family="Segoe UI, sans-serif">${oiled && plugged ? 'Dầu đủ, bugi đủ — giật dây thôi!' : oiled ? 'Đã có dầu. Còn thiếu bugi.' : plugged ? 'Đã gắn bugi. Còn thiếu dầu.' : 'Khô queo: cần dầu nhớt và một cái bugi.'}</text>
  </svg>`;
}
