// Boot: start the game, wire the buttons, and honour ?shot= states for
// screenshots. The title screen waits for a click so the browser allows
// sound; a shot query skips straight into the game.

import { state, resetState } from './state.js';
import { wireInput } from './input.js';
import { renderAll, goScene } from './render.js';
import { ensureAudio, sfx } from './audio.js';
import { applyShot } from './shots.js';
import { hideDialogue } from './dialogue.js';

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = params.get('seed');

if (seed !== null) {
  // A fixed seed keeps screenshot runs deterministic. The game itself uses
  // no randomness for puzzles; this only documents the intent.
  Math.random = (() => {
    let s = Number(seed) * 2654435761 % 4294967296;
    return () => {
      s = (s * 1664525 + 1013904223) % 4294967296;
      return s / 4294967296;
    };
  })();
}

wireInput();
renderAll();

document.getElementById('start-btn').addEventListener('click', () => {
  ensureAudio();
  sfx('pick');
  state.started = true;
  document.getElementById('title-screen').hidden = true;
  goScene('market');
});

document.getElementById('again-btn').addEventListener('click', () => {
  resetState();
  hideDialogue();
  document.getElementById('win-screen').hidden = true;
  document.getElementById('title-screen').hidden = false;
  goScene('market');
});

// Screenshot mode: skip the title screen and set the requested state.
if (shot) {
  state.started = true;
  document.getElementById('title-screen').hidden = true;
  applyShot(shot);
  renderAll();
}

window.__game = { state };
