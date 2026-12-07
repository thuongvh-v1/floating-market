// Scenes: what can be clicked in each view, and what each click does.
// A hotspot has a shape on the picture, a label, and an action. The
// render module draws the shapes; this module owns the behaviour.

import { state, hasItem, addItem, setFlag, flag } from './state.js';
import {
  say, grandmaLines, vendorLines, catLines, coolerLines,
  toolboxLines, engineLines, fruitLines,
} from './dialogue.js';
import { useSelectedOn } from './inventory.js';
import { sfx } from './audio.js';
import { goScene, renderAll } from './render.js';

function hotspot(id, label, shape, onClick, hint, priority = 2) {
  return { id, label, shape, onClick, hint: hint || { x: 0, y: 0 }, priority };
}

export const SCENES = {
  market: {
    paint: 'market',
    hotspots: () => [
      hotspot('grandma', 'Bà ngoại', { type: 'rect', x: 270, y: 335, w: 80, h: 125 }, () => {
        sfx('click');
        const lines = grandmaLines().map(([, t]) => t);
        setFlag('askedGrandma');
        say('Bà ngoại', lines);
      }, { x: 310, y: 350 }, 3),
      hotspot('engine', 'Máy nổ', { type: 'rect', x: 565, y: 375, w: 115, h: 85 }, () => {
        if (useSelectedOn('engine')) { renderAll(); return; }
        sfx('click');
        goScene('engine');
      }, { x: 620, y: 395 }, 2),
      hotspot('vendor', 'Thuyền chú Lộc', { type: 'rect', x: 880, y: 300, w: 330, h: 180 }, () => {
        sfx('click');
        goScene('vendor');
      }, { x: 1010, y: 320 }, 2),
      hotspot('cooler', 'Thùng đá', { type: 'rect', x: 145, y: 425, w: 90, h: 55 }, () => {
        sfx('click');
        if (!flag('foundFish')) {
          setFlag('foundFish');
          addItem('fish');
          sfx('pick');
          say('Mai', coolerLines().map(([, t]) => t));
        } else {
          say('Mai', coolerLines().map(([, t]) => t));
        }
        renderAll();
      }, { x: 190, y: 430 }, 2),
      hotspot('cat', 'Mướp (mèo)', { type: 'rect', x: flag('fedCat') ? 665 : 520, y: flag('fedCat') ? 460 : 410, w: flag('fedCat') ? 110 : 95, h: flag('fedCat') ? 55 : 45 }, () => {
        if (useSelectedOn('cat')) { renderAll(); return; }
        sfx('click');
        say('Mướp', catLines().map(([, t]) => t));
      }, { x: flag('fedCat') ? 720 : 567, y: flag('fedCat') ? 470 : 420 }, 3),
      hotspot('toolbox', 'Hộp đồ nghề', { type: 'rect', x: 515, y: 435, w: 95, h: 45 }, () => {
        sfx('click');
        if (flag('fedCat') && !flag('gotPlug')) {
          setFlag('gotPlug');
          addItem('plug');
          sfx('pick');
          say('Mai', toolboxLines().map(([, t]) => t));
        } else {
          say('Mai', toolboxLines().map(([, t]) => t));
        }
        renderAll();
      }, { x: 562, y: 440 }, 2),
      hotspot('fruit', 'Xoài và trái cây', { type: 'rect', x: 160, y: 390, w: 120, h: 50 }, () => {
        sfx('click');
        say('Mai', fruitLines().map(([, t]) => t));
      }, { x: 220, y: 405 }, 1),
    ],
  },

  vendor: {
    paint: 'vendor',
    hotspots: () => [
      hotspot('loc', 'Chú Lộc', { type: 'rect', x: 480, y: 210, w: 180, h: 250 }, () => {
        if (useSelectedOn('vendor')) { renderAll(); return; }
        sfx('click');
        say('Chú Lộc', vendorLines().map(([, t]) => t));
      }, { x: 560, y: 230 }, 3),
      hotspot('oilcrate', 'Can dầu của chú Lộc', { type: 'rect', x: 660, y: 360, w: 110, h: 80 }, () => {
        if (useSelectedOn('vendor')) { renderAll(); return; }
        sfx('click');
        if (flag('traded')) {
          say('Chú Lộc', ['Can dầu chú đưa con rồi mà. Về sửa máy đi, chợ sắp đông rồi!']);
        } else if (hasItem('mangoes')) {
          say('Chú Lộc', ['Muốn đổi dầu lấy xoài thì click vào chú rồi đưa giỏ xoài cho chú nhé!']);
        } else {
          say('Chú Lộc', ['Can dầu này đổi lấy một giỏ xoài ngon. Con còn xoài không?']);
        }
      }, { x: 715, y: 375 }),
      hotspot('back', '◀ Về thuyền nhà', { type: 'rect', x: 30, y: 70, w: 190, h: 52 }, () => {
        sfx('click');
        goScene('market');
      }, { x: 125, y: 82 }),
    ],
  },

  engine: {
    paint: 'engine',
    hotspots: () => [
      hotspot('oilcap', 'Nắp dầu', { type: 'rect', x: 525, y: 335, w: 95, h: 90 }, () => {
        if (useSelectedOn('engine')) { renderAll(); return; }
        sfx('click');
        say('Mai', flag('oiled') ? ['Dầu đã đầy rồi.'] : ['Nắp dầu đây. Có can dầu thì đổ vào nhé.']);
      }, { x: 572, y: 378 }),
      hotspot('plugslot', 'Ổ bugi', { type: 'rect', x: 665, y: 165, w: 90, h: 90 }, () => {
        if (useSelectedOn('engine')) { renderAll(); return; }
        sfx('click');
        say('Mai', flag('plugged') ? ['Bugi đã gắn chặt rồi.'] : ['Ổ bugi trống trơn. Cần một cái bugi mới.']);
      }, { x: 708, y: 208 }),
      hotspot('cord', 'Giật dây nổ máy!', { type: 'rect', x: 700, y: 310, w: 130, h: 100 }, () => {
        if (state.won) return;
        if (flag('oiled') && flag('plugged')) {
          state.won = true;
          sfx('engine');
          setTimeout(() => sfx('win'), 900);
          say('Mai', ['Máy nổ rồi! Nghe tiếng máy ro ro mà vui cả buổi sáng!'], () => {
            document.getElementById('win-text').textContent =
              'Tiếng máy nổ vang khắp bến. Bà ngoại cười tít mắt, khách kéo đến mua xoài. ' +
              'Mai đã cứu được buổi chợ — và học được rằng một buổi sáng tốt bắt đầu bằng một con cá khô cho mèo.';
            document.getElementById('win-screen').hidden = false;
          });
          goScene('market');
        } else {
          state.flags.engineTried += 1;
          sfx('nope');
          say('Mai', state.flags.engineTried > 1
            ? ['Giật nữa cũng vậy thôi. Máy cần dầu và bugi đã, con ơi!']
            : ['Cạch… cạch… máy không thèm nổ. Chắc thiếu dầu hoặc bugi rồi.']);
        }
        renderAll();
      }, { x: 760, y: 355 }),
      hotspot('back', '◀ Về thuyền nhà', { type: 'rect', x: 30, y: 70, w: 190, h: 52 }, () => {
        sfx('click');
        goScene('market');
      }, { x: 125, y: 82 }),
    ],
  },
};

export function currentHotspots() {
  return SCENES[state.scene].hotspots();
}
