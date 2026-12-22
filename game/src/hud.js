// V2 HUD, top lock status bar, 45s stall hint button, fixed bottom inventory bar,
// flying pickup animations, sparkles, and larger emotional golden-dawn ending overlay.

import { FONT, INVENTORY_SLOTS, ITEMS, STAGE } from './config.js';
import { drawItemIcon } from './icons.js';
import { getCurrentHint } from './puzzles.js';
import { lockProgressCount, SCREEN_ENDING } from './state.js';

export const TOP_BUTTONS = {
  hint: { x: 934, y: 10, w: 96, h: 32 },
  mute: { x: 1042, y: 10, w: 102, h: 32 },
  reset: { x: 1156, y: 10, w: 104, h: 32 },
};

export const ENDING_BUTTON = { x: 388, y: 486, w: 324, h: 58 };

function formatTimer(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  return `${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

export function drawTopHud(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(6, 15, 27, 0.94)';
  ctx.fillRect(0, 0, STAGE.width, STAGE.hudHeight);
  ctx.strokeStyle = '#c8963e';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, STAGE.hudHeight);
  ctx.lineTo(STAGE.width, STAGE.hudHeight);
  ctx.stroke();

  ctx.fillStyle = '#ffd875';
  ctx.font = `bold 20px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('MIDNIGHT LIGHTHOUSE', 22, 26);
  ctx.fillStyle = '#fbf4e2';
  ctx.font = `bold 15px ${FONT}`;
  ctx.fillText('午夜燈塔守夜人', 258, 26);

  const locks = [
    { label: '鎖1 抽屜', done: state.drawerOpen },
    { label: '鎖2 保險箱', done: state.safeUnlocked },
    { label: '鎖3 鐵門', done: state.dialSolved },
  ];
  let lx = 428;
  for (const lk of locks) {
    ctx.fillStyle = lk.done ? 'rgba(109, 230, 173, 0.24)' : 'rgba(255, 216, 117, 0.12)';
    ctx.strokeStyle = lk.done ? '#6de6ad' : '#9c7838';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(lx, 11, 108, 30, 15);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = lk.done ? '#8affc4' : '#ede0c2';
    ctx.font = `bold 13.5px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(`${lk.done ? '✓ ' : '● '}${lk.label}`, lx + 54, 26);
    lx += 118;
  }

  ctx.fillStyle = '#fbf4e2';
  ctx.font = `bold 16.5px "Consolas", monospace`;
  ctx.textAlign = 'center';
  ctx.fillText(formatTimer(state.elapsed), 854, 26);

  if (state.hintAvailable || state.hintOpen) {
    const pulse = 0.72 + 0.28 * Math.sin(state.time * 5);
    const hb = TOP_BUTTONS.hint;
    ctx.fillStyle = `rgba(255, 198, 70, ${0.24 + pulse * 0.2})`;
    ctx.strokeStyle = '#ffd875';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(hb.x, hb.y, hb.w, hb.h, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff5cf';
    ctx.font = `bold 14.5px ${FONT}`;
    ctx.fillText('💡 提示', hb.x + hb.w / 2, hb.y + hb.h / 2 + 1);
  }

  const mb = TOP_BUTTONS.mute;
  ctx.fillStyle = '#182b40';
  ctx.strokeStyle = '#738da8';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(mb.x, mb.y, mb.w, mb.h, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fbf4e2';
  ctx.font = `bold 13.5px ${FONT}`;
  ctx.fillText(state.muted ? '🔇 靜音' : '🔊 音效', mb.x + mb.w / 2, mb.y + mb.h / 2 + 1);

  const rb = TOP_BUTTONS.reset;
  ctx.fillStyle = '#182b40';
  ctx.strokeStyle = '#c8963e';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(rb.x, rb.y, rb.w, rb.h, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffd875';
  ctx.font = `bold 13.5px ${FONT}`;
  ctx.fillText('↻ 重玩', rb.x + rb.w / 2, rb.y + rb.h / 2 + 1);

  if (state.hintOpen && state.screen !== SCREEN_ENDING) {
    const text = getCurrentHint(state);
    ctx.fillStyle = 'rgba(26, 20, 8, 0.96)';
    ctx.strokeStyle = '#ffd875';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(190, STAGE.hudHeight + 10, 900, 44, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff2b8';
    ctx.font = `bold 16.5px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(text, STAGE.width / 2, STAGE.hudHeight + 32);
  }
  ctx.restore();
}

