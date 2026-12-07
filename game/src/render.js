// Render: paints the current scene into the stage, draws the hotspot
// shapes and hint dots, and keeps the inventory strip in sync. It owns
// the DOM; the art module owns the pictures; scenes own the behaviour.

import { state } from './state.js';
import { paintMarket, paintVendor, paintEngine } from './art.js';
import { currentHotspots } from './scenes.js';
import { renderInventory } from './inventory.js';

const PAINTERS = { market: paintMarket, vendor: paintVendor, engine: paintEngine };

let hintsOn = true;

export function setHints(on) {
  hintsOn = on;
  renderAll();
}

export function hintsEnabled() {
  return hintsOn;
}

export function renderAll() {
  renderScene();
  renderInventory();
}

export function goScene(name) {
  state.scene = name;
  renderAll();
}

function renderScene() {
  const stage = document.getElementById('stage');
  const paint = PAINTERS[state.scene];
  stage.innerHTML = paint(state);
  const svg = stage.querySelector('svg');

  const layer = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  layer.setAttribute('id', 'hotspot-layer');
  svg.appendChild(layer);

  for (const h of currentHotspots()) {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('class', 'hotspot');
    g.dataset.id = h.id;
    const { x, y, w, h: hh } = h.shape;
    const hit = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    hit.setAttribute('class', 'hit');
    hit.setAttribute('x', x);
    hit.setAttribute('y', y);
    hit.setAttribute('width', w);
    hit.setAttribute('height', hh);
    g.appendChild(hit);
    const halo = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    halo.setAttribute('class', 'halo');
    halo.setAttribute('x', x + 4);
    halo.setAttribute('y', y + 4);
    halo.setAttribute('width', w - 8);
    halo.setAttribute('height', hh - 8);
    halo.setAttribute('rx', '12');
    g.appendChild(halo);
    // The back button explains itself; a pulsing dot on it only
    // covers its label.
    if (hintsOn && h.id !== 'back') {
      const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      dot.setAttribute('class', 'hint-dot');
      dot.setAttribute('cx', h.hint.x);
      dot.setAttribute('cy', h.hint.y);
      dot.setAttribute('r', '8');
      g.appendChild(dot);
    }
    layer.appendChild(g);
  }
}
