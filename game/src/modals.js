// Interactive high-contrast modal overlays: Safe Numeric Keypad (positioned beside the wall clock
// and star chart clues), Keeper's Clue Note, Star Chart closeup, and Constellation Dial.

import { FONT, MODAL_BOUNDS, PALETTE, PUZZLE, SYMBOL_META } from './config.js';
import { drawConstellationSymbol, drawFivePointStar } from './icons.js';
import { MODAL_CHART, MODAL_DIAL, MODAL_KEYPAD, MODAL_NONE, MODAL_NOTE } from './state.js';

export function getKeypadButtons() {
  const { x, y, w } = MODAL_BOUNDS.keypad;
  const cols = 3;
  const bw = 88;
  const bh = 54;
  const gapX = 14;
  const gapY = 12;
  const gridW = cols * bw + (cols - 1) * gapX;
  const startX = x + (w - gridW) / 2;
  const startY = y + 148;
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'clear', '0', 'enter'];
  const labels = { clear: '清除', enter: '確認' };
  return keys.map((key, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    return {
      key,
      label: labels[key] || key,
      x: startX + col * (bw + gapX),
      y: startY + row * (bh + gapY),
      w: bw,
      h: bh,
    };
  });
}

export function getDialButtons() {
  const { x, y, w } = MODAL_BOUNDS.dial;
  const colW = 122;
  const gap = 22;
  const startX = x + (w - (3 * colW + 2 * gap)) / 2;
  const buttons = [];
  for (let i = 0; i < 3; i += 1) {
    const cx = startX + i * (colW + gap) + colW / 2;
    buttons.push({ slot: i, delta: -1, x: cx - 38, y: y + 104, w: 76, h: 36, label: '▲' });
    buttons.push({ slot: i, delta: 1, x: cx - 38, y: y + 242, w: 76, h: 36, label: '▼' });
  }
  return {
    arrows: buttons,
    confirm: { x: x + w / 2 - 110, y: y + 306, w: 220, h: 52 },
  };
}

export function getModalCloseButton(modal) {
  const b = MODAL_BOUNDS[modal];
  if (!b) return null;
  return { x: b.x + b.w - 46, y: b.y + 12, w: 34, h: 34 };
}

