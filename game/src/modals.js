// V2 high-contrast modal overlays:
// - Safe Keypad showing explicit two-stage reasoning (Clock 11 + Stars 7 + Logbook #4 = 1174)
// - Keeper's Clue Note spelling out the full deduction chain
// - Star Chart closeup (7 prominent golden stars)
// - Constellation Dial showing live beacon signal rhythm log

import { FONT, MODAL_BOUNDS, PALETTE, PUZZLE, SYMBOL_META } from './config.js';
import { drawConstellationSymbol, drawFivePointStar } from './icons.js';
import { MODAL_CHART, MODAL_DIAL, MODAL_KEYPAD, MODAL_NOTE } from './state.js';

export function getKeypadButtons() {
  const { x, y, w } = MODAL_BOUNDS.keypad;
  const cols = 3;
  const bw = 96;
  const bh = 54;
  const gapX = 14;
  const gapY = 12;
  const startX = x + (w - (cols * bw + (cols - 1) * gapX)) / 2;
  const startY = y + 166;
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'clear', '0', 'enter'];
  const labels = { clear: '清除', enter: '確認' };
  return keys.map((key, idx) => ({
    key,
    label: labels[key] || key,
    x: startX + (idx % cols) * (bw + gapX),
    y: startY + Math.floor(idx / cols) * (bh + gapY),
    w: bw,
    h: bh,
  }));
}

export function getDialButtons() {
  const { x, y, w } = MODAL_BOUNDS.dial;
  const colW = 132;
  const gap = 22;
  const startX = x + (w - (3 * colW + 2 * gap)) / 2;
  const arrows = [];
  for (let i = 0; i < 3; i += 1) {
    const cx = startX + i * (colW + gap) + colW / 2;
    arrows.push({ slot: i, delta: -1, x: cx - 40, y: y + 140, w: 80, h: 36, label: '▲' });
    arrows.push({ slot: i, delta: 1, x: cx - 40, y: y + 278, w: 80, h: 36, label: '▼' });
  }
  return {
    arrows,
    confirm: { x: x + w / 2 - 120, y: y + 340, w: 240, h: 54 },
  };
}

export function getModalCloseButton(modal) {
  const b = MODAL_BOUNDS[modal];
  if (!b) return null;
  return { x: b.x + b.w - 46, y: b.y + 12, w: 34, h: 34 };
}

