// Dialogue: every line anyone says, and the queue that plays it.
// NPCs remember the story: the line you get depends on the progress flags,
// so talking twice never repeats the first line.

import { state, flag, progressStep } from './state.js';

let queue = [];
let onDone = null;

export function say(speaker, lines, done) {
  queue = lines.map((text) => ({ speaker, text }));
  onDone = done || null;
  showNext();
}

export function sayQueue(pairs, done) {
  queue = pairs.map(([speaker, text]) => ({ speaker, text }));
  onDone = done || null;
  showNext();
}

export function isTalking() {
  return queue.length > 0 || !document.getElementById('dialogue').hidden;
}

function showNext() {
  const box = document.getElementById('dialogue');
  const speakerEl = document.getElementById('speaker');
  const lineEl = document.getElementById('line');
  if (queue.length === 0) {
    box.hidden = true;
    const cb = onDone;
    onDone = null;
    if (cb) cb();
    return;
  }
  const { speaker, text } = queue.shift();
  speakerEl.textContent = speaker;
  typeLine(lineEl, text);
  box.hidden = false;
}

let typer = null;
function typeLine(el, text) {
  if (typer) clearInterval(typer);
  setLastText(text);
  el.textContent = '';
  let i = 0;
  typer = setInterval(() => {
    i += 2;
    el.textContent = text.slice(0, i);
    if (i >= text.length) {
      clearInterval(typer);
      typer = null;
      el.textContent = text;
    }
  }, 16);
}

export function advanceDialogue() {
  const lineEl = document.getElementById('line');
  if (typer) {
    clearInterval(typer);
    typer = null;
    lineEl.textContent = currentFullText();
    return;
  }
  showNext();
}

let lastText = '';
function currentFullText() {
  return lastText;
}

// The typewriter keeps the full line so a click can finish it at once.
export function setLastText(t) {
  lastText = t;
}

export function hideDialogue() {
  queue = [];
  if (typer) clearInterval(typer);
  typer = null;
  document.getElementById('dialogue').hidden = true;
}

// --- What each character says, by story progress ---

export function grandmaLines() {
  const step = progressStep();
  if (state.won) return [['Bà ngoại', 'Máy nổ rồi, chợ đông rồi! Mai của bà giỏi quá đi!']];
  if (step >= 4) return [['Bà ngoại', 'Dầu đã có, bugi đã gắn… giờ chỉ còn giật dây nữa thôi con!']];
  if (step === 3) return [['Bà ngoại', 'Có bugi rồi hả? Ra máy nổ gắn vào, rồi đổ dầu nữa là xong!']];
  if (step === 2) return [['Bà ngoại', 'Chú Lộc chịu đổi dầu lấy xoài rồi à? Tốt lắm! Giờ tìm bugi trong hộp đồ nghề đi con.']];
  if (step === 1) return [['Bà ngoại', 'Nhớ chưa con: dầu nhớt thì đổi với chú Lộc, bugi thì trong hộp đồ nghề — mà con Mướp nó đang nằm trên đó đấy.']];
  return [
    ['Bà ngoại', 'Mai ơi, máy nổ chết rồi! Chợ sắp đông mà thuyền mình không chạy được thì xoài bán cho ai?'],
    ['Mai', 'Để con lo, bà! Con sẽ kiếm dầu với bugi về sửa máy cho bà.'],
    ['Bà ngoại', 'Giỏ xoài này con mang đi đổi dầu với chú Lộc bên thuyền kia. Còn bugi… trong hộp đồ nghề đó con.'],
  ];
}

export function vendorLines() {
  if (flag('traded')) {
    return [['Chú Lộc', 'Hết xoài rồi thì thôi, mai mang thêm nhé. Dầu chú đưa rồi, lo mà sửa máy đi!']];
  }
  return [
    ['Chú Lộc', 'Ơ, Mai! Sáng nay qua thuyền chú làm gì đó?'],
    ['Mai', 'Chú Lộc ơi, máy nổ nhà con hết dầu. Chú đổi cho con một can dầu lấy giỏ xoài này được không?'],
    ['Chú Lộc', 'Xoài nhà bà ngoại thì ngon nhất bến rồi! Đổi! Can dầu này của con, nhớ châm đủ rồi hãy giật máy nhé.'],
  ];
}

export function catLines() {
  if (flag('fedCat')) return [['Mướp', 'Meo~ (Mướp no rồi, đang nằm phơi nắng. Hộp đồ nghề đã mở.)']];
  if (flag('foundFish')) return [['Mướp', 'Meo?! (Mướp ngửi thấy mùi cá khô… nó nhìn chằm chằm vào tay con.)']];
  return [['Mướp', 'Meo. (Mướp nằm ườn trên hộp đồ nghề, không có ý định nhường đường.)']];
}

export function coolerLines() {
  if (flag('foundFish')) return [['Mai', 'Trong thùng đá chỉ còn nước đá thôi. Cá khô con đã lấy rồi.']];
  return [
    ['Mai', 'Trong thùng đá có… một con cá khô! Bà để dành cho Mướp. Biết đâu nó chịu nhường hộp đồ nghề.'],
  ];
}

export function toolboxLines() {
  if (flag('gotPlug')) return [['Mai', 'Hộp đồ nghề trống rồi, bugi con cầm đây này.']];
  if (!flag('fedCat')) return [['Mai', 'Mướp đang nằm trên nắp hộp, không mở được. Phải dụ nó đi chỗ khác đã.']];
  return [['Mai', 'Đây rồi! Một cái bugi còn mới tinh. Bà giữ đồ nghề kỹ thật.']];
}

export function engineLines() {
  if (state.won) return [['Mai', 'Máy nổ đang chạy ro ro. Chợ Bình An hôm nay đông cho mà xem!']];
  if (!flag('oiled') && !flag('plugged')) {
    return [['Mai', 'Máy nổ khô queo. Cần đổ dầu nhớt vào, rồi gắn bugi mới mới chạy được.']];
  }
  if (flag('oiled') && !flag('plugged')) return [['Mai', 'Dầu đã đổ rồi. Giờ chỉ thiếu bugi nữa thôi.']];
  if (!flag('oiled') && flag('plugged')) return [['Mai', 'Bugi đã gắn rồi. Còn thiếu dầu nhớt nữa thôi.']];
  return [['Mai', 'Dầu đủ, bugi đủ… Giật dây thôi!']];
}

export function fruitLines() {
  return [['Mai', 'Xoài cát Hòa Lộc, thanh long, dứa gai… thuyền bà ngoại lúc nào cũng đầy ắp. Chỉ tiếc là máy nổ chết rồi.']];
}
