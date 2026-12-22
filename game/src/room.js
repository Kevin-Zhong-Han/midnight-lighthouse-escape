// V2 high-craft lighthouse lantern room renderer:
// weathered wood-plank walls with depth shadows, reflective timber floor & crimson nautical rug,
// glowing oil lamp with resting screwdriver, bookshelf with numbered logbooks (#1-#6) & bolted
// brass plaque, coiled rope, red-white lifebuoy, dynamic sweeping beacon highlights, lightning
// flash & window mullion shadow, live beacon signal rhythm strip, dawn sunrise ending vista,
// and bold dark-backed name plaques legible at 1/4 thumbnail scale.

import { CLOCK_CIRCLE, FONT, HOTSPOTS, PALETTE, PUZZLE, STAGE, WINDOW_CIRCLE } from './config.js';
import { drawConstellationSymbol, drawFivePointStar, drawItemIcon } from './icons.js';
import { SCREEN_ENDING } from './state.js';

/** Returns 0..1 proximity of the sweeping Fresnel beam to an object X position. */
function beamGlowAt(state, x) {
  const beamCenterX = 640 + Math.sin(state.beamAngle) * 520;
  const dist = Math.abs(x - beamCenterX);
  return Math.max(0, 1 - dist / 240);
}

/** Bold high-contrast enamel/brass plaque readable even at 1/4 screenshot size. */
function drawNamePlaque(ctx, text, cx, cy, accent = '#ffd875', fontSize = 13) {
  ctx.save();
  ctx.font = `bold ${fontSize}px ${FONT}`;
  const tw = ctx.measureText(text).width + 16;
  const th = fontSize + 10;
  ctx.fillStyle = 'rgba(4, 11, 22, 0.92)';
  ctx.strokeStyle = accent;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(cx - tw / 2, cy - th / 2, tw, th, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff5de';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, cx, cy + 0.5);
  ctx.restore();
}

function drawTowerBackground(ctx, state) {
  const isEnding = state.screen === SCREEN_ENDING;

  // Deep radial wall gradient shifting warmer during dawn ending
  const bg = ctx.createRadialGradient(766, 250, 80, 640, 320, 850);
  if (isEnding) {
    bg.addColorStop(0, '#3a5d75');
    bg.addColorStop(0.5, '#1b3854');
    bg.addColorStop(1, '#0d1f33');
  } else {
    bg.addColorStop(0, '#224a70');
    bg.addColorStop(0.45, '#122a45');
    bg.addColorStop(1, '#071222');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, STAGE.width, STAGE.floorY);

  // Vertical weathered wooden plank paneling & grain shading
  const plankW = 64;
  for (let x = 0; x < STAGE.width; x += plankW) {
    const shade = ((x / plankW) * 17) % 10;
    ctx.fillStyle = `rgba(${isEnding ? '90, 74, 52' : '42, 68, 96'}, ${0.06 + shade * 0.008})`;
    ctx.fillRect(x, STAGE.hudHeight, plankW - 2, STAGE.floorY - STAGE.hudHeight);
    // Plank bevel seam & shadow line
    ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
    ctx.fillRect(x + plankW - 2, STAGE.hudHeight, 2, STAGE.floorY - STAGE.hudHeight);
    // Subtle wood grain streaks
    ctx.strokeStyle = 'rgba(255, 224, 178, 0.04)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x + 14 + shade * 2, STAGE.hudHeight + 10);
    ctx.quadraticCurveTo(x + 22, 300, x + 12 + shade * 2, STAGE.floorY);
    ctx.stroke();
  }

  // Curved cylindrical tower wainscoting band & brass rivets
  const wainscotY = 398;
  ctx.fillStyle = 'rgba(18, 28, 40, 0.52)';
  ctx.fillRect(0, wainscotY, STAGE.width, STAGE.floorY - wainscotY);
  for (const bandY of [94, 300, 398, 558]) {
    ctx.fillStyle = '#182838';
    ctx.fillRect(0, bandY, STAGE.width, 11);
    ctx.fillStyle = 'rgba(242, 203, 110, 0.34)';
    ctx.fillRect(0, bandY, STAGE.width, 2);
    for (let rx = 20; rx < STAGE.width; rx += 40) {
      ctx.beginPath();
      ctx.arc(rx, bandY + 6, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Side corner vignette for rich cylindrical room depth
  const leftVig = ctx.createLinearGradient(0, 0, 170, 0);
  leftVig.addColorStop(0, 'rgba(3, 8, 16, 0.65)');
  leftVig.addColorStop(1, 'rgba(3, 8, 16, 0)');
  ctx.fillStyle = leftVig;
  ctx.fillRect(0, STAGE.hudHeight, 170, STAGE.floorY - STAGE.hudHeight);

  const rightVig = ctx.createLinearGradient(STAGE.width, 0, STAGE.width - 140, 0);
  rightVig.addColorStop(0, 'rgba(3, 8, 16, 0.58)');
  rightVig.addColorStop(1, 'rgba(3, 8, 16, 0)');
  ctx.fillStyle = rightVig;
  ctx.fillRect(STAGE.width - 140, STAGE.hudHeight, 140, STAGE.floorY - STAGE.hudHeight);

  // Brass maritime steam pipe & pressure gauge
  ctx.strokeStyle = '#6f4b18';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(246, STAGE.floorY);
  ctx.lineTo(246, 90);
  ctx.lineTo(638, 90);
  ctx.stroke();
  ctx.strokeStyle = '#e6b85c';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(243, STAGE.floorY);
  ctx.lineTo(243, 87);
  ctx.lineTo(638, 87);
  ctx.stroke();

  // Gauge dial
  ctx.fillStyle = '#f2cb6e';
  ctx.beginPath();
  ctx.arc(246, 258, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f5ecd4';
  ctx.beginPath();
  ctx.arc(246, 258, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b0342b';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(246, 258);
  const gA = -0.65 + Math.sin(state.time * 1.3) * 0.14;
  ctx.lineTo(246 + Math.cos(gA) * 9.5, 258 + Math.sin(gA) * 9.5);
  ctx.stroke();

  // Reflective damp timber floor
  const floorGrad = ctx.createLinearGradient(0, STAGE.floorY, 0, STAGE.inventoryY);
  floorGrad.addColorStop(0, '#362316');
  floorGrad.addColorStop(0.35, '#261910');
  floorGrad.addColorStop(1, '#120d09');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, STAGE.floorY, STAGE.width, STAGE.inventoryY - STAGE.floorY);

  // Perspective timber boards
  ctx.strokeStyle = 'rgba(10, 6, 3, 0.55)';
  ctx.lineWidth = 2;
  for (let px = 40; px < STAGE.width; px += 92) {
    ctx.beginPath();
    ctx.moveTo(px, STAGE.floorY);
    ctx.lineTo(px + (px - 640) * 0.11, STAGE.inventoryY);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(242, 203, 110, 0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, STAGE.floorY);
  ctx.lineTo(STAGE.width, STAGE.floorY);
  ctx.stroke();

  // Woven crimson-and-gold nautical rug beneath the keeper's desk
  ctx.fillStyle = PALETTE.rugDeep;
  ctx.beginPath();
  ctx.moveTo(250, 578);
  ctx.lineTo(626, 578);
  ctx.lineTo(656, 606);
  ctx.lineTo(222, 606);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.rugGold;
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 218, 128, 0.25)';
  ctx.beginPath();
  ctx.moveTo(310, 586);
  ctx.lineTo(568, 586);
  ctx.lineTo(582, 598);
  ctx.lineTo(294, 598);
  ctx.closePath();
  ctx.fill();

  // Shimmering floor reflection pool from sweeping lighthouse beam
  const reflX = 640 + Math.sin(state.beamAngle) * 440;
  const refl = ctx.createRadialGradient(reflX, 588, 12, reflX, 588, 180);
  refl.addColorStop(0, isEnding ? 'rgba(255, 230, 148, 0.34)' : 'rgba(255, 212, 110, 0.22)');
  refl.addColorStop(1, 'rgba(255, 212, 110, 0)');
  ctx.fillStyle = refl;
  ctx.fillRect(0, STAGE.floorY, STAGE.width, STAGE.inventoryY - STAGE.floorY);
}

function drawWallProps(ctx) {
  // 1. Iconic red-and-white Life Preserver Ring (救生圈) mounted right above the gear box!
  const lcx = 1009;
  const lcy = 182;
  const lr = 44;
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
  ctx.beginPath();
  ctx.arc(lcx + 4, lcy + 6, lr, 0, Math.PI * 2);
  ctx.fill();
  // Base white canvas ring
  ctx.strokeStyle = '#efe8d5';
  ctx.lineWidth = 20;
  ctx.beginPath();
  ctx.arc(lcx, lcy, lr - 10, 0, Math.PI * 2);
  ctx.stroke();
  // 4 maritime red stripes
  ctx.strokeStyle = '#bd3b31';
  ctx.lineWidth = 20;
  for (let i = 0; i < 4; i += 1) {
    const start = i * (Math.PI / 2) - 0.26;
    ctx.beginPath();
    ctx.arc(lcx, lcy, lr - 10, start, start + 0.52);
    ctx.stroke();
  }
  // Outer grab rope loops
  ctx.strokeStyle = '#c4a16c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(lcx, lcy, lr + 1, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#0e2238';
  ctx.beginPath();
  ctx.arc(lcx, lcy, lr - 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9ccb2';
  ctx.font = `bold 8.5px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('WATCH', lcx, lcy);
  ctx.restore();

  // 2. Coiled hemp rope hanging on an iron peg in the open wall space beside the safe
  const rx = 536;
  const ry = 368;
  ctx.save();
  ctx.fillStyle = '#334659';
  ctx.fillRect(rx - 10, ry - 48, 20, 12);
  ctx.fillStyle = '#f2cb6e';
  ctx.beginPath();
  ctx.arc(rx, ry - 42, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#362412';
  ctx.lineWidth = 10;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.ellipse(rx, ry + i * 7 - 16, 22, 30, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = '#c9a469';
  ctx.lineWidth = 6;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.ellipse(rx, ry + i * 7 - 16, 22, 30, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  drawNamePlaque(ctx, '船用纜繩', rx, ry + 36, '#c9a469', 11);
  ctx.restore();
}

function drawStormWindow(ctx, state) {
  const { cx, cy, r } = WINDOW_CIRCLE;
  const isEnding = state.screen === SCREEN_ENDING;

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();

  // Sky gradient: deep storm indigo vs golden dawn sunrise at ending!
  const sky = ctx.createLinearGradient(cx, cy - r, cx, cy + 56);
  if (isEnding) {
    sky.addColorStop(0, '#123359');
    sky.addColorStop(0.38, '#417699');
    sky.addColorStop(0.72, '#f2a85f');
    sky.addColorStop(1, '#ffe394');
  } else {
    sky.addColorStop(0, '#040b17');
    sky.addColorStop(0.58, '#0b223d');
    sky.addColorStop(1, '#1a4269');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

  // Dawn sun disc & stars at ending
  if (isEnding) {
    const sunGrad = ctx.createRadialGradient(cx + 38, cy + 28, 8, cx + 38, cy + 28, 120);
    sunGrad.addColorStop(0, 'rgba(255, 250, 214, 0.95)');
    sunGrad.addColorStop(0.35, 'rgba(255, 214, 118, 0.55)');
    sunGrad.addColorStop(1, 'rgba(255, 200, 96, 0)');
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(cx + 38, cy + 28, 120, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 248, 218, 0.85)';
    for (const [sx, sy] of [[cx - 95, cy - 88], [cx - 42, cy - 112], [cx + 68, cy - 92], [cx + 108, cy - 48]]) {
      ctx.beginPath();
      ctx.arc(sx, sy, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Lightning flash glow across stormy clouds
  if (state.lightningFlash > 0.04 && !isEnding) {
    ctx.fillStyle = `rgba(216, 242, 255, ${state.lightningFlash * 0.62})`;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  }

  // Rolling clouds
  ctx.fillStyle = isEnding ? 'rgba(255, 232, 194, 0.25)' : 'rgba(5, 14, 28, 0.68)';
  for (let i = 0; i < 5; i += 1) {
    const cloudX = cx - 165 + ((i * 86 + state.time * 9) % 360);
    const cloudY = cy - 102 + (i % 2) * 32;
    ctx.beginPath();
    ctx.ellipse(cloudX, cloudY, 74, 25, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Forked lightning bolt
  if (state.lightningFlash > 0.16 && !isEnding) {
    ctx.strokeStyle = `rgba(242, 250, 255, ${state.lightningFlash})`;
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    const startX = cx - 55 + (state.lightningSeed % 110);
    ctx.moveTo(startX, cy - r);
    ctx.lineTo(startX - 20, cy - 86);
    ctx.lineTo(startX + 14, cy - 40);
    ctx.lineTo(startX - 18, cy + 16);
    ctx.stroke();
  }

  // Active beacon flash burst when Gear Box signal rhythm ticks!
  const beamBoost = state.gearInstalled ? 0.22 + state.signalPulseFlash * 0.36 : 0;
  const beamTargetX = cx + Math.sin(state.beamAngle) * 205;
  const beamGrad = ctx.createLinearGradient(cx, cy - 140, beamTargetX, cy + 115);
  beamGrad.addColorStop(0, `rgba(255, 238, 162, ${0.42 + beamBoost})`);
  beamGrad.addColorStop(1, 'rgba(255, 218, 120, 0)');
  ctx.fillStyle = beamGrad;
  ctx.beginPath();
  ctx.moveTo(cx - 10, cy - 142);
  ctx.lineTo(beamTargetX - 96, cy + 135);
  ctx.lineTo(beamTargetX + 96, cy + 135);
  ctx.lineTo(cx + 10, cy - 142);
  ctx.closePath();
  ctx.fill();

  // Sea & horizon
  const horizonY = cy + 32;
  ctx.fillStyle = isEnding ? '#195070' : '#071a2f';
  ctx.fillRect(cx - r, horizonY, r * 2, r);

  // Shimmering dawn path on water during ending
  if (isEnding) {
    ctx.fillStyle = 'rgba(255, 224, 132, 0.55)';
    for (let i = 0; i < 6; i += 1) {
      const rw = 120 - i * 16;
      ctx.fillRect(cx + 38 - rw / 2, horizonY + 8 + i * 18, rw, 4);
    }
  }

  // Jagged reef rocks on right edge with foam splash
  ctx.fillStyle = '#091522';
  ctx.beginPath();
  ctx.moveTo(cx + 76, cy + r);
  ctx.lineTo(cx + 98, cy + 84);
  ctx.lineTo(cx + 128, cy + 102);
  ctx.lineTo(cx + 148, cy + 72);
  ctx.lineTo(cx + r, cy + 92);
  ctx.lineTo(cx + r, cy + r);
  ctx.closePath();
  ctx.fill();
  if (!isEnding) {
    const spray = 0.55 + 0.45 * Math.sin(state.time * 4.5);
    ctx.fillStyle = `rgba(225, 245, 255, ${0.38 * spray})`;
    ctx.beginPath();
    ctx.ellipse(cx + 108, cy + 86, 26, 9, -0.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Layered animated ocean waves with crisp white foam crests
  for (let layer = 0; layer < 4; layer += 1) {
    const wy = horizonY + 14 + layer * 28;
    const amp = isEnding ? 4.2 : 9.2 + layer * 1.6;
    const speed = (1.7 + layer * 0.42) * (isEnding ? 0.55 : 1);
    ctx.fillStyle = isEnding
      ? (layer % 2 === 0 ? '#184b6b' : '#236487')
      : (layer % 2 === 0 ? '#0c2742' : '#133a61');
    ctx.beginPath();
    ctx.moveTo(cx - r, cy + r);
    for (let x = cx - r; x <= cx + r; x += 12) {
      ctx.lineTo(x, wy + Math.sin(x * 0.044 + state.time * speed + layer * 1.8) * amp);
    }
    ctx.lineTo(cx + r, cy + r);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = isEnding ? 'rgba(255, 248, 224, 0.55)' : 'rgba(222, 244, 255, 0.52)';
    ctx.lineWidth = layer === 3 ? 3 : 2.2;
    ctx.beginPath();
    for (let x = cx - r; x <= cx + r; x += 12) {
      const y = wy + Math.sin(x * 0.044 + state.time * speed + layer * 1.8) * amp;
      if (x === cx - r) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Sailing ship gliding safely past reefs
  const shipX = cx - r + 42 + state.shipProgress * (r * 1.65);
  const shipY = horizonY + 16 + Math.sin(state.time * 2.1) * (isEnding ? 1.8 : 5.2);
  ctx.save();
  ctx.translate(shipX, shipY);
  ctx.rotate(Math.sin(state.time * 1.9) * (isEnding ? 0.025 : 0.095));
  ctx.fillStyle = '#07101a';
  ctx.beginPath();
  ctx.moveTo(-26, 0);
  ctx.lineTo(28, 0);
  ctx.lineTo(20, 12);
  ctx.lineTo(-18, 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f8f0dc';
  ctx.beginPath();
  ctx.moveTo(0, -2);
  ctx.lineTo(0, -34);
  ctx.lineTo(18, -6);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-4, -2);
  ctx.lineTo(-4, -26);
  ctx.lineTo(-19, -5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd875';
  ctx.beginPath();
  ctx.arc(0, -35, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Slanted driven rain streaks (fade cleanly to zero at ending!)
  if (state.rainIntensity > 0.04) {
    ctx.strokeStyle = `rgba(205, 232, 255, ${0.42 * state.rainIntensity})`;
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 64; i += 1) {
      const rx = cx - r + ((i * 47 + state.time * 165) % (r * 2 + 40)) - 20;
      const ry = cy - r + ((i * 67 + state.time * 390) % (r * 2 + 40)) - 20;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 10, ry + 24);
      ctx.stroke();
    }
  }

  ctx.restore();

  // Curved glass mullion cage & thick riveted brass porthole bezel
  ctx.save();
  ctx.strokeStyle = '#1b2e42';
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx, cy + r);
  ctx.moveTo(cx - r, cy);
  ctx.lineTo(cx + r, cy);
  ctx.stroke();
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.56, 0, Math.PI * 2);
  ctx.stroke();

  const rimGrad = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  rimGrad.addColorStop(0, '#f5d684');
  rimGrad.addColorStop(0.5, '#a87729');
  rimGrad.addColorStop(1, '#583b12');
  ctx.strokeStyle = rimGrad;
  ctx.lineWidth = 15;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#2d1c08';
  for (let i = 0; i < 16; i += 1) {
    const a = (Math.PI * 2 * i) / 16;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * (r + 4), cy + Math.sin(a) * (r + 4), 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Overhead rotating Fresnel prism drum
  drawFresnelBeacon(ctx, state, cx, 78);

  // Live Beacon Flash Rhythm Strip beneath the storm window (crucial for Lock 3!)
  drawSignalStrip(ctx, state, cx, 456);
}

function drawFresnelBeacon(ctx, state, cx, cy) {
  const isEnding = state.screen === SCREEN_ENDING;
  ctx.save();
  const sweepX = 640 + Math.sin(state.beamAngle) * 520;
  const intensity = isEnding ? 0.28 : 0.24 + state.signalPulseFlash * 0.20;
  const beam = ctx.createLinearGradient(cx, cy, sweepX, STAGE.floorY);
  beam.addColorStop(0, `rgba(255, 228, 134, ${intensity})`);
  beam.addColorStop(0.55, `rgba(255, 212, 102, ${intensity * 0.36})`);
  beam.addColorStop(1, 'rgba(255, 212, 102, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(cx - 26, cy + 12);
  ctx.lineTo(sweepX - 190, STAGE.floorY);
  ctx.lineTo(sweepX + 190, STAGE.floorY);
  ctx.lineTo(cx + 26, cy + 12);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#6b4719';
  ctx.fillRect(cx - 46, cy - 26, 92, 12);
  ctx.fillStyle = '#c48f36';
  ctx.fillRect(cx - 40, cy + 20, 80, 8);
  const lensGlow = ctx.createRadialGradient(cx, cy + 4, 4, cx, cy + 4, 42);
  lensGlow.addColorStop(0, '#fffce0');
  lensGlow.addColorStop(0.45, '#ffd463');
  lensGlow.addColorStop(1, 'rgba(255, 190, 79, 0.22)');
  ctx.fillStyle = lensGlow;
  ctx.fillRect(cx - 36, cy - 14, 72, 34);
  ctx.strokeStyle = '#f2cb6e';
  ctx.lineWidth = 2;
  for (let i = -24; i <= 24; i += 12) {
    ctx.beginPath();
    ctx.moveTo(cx + i, cy - 14);
    ctx.lineTo(cx + i, cy + 20);
    ctx.stroke();
  }
  ctx.restore();
}

function drawSignalStrip(ctx, state, cx, y) {
  if (state.screen === SCREEN_ENDING) return;
  const w = 310;
  const h = 44;
  const x = cx - w / 2;
  ctx.save();
  ctx.fillStyle = 'rgba(5, 14, 26, 0.90)';
  ctx.strokeStyle = state.gearInstalled ? '#ffd875' : '#4a627a';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();

  ctx.font = `bold 11.5px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (!state.gearInstalled) {
    ctx.fillStyle = '#b7c7d9';
    ctx.fillText('光束訊號：裝上大齒輪後顯示閃爍節奏', cx, y + h / 2);
  } else {
    ctx.fillStyle = '#ffd875';
    ctx.font = `bold 11px ${FONT}`;
    ctx.fillText('● 光束閃爍節奏紀錄（對應星座轉盤）', cx, y + 13);
    PUZZLE.signalSteps.forEach((step, idx) => {
      const sx = x + 54 + idx * 101;
      const active = idx === state.signalActiveIndex;
      ctx.fillStyle = active ? 'rgba(255, 216, 117, 0.25)' : 'rgba(255, 255, 255, 0.05)';
      ctx.strokeStyle = active ? '#ffd875' : '#4e6378';
      ctx.lineWidth = active ? 1.8 : 1;
      ctx.beginPath();
      ctx.roundRect(sx - 44, y + 21, 88, 19, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = active ? '#fff8d4' : '#d2dfed';
      ctx.font = `bold 11px ${FONT}`;
      ctx.fillText(step.label, sx, y + 31);
    });
  }
  ctx.restore();
}

function drawBookshelf(ctx, state) {
  const x = 26;
  const y = 108;
  const w = 204;
  const h = 458;

  ctx.save();
  // Drop shadow & rich carved cabinet
  ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
  ctx.beginPath();
  ctx.roundRect(x + 6, y + 8, w, h, 8);
  ctx.fill();

  ctx.fillStyle = PALETTE.woodDark;
  ctx.strokeStyle = '#8b5d24';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#180f0a';
  ctx.fillRect(x + 14, y + 16, w - 28, h - 32);

  // Dynamic sweeping beam rim highlight on bookshelf
  const glow = beamGlowAt(state, x + w / 2);
  if (glow > 0.05) {
    ctx.strokeStyle = `rgba(255, 224, 134, ${glow * 0.48})`;
    ctx.lineWidth = 4;
    ctx.strokeRect(x, y, w, h);
  }

  // Horizontal shelves
  const shelves = [y + 104, y + 220, y + 334, y + 432];
  for (const sy of shelves) {
    ctx.fillStyle = PALETTE.woodLight;
    ctx.fillRect(x + 12, sy, w - 24, 10);
    ctx.fillStyle = PALETTE.brassMid;
    ctx.fillRect(x + 12, sy, w - 24, 2);
  }

  // Row 1: Rolled sea charts & teal storm bottle
  for (let i = 0; i < 3; i += 1) {
    ctx.fillStyle = i === 1 ? '#e8d7b0' : '#d6c398';
    ctx.strokeStyle = '#6b4719';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(x + 24, y + 72 - i * 16, 88, 14, 6);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = '#2d6e73';
  ctx.fillRect(x + 132, y + 50, 32, 54);
  ctx.fillStyle = '#1d4d52';
  ctx.fillRect(x + 142, y + 34, 12, 16);
  ctx.fillStyle = 'rgba(200, 245, 245, 0.35)';
  ctx.fillRect(x + 136, y + 56, 6, 36);

  // Row 2: NUMBERED LOGBOOKS #1 - #6 (#4 is the crimson Keeper's Logbook clue for Lock 2 digit 4!)
  const books = [
    { color: '#2b4a68', h: 78, num: '1' },
    { color: '#2e593d', h: 86, num: '2' },
    { color: '#4d3363', h: 74, num: '3' },
    { color: '#9e2f28', h: 96, num: '4', special: true },
    { color: '#7a5424', h: 82, num: '5' },
    { color: '#334454', h: 76, num: '6' },
  ];
  books.forEach((b, idx) => {
    const bx = x + 20 + idx * 27;
    const by = y + 220 - b.h;
    ctx.save();
    ctx.fillStyle = b.color;
    ctx.fillRect(bx, by, 23, b.h);
    ctx.strokeStyle = b.special ? '#ffd875' : 'rgba(255, 226, 156, 0.35)';
    ctx.lineWidth = b.special ? 2.4 : 1;
    ctx.strokeRect(bx, by, 23, b.h);

    // Gold spine bands
    ctx.fillStyle = b.special ? '#ffd875' : 'rgba(236, 196, 106, 0.5)';
    ctx.fillRect(bx + 2, by + 12, 19, 3);
    ctx.fillRect(bx + 2, by + b.h - 16, 19, 3);

    // Bold spine number (clear for Lock 2!)
    ctx.fillStyle = b.special ? '#fff7d4' : '#e8dcc0';
    ctx.font = `bold ${b.special ? 15 : 13}px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(b.num, bx + 11.5, by + b.h / 2);

    if (b.special) {
      // Red ribbon bookmark peeking out
      ctx.fillStyle = '#ffd875';
      ctx.fillRect(bx + 9, by - 6, 5, 8);
    }
    ctx.restore();
  });

  // Row 3: BOLTED BRASS PLAQUE hiding the Brass Key (Lock 1!)
  const px = 46;
  const py = 342;
  const pw = 164;
  const ph = 74;
  if (!state.plaqueRemoved) {
    ctx.fillStyle = '#8b6123';
    ctx.strokeStyle = '#f2cb6e';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.roundRect(px, py, pw, ph, 6);
    ctx.fill();
    ctx.stroke();
    // 4 visible brass screw heads
    for (const [sx, sy] of [[px + 12, py + 12], [px + pw - 12, py + 12], [px + 12, py + ph - 12], [px + pw - 12, py + ph - 12]]) {
      ctx.fillStyle = '#ffe59c';
      ctx.beginPath();
      ctx.arc(sx, sy, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#3b2408';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(sx - 3.2, sy - 1.5);
      ctx.lineTo(sx + 3.2, sy + 1.5);
      ctx.stroke();
    }
    ctx.fillStyle = '#fff5d4';
    ctx.font = `bold 13px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('暗格銅牌', px + pw / 2, py + 31);
    ctx.fillStyle = '#2d1a05';
    ctx.font = `bold 11px ${FONT}`;
    ctx.fillText('需螺絲起子', px + pw / 2, py + 50);
  } else {
    // Open dark secret compartment with Brass Key gleaming inside until taken!
    ctx.fillStyle = '#090604';
    ctx.strokeStyle = '#d4a34c';
    ctx.lineWidth = 2.4;
    ctx.fillRect(px + 8, py + 4, pw - 16, ph - 8);
    ctx.strokeRect(px + 8, py + 4, pw - 16, ph - 8);
    if (!state.hasKey) {
      drawItemIcon(ctx, 'key', px + pw / 2, py + ph / 2, 40);
      drawNamePlaque(ctx, '取鑰匙', px + pw / 2, py - 10, '#ffd875', 11);
    } else {
      ctx.fillStyle = '#6e8499';
      ctx.font = `bold 12px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('暗格已空', px + pw / 2, py + ph / 2 + 4);
    }
  }

  // Row 4: Coiled spare rope & brass lantern tin
  ctx.strokeStyle = '#a8834d';
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.ellipse(x + 70, y + 408, 32, 11, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(x + 70, y + 398, 28, 9, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#c48f36';
  ctx.fillRect(x + 130, y + 368, 36, 62);
  ctx.fillStyle = '#ffd875';
  ctx.fillRect(x + 138, y + 382, 20, 26);

  // Clear plaque label above bookshelf
  drawNamePlaque(ctx, '書架日誌 #1–#6', x + w / 2, y - 14, '#ffd875', 13);
  ctx.restore();
}

function drawWallClock(ctx, state) {
  const { cx, cy, r } = CLOCK_CIRCLE;
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.beginPath();
  ctx.arc(cx + 3, cy + 5, r + 6, 0, Math.PI * 2);
  ctx.fill();

  const bezel = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  bezel.addColorStop(0, '#f5d484');
  bezel.addColorStop(0.5, '#b07e2d');
  bezel.addColorStop(1, '#5e3d12');
  ctx.fillStyle = bezel;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 5, 0, Math.PI * 2);
  ctx.fill();

  // Dynamic sweeping beam rim sheen
  const glow = beamGlowAt(state, cx);
  if (glow > 0.05) {
    ctx.strokeStyle = `rgba(255, 240, 180, ${glow * 0.5})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 8, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = '#f7efe0';
  ctx.beginPath();
  ctx.arc(cx, cy, r - 3, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < 12; i += 1) {
    const a = (i * Math.PI) / 6 - Math.PI / 2;
    const inner = i % 3 === 0 ? r - 11 : r - 9;
    ctx.strokeStyle = '#1b2b3b';
    ctx.lineWidth = i % 3 === 0 ? 2.8 : 1.5;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
    ctx.lineTo(cx + Math.cos(a) * (r - 4), cy + Math.sin(a) * (r - 4));
    ctx.stroke();
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const numR = r - 20;
  for (const h of [12, 3, 6, 9, 11]) {
    const a = (h * Math.PI) / 6 - Math.PI / 2;
    ctx.fillStyle = h === 11 ? '#b0342b' : '#13263a';
    ctx.font = h === 11 || h === 12 ? `bold 13.5px ${FONT}` : `bold 14.5px ${FONT}`;
    ctx.fillText(String(h), cx + Math.cos(a) * numR, cy + Math.sin(a) * numR);
  }

  // Stopped hands at 11:00
  ctx.lineCap = 'round';
  const hourAngle = (11 * Math.PI) / 6 - Math.PI / 2;
  ctx.strokeStyle = '#102030';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(hourAngle) * 23, cy + Math.sin(hourAngle) * 23);
  ctx.stroke();
  ctx.strokeStyle = '#b0342b';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx, cy - 30);
  ctx.stroke();

  ctx.fillStyle = '#b88635';
  ctx.beginPath();
  ctx.arc(cx, cy, 4.6, 0, Math.PI * 2);
  ctx.fill();

  drawNamePlaque(ctx, '時鐘 11:00', cx, cy + r + 20, '#ffd875', 13);
  ctx.restore();
}

function drawStarChartPoster(ctx, state) {
  const x = 418;
  const y = 88;
  const w = 174;
  const h = 198;

  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.44)';
  ctx.fillRect(x + 5, y + 7, w, h);

  ctx.fillStyle = '#0a1c33';
  ctx.strokeStyle = '#e0b050';
  ctx.lineWidth = 3;
  ctx.fillRect(x, y, w, h);
  ctx.strokeRect(x, y, w, h);

  const glow = beamGlowAt(state, x + w / 2);
  if (glow > 0.05) {
    ctx.fillStyle = `rgba(255, 224, 134, ${glow * 0.14})`;
    ctx.fillRect(x, y, w, h);
  }

  ctx.fillStyle = '#ffd875';
  ctx.font = `bold 13px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('STAR CHART · 星圖', x + w / 2, y + 23);

  const stars = [
    [x + 40, y + 64], [x + 74, y + 54],
    [x + 114, y + 62], [x + 140, y + 86],
    [x + 56, y + 124], [x + 90, y + 108], [x + 124, y + 128],
  ];
  ctx.strokeStyle = 'rgba(255, 216, 117, 0.5)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(stars[0][0], stars[0][1]);
  ctx.lineTo(stars[1][0], stars[1][1]);
  ctx.moveTo(stars[2][0], stars[2][1]);
  ctx.lineTo(stars[3][0], stars[3][1]);
  ctx.moveTo(stars[4][0], stars[4][1]);
  ctx.lineTo(stars[5][0], stars[5][1]);
  ctx.lineTo(stars[6][0], stars[6][1]);
  ctx.stroke();

  const pulse = 0.88 + 0.12 * Math.sin(state.time * 2.8);
  for (const [sx, sy] of stars) {
    drawFivePointStar(ctx, sx, sy, 8.8 * pulse, '#ffd875');
  }

  ctx.fillStyle = 'rgba(255, 216, 117, 0.14)';
  ctx.fillRect(x + 12, y + 146, w - 24, 40);
  ctx.strokeStyle = 'rgba(236, 196, 106, 0.52)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 12, y + 146, w - 24, 40);

  ctx.fillStyle = '#f8f0dc';
  ctx.font = `bold 11px ${FONT}`;
  ctx.fillText('I', x + 36, y + 157);
  ctx.fillText('II', x + 87, y + 157);
  ctx.fillText('III', x + 138, y + 157);
  drawConstellationSymbol(ctx, 'compass', x + 36, y + 173, 16, '#ffd875', 2);
  drawConstellationSymbol(ctx, 'crescent', x + 87, y + 173, 16, '#ffd875', 2);
  drawConstellationSymbol(ctx, 'anchor', x + 138, y + 173, 16, '#ffd875', 2);
  ctx.fillStyle = '#c9d7e6';
  ctx.fillText('→', x + 62, y + 174);
  ctx.fillText('→', x + 112, y + 174);

  drawNamePlaque(ctx, '星圖 · 7 顆金星', x + w / 2, y - 12, '#ffd875', 12.5);
  ctx.restore();
}

function drawWallSafe(ctx, state) {
  const x = 306;
  const y = 312;
  const w = 162;
  const h = 114;

  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
  ctx.beginPath();
  ctx.roundRect(x + 6, y + 8, w, h, 8);
  ctx.fill();

  ctx.fillStyle = '#203244';
  ctx.strokeStyle = state.safeUnlocked ? '#6de6ad' : '#65809c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();

  const glow = beamGlowAt(state, x + w / 2);
  if (glow > 0.05) {
    ctx.strokeStyle = `rgba(255, 224, 134, ${glow * 0.45})`;
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 6, y + 6, w - 12, h - 12);
  }

  ctx.strokeStyle = '#c48f36';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 12, y + 12, w - 24, h - 24);

  if (state.safeUnlocked) {
    ctx.fillStyle = '#09111a';
    ctx.fillRect(x + 18, y + 18, w - 36, h - 36);
    ctx.fillStyle = '#6de6ad';
    ctx.font = `bold 15px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('已開啟 · OPEN', x + w / 2, y + h / 2 + 5);
  } else {
    ctx.fillStyle = '#112030';
    ctx.fillRect(x + 24, y + 20, w - 48, h - 40);
    ctx.fillStyle = '#092e25';
    ctx.fillRect(x + 36, y + 27, w - 72, 22);
    ctx.fillStyle = '#7dffbe';
    ctx.font = `bold 13px "Consolas", monospace`;
    ctx.textAlign = 'center';
    ctx.fillText(state.keypadInput.padEnd(4, '_'), x + w / 2, y + 42);
    ctx.fillStyle = '#ecc46a';
    for (let row = 0; row < 3; row += 1) {
      for (let col = 0; col < 3; col += 1) {
        ctx.fillRect(x + 48 + col * 24, y + 55 + row * 12, 16, 8);
      }
    }
  }
  drawNamePlaque(ctx, '保險箱 · SAFE', x + w / 2, y - 2, '#f2cb6e', 12);
  ctx.restore();
}

function drawDeskAndOilLamp(ctx, state) {
  const x = 250;
  const y = 452;
  const w = 358;
  const h = 128;

  ctx.save();
  // Heavy timber desk
  ctx.fillStyle = '#382214';
  ctx.strokeStyle = '#6b4528';
  ctx.lineWidth = 3;
  ctx.fillRect(x, y, w, h);
  ctx.strokeRect(x, y, w, h);

  // Tabletop lip with brass edge trim
  ctx.fillStyle = '#5e3b22';
  ctx.fillRect(x - 10, y - 8, w + 20, 18);
  ctx.fillStyle = '#c8963e';
  ctx.fillRect(x - 10, y + 8, w + 20, 3);

  // GLOWING BRASS OIL LAMP on desk left edge (major atmospheric centerpiece!)
  const lx = 290;
  const ly = 444;
  const flicker = 0.92 + 0.08 * Math.sin(state.time * 9.5);
  const lampAura = ctx.createRadialGradient(lx, ly - 26, 6, lx, ly - 20, 175 * flicker);
  lampAura.addColorStop(0, 'rgba(255, 224, 128, 0.56)');
  lampAura.addColorStop(0.35, 'rgba(255, 178, 72, 0.24)');
  lampAura.addColorStop(1, 'rgba(255, 160, 48, 0)');
  ctx.fillStyle = lampAura;
  ctx.fillRect(lx - 180, ly - 190, 360, 320);

  // Oil lamp base & handle
  ctx.fillStyle = '#c48f36';
  ctx.beginPath();
  ctx.ellipse(lx, ly, 20, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(lx - 12, ly - 14, 24, 14);
  ctx.strokeStyle = '#f2cb6e';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(lx - 14, ly - 8, 7, 0.5 * Math.PI, 1.5 * Math.PI);
  ctx.stroke();
  // Glass chimney
  ctx.fillStyle = 'rgba(255, 242, 204, 0.34)';
  ctx.strokeStyle = 'rgba(255, 232, 164, 0.72)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(lx - 9, ly - 14);
  ctx.quadraticCurveTo(lx - 15, ly - 32, lx - 6, ly - 52);
  ctx.lineTo(lx + 6, ly - 52);
  ctx.quadraticCurveTo(lx + 15, ly - 32, lx + 9, ly - 14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Dancing flame
  ctx.fillStyle = '#fff9d6';
  ctx.beginPath();
  ctx.ellipse(lx, ly - 28, 4.2 * flicker, 9.5 * flicker, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff9d2e';
  ctx.beginPath();
  ctx.ellipse(lx, ly - 26, 2.4, 5.5 * flicker, 0, 0, Math.PI * 2);
  ctx.fill();

  // SCREWDRIVER resting beside the Oil Lamp (Lock 1 step 1 pickup!)
  if (!state.screwdriverPicked) {
    ctx.save();
    ctx.translate(352, 439);
    ctx.rotate(1.42);
    ctx.shadowColor = '#ffd875';
    ctx.shadowBlur = 12;
    drawItemIcon(ctx, 'screwdriver', 0, 0, 38);
    ctx.restore();
    drawNamePlaque(ctx, '螺絲起子', 356, 412, '#ffd875', 11.5);
  }

  // Inkwell & brass spyglass on right edge
  ctx.fillStyle = '#182430';
  ctx.fillRect(x + 286, y - 26, 18, 18);
  ctx.fillStyle = '#ecc46a';
  ctx.fillRect(x + 240, y - 18, 38, 10);

  // Desk Drawer supporting smooth half-open progress (`0.52` on cover shot!)
  const dx = 324;
  const dw = 210;
  const dh = 74;
  const slideOffset = state.drawerProgress * 22;
  const dy = 472 + slideOffset;

  if (state.drawerProgress > 0.05) {
    // Warm recessed drawer cavity showing Clue Note edge peeking out when half-open!
    ctx.fillStyle = '#170d07';
    ctx.fillRect(dx, 472, dw, slideOffset + 10);
    if (!state.drawerOpen && state.drawerProgress > 0.25) {
      ctx.fillStyle = '#f2e1b6';
      ctx.fillRect(dx + 68, 474, 72, Math.min(18, slideOffset));
      ctx.fillStyle = '#c04438';
      ctx.beginPath();
      ctx.arc(dx + 126, 480, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.fillStyle = '#4e301c';
  ctx.strokeStyle = state.drawerOpen ? '#6de6ad' : '#e0b050';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(dx, dy, dw, dh, 5);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f2cb6e';
  ctx.beginPath();
  ctx.roundRect(dx + dw / 2 - 28, dy + 16, 56, 10, 4);
  ctx.fill();

  if (!state.drawerOpen) {
    ctx.fillStyle = '#c48f36';
    ctx.beginPath();
    ctx.arc(dx + dw / 2, dy + 49, 10.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#140b05';
    ctx.beginPath();
    ctx.arc(dx + dw / 2, dy + 47, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(dx + dw / 2 - 2, dy + 47, 4, 8);
    if (state.drawerProgress > 0.2) {
      drawNamePlaque(ctx, '抽屜半開 · 用鑰匙', dx + dw / 2, 460, '#ffd875', 11.5);
    }
  } else {
    ctx.fillStyle = '#6de6ad';
    ctx.font = `bold 13.5px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('已解鎖 · UNLOCKED', dx + dw / 2, dy + 54);
  }
  ctx.restore();
}

function drawGearMechanismAndDial(ctx, state) {
  const gx = 948;
  const gy = 280;
  const gw = 122;
  const gh = 112;

  ctx.save();
  ctx.fillStyle = '#142434';
  ctx.strokeStyle = '#c8963e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(gx, gy, gw, gh, 8);
  ctx.fill();
  ctx.stroke();

  drawNamePlaque(ctx, '齒輪機關', gx + gw / 2, gy - 4, '#ffd875', 12);

  ctx.save();
  ctx.translate(gx + 36, gy + 64);
  ctx.rotate(-state.gearRotation * 1.45);
  drawItemIcon(ctx, 'gear', 0, 0, 34);
  ctx.restore();

  const slotX = gx + 79;
  const slotY = gy + 62;
  if (state.gearInstalled) {
    ctx.save();
    ctx.translate(slotX, slotY);
    ctx.rotate(state.gearRotation);
    drawItemIcon(ctx, 'gear', 0, 0, 56);
    ctx.restore();
  } else {
    ctx.strokeStyle = 'rgba(255, 216, 117, 0.72)';
    ctx.setLineDash([5, 4]);
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(slotX, slotY, 26, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#0f1c28';
    ctx.beginPath();
    ctx.arc(slotX, slotY, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd875';
    ctx.font = `bold 11.5px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('缺大齒輪', slotX, slotY + 38);
  }

  const dx = 948;
  const dy = 404;
  const dw = 122;
  const dh = 120;
  ctx.fillStyle = '#142434';
  ctx.strokeStyle = state.dialSolved ? '#6de6ad' : state.gearInstalled ? '#ffd875' : '#6c8196';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(dx, dy, dw, dh, 8);
  ctx.fill();
  ctx.stroke();

  drawNamePlaque(ctx, '星座轉盤', dx + dw / 2, dy - 2, state.dialSolved ? '#6de6ad' : '#ffd875', 12);

  const dcx = dx + dw / 2;
  const dcy = dy + 64;
  ctx.fillStyle = '#0b1826';
  ctx.strokeStyle = '#c48f36';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(dcx, dcy, 38, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const symPositions = [[dcx - 20, dcy - 8], [dcx, dcy + 14], [dcx + 20, dcy - 8]];
  for (let i = 0; i < 3; i += 1) {
    const sym = PUZZLE.dialSymbols[state.dialIndices[i]];
    drawConstellationSymbol(ctx, sym, symPositions[i][0], symPositions[i][1], 14, state.dialSolved ? '#6de6ad' : '#ffd875', 2);
  }
  ctx.fillStyle = state.dialSolved ? '#6de6ad' : state.gearInstalled ? '#ffd875' : '#a8bacd';
  ctx.font = `bold 11px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(state.dialSolved ? '已對齊' : state.gearInstalled ? '點擊旋轉' : '需先裝齒輪', dcx, dy + 112);
  ctx.restore();
}

function drawHeavyIronDoor(ctx, state) {
  const x = 1084;
  const y = 124;
  const w = 168;
  const h = 448;
  const open = state.doorOpenProgress;

  ctx.save();
  ctx.fillStyle = '#182430';
  ctx.strokeStyle = '#4f657a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(x - 6, y - 6, w + 12, h + 10, [14, 14, 0, 0]);
  ctx.fill();
  ctx.stroke();

  // Golden dawn harbor vista behind the open iron door
  if (open > 0.01) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();

    const vista = ctx.createLinearGradient(x, y, x, y + h);
    vista.addColorStop(0, '#14385c');
    vista.addColorStop(0.28, '#417699');
    vista.addColorStop(0.50, '#ffd478');
    vista.addColorStop(0.60, '#2a6f8f');
    vista.addColorStop(1, '#0c2b45');
    ctx.fillStyle = vista;
    ctx.fillRect(x, y, w, h);

    ctx.fillStyle = 'rgba(255, 248, 220, 0.9)';
    for (const [sx, sy, sr] of [[x + 32, y + 36, 1.8], [x + 86, y + 24, 2.2], [x + 132, y + 52, 1.6], [x + 56, y + 74, 1.4]]) {
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }

    const fan = ctx.createLinearGradient(x + 10, y + 30, x + 150, y + 340);
    fan.addColorStop(0, 'rgba(255, 238, 168, 0.72)');
    fan.addColorStop(0.65, 'rgba(255, 218, 120, 0.28)');
    fan.addColorStop(1, 'rgba(255, 218, 120, 0)');
    ctx.fillStyle = fan;
    ctx.beginPath();
    ctx.moveTo(x - 10, y + 10);
    ctx.lineTo(x + w + 20, y + 240);
    ctx.lineTo(x + w + 20, y + 370);
    ctx.lineTo(x - 10, y + 150);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 248, 224, 0.48)';
    ctx.lineWidth = 2;
    for (let wy = y + 286; wy < y + h - 10; wy += 24) {
      ctx.beginPath();
      for (let wx = x; wx <= x + w; wx += 14) {
        const yOff = wy + Math.sin(wx * 0.08 + state.time * 1.6 + wy) * 3;
        if (wx === x) ctx.moveTo(wx, yOff);
        else ctx.lineTo(wx, yOff);
      }
      ctx.stroke();
    }

    const shipY = y + 276 + Math.sin(state.time * 1.6) * 2.2;
    ctx.fillStyle = '#091726';
    ctx.beginPath();
    ctx.moveTo(x + 36, shipY);
    ctx.lineTo(x + 122, shipY);
    ctx.lineTo(x + 109, shipY + 18);
    ctx.lineTo(x + 48, shipY + 18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff5d8';
    ctx.beginPath();
    ctx.moveTo(x + 80, shipY - 2);
    ctx.lineTo(x + 80, shipY - 62);
    ctx.lineTo(x + 116, shipY - 12);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 74, shipY - 2);
    ctx.lineTo(x + 74, shipY - 46);
    ctx.lineTo(x + 48, shipY - 10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd875';
    ctx.beginPath();
    ctx.arc(x + 78, shipY - 64, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const leafWidth = w * (1 - open * 0.84);
  if (leafWidth > 8) {
    ctx.fillStyle = '#24374a';
    ctx.strokeStyle = '#607891';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(x, y, leafWidth, h, [10, 10, 0, 0]);
    ctx.fill();
    ctx.stroke();

    if (leafWidth > 60) {
      ctx.strokeStyle = '#152330';
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 16, y + 26, leafWidth - 32, 162);
      ctx.strokeRect(x + 16, y + 234, leafWidth - 32, 182);

      ctx.fillStyle = '#9aaec2';
      for (let ry = y + 20; ry < y + h - 20; ry += 38) {
        ctx.beginPath();
        ctx.arc(x + 10, ry, 2.5, 0, Math.PI * 2);
        ctx.arc(x + leafWidth - 10, ry, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }

      const pcx = x + leafWidth / 2;
      const pcy = y + 108;
      ctx.fillStyle = '#b88635';
      ctx.beginPath();
      ctx.arc(pcx, pcy, 29, 0, Math.PI * 2);
      ctx.fill();
      const portGrad = ctx.createRadialGradient(pcx - 6, pcy - 6, 3, pcx, pcy, 22);
      portGrad.addColorStop(0, '#2a5a85');
      portGrad.addColorStop(1, '#071424');
      ctx.fillStyle = portGrad;
      ctx.beginPath();
      ctx.arc(pcx, pcy, 21, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(180, 220, 255, 0.35)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(pcx, pcy, 15, Math.PI * 1.1, Math.PI * 1.55);
      ctx.stroke();

      const wcy = y + 292;
      ctx.save();
      ctx.translate(pcx, wcy);
      ctx.rotate(open * Math.PI * 1.4);
      ctx.strokeStyle = state.doorUnlocked ? '#6de6ad' : '#f2cb6e';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(0, 0, 34, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 4; i += 1) {
        const a = (i * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * -36, Math.sin(a) * -36);
        ctx.lineTo(Math.cos(a) * 36, Math.sin(a) * 36);
        ctx.stroke();
      }
      ctx.fillStyle = '#f2cb6e';
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      drawNamePlaque(ctx, '厚重鐵門 · EXIT', pcx, y + 214, '#f2cb6e', 12.5);
    }
  }
  ctx.restore();
}

function drawRoomLightningOverlay(ctx, state) {
  if (state.lightningFlash <= 0.05 || state.screen === SCREEN_ENDING) return;
  ctx.save();
  ctx.fillStyle = `rgba(186, 226, 255, ${state.lightningFlash * 0.22})`;
  ctx.fillRect(0, STAGE.hudHeight, STAGE.width, STAGE.inventoryY - STAGE.hudHeight);
  ctx.restore();
}

function drawHotspotHighlights(ctx, state) {
  const activeId = state.hoveredId || (state.focusIndex >= 0 ? HOTSPOTS[state.focusIndex]?.id : null);
  if (!activeId || state.modal !== 'none' || state.screen === SCREEN_ENDING) return;
  const spot = HOTSPOTS.find((h) => h.id === activeId);
  if (!spot) return;

  ctx.save();
  ctx.strokeStyle = '#ffd875';
  ctx.lineWidth = 3.5;
  ctx.shadowColor = '#ffd875';
  ctx.shadowBlur = 16;
  if (spot.id === 'clock') {
    ctx.beginPath();
    ctx.arc(CLOCK_CIRCLE.cx, CLOCK_CIRCLE.cy, CLOCK_CIRCLE.r + 7, 0, Math.PI * 2);
    ctx.stroke();
  } else if (spot.id === 'window') {
    ctx.beginPath();
    ctx.arc(WINDOW_CIRCLE.cx, WINDOW_CIRCLE.cy, WINDOW_CIRCLE.r + 8, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.roundRect(spot.x - 3, spot.y - 3, spot.w + 6, spot.h + 6, 8);
    ctx.stroke();
  }
  ctx.restore();

  // Larger dark-backed floating tooltip (legible at 1/4 screenshot size!)
  const label = `${spot.label} · ${spot.en}`;
  drawNamePlaque(
    ctx,
    label,
    Math.max(115, Math.min(STAGE.width - 115, spot.x + spot.w / 2)),
    Math.max(STAGE.hudHeight + 22, spot.y - 24),
    '#ffd875',
    16,
  );
}

export function drawRoom(ctx, state) {
  drawTowerBackground(ctx, state);
  drawWallProps(ctx);
  drawStormWindow(ctx, state);
  drawBookshelf(ctx, state);
  drawWallClock(ctx, state);
  drawStarChartPoster(ctx, state);
  drawWallSafe(ctx, state);
  drawDeskAndOilLamp(ctx, state);
  drawGearMechanismAndDial(ctx, state);
  drawHeavyIronDoor(ctx, state);
  drawRoomLightningOverlay(ctx, state);
  drawHotspotHighlights(ctx, state);
}
