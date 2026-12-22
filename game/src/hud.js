// Draws the top status bar, 45s stall hint button & banner, fixed bottom inventory bar,
// flying pickup animations, sparkles, gentle feedback toasts, and the victory ending overlay.

import { FONT, INVENTORY_SLOTS, ITEMS, PALETTE, STAGE } from './config.js';
import { drawItemIcon } from './icons.js';
import { getCurrentHint } from './puzzles.js';
import { lockProgressCount, SCREEN_ENDING } from './state.js';

export const TOP_BUTTONS = {
  hint: { x: 938, y: 10, w: 94, h: 32 },
  mute: { x: 1044, y: 10, w: 100, h: 32 },
  reset: { x: 1156, y: 10, w: 104, h: 32 },
};

export const ENDING_BUTTON = { x: 486, y: 492, w: 308, h: 56 };

function formatTimer(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

export function drawTopHud(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(7, 17, 30, 0.92)';
  ctx.fillRect(0, 0, STAGE.width, STAGE.hudHeight);
  ctx.strokeStyle = '#b88635';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, STAGE.hudHeight);
  ctx.lineTo(STAGE.width, STAGE.hudHeight);
  ctx.stroke();

  // Title
  ctx.fillStyle = '#ffd875';
  ctx.font = `bold 20px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('MIDNIGHT LIGHTHOUSE', 22, 26);
  ctx.fillStyle = '#f8f0dc';
  ctx.font = `bold 15px ${FONT}`;
  ctx.fillText('午夜燈塔守夜人', 260, 26);

  // 3 Lock progress badges
  const locks = [
    { label: '鎖1 抽屜', done: state.drawerOpen },
    { label: '鎖2 保險箱', done: state.safeUnlocked },
    { label: '鎖3 鐵門', done: state.dialSolved },
  ];
  let lx = 432;
  for (const lk of locks) {
    ctx.fillStyle = lk.done ? 'rgba(109, 224, 168, 0.22)' : 'rgba(255, 216, 117, 0.1)';
    ctx.strokeStyle = lk.done ? '#6de0a8' : '#7a5d2d';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(lx, 11, 108, 30, 15);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = lk.done ? '#8affc4' : '#d5c7a8';
    ctx.font = `bold 13px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(`${lk.done ? '✓ ' : '● '}${lk.label}`, lx + 54, 26);
    lx += 118;
  }

  // Timer readout
  ctx.fillStyle = '#f8f0dc';
  ctx.font = `bold 16px "Consolas", monospace`;
  ctx.textAlign = 'center';
  ctx.fillText(formatTimer(state.elapsed), 856, 26);

  // Hint button appears gently after 45s stalled (or stays toggleable while open)
  if (state.hintAvailable || state.hintOpen) {
    const pulse = 0.72 + 0.28 * Math.sin(state.time * 5);
    const hb = TOP_BUTTONS.hint;
    ctx.fillStyle = `rgba(255, 198, 70, ${0.22 + pulse * 0.18})`;
    ctx.strokeStyle = '#ffd875';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(hb.x, hb.y, hb.w, hb.h, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff5cf';
    ctx.font = `bold 14px ${FONT}`;
    ctx.fillText('💡 提示', hb.x + hb.w / 2, hb.y + hb.h / 2 + 1);
  }

  // Mute button
  const mb = TOP_BUTTONS.mute;
  ctx.fillStyle = '#182b40';
  ctx.strokeStyle = '#6f87a0';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(mb.x, mb.y, mb.w, mb.h, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f8f0dc';
  ctx.font = `bold 13px ${FONT}`;
  ctx.fillText(state.muted ? '🔇 靜音' : '🔊 音效', mb.x + mb.w / 2, mb.y + mb.h / 2 + 1);

  // Reset button
  const rb = TOP_BUTTONS.reset;
  ctx.fillStyle = '#182b40';
  ctx.strokeStyle = '#b88635';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(rb.x, rb.y, rb.w, rb.h, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffd875';
  ctx.font = `bold 13px ${FONT}`;
  ctx.fillText('↻ 重玩', rb.x + rb.w / 2, rb.y + rb.h / 2 + 1);

  // Hint banner dropped just beneath the top bar when toggled open
  if (state.hintOpen && state.screen !== SCREEN_ENDING) {
    const text = getCurrentHint(state);
    ctx.fillStyle = 'rgba(28, 22, 10, 0.94)';
    ctx.strokeStyle = '#ffd875';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(220, STAGE.hudHeight + 10, 840, 42, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff0b8';
    ctx.font = `bold 16px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(text, STAGE.width / 2, STAGE.hudHeight + 31);
  }
  ctx.restore();
}

export function drawInventoryBar(ctx, state) {
  ctx.save();
  // Dark riveted brass bottom tray
  const trayGrad = ctx.createLinearGradient(0, STAGE.inventoryY, 0, STAGE.height);
  trayGrad.addColorStop(0, '#102133');
  trayGrad.addColorStop(1, '#08121e');
  ctx.fillStyle = trayGrad;
  ctx.fillRect(0, STAGE.inventoryY, STAGE.width, STAGE.inventoryHeight);

  ctx.strokeStyle = '#c8963e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, STAGE.inventoryY);
  ctx.lineTo(STAGE.width, STAGE.inventoryY);
  ctx.stroke();

  // Left inventory heading + solved count
  ctx.fillStyle = '#ffd875';
  ctx.font = `bold 18px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('物品欄 · ITEMS', 30, STAGE.inventoryY + 38);
  ctx.fillStyle = '#b7c7d9';
  ctx.font = `bold 13px ${FONT}`;
  ctx.fillText(`進度：${lockProgressCount(state)} / 3 道鎖`, 30, STAGE.inventoryY + 68);
  ctx.fillStyle = '#8fa4ba';
  ctx.font = `12px ${FONT}`;
  ctx.fillText('按 1-4 選取 · 點物件使用', 30, STAGE.inventoryY + 90);

  // 5 fixed brass item slots
  const { count, startX, y, w, h, gap } = INVENTORY_SLOTS;
  for (let i = 0; i < count; i += 1) {
    const sx = startX + i * (w + gap);
    const itemId = state.inventory[i] || null;
    const selected = itemId && state.selectedItem === itemId;
    const used = (itemId === 'key' && state.keyUsed)
      || (itemId === 'screwdriver' && state.safeCoverRemoved)
      || (itemId === 'gear' && state.gearInstalled);

    ctx.fillStyle = selected ? '#2a3d29' : itemId ? '#182c42' : '#0b1826';
    ctx.strokeStyle = selected ? '#7dffbe' : itemId ? '#d4a34c' : '#2f455c';
    ctx.lineWidth = selected ? 3.5 : 2;
    ctx.beginPath();
    ctx.roundRect(sx, y, w, h, 10);
    ctx.fill();
    ctx.stroke();

    // Hotkey badge
    ctx.fillStyle = '#7e93aa';
    ctx.font = `bold 11px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText(String(i + 1), sx + 9, y + 15);

    if (itemId) {
      const meta = ITEMS[itemId];
      drawItemIcon(ctx, itemId, sx + 38, y + h / 2, 34);
      ctx.fillStyle = selected ? '#9effcc' : '#f8f0dc';
      ctx.font = `bold 15px ${FONT}`;
      ctx.textAlign = 'left';
      ctx.fillText(meta.name, sx + 64, y + 32);
      ctx.fillStyle = used ? '#6de0a8' : '#b7c7d9';
      ctx.font = `bold 11px ${FONT}`;
      ctx.fillText(used ? '✓ 已使用' : meta.en, sx + 64, y + 54);
    } else {
      ctx.fillStyle = '#364d63';
      ctx.font = `12px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('空位', sx + w / 2, y + h / 2 + 2);
    }
  }

  // Right-side feedback / toast message box
  const fx = startX + count * (w + gap) + 6;
  const fw = STAGE.width - fx - 18;
  const toneBorder = state.toastKind === 'good' ? '#6de0a8' : state.toastKind === 'warn' ? '#f08275' : '#b88635';
  const toneText = state.toastKind === 'good' ? '#9effcc' : state.toastKind === 'warn' ? '#ffc2ba' : '#f8f0dc';
  ctx.fillStyle = '#0c1c2e';
  ctx.strokeStyle = state.toastTimer > 0 ? toneBorder : '#334d66';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(fx, y, fw, h, 10);
  ctx.fill();
  ctx.stroke();

  if (fw > 100 && state.toastText) {
    ctx.fillStyle = toneText;
    ctx.font = `bold 13px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    wrapText(ctx, state.toastText, fx + 12, y + 12, fw - 24, 19);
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
  // Sparkle particles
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

  // Flying pickup animations arcing into the inventory tray
  for (const fly of state.flyingItems) {
    const t = Math.min(1, fly.progress);
    const ease = 1 - (1 - t) ** 3;
    const x = fly.startX + (fly.endX - fly.startX) * ease;
    const arcLift = Math.sin(t * Math.PI) * 110;
    const y = fly.startY + (fly.endY - fly.startY) * ease - arcLift;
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
  // Warm golden beacon wash across the room framing the open door on the right
  const glow = ctx.createRadialGradient(1168, 340, 40, 860, 340, 740);
  glow.addColorStop(0, 'rgba(255, 224, 128, 0.34)');
  glow.addColorStop(1, 'rgba(7, 19, 34, 0.56)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, STAGE.hudHeight, STAGE.width, STAGE.inventoryY - STAGE.hudHeight);

  // Victory card centered slightly left so the open iron door + safe ship remain vividly visible!
  const px = 216;
  const py = 128;
  const pw = 668;
  const ph = 436;
  ctx.fillStyle = 'rgba(8, 22, 38, 0.90)';
  ctx.strokeStyle = '#ffd875';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.roundRect(px, py, pw, ph, 18);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#6de0a8';
  ctx.font = `bold 18px ${FONT}`;
  ctx.fillText('ESCAPED · 三道鎖全數解除', px + pw / 2, py + 48);

  ctx.fillStyle = '#ffd875';
  ctx.font = `bold 44px ${FONT}`;
  ctx.fillText('燈塔復明 · 平安歸航', px + pw / 2, py + 112);

  ctx.fillStyle = '#f8f0dc';
  ctx.font = `bold 20px ${FONT}`;
  ctx.fillText('The Beacon Burns Again', px + pw / 2, py + 158);

  ctx.fillStyle = '#d5e4f5';
  ctx.font = `bold 18px ${FONT}`;
  ctx.fillText('光束劃破暴風雨夜空，遠方船隻避開暗礁安全駛過。', px + pw / 2, py + 216);
  ctx.fillText('最後一班守夜，圓滿完成。', px + pw / 2, py + 248);

  // Stats pill
  ctx.fillStyle = '#122942';
  ctx.strokeStyle = '#b88635';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(px + 134, py + 286, 400, 56, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffd875';
  ctx.font = `bold 22px "Consolas", monospace`;
  ctx.fillText(`TIME ${formatTimer(state.elapsed)}  ·  LOCKS 3/3`, px + pw / 2, py + 314);

  // Replay button
  const eb = ENDING_BUTTON;
  ctx.fillStyle = '#256046';
  ctx.strokeStyle = '#6de0a8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(eb.x - 90, eb.y, eb.w, eb.h, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f8f0dc';
  ctx.font = `bold 22px ${FONT}`;
  ctx.fillText('再玩一次 · PLAY AGAIN', eb.x - 90 + eb.w / 2, eb.y + eb.h / 2 + 1);
  ctx.restore();
}