export function drawInventoryBar(ctx, state) {
  ctx.save();
  const trayGrad = ctx.createLinearGradient(0, STAGE.inventoryY, 0, STAGE.height);
  trayGrad.addColorStop(0, '#102236');
  trayGrad.addColorStop(1, '#07111c');
  ctx.fillStyle = trayGrad;
  ctx.fillRect(0, STAGE.inventoryY, STAGE.width, STAGE.inventoryHeight);

  ctx.strokeStyle = '#d4a34c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, STAGE.inventoryY);
  ctx.lineTo(STAGE.width, STAGE.inventoryY);
  ctx.stroke();

  ctx.fillStyle = '#ffd875';
  ctx.font = `bold 18.5px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('物品欄 · ITEMS', 26, STAGE.inventoryY + 34);
  ctx.fillStyle = '#d5e2f0';
  ctx.font = `bold 13.5px ${FONT}`;
  ctx.fillText(`進度：${lockProgressCount(state)} / 3 道鎖`, 26, STAGE.inventoryY + 64);
  ctx.fillStyle = '#9bb0c4';
  ctx.font = `12px ${FONT}`;
  ctx.fillText('按 1-4 選取 · 點物件使用', 26, STAGE.inventoryY + 89);

  const { count, startX, y, w, h, gap } = INVENTORY_SLOTS;
  for (let i = 0; i < count; i += 1) {
    const sx = startX + i * (w + gap);
    const itemId = state.inventory[i] || null;
    const selected = itemId && state.selectedItem === itemId;
    const used = (itemId === 'screwdriver' && state.plaqueRemoved)
      || (itemId === 'key' && state.keyUsed)
      || (itemId === 'gear' && state.gearInstalled);

    ctx.fillStyle = selected ? '#233f32' : itemId ? '#182d44' : '#0b1826';
    ctx.strokeStyle = selected ? '#7dffbe' : itemId ? '#e0b050' : '#2f455c';
    ctx.lineWidth = selected ? 3.8 : 2.2;
    ctx.beginPath();
    ctx.roundRect(sx, y, w, h, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#94a9bf';
    ctx.font = `bold 11.5px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText(String(i + 1), sx + 9, y + 15);

    if (itemId) {
      const meta = ITEMS[itemId];
      drawItemIcon(ctx, itemId, sx + 36, y + h / 2, 36);
      ctx.fillStyle = selected ? '#a8ffd2' : '#fbf4e2';
      ctx.font = `bold 15.5px ${FONT}`;
      ctx.textAlign = 'left';
      ctx.fillText(meta.name, sx + 62, y + 31);
      ctx.fillStyle = used ? '#6de6ad' : '#c2d1e0';
      ctx.font = `bold 11.5px ${FONT}`;
      ctx.fillText(used ? '✓ 已使用' : meta.en, sx + 62, y + 54);
    } else {
      ctx.fillStyle = '#3d556e';
      ctx.font = `12.5px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('空位', sx + w / 2, y + h / 2 + 2);
    }
  }

  const fx = startX + count * (w + gap) + 4;
  const fw = STAGE.width - fx - 18;
  const toneBorder = state.toastKind === 'good' ? '#6de6ad' : state.toastKind === 'warn' ? '#f2796d' : '#c8963e';
  const toneText = state.toastKind === 'good' ? '#a8ffd2' : state.toastKind === 'warn' ? '#ffc4bd' : '#fbf4e2';
  ctx.fillStyle = '#0a1a2c';
  ctx.strokeStyle = state.toastTimer > 0 ? toneBorder : '#334d66';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(fx, y, fw, h, 10);
  ctx.fill();
  ctx.stroke();

  if (fw > 100 && state.toastText) {
    ctx.fillStyle = toneText;
    ctx.font = `bold 13.5px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    wrapText(ctx, state.toastText, fx + 12, y + 11, fw - 24, 19);
  }
  ctx.restore();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  let line = '';
  let cy = y;
  for (const ch of text) {
    const test = line + ch;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = ch;
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, cy);
}