function drawCloseButton(ctx, rect) {
  ctx.fillStyle = '#24364a';
  ctx.strokeStyle = '#f2cb6e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fbf4e2';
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
  // Keep Clock, Star Chart, AND Bookshelf #4 brightly visible to the left!
  ctx.fillStyle = 'rgba(4, 10, 18, 0.36)';
  ctx.fillRect(0, 52, 1280, 556);

  // Dashed gold clue guide linking keypad to Star Chart / Clock clues
  ctx.strokeStyle = '#ffd875';
  ctx.lineWidth = 2.6;
  ctx.setLineDash([7, 5]);
  ctx.beginPath();
  ctx.moveTo(b.x - 4, b.y + 110);
  ctx.lineTo(596, 184);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.translate(shake, 0);
  ctx.fillStyle = PALETTE.panelBg;
  ctx.strokeStyle = isErr ? PALETTE.danger : '#f2cb6e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(b.x, b.y, b.w, b.h, 14);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffd875';
  ctx.font = `bold 22px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('保險箱鍵盤 · SAFE KEYPAD', b.x + 22, b.y + 30);
  drawCloseButton(ctx, getModalCloseButton(MODAL_KEYPAD));

  // Green LCD readout
  ctx.fillStyle = isErr ? '#471516' : '#08241e';
  ctx.strokeStyle = isErr ? PALETTE.danger : '#6de6ad';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.roundRect(b.x + 28, b.y + 56, b.w - 56, 58, 8);
  ctx.fill();
  ctx.stroke();

  const shown = state.keypadInput.padEnd(4, '•').split('').join('  ');
  ctx.fillStyle = isErr ? '#ff9d94' : '#8affc4';
  ctx.font = `bold 34px "Consolas", monospace`;
  ctx.textAlign = 'center';
  ctx.fillText(isErr ? 'ERR!' : shown, b.x + b.w / 2, b.y + 86);

  // Two-stage deduction strip right above keypad buttons
  ctx.fillStyle = 'rgba(255, 216, 117, 0.14)';
  ctx.strokeStyle = 'rgba(242, 203, 110, 0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(b.x + 24, b.y + 122, b.w - 48, 32, 7);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff5d4';
  ctx.font = `bold 13px ${FONT}`;
  ctx.fillText('推理：①時鐘 11  ②金星 7  ③日誌頁 #4 → 4碼', b.x + b.w / 2, b.y + 138);

  for (const btn of getKeypadButtons()) {
    const isAction = btn.key === 'clear' || btn.key === 'enter';
    ctx.fillStyle = btn.key === 'enter' ? '#256046' : btn.key === 'clear' ? '#592924' : '#1b2f45';
    ctx.strokeStyle = btn.key === 'enter' ? '#6de6ad' : btn.key === 'clear' ? '#f08275' : '#d4a34c';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(btn.x, btn.y, btn.w, btn.h, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fbf4e2';
    ctx.font = `bold ${isAction ? 19 : 25}px ${FONT}`;
    ctx.fillText(btn.label, btn.x + btn.w / 2, btn.y + btn.h / 2 + 1);
  }
  ctx.restore();
}

function drawNoteModal(ctx) {
  const b = MODAL_BOUNDS.note;
  ctx.save();
  ctx.fillStyle = 'rgba(4, 10, 18, 0.65)';
  ctx.fillRect(0, 52, 1280, 556);

  ctx.fillStyle = '#f3e5c0';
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
  ctx.fillText("守夜人紙條 · KEEPER'S NOTE", b.x + b.w / 2 - 10, b.y + 42);

  ctx.strokeStyle = 'rgba(122, 83, 30, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(b.x + 36, b.y + 68);
  ctx.lineTo(b.x + b.w - 36, b.y + 68);
  ctx.stroke();

  const steps = [
    '「暴風夜保險箱採用兩段推理，4 位密碼如下：」',
    '',
    '① 前兩碼：牆上停擺時鐘的小時數 (11:00 → ??)',
    '② 第三碼：星圖海報發亮大金星總數 (★ 數量)',
    '③ 第四碼：翻查書架《守夜人日誌第 4 頁》書脊編號',
    '',
    '例：09:00、5★、第 2 號書 → 0952',
    '鎖3 轉盤：裝上齒輪後看窗外燈塔光束閃爍節奏！',
  ];
  steps.forEach((line, i) => {
    const highlight = i === 2 || i === 3 || i === 4;
    ctx.fillStyle = highlight ? '#8f291e' : i === 7 ? '#1d4563' : '#2d1a0b';
    ctx.font = `${highlight ? 'bold 20px' : 'bold 17.5px'} ${FONT}`;
    ctx.fillText(line, b.x + b.w / 2, b.y + 106 + i * 35);
  });

  ctx.fillStyle = '#b0342b';
  ctx.beginPath();
  ctx.arc(b.x + b.w - 58, b.y + b.h - 46, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f8e6c8';
  ctx.font = `bold 11.5px ${FONT}`;
  ctx.fillText('LOG 4', b.x + b.w - 58, b.y + b.h - 42);
  ctx.restore();
}

function drawChartModal(ctx, state) {
  const b = MODAL_BOUNDS.chart;
  ctx.save();
  ctx.fillStyle = 'rgba(4, 10, 18, 0.72)';
  ctx.fillRect(0, 52, 1280, 556);

  ctx.fillStyle = '#0c1f36';
  ctx.strokeStyle = '#f2cb6e';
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

  ctx.fillStyle = '#c2d1e0';
  ctx.font = `bold 15px ${FONT}`;
  ctx.fillText('發亮大金星共 7 顆（密碼第 3 碼 = 7）· 星座順序 I → II → III', b.x + b.w / 2, b.y + 68);

  const groups = [
    { roman: 'I', sym: 'compass', name: '1閃 · 羅盤', stars: [[b.x + 114, b.y + 166], [b.x + 194, b.y + 132]] },
    { roman: 'II', sym: 'crescent', name: '2閃 · 新月', stars: [[b.x + 292, b.y + 140], [b.x + 368, b.y + 196]] },
    { roman: 'III', sym: 'anchor', name: '3閃 · 錨星', stars: [[b.x + 428, b.y + 232], [b.x + 474, b.y + 146], [b.x + 522, b.y + 216]] },
  ];

  ctx.fillStyle = '#081629';
  ctx.strokeStyle = 'rgba(236, 196, 106, 0.42)';
  ctx.lineWidth = 2;
  ctx.fillRect(b.x + 30, b.y + 88, b.w - 60, 224);
  ctx.strokeRect(b.x + 30, b.y + 88, b.w - 60, 224);

  const pulse = 0.9 + 0.1 * Math.sin(state.time * 3);
  for (const g of groups) {
    ctx.strokeStyle = 'rgba(255, 216, 117, 0.55)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    g.stars.forEach(([sx, sy], idx) => (idx === 0 ? ctx.moveTo(sx, sy) : ctx.lineTo(sx, sy)));
    ctx.stroke();
    for (const [sx, sy] of g.stars) drawFivePointStar(ctx, sx, sy, 15.5 * pulse, '#ffd875');
  }

  const cardW = 152;
  const gap = 24;
  const startX = b.x + (b.w - (3 * cardW + 2 * gap)) / 2;
  groups.forEach((g, idx) => {
    const cx = startX + idx * (cardW + gap);
    const cy = b.y + 334;
    ctx.fillStyle = '#142c47';
    ctx.strokeStyle = '#f2cb6e';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(cx, cy, cardW, 134, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffd875';
    ctx.font = `bold 20px ${FONT}`;
    ctx.fillText(g.roman, cx + cardW / 2, cy + 28);
    drawConstellationSymbol(ctx, g.sym, cx + cardW / 2, cy + 68, 34, '#ffd875', 2.8);
    ctx.fillStyle = '#fbf4e2';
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
  ctx.strokeStyle = isErr ? PALETTE.danger : '#f2cb6e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(b.x, b.y, b.w, b.h, 14);
  ctx.fill();
  ctx.stroke();

  drawCloseButton(ctx, getModalCloseButton(MODAL_DIAL));

  ctx.fillStyle = '#ffd875';
  ctx.font = `bold 24px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('星座轉盤 · STAR DIAL', b.x + b.w / 2 - 12, b.y + 38);

  // Live beacon pulse log right inside the dial modal!
  ctx.fillStyle = 'rgba(255, 216, 117, 0.14)';
  ctx.strokeStyle = '#ffd875';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(b.x + 28, b.y + 68, b.w - 56, 48, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff5d4';
  ctx.font = `bold 13px ${FONT}`;
  ctx.fillText('窗外光束閃爍紀錄（1閃 → 2閃 → 3閃）', b.x + b.w / 2, b.y + 83);
  ctx.fillStyle = '#ffd875';
  ctx.font = `bold 14.5px ${FONT}`;
  ctx.fillText('I. 1閃 ✦ 羅盤   →   II. 2閃 ☾ 新月   →   III. 3閃 ⚓ 錨星', b.x + b.w / 2, b.y + 104);

  const romans = ['I', 'II', 'III'];
  const colW = 132;
  const gap = 22;
  const startX = b.x + (b.w - (3 * colW + 2 * gap)) / 2;

  for (let i = 0; i < 3; i += 1) {
    const cx = startX + i * (colW + gap) + colW / 2;
    const sym = PUZZLE.dialSymbols[state.dialIndices[i]];
    const meta = SYMBOL_META[sym];

    ctx.fillStyle = '#0d1d30';
    ctx.strokeStyle = isErr ? PALETTE.danger : '#d4a34c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(cx - 54, b.y + 184, 108, 86, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f2cb6e';
    ctx.font = `bold 13px ${FONT}`;
    ctx.fillText(romans[i], cx, b.y + 198);
    drawConstellationSymbol(ctx, sym, cx, b.y + 226, 32, '#ffd875', 2.8);
    ctx.fillStyle = '#fbf4e2';
    ctx.font = `bold 13.5px ${FONT}`;
    ctx.fillText(meta.label, cx, b.y + 260);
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

  ctx.fillStyle = '#256046';
  ctx.strokeStyle = '#6de6ad';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(confirm.x, confirm.y, confirm.w, confirm.h, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fbf4e2';
  ctx.font = `bold 21px ${FONT}`;
  ctx.fillText('轉動鎖栓 · UNLOCK', confirm.x + confirm.w / 2, confirm.y + confirm.h / 2 + 1);
  ctx.restore();
}

export function drawActiveModal(ctx, state) {
  if (state.modal === MODAL_KEYPAD) drawKeypadModal(ctx, state);
  else if (state.modal === MODAL_NOTE) drawNoteModal(ctx);
  else if (state.modal === MODAL_CHART) drawChartModal(ctx, state);
  else if (state.modal === MODAL_DIAL) drawDialModal(ctx, state);
}