function drawCloseButton(ctx, rect) {
  ctx.fillStyle = '#24364a';
  ctx.strokeStyle = '#ecc46a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f8f0dc';
  ctx.font = `bold 18px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('×', rect.x + rect.w / 2, rect.y + rect.h / 2 + 1);
}

function drawKeypadModal(ctx, state) {
  const b = MODAL_BOUNDS.keypad;
  const shake = state.keypadShakeTimer > 0
    ? Math.sin(state.keypadShakeTimer * 58) * 10 * (state.keypadShakeTimer / 0.45)
    : 0;
  const isErr = state.keypadErrorTimer > 0;

  ctx.save();
  // Subtle left-side dim keeping Clock (x~278-396) and Star Chart (x~422-598) BRIGHT and legible!
  ctx.fillStyle = 'rgba(4, 10, 18, 0.42)';
  ctx.fillRect(0, 52, 1280, 556);

  // Connecting brass pointer arrow toward clock + star chart clues
  ctx.strokeStyle = '#ffd875';
  ctx.lineWidth = 2.6;
  ctx.setLineDash([7, 5]);
  ctx.beginPath();
  ctx.moveTo(b.x - 6, b.y + 84);
  ctx.lineTo(604, 196);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.translate(shake, 0);
  // Panel body
  ctx.fillStyle = PALETTE.panelBg;
  ctx.strokeStyle = isErr ? PALETTE.danger : '#ecc46a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(b.x, b.y, b.w, b.h, 14);
  ctx.fill();
  ctx.stroke();

  // Header
  ctx.fillStyle = '#ffd875';
  ctx.font = `bold 22px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('保險箱鍵盤 · SAFE KEYPAD', b.x + 22, b.y + 32);
  drawCloseButton(ctx, getModalCloseButton(MODAL_KEYPAD));

  // Brass LCD display
  ctx.fillStyle = isErr ? '#471516' : '#09241e';
  ctx.strokeStyle = isErr ? PALETTE.danger : '#6de0a8';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(b.x + 28, b.y + 62, b.w - 56, 62, 8);
  ctx.fill();
  ctx.stroke();

  const shown = state.keypadInput.padEnd(4, '•').split('').join('  ');
  ctx.fillStyle = isErr ? '#ff9d94' : '#8affc4';
  ctx.font = `bold 34px "Consolas", monospace`;
  ctx.textAlign = 'center';
  ctx.fillText(isErr ? 'ERR!' : shown, b.x + b.w / 2, b.y + 94);

  // Rule reminder beneath screen
  ctx.fillStyle = '#f8f0dc';
  ctx.font = `bold 13px ${FONT}`;
  ctx.fillText('線索：停擺時鐘 (HH) + 星圖大金星數 (★)', b.x + b.w / 2, b.y + 136);

  // Numeric keypad buttons
  const buttons = getKeypadButtons();
  for (const btn of buttons) {
    const isAction = btn.key === 'clear' || btn.key === 'enter';
    ctx.fillStyle = btn.key === 'enter' ? '#256046' : btn.key === 'clear' ? '#592924' : '#1b2f45';
    ctx.strokeStyle = btn.key === 'enter' ? '#6de0a8' : btn.key === 'clear' ? '#f08275' : '#d4a34c';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(btn.x, btn.y, btn.w, btn.h, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f8f0dc';
    ctx.font = `bold ${isAction ? 18 : 24}px ${FONT}`;
    ctx.fillText(btn.label, btn.x + btn.w / 2, btn.y + btn.h / 2 + 1);
  }
  ctx.restore();
}

function drawNoteModal(ctx) {
  const b = MODAL_BOUNDS.note;
  ctx.save();
  ctx.fillStyle = 'rgba(4, 10, 18, 0.62)';
  ctx.fillRect(0, 52, 1280, 556);

  ctx.fillStyle = '#f2e4bf';
  ctx.strokeStyle = '#7a531e';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(b.x, b.y, b.w, b.h, 12);
  ctx.fill();
  ctx.stroke();

  drawCloseButton(ctx, getModalCloseButton(MODAL_NOTE));

  ctx.fillStyle = '#3b2412';
  ctx.textAlign = 'center';
  ctx.font = `bold 26px ${FONT}`;
  ctx.fillText('守夜人紙條 · KEEPER\'S NOTE', b.x + b.w / 2 - 12, b.y + 46);

  ctx.strokeStyle = 'rgba(122, 83, 30, 0.4)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(b.x + 36, b.y + 72);
  ctx.lineTo(b.x + b.w - 36, b.y + 72);
  ctx.stroke();

  ctx.font = `bold 21px ${FONT}`;
  ctx.fillStyle = '#2d1a0b';
  const lines = [
    '「最後一班交接前，時鐘停擺。」',
    '',
    '保險箱 4 位數密碼 =',
    '[ 停擺時鐘的小時 HH ] + [ 大金星數量 ]',
    '例：09:00 與 5 顆 ★ → 0905',
    '',
    '鐵門轉盤請依星圖 I → II → III 對齊。',
  ];
  lines.forEach((line, i) => {
    ctx.fillStyle = i === 3 ? '#9a2f22' : '#2d1a0b';
    ctx.font = `${i === 3 ? 'bold 22px' : 'bold 19px'} ${FONT}`;
    ctx.fillText(line, b.x + b.w / 2, b.y + 114 + i * 32);
  });

  // Red wax seal
  ctx.fillStyle = '#b0342b';
  ctx.beginPath();
  ctx.arc(b.x + b.w - 64, b.y + b.h - 52, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f8e6c8';
  ctx.font = `bold 12px ${FONT}`;
  ctx.fillText('WATCH', b.x + b.w - 64, b.y + b.h - 48);
  ctx.restore();
}

function drawChartModal(ctx, state) {
  const b = MODAL_BOUNDS.chart;
  ctx.save();
  ctx.fillStyle = 'rgba(4, 10, 18, 0.72)';
  ctx.fillRect(0, 52, 1280, 556);

  ctx.fillStyle = '#0c1f36';
  ctx.strokeStyle = '#ecc46a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(b.x, b.y, b.w, b.h, 12);
  ctx.fill();
  ctx.stroke();

  drawCloseButton(ctx, getModalCloseButton(MODAL_CHART));

  ctx.fillStyle = '#ffd875';
  ctx.font = `bold 24px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('星圖海報 · STAR CHART CLUE', b.x + b.w / 2 - 10, b.y + 38);

  ctx.fillStyle = '#b7c7d9';
  ctx.font = `bold 15px ${FONT}`;
  ctx.fillText('請數出圖上發亮的「大金星」數量（共 3 組星座）', b.x + b.w / 2, b.y + 68);

  // Constellation stars drawn large and unmistakably countable: 2 + 2 + 3 = 7
  const groups = [
    { roman: 'I', sym: 'compass', name: '羅盤 Compass', stars: [[b.x + 112, b.y + 168], [b.x + 190, b.y + 132]] },
    { roman: 'II', sym: 'crescent', name: '新月 Crescent', stars: [[b.x + 286, b.y + 140], [b.x + 362, b.y + 196]] },
    { roman: 'III', sym: 'anchor', name: '錨星 Anchor', stars: [[b.x + 422, b.y + 232], [b.x + 468, b.y + 146], [b.x + 516, b.y + 216]] },
  ];

  // Inner chart box
  ctx.fillStyle = '#081629';
  ctx.strokeStyle = 'rgba(236, 196, 106, 0.4)';
  ctx.lineWidth = 2;
  ctx.fillRect(b.x + 30, b.y + 88, b.w - 60, 224);
  ctx.strokeRect(b.x + 30, b.y + 88, b.w - 60, 224);

  const pulse = 0.9 + 0.1 * Math.sin(state.time * 3);
  for (const g of groups) {
    ctx.strokeStyle = 'rgba(255, 216, 117, 0.55)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    g.stars.forEach(([sx, sy], idx) => {
      if (idx === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    });
    ctx.stroke();

    for (const [sx, sy] of g.stars) {
      drawFivePointStar(ctx, sx, sy, 15 * pulse, '#ffd875');
    }
  }

  // Order cards I -> II -> III
  const cardW = 148;
  const gap = 24;
  const startX = b.x + (b.w - (3 * cardW + 2 * gap)) / 2;
  groups.forEach((g, idx) => {
    const cx = startX + idx * (cardW + gap);
    const cy = b.y + 332;
    ctx.fillStyle = '#142c47';
    ctx.strokeStyle = '#ecc46a';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(cx, cy, cardW, 132, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffd875';
    ctx.font = `bold 20px ${FONT}`;
    ctx.fillText(g.roman, cx + cardW / 2, cy + 28);
    drawConstellationSymbol(ctx, g.sym, cx + cardW / 2, cy + 68, 34, '#ffd875', 2.8);
    ctx.fillStyle = '#f8f0dc';
    ctx.font = `bold 15px ${FONT}`;
    ctx.fillText(g.name, cx + cardW / 2, cy + 112);

    if (idx < 2) {
      ctx.fillStyle = '#ffd875';
      ctx.font = `bold 22px ${FONT}`;
      ctx.fillText('→', cx + cardW + gap / 2, cy + 68);
    }
  });
  ctx.restore();
}

function drawDialModal(ctx, state) {
  const b = MODAL_BOUNDS.dial;
  const isErr = state.dialErrorTimer > 0;
  const { arrows, confirm } = getDialButtons();

  ctx.save();
  ctx.fillStyle = 'rgba(4, 10, 18, 0.72)';
  ctx.fillRect(0, 52, 1280, 556);

  ctx.fillStyle = PALETTE.panelBg;
  ctx.strokeStyle = isErr ? PALETTE.danger : '#ecc46a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(b.x, b.y, b.w, b.h, 14);
  ctx.fill();
  ctx.stroke();

  drawCloseButton(ctx, getModalCloseButton(MODAL_DIAL));

  ctx.fillStyle = '#ffd875';
  ctx.font = `bold 24px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('星座轉盤 · STAR DIAL', b.x + b.w / 2 - 12, b.y + 42);

  ctx.fillStyle = '#b7c7d9';
  ctx.font = `bold 14px ${FONT}`;
  ctx.fillText('依星圖海報的 I → II → III 順序對齊三個星座符號', b.x + b.w / 2, b.y + 76);

  const romans = ['I', 'II', 'III'];
  const colW = 122;
  const gap = 22;
  const startX = b.x + (b.w - (3 * colW + 2 * gap)) / 2;

  for (let i = 0; i < 3; i += 1) {
    const cx = startX + i * (colW + gap) + colW / 2;
    const sym = PUZZLE.dialSymbols[state.dialIndices[i]];
    const meta = SYMBOL_META[sym];

    // Symbol slot circle
    ctx.fillStyle = '#0d1d30';
    ctx.strokeStyle = isErr ? PALETTE.danger : '#d4a34c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(cx - 52, b.y + 148, 104, 86, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ecc46a';
    ctx.font = `bold 13px ${FONT}`;
    ctx.fillText(romans[i], cx, b.y + 162);
    drawConstellationSymbol(ctx, sym, cx, b.y + 190, 32, '#ffd875', 2.8);
    ctx.fillStyle = '#f8f0dc';
    ctx.font = `bold 13px ${FONT}`;
    ctx.fillText(meta.label, cx, b.y + 224);
  }

  for (const btn of arrows) {
    ctx.fillStyle = '#1c324a';
    ctx.strokeStyle = '#d4a34c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(btn.x, btn.y, btn.w, btn.h, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffd875';
    ctx.font = `bold 18px ${FONT}`;
    ctx.textBaseline = 'middle';
    ctx.fillText(btn.label, btn.x + btn.w / 2, btn.y + btn.h / 2 + 1);
  }

  // Confirm / unlock door button
  ctx.fillStyle = '#256046';
  ctx.strokeStyle = '#6de0a8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(confirm.x, confirm.y, confirm.w, confirm.h, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f8f0dc';
  ctx.font = `bold 20px ${FONT}`;
  ctx.fillText('轉動鎖栓 · UNLOCK', confirm.x + confirm.w / 2, confirm.y + confirm.h / 2 + 1);
  ctx.restore();
}

export function drawActiveModal(ctx, state) {
  if (state.modal === MODAL_KEYPAD) drawKeypadModal(ctx, state);
  else if (state.modal === MODAL_NOTE) drawNoteModal(ctx);
  else if (state.modal === MODAL_CHART) drawChartModal(ctx, state);
  else if (state.modal === MODAL_DIAL) drawDialModal(ctx, state);
}