export function drawEffects(ctx, state) {
  for (const p of state.sparkles) {
    const alpha = Math.max(0, 1 - p.life / p.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  for (const fly of state.flyingItems) {
    const t = Math.min(1, fly.progress);
    const ease = 1 - (1 - t) ** 3;
    const x = fly.startX + (fly.endX - fly.startX) * ease;
    const y = fly.startY + (fly.endY - fly.startY) * ease - Math.sin(t * Math.PI) * 110;
    const scale = 1.45 - ease * 0.4;
    ctx.save();
    ctx.shadowColor = '#ffd875';
    ctx.shadowBlur = 18;
    drawItemIcon(ctx, fly.itemId, x, y, 36 * scale);
    ctx.restore();
  }
}

export function drawEndingOverlay(ctx, state) {
  if (state.screen !== SCREEN_ENDING) return;
  ctx.save();
  // Warm golden sunrise glow washing gently from the right open door & storm window
  const dawn = ctx.createRadialGradient(1168, 340, 40, 860, 320, 820);
  dawn.addColorStop(0, 'rgba(255, 226, 128, 0.40)');
  dawn.addColorStop(0.55, 'rgba(255, 188, 92, 0.14)');
  dawn.addColorStop(1, 'rgba(8, 22, 38, 0.46)');
  ctx.fillStyle = dawn;
  ctx.fillRect(0, STAGE.hudHeight, STAGE.width, STAGE.inventoryY - STAGE.hudHeight);

  // Larger, deeply moving victory card leaving open golden door & ship vividly visible!
  const px = 190;
  const py = 104;
  const pw = 720;
  const ph = 468;
  ctx.fillStyle = 'rgba(7, 21, 38, 0.90)';
  ctx.strokeStyle = '#ffd875';
  ctx.lineWidth = 4.8;
  ctx.beginPath();
  ctx.roundRect(px, py, pw, ph, 20);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#6de6ad';
  ctx.font = `bold 20px ${FONT}`;
  ctx.fillText('ESCAPED · 暴風雨已歇 · 三道鎖全數解除', px + pw / 2, py + 48);

  ctx.save();
  ctx.shadowColor = 'rgba(255, 210, 96, 0.55)';
  ctx.shadowBlur = 18;
  ctx.fillStyle = '#ffe082';
  ctx.font = `bold 52px ${FONT}`;
  ctx.fillText('燈塔復明 · 平安歸航', px + pw / 2, py + 118);
  ctx.restore();

  ctx.fillStyle = '#fbf4e2';
  ctx.font = `bold 23px ${FONT}`;
  ctx.fillText('The Beacon Burns Again', px + pw / 2, py + 170);

  ctx.fillStyle = '#e5eef7';
  ctx.font = `bold 20px ${FONT}`;
  ctx.fillText('雨停了，第一道晨光穿透海霧與浪潮，', px + pw / 2, py + 228);
  ctx.fillText('遠方船隻順著你的光束，避開暗礁平安返港。', px + pw / 2, py + 262);
  ctx.fillStyle = '#ffd875';
  ctx.font = `bold 18px ${FONT}`;
  ctx.fillText('守夜人，你的最後一班任務圓滿完成。', px + pw / 2, py + 298);

  ctx.fillStyle = '#122942';
  ctx.strokeStyle = '#c8963e';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(px + 150, py + 324, 420, 48, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffd875';
  ctx.font = `bold 22px "Consolas", monospace`;
  ctx.fillText(`TIME ${formatTimer(state.elapsed)}  ·  LOCKS 3/3`, px + pw / 2, py + 348);

  const eb = ENDING_BUTTON;
  ctx.fillStyle = '#256046';
  ctx.strokeStyle = '#6de6ad';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.roundRect(eb.x, eb.y, eb.w, eb.h, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fbf4e2';
  ctx.font = `bold 23px ${FONT}`;
  ctx.fillText('再玩一次 · PLAY AGAIN', eb.x + eb.w / 2, eb.y + eb.h / 2 + 1);
  ctx.restore();
}
