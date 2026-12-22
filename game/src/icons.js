// Crisp vector drawing helpers for inventory items and maritime constellation symbols.

export function drawItemIcon(ctx, itemId, cx, cy, size = 32) {
  ctx.save();
  ctx.translate(cx, cy);
  const s = size / 32;
  ctx.scale(s, s);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (itemId === 'key') {
    ctx.rotate(-0.45);
    // Brass glow shadow
    ctx.strokeStyle = '#6b4719';
    ctx.fillStyle = '#ecc46a';
    ctx.lineWidth = 2.6;
    // Key bow (ornate ring)
    ctx.beginPath();
    ctx.arc(-11, 0, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1b2b3b';
    ctx.beginPath();
    ctx.arc(-11, 0, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Key shaft & teeth
    ctx.fillStyle = '#ecc46a';
    ctx.beginPath();
    ctx.rect(-3, -2.5, 19, 5);
    ctx.rect(8, 2.5, 3.2, 6);
    ctx.rect(13, 2.5, 3.2, 4.5);
    ctx.fill();
    ctx.stroke();
    // Highlight sheen
    ctx.strokeStyle = '#fff1b8';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-2, -1);
    ctx.lineTo(14, -1);
    ctx.stroke();
  } else if (itemId === 'note') {
    ctx.rotate(0.08);
    ctx.fillStyle = '#f2e1b6';
    ctx.strokeStyle = '#8b6331';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-12, -14, 24, 28, 3);
    ctx.fill();
    ctx.stroke();
    // Wax seal & ink lines
    ctx.strokeStyle = '#4a321a';
    ctx.lineWidth = 1.9;
    for (let y = -8; y <= 2; y += 5) {
      ctx.beginPath();
      ctx.moveTo(-8, y);
      ctx.lineTo(y === -3 ? 5 : 8, y);
      ctx.stroke();
    }
    ctx.fillStyle = '#c04438';
    ctx.beginPath();
    ctx.arc(6, 9, 4.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === 'screwdriver') {
    ctx.rotate(-0.62);
    // Steel shaft
    ctx.fillStyle = '#c8d6e6';
    ctx.strokeStyle = '#2d4054';
    ctx.lineWidth = 1.6;
    ctx.fillRect(-1, -15, 3, 18);
    ctx.strokeRect(-1, -15, 3, 18);
    // Flat tip
    ctx.fillStyle = '#8da4bc';
    ctx.beginPath();
    ctx.moveTo(-2.5, -18);
    ctx.lineTo(3.5, -18);
    ctx.lineTo(2, -14);
    ctx.lineTo(-1, -14);
    ctx.closePath();
    ctx.fill();
    // Brass ferrule
    ctx.fillStyle = '#d9ab50';
    ctx.fillRect(-3.8, 2, 8.6, 4);
    // Wood handle
    ctx.fillStyle = '#9c4e24';
    ctx.strokeStyle = '#45200d';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-5.2, 5.5, 11.4, 13.5, 4);
    ctx.fill();
    ctx.stroke();
  } else if (itemId === 'gear') {
    const teeth = 10;
    ctx.fillStyle = '#e0ad4f';
    ctx.strokeStyle = '#5e3d12';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i < teeth * 2; i += 1) {
      const a = (i * Math.PI) / teeth;
      const r = i % 2 === 0 ? 15.2 : 11.5;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Inner cutout
    ctx.fillStyle = '#1b2b3b';
    ctx.beginPath();
    ctx.arc(0, 0, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Spokes accent
    ctx.strokeStyle = '#ffe59c';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, 8.6, -0.8, 1.3);
    ctx.stroke();
  }

  ctx.restore();
}

export function drawConstellationSymbol(ctx, symbol, cx, cy, size = 24, color = '#ffd875', lineWidth = 2.4) {
  ctx.save();
  ctx.translate(cx, cy);
  const s = size / 24;
  ctx.scale(s, s);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (symbol === 'compass') {
    // 4-point maritime compass star
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(4, -4);
    ctx.lineTo(14, 0);
    ctx.lineTo(4, 4);
    ctx.lineTo(0, 14);
    ctx.lineTo(-4, 4);
    ctx.lineTo(-14, 0);
    ctx.lineTo(-4, -4);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 2.8, 0, Math.PI * 2);
    ctx.fill();
  } else if (symbol === 'crescent') {
    // Bold crescent moon
    ctx.beginPath();
    ctx.arc(0, 0, 11.5, 0.45 * Math.PI, 1.55 * Math.PI, false);
    ctx.arc(5, -1, 9.2, 1.48 * Math.PI, 0.52 * Math.PI, true);
    ctx.closePath();
    ctx.fill();
  } else if (symbol === 'anchor') {
    // Classic ship anchor
    ctx.beginPath();
    ctx.arc(0, -9, 3.3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -5.5);
    ctx.lineTo(0, 11);
    ctx.moveTo(-7, -1.5);
    ctx.lineTo(7, -1.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 2.5, 10, 0.18 * Math.PI, 0.82 * Math.PI, false);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-10.5, 4);
    ctx.lineTo(-7.2, 1.5);
    ctx.moveTo(10.5, 4);
    ctx.lineTo(7.2, 1.5);
    ctx.stroke();
  } else if (symbol === 'wave') {
    // Double storm waves
    for (const dy of [-4.5, 4.5]) {
      ctx.beginPath();
      ctx.moveTo(-12, dy);
      ctx.quadraticCurveTo(-6, dy - 6, 0, dy);
      ctx.quadraticCurveTo(6, dy + 6, 12, dy);
      ctx.stroke();
    }
  } else if (symbol === 'crown') {
    ctx.beginPath();
    ctx.moveTo(-11, 8);
    ctx.lineTo(-12, -5);
    ctx.lineTo(-5, 1);
    ctx.lineTo(0, -9);
    ctx.lineTo(5, 1);
    ctx.lineTo(12, -5);
    ctx.lineTo(11, 8);
    ctx.closePath();
    ctx.stroke();
  } else if (symbol === 'beacon') {
    // Stylized lighthouse tower triangle
    ctx.beginPath();
    ctx.moveTo(-9, 12);
    ctx.lineTo(-4.5, -5);
    ctx.lineTo(4.5, -5);
    ctx.lineTo(9, 12);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -9, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export function drawFivePointStar(ctx, cx, cy, outerR, color = '#ffd875') {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.beginPath();
  const innerR = outerR * 0.44;
  for (let i = 0; i < 10; i += 1) {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? outerR : innerR;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
