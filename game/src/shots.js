// Screenshot setups: deterministic states for the four screenshots the
// entry hands in. `?shot=start` opens the game mid-introduction, `play`
// shows the middle of the puzzle, `engine` the engine close-up and `end`
// the win. Each one is a real state of the real game, reached by setting
// the same flags the player would set by playing.

import { state, addItem, removeItem, setFlag } from './state.js';
import { say } from './dialogue.js';
import { goScene, renderAll } from './render.js';

export function applyShot(shot) {
  if (!shot) return false;
  if (shot === 'start') {
    goScene('market');
    setFlag('askedGrandma');
    say('Bà ngoại', ['Mai ơi, máy nổ chết rồi! Chợ sắp đông mà thuyền mình không chạy được thì xoài bán cho ai?']);
    return true;
  }
  if (shot === 'play') {
    goScene('market');
    setFlag('askedGrandma');
    setFlag('traded');
    setFlag('foundFish');
    removeItem('mangoes');
    addItem('oil');
    addItem('fish');
    say('Chú Lộc', ['Xoài ngon lắm! Can dầu này của con đây. Nhớ châm đủ rồi hãy giật máy nhé.']);
    return true;
  }
  if (shot === 'engine') {
    goScene('engine');
    setFlag('askedGrandma');
    setFlag('traded');
    setFlag('foundFish');
    setFlag('fedCat');
    setFlag('gotPlug');
    setFlag('oiled');
    removeItem('mangoes');
    removeItem('fish');
    removeItem('oil');
    addItem('plug');
    say('Mai', ['Dầu đã đổ rồi. Giờ chỉ thiếu bugi nữa thôi.']);
    return true;
  }
  if (shot === 'end') {
    state.won = true;
    goScene('market');
    setFlag('askedGrandma');
    setFlag('traded');
    setFlag('foundFish');
    setFlag('fedCat');
    setFlag('gotPlug');
    setFlag('oiled');
    setFlag('plugged');
    say('Bà ngoại', ['Máy nổ rồi, chợ đông rồi! Mai của bà giỏi quá đi!']);
    return true;
  }
  return false;
}
