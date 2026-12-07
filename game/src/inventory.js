// Inventory: the strip at the bottom of the screen. It shows what Mai
// carries, lets her pick one item, and decides what happens when an item
// is used on a hotspot. Wrong uses get a joke, not a dead end.

import { state, ITEMS, hasItem, addItem, removeItem, setFlag, flag } from './state.js';
import { say } from './dialogue.js';
import { sfx } from './audio.js';

const ICONS = {
  mangoes: `<svg viewBox="0 0 48 48"><path d="M10 30 q14 -14 28 0 l-4 10 h-20 z" fill="#b5762a"/><circle cx="18" cy="24" r="7" fill="#ff9f1c"/><circle cx="28" cy="22" r="7" fill="#ffb830"/><circle cx="23" cy="28" r="6" fill="#ff8c1a"/><path d="M24 16 q2 -6 6 -7" stroke="#3e7d32" stroke-width="2.5" fill="none"/><ellipse cx="29" cy="11" rx="5" ry="3" fill="#66bb44" transform="rotate(-25 29 11)"/></svg>`,
  thermos: `<svg viewBox="0 0 48 48"><rect x="15" y="10" width="18" height="30" rx="8" fill="#c62828"/><rect x="15" y="10" width="18" height="8" rx="4" fill="#8e0000"/><rect x="20" y="6" width="8" height="6" rx="2" fill="#5d4037"/><path d="M33 16 q8 2 6 9 q-2 6 -7 5" stroke="#c62828" stroke-width="4" fill="none"/><path d="M22 22 q3 -3 4 0 M22 30 q3 -3 4 0" stroke="#ffccbc" stroke-width="2" fill="none"/></svg>`,
  fish: `<svg viewBox="0 0 48 48"><path d="M6 24 q12 -11 24 -2 l8 -4 -3 6 3 6 -8 -4 q-12 9 -24 -2 z" fill="#d8a05a"/><circle cx="16" cy="22" r="2.4" fill="#3e2723"/><path d="M22 16 l4 8 M26 15 l4 9" stroke="#a67c52" stroke-width="2"/></svg>`,
  oil: `<svg viewBox="0 0 48 48"><path d="M14 18 h18 v18 a4 4 0 0 1 -4 4 h-10 a4 4 0 0 1 -4 -4 z" fill="#37474f"/><path d="M20 18 v-8 h6 v8" fill="#546e7a"/><rect x="18" y="8" width="10" height="4" rx="2" fill="#263238"/><rect x="18" y="24" width="10" height="10" rx="2" fill="#ffb830"/><path d="M32 20 h6 v6 h-6 z" fill="#78909c"/></svg>`,
  plug: `<svg viewBox="0 0 48 48"><path d="M20 6 h8 v10 h-8 z" fill="#b0bec5"/><rect x="18" y="16" width="12" height="8" rx="2" fill="#eceff1" stroke="#90a4ae"/><path d="M22 24 l-3 12 h10 l-3 -12" fill="#78909c"/><path d="M21 36 h6 M22 40 h4" stroke="#546e7a" stroke-width="2.5"/></svg>`,
};

export function renderInventory() {
  const slots = document.getElementById('inv-slots');
  slots.innerHTML = '';
  const keys = ['1', '2', '3', '4', '5'];
  for (let i = 0; i < 5; i++) {
    const id = state.inventory[i];
    const slot = document.createElement('div');
    if (!id) {
      slot.className = 'slot empty';
      slot.innerHTML = '<span style="font-size:26px;color:#5b7a72">·</span>';
    } else {
      const item = ITEMS[id];
      slot.className = 'slot' + (state.selected === id ? ' selected' : '');
      slot.innerHTML = `<span class="slot-key">${keys[i]}</span>${ICONS[id]}<span class="slot-name">${item.name}</span>`;
      slot.title = item.name;
      slot.addEventListener('click', () => {
        state.selected = state.selected === id ? null : id;
        sfx('pick');
        renderInventory();
      });
    }
    slots.appendChild(slot);
  }
}

// Use the selected item on a hotspot. Returns true when the use did
// something, so the caller can decide whether to play a plain response.
export function useSelectedOn(target) {
  const id = state.selected;
  if (!id) return false;
  state.selected = null;
  renderInventory();

  if (target === 'engine') {
    if (id === 'oil' && !flag('oiled')) {
      setFlag('oiled');
      removeItem('oil');
      sfx('pour');
      say('Mai', ['Dầu nhớt đã vào máy. Nghe tiếng dầu chảy mới đã làm sao!']);
      return true;
    }
    if (id === 'plug' && !flag('plugged')) {
      setFlag('plugged');
      removeItem('plug');
      sfx('clink');
      say('Mai', ['Bugi vặn chặt rồi. Giờ chỉ còn giật dây nữa thôi!']);
      return true;
    }
  }
  if (target === 'cat' && id === 'fish' && !flag('fedCat')) {
    setFlag('fedCat');
    removeItem('fish');
    sfx('happy');
    say('Mướp', ['Meo meo! (Mướp ăn cá khô ngon lành rồi nhảy xuống phơi nắng. Hộp đồ nghề đã mở!)']);
    return true;
  }
  if (target === 'vendor' && id === 'mangoes' && !flag('traded')) {
    setFlag('traded');
    removeItem('mangoes');
    addItem('oil');
    sfx('trade');
    say('Chú Lộc', ['Xoài ngon lắm! Can dầu này của con đây. Nhớ châm đủ rồi hãy giật máy nhé.']);
    return true;
  }

  // Wrong combinations: a joke, never a dead end.
  const jokes = {
    thermos: 'Trà nóng không chạy được máy nổ đâu con.',
    fish: 'Cá khô không phải bugi đâu!',
    oil: 'Mèo không cần dầu nhớt đâu!',
    mangoes: 'Xoài để ăn với để đổi dầu, chứ không sửa được máy.',
    plug: 'Cái này phải gắn vào máy nổ, không phải chỗ này.',
  };
  sfx('nope');
  say('Mai', [jokes[id] || 'Chỗ này không dùng được món đó.']);
  return true;
}

export function itemIcon(id) {
  return ICONS[id] || '';
}

export function hasSelected() {
  return state.selected !== null;
}
