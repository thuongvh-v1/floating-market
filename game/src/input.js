// Input: mouse and keyboard. Hovering a hotspot shows its name and a
// pointer cursor; clicking runs the hotspot's action. Keys pick inventory
// items, go back, toggle hints and mute. The custom cursor is the hotspot
// halo plus a label, so the player always knows what answers back.
//
// Hit testing is done by geometry, not by DOM order: where two hotspot
// shapes overlap, the one with the higher priority wins (characters
// first, then tools, then scenery), so a click on grandma never lands
// on the fruit behind her.

import { state, ITEMS } from './state.js';
import { currentHotspots } from './scenes.js';
import { advanceDialogue, hideDialogue, isTalking } from './dialogue.js';
import { renderInventory } from './inventory.js';
import { hintsEnabled, setHints, goScene, renderAll } from './render.js';
import { sfx, toggleMute } from './audio.js';

function hotspotAt(stage, clientX, clientY) {
  const rect = stage.getBoundingClientRect();
  const x = clientX - rect.left;
  const y = clientY - rect.top;
  const hits = currentHotspots().filter((h) => {
    const s = h.shape;
    return x >= s.x && x < s.x + s.w && y >= s.y && y < s.y + s.h;
  });
  hits.sort((a, b) => (b.priority || 0) - (a.priority || 0));
  return hits[0] || null;
}

export function wireInput() {
  const stage = document.getElementById('stage');
  const tooltip = document.getElementById('tooltip');

  stage.addEventListener('mousemove', (e) => {
    const h = hotspotAt(stage, e.clientX, e.clientY);
    if (h) {
      tooltip.textContent = h.label + (state.selected ? ` — dùng ${ITEMS[state.selected].name}` : '');
      tooltip.hidden = false;
      const rect = stage.getBoundingClientRect();
      tooltip.style.left = `${e.clientX - rect.left}px`;
      tooltip.style.top = `${e.clientY - rect.top}px`;
      stage.style.cursor = 'pointer';
      return;
    }
    tooltip.hidden = true;
    stage.style.cursor = 'default';
  });

  stage.addEventListener('mouseleave', () => {
    tooltip.hidden = true;
  });

  stage.addEventListener('click', (e) => {
    if (isTalking()) {
      advanceDialogue();
      return;
    }
    const h = hotspotAt(stage, e.clientX, e.clientY);
    if (h) h.onClick();
  });

  document.getElementById('dialogue').addEventListener('click', () => {
    advanceDialogue();
  });

  document.getElementById('mute-btn').addEventListener('click', () => {
    toggleMute();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key >= '1' && e.key <= '5') {
      const id = state.inventory[Number(e.key) - 1];
      if (id) {
        state.selected = state.selected === id ? null : id;
        sfx('pick');
        renderInventory();
      }
      return;
    }
    if (e.key === 'Escape') {
      if (isTalking()) {
        hideDialogue();
        return;
      }
      if (state.scene !== 'market') goScene('market');
      return;
    }
    if (e.key === 'h' || e.key === 'H') {
      setHints(!hintsEnabled());
      return;
    }
    if (e.key === 'm' || e.key === 'M') {
      toggleMute();
    }
  });
}
