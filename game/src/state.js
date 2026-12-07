// Game state: flags, inventory and progress. One job only: hold the truth
// about where the player is in the story. Every other module reads it,
// nothing else mutates it except through the functions here.

export const ITEMS = {
  mangoes: { id: 'mangoes', name: 'Giỏ xoài', key: '1' },
  thermos: { id: 'thermos', name: 'Bình trà', key: '2' },
  fish: { id: 'fish', name: 'Cá khô', key: '3' },
  oil: { id: 'oil', name: 'Can dầu', key: '4' },
  plug: { id: 'plug', name: 'Bugi', key: '5' },
};

export function freshState() {
  return {
    scene: 'market',
    started: false,
    won: false,
    selected: null,
    flags: {
      askedGrandma: false,
      traded: false,
      foundFish: false,
      fedCat: false,
      gotPlug: false,
      oiled: false,
      plugged: false,
      engineTried: 0,
    },
    inventory: ['mangoes', 'thermos'],
    log: [],
  };
}

export const state = freshState();

export function resetState() {
  const fresh = freshState();
  for (const k of Object.keys(state)) state[k] = fresh[k];
}

export function hasItem(id) {
  return state.inventory.includes(id);
}

export function addItem(id) {
  if (!hasItem(id)) state.inventory.push(id);
}

export function removeItem(id) {
  state.inventory = state.inventory.filter((x) => x !== id);
  if (state.selected === id) state.selected = null;
}

export function setFlag(name, value = true) {
  state.flags[name] = value;
}

export function flag(name) {
  return !!state.flags[name];
}

// Progress step, 0..4: how far along the engine rescue the player is.
// The dialogue and the NPCs read this so they remember what happened.
export function progressStep() {
  if (state.flags.plugged && state.flags.oiled) return 4;
  if (state.flags.gotPlug) return 3;
  if (state.flags.traded) return 2;
  if (state.flags.askedGrandma) return 1;
  return 0;
}
