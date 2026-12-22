// Renders the entire stormy midnight lighthouse lantern room on one 1280x720 canvas frame:
// curved riveted tower wall, huge round storm window, rotating Fresnel beam, bookshelf,
// stopped clock (11:00), star chart poster (7 gold stars + I->II->III order), bolted safe,
// keeper's desk & drawer, gear mechanism, constellation dial, and heavy riveted iron door.

import { CLOCK_CIRCLE, FONT, HOTSPOTS, PALETTE, STAGE, WINDOW_CIRCLE } from './config.js';
import { drawConstellationSymbol, drawFivePointStar, drawItemIcon } from './icons.js';
import { SCREEN_ENDING } from './state.js';

function drawTowerBackground(ctx, state) {
  // Deep curved cylindrical wall gradient
  const bg = ctx.createRadialGradient(766, 250, 90, 640, 320, 820);
  bg.addColorStop(0, '#1e4266');
  bg.addColorStop(0.45, '#122842');
  bg.addColorStop(1, '#081526');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, STAGE.width, STAGE.floorY);

  // Subtle curved masonry/steel panel ribs reinforcing cylindrical lighthouse shape
  ctx.strokeStyle = 'rgba(130, 175, 220, 0.08)';
  ctx.lineWidth = 2;
  for (let x = 80; x <= 1220; x += 95) {
    const curve = (x - 640) * 0.06;
    ctx.beginPath();
    ctx.moveTo(x, STAGE.hudHeight);
    ctx.quadraticCurveTo(x + curve, 320, x, STAGE.floorY);
    ctx.stroke();
  }

  // Horizontal riveted iron tower bands
  for (const bandY of [96, 302, 558]) {
    ctx.fillStyle = '#192a3d';
    ctx.fillRect(0, bandY, STAGE.width, 10);
    ctx.fillStyle = 'rgba(236, 196, 106, 0.22)';
    for (let rx = 24; rx < STAGE.width; rx += 42) {
      ctx.beginPath();
      ctx.arc(rx, bandY + 5, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Brass maritime steam pipe running left-to-top
  ctx.strokeStyle = '#916728';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(246, 572);
  ctx.lineTo(246, 92);
  ctx.lineTo(640, 92);
  ctx.stroke();
  ctx.strokeStyle = '#d4a34c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(243, 572);
  ctx.lineTo(243, 90);
  ctx.lineTo(640, 90);
  ctx.stroke();

  // Pressure gauge on the brass pipe
  ctx.fillStyle = '#ecc46a';
  ctx.beginPath();
  ctx.arc(246, 260, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2e8cf';
  ctx.beginPath();
  ctx.arc(246, 260, 12.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b03b31';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(246, 260);
  ctx.lineTo(246 + Math.cos(-0.6 + Math.sin(state.time) * 0.15) * 9, 260 + Math.sin(-0.6 + Math.sin(state.time) * 0.15) * 9);
  ctx.stroke();

  // Lightning ambient flash inside the room
  if (state.lightningFlash > 0.05) {
    ctx.fillStyle = `rgba(180, 224, 255, ${state.lightningFlash * 0.14})`;
    ctx.fillRect(0, STAGE.hudHeight, STAGE.width, STAGE.floorY - STAGE.hudHeight);
  }

  // Timber & steel grating floor
  const floorGrad = ctx.createLinearGradient(0, STAGE.floorY, 0, STAGE.inventoryY);
  floorGrad.addColorStop(0, '#2a1f16');
  floorGrad.addColorStop(1, '#14100d');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, STAGE.floorY, STAGE.width, STAGE.inventoryY - STAGE.floorY);
  ctx.strokeStyle = '#4a3522';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, STAGE.floorY);
  ctx.lineTo(STAGE.width, STAGE.floorY);
  ctx.stroke();
  for (let px = 60; px < STAGE.width; px += 120) {
    ctx.beginPath();
    ctx.moveTo(px, STAGE.floorY);
    ctx.lineTo(px + (px - 640) * 0.09, STAGE.inventoryY);
    ctx.stroke();
  }
}

function drawStormWindow(ctx, state) {
  const { cx, cy, r } = WINDOW_CIRCLE;
  const isEnding = state.screen === SCREEN_ENDING;

  ctx.save();
  // Clip circular storm viewport
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();

  // Night sky gradient (brightens softly with golden dawn glow at ending)
  const sky = ctx.createLinearGradient(cx, cy - r, cx, cy + 50);
  if (isEnding) {
    sky.addColorStop(0, '#0c2340');
    sky.addColorStop(0.55, '#1f4e78');
    sky.addColorStop(1, '#7ea89f');
  } else {
    sky.addColorStop(0, '#040c18');
    sky.addColorStop(0.65, '#0b223d');
    sky.addColorStop(1, '#173c61');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

  // Lightning flash glow
  if (state.lightningFlash > 0.05) {
    ctx.fillStyle = `rgba(210, 238, 255, ${state.lightningFlash * 0.55})`;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  }

  // Soft storm clouds
  ctx.fillStyle = isEnding ? 'rgba(180, 210, 230, 0.16)' : 'rgba(6, 16, 30, 0.58)';
  for (let i = 0; i < 4; i += 1) {
    const cloudX = cx - 140 + ((i * 95 + state.time * 8) % 340);
    const cloudY = cy - 95 + (i % 2) * 32;
    ctx.beginPath();
    ctx.ellipse(cloudX, cloudY, 72, 24, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Lightning bolt fork
  if (state.lightningFlash > 0.18 && !isEnding) {
    ctx.strokeStyle = `rgba(235, 248, 255, ${state.lightningFlash})`;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    const startX = cx - 60 + (state.lightningSeed % 120);
    ctx.moveTo(startX, cy - r);
    ctx.lineTo(startX - 18, cy - 88);
    ctx.lineTo(startX + 12, cy - 42);
    ctx.lineTo(startX - 14, cy + 12);
    ctx.stroke();
  }

  // Distant lighthouse beam sweeping across the ocean waves
  const beamTargetX = cx + Math.sin(state.beamAngle) * 210;
  ctx.save();
  const beamGrad = ctx.createLinearGradient(cx, cy - 135, beamTargetX, cy + 115);
  beamGrad.addColorStop(0, isEnding ? 'rgba(255, 235, 155, 0.65)' : 'rgba(255, 218, 120, 0.42)');
  beamGrad.addColorStop(1, 'rgba(255, 218, 120, 0)');
  ctx.fillStyle = beamGrad;
  ctx.beginPath();
  ctx.moveTo(cx - 8, cy - 135);
  ctx.lineTo(beamTargetX - 88, cy + 135);
  ctx.lineTo(beamTargetX + 88, cy + 135);
  ctx.lineTo(cx + 8, cy - 135);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Horizon line & deep rolling sea waves
  const horizonY = cy + 36;
  ctx.fillStyle = isEnding ? '#0f3854' : '#081b30';
  ctx.fillRect(cx - r, horizonY, r * 2, r);

  // Jagged reef rocks on the lower right of the bay
  ctx.fillStyle = '#0c1826';
  ctx.beginPath();
  ctx.moveTo(cx + 75, cy + r);
  ctx.lineTo(cx + 96, cy + 88);
  ctx.lineTo(cx + 126, cy + 104);
  ctx.lineTo(cx + 146, cy + 78);
  ctx.lineTo(cx + r, cy + 98);
  ctx.lineTo(cx + r, cy + r);
  ctx.closePath();
  ctx.fill();

  // Animated wave layers
  for (let layer = 0; layer < 4; layer += 1) {
    const wy = horizonY + 14 + layer * 28;
    const amp = isEnding ? 5 : 8 + layer * 1.6;
    const speed = (1.6 + layer * 0.45) * (isEnding ? 0.65 : 1);
    ctx.fillStyle = layer % 2 === 0 ? '#0d2945' : '#123659';
    ctx.beginPath();
    ctx.moveTo(cx - r, cy + r);
    for (let x = cx - r; x <= cx + r; x += 14) {
      const y = wy + Math.sin(x * 0.042 + state.time * speed + layer * 1.7) * amp;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(cx + r, cy + r);
    ctx.closePath();
    ctx.fill();

    // Sea foam crest
    ctx.strokeStyle = isEnding ? 'rgba(225, 248, 255, 0.45)' : 'rgba(215, 238, 255, 0.34)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = cx - r; x <= cx + r; x += 14) {
      const y = wy + Math.sin(x * 0.042 + state.time * speed + layer * 1.7) * amp;
      if (x === cx - r) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Sailing ship (steady beacon-lit silhouette moving safely past reefs!)
  const shipX = cx - r + 40 + state.shipProgress * (r * 1.7);
  const shipY = horizonY + 18 + Math.sin(state.time * 2.1) * (isEnding ? 2 : 5);
  ctx.save();
  ctx.translate(shipX, shipY);
  ctx.rotate(Math.sin(state.time * 1.8) * (isEnding ? 0.03 : 0.09));
  ctx.fillStyle = '#07101b';
  ctx.beginPath();
  ctx.moveTo(-22, 0);
  ctx.lineTo(24, 0);
  ctx.lineTo(17, 10);
  ctx.lineTo(-16, 10);
  ctx.closePath();
  ctx.fill();
  // Mast & sails
  ctx.fillStyle = '#e7edf5';
  ctx.beginPath();
  ctx.moveTo(-1, -2);
  ctx.lineTo(-1, -30);
  ctx.lineTo(14, -6);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-4, -2);
  ctx.lineTo(-4, -22);
  ctx.lineTo(-16, -5);
  ctx.closePath();
  ctx.fill();
  // Warm amber mast lantern
  ctx.fillStyle = '#ffd875';
  ctx.beginPath();
  ctx.arc(0, -31, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Slanted storm rain streaks
  if (!isEnding) {
    ctx.strokeStyle = 'rgba(186, 222, 255, 0.25)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 42; i += 1) {
      const rx = cx - r + ((i * 53 + state.time * 145) % (r * 2 + 40)) - 20;
      const ry = cy - r + ((i * 71 + state.time * 360) % (r * 2 + 40)) - 20;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 9, ry + 20);
      ctx.stroke();
    }
  }

  ctx.restore();

  // Classic lighthouse curved mullion glass frame
  ctx.save();
  ctx.strokeStyle = '#1f3347';
  ctx.lineWidth = 6;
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
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.56, 0, Math.PI * 2);
  ctx.stroke();

  // Outer brass bolted porthole rim
  const rimGrad = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  rimGrad.addColorStop(0, '#ecc46a');
  rimGrad.addColorStop(0.5, '#9d702a');
  rimGrad.addColorStop(1, '#5e4014');
  ctx.strokeStyle = rimGrad;
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
  ctx.stroke();

  // Rim brass rivets
  ctx.fillStyle = '#2d1c08';
  for (let i = 0; i < 16; i += 1) {
    const a = (Math.PI * 2 * i) / 16;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * (r + 4), cy + Math.sin(a) * (r + 4), 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Overhead rotating Fresnel prism lantern drum (signature lighthouse cue!)
  drawFresnelBeacon(ctx, state, cx, 78);
}

function drawFresnelBeacon(ctx, state, cx, cy) {
  ctx.save();
  // Soft volumetric beam sweeping across the room interior
  const sweepX = 640 + Math.sin(state.beamAngle) * 520;
  const beam = ctx.createLinearGradient(cx, cy, sweepX, STAGE.floorY);
  beam.addColorStop(0, 'rgba(255, 224, 128, 0.24)');
  beam.addColorStop(0.55, 'rgba(255, 212, 102, 0.08)');
  beam.addColorStop(1, 'rgba(255, 212, 102, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(cx - 24, cy + 12);
  ctx.lineTo(sweepX - 180, STAGE.floorY);
  ctx.lineTo(sweepX + 180, STAGE.floorY);
  ctx.lineTo(cx + 24, cy + 12);
  ctx.closePath();
  ctx.fill();

  // Brass hanging cage & stepped Fresnel lens drum
  ctx.fillStyle = '#6b4719';
  ctx.fillRect(cx - 44, cy - 26, 88, 12);
  ctx.fillStyle = '#b88635';
  ctx.fillRect(cx - 38, cy + 20, 76, 8);
  const lensGlow = ctx.createRadialGradient(cx, cy + 4, 4, cx, cy + 4, 34);
  lensGlow.addColorStop(0, '#fff7d4');
  lensGlow.addColorStop(0.45, '#ffd463');
  lensGlow.addColorStop(1, 'rgba(255, 190, 79, 0.2)');
  ctx.fillStyle = lensGlow;
  ctx.fillRect(cx - 34, cy - 14, 68, 34);
  ctx.strokeStyle = '#ecc46a';
  ctx.lineWidth = 2;
  for (let i = -24; i <= 24; i += 12) {
    ctx.beginPath();
    ctx.moveTo(cx + i, cy - 14);
    ctx.lineTo(cx + i, cy + 20);
    ctx.stroke();
  }
  ctx.restore();
}

function drawBookshelf(ctx, state) {
  const x = 30;
  const y = 112;
  const w = 198;
  const h = 454;

  // Main wooden maritime cabinet
  ctx.fillStyle = PALETTE.woodDark;
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();

  // Recessed interior bays
  ctx.fillStyle = '#1b110b';
  ctx.fillRect(x + 14, y + 18, w - 28, h - 36);

  // Hanging amber oil sconce warming the left wall
  const sconceGlow = ctx.createRadialGradient(x + w + 2, 168, 6, x + w + 2, 168, 128);
  sconceGlow.addColorStop(0, 'rgba(255, 214, 112, 0.35)');
  sconceGlow.addColorStop(1, 'rgba(255, 214, 112, 0)');
  ctx.fillStyle = sconceGlow;
  ctx.fillRect(x - 20, 48, 320, 260);

  // Four horizontal shelves
  const shelves = [y + 106, y + 216, y + 328, y + 432];
  for (const sy of shelves) {
    ctx.fillStyle = PALETTE.woodLight;
    ctx.fillRect(x + 12, sy, w - 24, 10);
    ctx.fillStyle = PALETTE.brassMid;
    ctx.fillRect(x + 12, sy, w - 24, 2);
  }

  // Row 1: Rolled sea charts & brass spyglass
  ctx.fillStyle = '#dfd0ab';
  ctx.strokeStyle = '#6b4719';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.roundRect(x + 26, y + 74 - i * 16, 84, 14, 6);
    ctx.fill();
    ctx.stroke();
  }
  // Brass bottle & lantern oil tin
  ctx.fillStyle = '#3a6b6e';
  ctx.fillRect(x + 132, y + 54, 28, 52);
  ctx.fillStyle = '#254a4d';
  ctx.fillRect(x + 140, y + 38, 12, 16);

  // Row 2: Maritime logbooks + THE SECRET TILTED LOGBOOK (Lock 1!)
  const colors = ['#592622', '#1d3a54', '#2e4a36', '#754e22', '#3d284d', '#6b2a26'];
  for (let i = 0; i < colors.length; i += 1) {
    const bx = x + 22 + i * 24;
    if (i === 3) {
      // Secret tilted brass-spined logbook concealing the Brass Key!
      ctx.save();
      ctx.translate(bx + 12, y + 216);
      if (state.bookPulled) {
        // Dark hollow secret compartment exposed
        ctx.fillStyle = '#0b0705';
        ctx.fillRect(-10, -86, 26, 84);
        ctx.strokeStyle = '#b88635';
        ctx.lineWidth = 1.8;
        ctx.strokeRect(-10, -86, 26, 84);
      } else {
        ctx.rotate(-0.14);
        ctx.fillStyle = '#8b5e1d';
        ctx.strokeStyle = '#ffd875';
        ctx.lineWidth = 2.4;
        ctx.fillRect(-11, -92, 22, 92);
        ctx.strokeRect(-11, -92, 22, 92);
        // Subtle pulsing golden gleam inviting click
        const pulse = 0.5 + 0.5 * Math.sin(state.time * 4);
        ctx.fillStyle = `rgba(255, 226, 130, ${0.45 + pulse * 0.45})`;
        ctx.fillRect(-3, -72, 6, 14);
        ctx.fillRect(-3, -34, 6, 8);
      }
      ctx.restore();
      continue;
    }
    const bh = 74 + (i % 3) * 10;
    ctx.fillStyle = colors[i];
    ctx.fillRect(bx, y + 216 - bh, 20, bh);
    ctx.fillStyle = 'rgba(236, 196, 106, 0.55)';
    ctx.fillRect(bx + 2, y + 216 - bh + 12, 16, 4);
    ctx.fillRect(bx + 2, y + 216 - 20, 16, 3);
  }

  // Row 3: Thick binders & compass box
  for (let i = 0; i < 4; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? '#2b3e4f' : '#5e3c24';
    ctx.fillRect(x + 24 + i * 26, y + 252, 22, 76);
  }
  ctx.fillStyle = '#8c6228';
  ctx.fillRect(x + 132, y + 292, 42, 36);
  ctx.strokeStyle = '#ecc46a';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 132, y + 292, 42, 36);

  // Row 4: Coiled rope & spare brass lantern
  ctx.strokeStyle = '#9c7d50';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.ellipse(x + 68, y + 408, 32, 12, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(x + 68, y + 398, 28, 10, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#b88635';
  ctx.fillRect(x + 128, y + 368, 34, 62);
  ctx.fillStyle = '#ffcf5c';
  ctx.fillRect(x + 136, y + 382, 18, 26);

  // Crisp badge above the tilted secret book
  if (!state.bookPulled) {
    ctx.fillStyle = 'rgba(20, 14, 6, 0.88)';
    ctx.strokeStyle = '#ffd875';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(x + 76, y + 109, 64, 20, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffd875';
    ctx.font = `bold 11.5px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('★ 暗格', x + 108, y + 119.5);
  }
}

function drawWallClock(ctx) {
  const { cx, cy, r } = CLOCK_CIRCLE;
  ctx.save();
  // Brass frame shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.beginPath();
  ctx.arc(cx + 3, cy + 5, r + 6, 0, Math.PI * 2);
  ctx.fill();

  // Ornate brass bezel
  const bezel = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  bezel.addColorStop(0, '#f2cf7e');
  bezel.addColorStop(0.5, '#b07e2d');
  bezel.addColorStop(1, '#634112');
  ctx.fillStyle = bezel;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 5, 0, Math.PI * 2);
  ctx.fill();

  // Cream clock dial
  ctx.fillStyle = '#f5ecd4';
  ctx.beginPath();
  ctx.arc(cx, cy, r - 3, 0, Math.PI * 2);
  ctx.fill();

  // Hour tick marks (short outer ticks so numerals stay clean)
  ctx.strokeStyle = '#1b2b3b';
  for (let i = 0; i < 12; i += 1) {
    const a = (i * Math.PI) / 6 - Math.PI / 2;
    const inner = i % 3 === 0 ? r - 11 : r - 9;
    ctx.lineWidth = i % 3 === 0 ? 2.8 : 1.5;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
    ctx.lineTo(cx + Math.cos(a) * (r - 4), cy + Math.sin(a) * (r - 4));
    ctx.stroke();
  }

  // Bold numerals placed cleanly on an inner ring — zero overlap with clock hands!
  ctx.font = `bold 13px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const numR = r - 20;
  for (let h = 1; h <= 12; h += 1) {
    if (h !== 12 && h !== 3 && h !== 6 && h !== 9 && h !== 11) continue;
    const a = (h * Math.PI) / 6 - Math.PI / 2;
    ctx.fillStyle = h === 11 ? '#b0342b' : '#13263a';
    ctx.font = h === 11 || h === 12 ? `bold 13px ${FONT}` : `bold 14px ${FONT}`;
    ctx.fillText(String(h), cx + Math.cos(a) * numR, cy + Math.sin(a) * numR);
  }

  // Stopped hands at 11:00 (shortened neatly inside numeral ring)
  ctx.lineCap = 'round';
  const hourAngle = (11 * Math.PI) / 6 - Math.PI / 2;
  ctx.strokeStyle = '#102030';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(hourAngle) * 23, cy + Math.sin(hourAngle) * 23);
  ctx.stroke();
  ctx.lineWidth = 3.2;
  ctx.strokeStyle = '#b0342b';
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx, cy - 30);
  ctx.stroke();

  // Center pin
  ctx.fillStyle = '#b88635';
  ctx.beginPath();
  ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // Brass "11:00" plaque below clock rim
  ctx.fillStyle = '#24180c';
  ctx.strokeStyle = '#ecc46a';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(cx - 32, cy + r + 8, 64, 21, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffd875';
  ctx.font = `bold 12px ${FONT}`;
  ctx.fillText('11:00', cx, cy + r + 19);

  // Subtle glass crack signifying stopped clock
  ctx.strokeStyle = 'rgba(20, 40, 60, 0.32)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(cx + 12, cy - 40);
  ctx.lineTo(cx + 4, cy - 8);
  ctx.lineTo(cx + 22, cy + 16);
  ctx.stroke();
  ctx.restore();
}

function drawStarChartPoster(ctx, state) {
  const x = 422;
  const y = 90;
  const w = 174;
  const h = 200;

  ctx.save();
  // Drop shadow & brass-pinned navy parchment poster
  ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
  ctx.fillRect(x + 4, y + 6, w, h);

  ctx.fillStyle = '#0c1f36';
  ctx.strokeStyle = '#d4a34c';
  ctx.lineWidth = 3;
  ctx.fillRect(x, y, w, h);
  ctx.strokeRect(x, y, w, h);

  // Inner chart border
  ctx.strokeStyle = 'rgba(236, 196, 106, 0.42)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(x + 7, y + 7, w - 14, h - 14);

  // Corner brass pins
  ctx.fillStyle = '#ecc46a';
  for (const [px, py] of [[x + 6, y + 6], [x + w - 6, y + 6], [x + 6, y + h - 6], [x + w - 6, y + h - 6]]) {
    ctx.beginPath();
    ctx.arc(px, py, 3.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Title header
  ctx.fillStyle = '#ffd875';
  ctx.font = `bold 13px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('STAR CHART · 星圖', x + w / 2, y + 24);

  // Three ordered constellations: I. Compass (2 stars), II. Crescent (2 stars), III. Anchor (3 stars) = 7 GOLD STARS!
  const stars = [
    // I. Compass (2 gold stars)
    [x + 40, y + 64], [x + 72, y + 54],
    // II. Crescent (2 gold stars)
    [x + 114, y + 62], [x + 140, y + 84],
    // III. Anchor (3 gold stars)
    [x + 56, y + 124], [x + 90, y + 108], [x + 124, y + 128],
  ];

  // Faint constellation lines linking the 7 big stars
  ctx.strokeStyle = 'rgba(255, 216, 117, 0.45)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(stars[0][0], stars[0][1]);
  ctx.lineTo(stars[1][0], stars[1][1]);
  ctx.moveTo(stars[2][0], stars[2][1]);
  ctx.lineTo(stars[3][0], stars[3][1]);
  ctx.moveTo(stars[4][0], stars[4][1]);
  ctx.lineTo(stars[5][0], stars[5][1]);
  ctx.lineTo(stars[6][0], stars[6][1]);
  ctx.stroke();

  // Dim background dust dots (clearly tiny vs the 7 golden stars)
  ctx.fillStyle = 'rgba(180, 210, 240, 0.35)';
  for (const [dx, dy] of [[24, 48], [94, 42], [154, 48], [26, 98], [152, 112], [32, 144]]) {
    ctx.beginPath();
    ctx.arc(x + dx, y + dy, 1.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // The 7 prominent glowing golden stars
  const pulse = 0.85 + 0.15 * Math.sin(state.time * 2.8);
  for (const [sx, sy] of stars) {
    drawFivePointStar(ctx, sx, sy, 8.2 * pulse, '#ffd875');
  }

  // Bottom order strip: I. Compass -> II. Crescent -> III. Anchor
  ctx.fillStyle = 'rgba(255, 216, 117, 0.14)';
  ctx.fillRect(x + 12, y + 146, w - 24, 40);
  ctx.strokeStyle = 'rgba(236, 196, 106, 0.5)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 12, y + 146, w - 24, 40);

  ctx.fillStyle = '#f8f0dc';
  ctx.font = `bold 11px ${FONT}`;
  ctx.fillText('I', x + 36, y + 158);
  ctx.fillText('II', x + 87, y + 158);
  ctx.fillText('III', x + 138, y + 158);
  drawConstellationSymbol(ctx, 'compass', x + 36, y + 173, 16, '#ffd875', 2);
  drawConstellationSymbol(ctx, 'crescent', x + 87, y + 173, 16, '#ffd875', 2);
  drawConstellationSymbol(ctx, 'anchor', x + 138, y + 173, 16, '#ffd875', 2);

  // Subtle arrows between symbols
  ctx.fillStyle = '#b7c7d9';
  ctx.font = `bold 11px ${FONT}`;
  ctx.fillText('→', x + 62, y + 174);
  ctx.fillText('→', x + 112, y + 174);
  ctx.restore();
}

function drawWallSafe(ctx, state) {
  const x = 308;
  const y = 314;
  const w = 162;
  const h = 114;

  ctx.save();
  // Heavy shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
  ctx.beginPath();
  ctx.roundRect(x + 5, y + 7, w, h, 8);
  ctx.fill();

  // Steel safe casing
  ctx.fillStyle = '#213142';
  ctx.strokeStyle = '#536c85';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();

  // Inner brass trim
  ctx.strokeStyle = '#b88635';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 12, y + 12, w - 24, h - 24);

  if (state.safeUnlocked) {
    // Open dark vault interior
    ctx.fillStyle = '#09111a';
    ctx.fillRect(x + 18, y + 18, w - 36, h - 36);
    ctx.fillStyle = '#6de0a8';
    ctx.font = `bold 14px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('已開啟 · OPEN', x + w / 2, y + h / 2 + 5);
  } else if (!state.safeCoverRemoved) {
    // Screwed brass cover plate hiding keypad (use Screwdriver!)
    ctx.fillStyle = '#8b6325';
    ctx.strokeStyle = '#ecc46a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(x + 22, y + 20, w - 44, h - 40, 5);
    ctx.fill();
    ctx.stroke();

    // 4 visible brass screw heads
    for (const [sx, sy] of [[x + 34, y + 32], [x + w - 34, y + 32], [x + 34, y + h - 32], [x + w - 34, y + h - 32]]) {
      ctx.fillStyle = '#f2cf7e';
      ctx.beginPath();
      ctx.arc(sx, sy, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#3e270b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sx - 3.5, sy - 2);
      ctx.lineTo(sx + 3.5, sy + 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#fff1cc';
    ctx.font = `bold 13px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('保險箱蓋板', x + w / 2, y + h / 2 - 4);
    ctx.font = `bold 11px ${FONT}`;
    ctx.fillStyle = '#2b1a06';
    ctx.fillText('需螺絲起子', x + w / 2, y + h / 2 + 14);
  } else {
    // Exposed glowing mini numeric keypad!
    ctx.fillStyle = '#12202e';
    ctx.fillRect(x + 24, y + 20, w - 48, h - 40);
    // Display strip
    ctx.fillStyle = '#0c3329';
    ctx.fillRect(x + 36, y + 28, w - 72, 20);
    ctx.fillStyle = '#7dffbe';
    ctx.font = `bold 12px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(state.keypadInput.padEnd(4, '_'), x + w / 2, y + 42);
    // 3x3 key dots
    ctx.fillStyle = '#ecc46a';
    for (let row = 0; row < 3; row += 1) {
      for (let col = 0; col < 3; col += 1) {
        ctx.fillRect(x + 48 + col * 24, y + 54 + row * 12, 16, 8);
      }
    }
  }
  ctx.restore();
}

function drawDeskAndDrawer(ctx, state) {
  const x = 252;
  const y = 452;
  const w = 356;
  const h = 128;

  ctx.save();
  // Heavy wooden desk body
  ctx.fillStyle = '#3b2416';
  ctx.strokeStyle = '#6b452c';
  ctx.lineWidth = 3;
  ctx.fillRect(x, y, w, h);
  ctx.strokeRect(x, y, w, h);

  // Tabletop lip
  ctx.fillStyle = '#5c3a23';
  ctx.fillRect(x - 10, y - 8, w + 20, 18);
  ctx.fillStyle = '#b88635';
  ctx.fillRect(x - 10, y + 8, w + 20, 3);

  // Warm brass desk lamp on left edge
  ctx.fillStyle = '#b88635';
  ctx.fillRect(x + 28, y - 20, 26, 12);
  ctx.fillRect(x + 38, y - 62, 6, 44);
  ctx.fillStyle = '#ecc46a';
  ctx.beginPath();
  ctx.moveTo(x + 16, y - 54);
  ctx.lineTo(x + 66, y - 54);
  ctx.lineTo(x + 56, y - 74);
  ctx.lineTo(x + 26, y - 74);
  ctx.closePath();
  ctx.fill();
  const lampGlow = ctx.createRadialGradient(x + 41, y - 48, 8, x + 41, y - 48, 92);
  lampGlow.addColorStop(0, 'rgba(255, 224, 130, 0.42)');
  lampGlow.addColorStop(1, 'rgba(255, 224, 130, 0)');
  ctx.fillStyle = lampGlow;
  ctx.fillRect(x - 50, y - 135, 190, 150);

  // Inkwell & brass spyglass props on right edge of desk
  ctx.fillStyle = '#182430';
  ctx.fillRect(x + 284, y - 26, 18, 18);
  ctx.fillStyle = '#ecc46a';
  ctx.fillRect(x + 236, y - 18, 38, 10);

  // Locked Brass Desk Drawer (Lock 1!)
  const dx = 326;
  const dy = state.drawerOpen ? 486 : 472;
  const dw = 208;
  const dh = 74;

  if (state.drawerOpen) {
    // Dark recessed drawer cavity behind slid-out front
    ctx.fillStyle = '#120b07';
    ctx.fillRect(dx, 472, dw, 46);
  }

  ctx.fillStyle = '#4e311e';
  ctx.strokeStyle = state.drawerOpen ? '#6de0a8' : '#d4a34c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(dx, dy, dw, dh, 5);
  ctx.fill();
  ctx.stroke();

  // Brass drawer handle
  ctx.fillStyle = '#ecc46a';
  ctx.beginPath();
  ctx.roundRect(dx + dw / 2 - 28, dy + 18, 56, 10, 4);
  ctx.fill();

  // Keyhole badge
  if (!state.drawerOpen) {
    ctx.fillStyle = '#b88635';
    ctx.beginPath();
    ctx.arc(dx + dw / 2, dy + 50, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#160d06';
    ctx.beginPath();
    ctx.arc(dx + dw / 2, dy + 48, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(dx + dw / 2 - 2, dy + 48, 4, 8);
  } else {
    ctx.fillStyle = '#6de0a8';
    ctx.font = `bold 13px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('已解鎖 · UNLOCKED', dx + dw / 2, dy + 54);
  }

  ctx.restore();
}

function drawGearMechanismAndDial(ctx, state) {
  // Mounted dark steel control housing beside the iron door
  const gx = 948;
  const gy = 282;
  const gw = 122;
  const gh = 114;

  ctx.save();
  ctx.fillStyle = '#162535';
  ctx.strokeStyle = '#b88635';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(gx, gy, gw, gh, 8);
  ctx.fill();
  ctx.stroke();

  // Label
  ctx.fillStyle = '#ecc46a';
  ctx.font = `bold 11px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('GEAR BOX', gx + gw / 2, gy + 16);

  // Small fixed driving gear
  ctx.save();
  ctx.translate(gx + 36, gy + 66);
  ctx.rotate(-state.gearRotation * 1.45);
  drawItemIcon(ctx, 'gear', 0, 0, 34);
  ctx.restore();

  // Main shaft / Installed Large Gear slot
  const slotX = gx + 79;
  const slotY = gy + 64;
  if (state.gearInstalled) {
    ctx.save();
    ctx.translate(slotX, slotY);
    ctx.rotate(state.gearRotation);
    drawItemIcon(ctx, 'gear', 0, 0, 56);
    ctx.restore();
  } else {
    ctx.strokeStyle = 'rgba(255, 216, 117, 0.65)';
    ctx.setLineDash([5, 4]);
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(slotX, slotY, 26, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#111d29';
    ctx.beginPath();
    ctx.arc(slotX, slotY, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd875';
    ctx.font = `bold 11px ${FONT}`;
    ctx.fillText('缺齒輪', slotX, slotY + 37);
  }

  // Constellation Dial panel directly beneath gear box
  const dx = 948;
  const dy = 406;
  const dw = 122;
  const dh = 118;

  ctx.fillStyle = '#162535';
  ctx.strokeStyle = state.dialSolved ? '#6de0a8' : state.gearInstalled ? '#ffd875' : '#6b7e91';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(dx, dy, dw, dh, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ecc46a';
  ctx.font = `bold 11px ${FONT}`;
  ctx.fillText('STAR DIAL', dx + dw / 2, dy + 17);

  // Outer brass dial circle + 3 symbol windows
  const dcx = dx + dw / 2;
  const dcy = dy + 64;
  ctx.fillStyle = '#0d1a29';
  ctx.strokeStyle = '#b88635';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(dcx, dcy, 38, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Mini preview of the 3 selected symbols
  const symPositions = [[dcx - 20, dcy - 8], [dcx, dcy + 14], [dcx + 20, dcy - 8]];
  for (let i = 0; i < 3; i += 1) {
    const sym = state.dialIndices[i];
    const names = ['compass', 'crescent', 'anchor', 'wave', 'crown', 'beacon'];
    drawConstellationSymbol(ctx, names[sym], symPositions[i][0], symPositions[i][1], 14, state.dialSolved ? '#6de0a8' : '#ffd875', 2);
  }

  ctx.fillStyle = state.dialSolved ? '#6de0a8' : state.gearInstalled ? '#ffd875' : '#96a9bc';
  ctx.font = `bold 10px ${FONT}`;
  ctx.fillText(state.dialSolved ? '已對齊' : state.gearInstalled ? '點擊旋轉' : '需先裝齒輪', dcx, dy + 111);
  ctx.restore();
}

function drawHeavyIronDoor(ctx, state) {
  const x = 1084;
  const y = 126;
  const w = 168;
  const h = 446;
  const open = state.doorOpenProgress;

  ctx.save();
  // Doorframe steel arch
  ctx.fillStyle = '#182430';
  ctx.strokeStyle = '#4f657a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(x - 6, y - 6, w + 12, h + 10, [14, 14, 0, 0]);
  ctx.fill();
  ctx.stroke();

  // Bright beacon-lit coastal harbor vista behind the opening iron door!
  if (open > 0.01) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();

    const vista = ctx.createLinearGradient(x, y, x, y + h);
    vista.addColorStop(0, '#0f2f4f');
    vista.addColorStop(0.28, '#285a7d');
    vista.addColorStop(0.50, '#ffd478');
    vista.addColorStop(0.60, '#2a6f8f');
    vista.addColorStop(1, '#0c2b45');
    ctx.fillStyle = vista;
    ctx.fillRect(x, y, w, h);

    // Clearing dawn stars
    ctx.fillStyle = 'rgba(255, 245, 210, 0.85)';
    for (const [sx, sy, sr] of [[x + 32, y + 38, 1.8], [x + 86, y + 26, 2.2], [x + 132, y + 54, 1.5], [x + 56, y + 76, 1.4], [x + 118, y + 92, 1.9]]) {
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Golden lighthouse beam fanning down from top-left across the calm sea
    const fan = ctx.createLinearGradient(x + 10, y + 30, x + 150, y + 340);
    fan.addColorStop(0, 'rgba(255, 238, 168, 0.65)');
    fan.addColorStop(0.65, 'rgba(255, 218, 120, 0.25)');
    fan.addColorStop(1, 'rgba(255, 218, 120, 0)');
    ctx.fillStyle = fan;
    ctx.beginPath();
    ctx.moveTo(x - 10, y + 10);
    ctx.lineTo(x + w + 20, y + 240);
    ctx.lineTo(x + w + 20, y + 370);
    ctx.lineTo(x - 10, y + 150);
    ctx.closePath();
    ctx.fill();

    // Distant glowing horizon sun/beacon reflection band
    ctx.fillStyle = 'rgba(255, 232, 148, 0.45)';
    for (let i = 0; i < 6; i += 1) {
      const rw = 90 - i * 10;
      ctx.fillRect(x + 88 - rw / 2, y + 264 + i * 16, rw, 3);
    }

    // Rolling harbor wave ripples
    ctx.strokeStyle = 'rgba(220, 246, 255, 0.35)';
    ctx.lineWidth = 2;
    for (let wy = y + 286; wy < y + h - 10; wy += 26) {
      ctx.beginPath();
      for (let wx = x; wx <= x + w; wx += 14) {
        const yOff = wy + Math.sin(wx * 0.08 + state.time * 1.6 + wy) * 3.5;
        if (wx === x) ctx.moveTo(wx, yOff);
        else ctx.lineTo(wx, yOff);
      }
      ctx.stroke();
    }

    // Safe rocky reef silhouette on far lower right edge
    ctx.fillStyle = '#091826';
    ctx.beginPath();
    ctx.moveTo(x + w, y + 340);
    ctx.lineTo(x + 132, y + 362);
    ctx.lineTo(x + 118, y + h);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();

    // Detailed sailing ship gliding calmly toward harbor
    const shipY = y + 278 + Math.sin(state.time * 1.6) * 2.5;
    ctx.fillStyle = '#0a1929';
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

  // Heavy riveted door leaf swinging inward/sideways cleanly
  const leafWidth = w * (1 - open * 0.84);
  if (leafWidth > 8) {
    ctx.save();
    ctx.fillStyle = '#26384a';
    ctx.strokeStyle = '#607891';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(x, y, leafWidth, h, [10, 10, 0, 0]);
    ctx.fill();
    ctx.stroke();

    // Inner recessed iron plates
    if (leafWidth > 60) {
      ctx.strokeStyle = '#152330';
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 16, y + 26, leafWidth - 32, 162);
      ctx.strokeRect(x + 16, y + 234, leafWidth - 32, 182);

      // Door brass rivets
      ctx.fillStyle = '#9aaec2';
      for (let ry = y + 20; ry < y + h - 20; ry += 38) {
        ctx.beginPath();
        ctx.arc(x + 10, ry, 2.5, 0, Math.PI * 2);
        ctx.arc(x + leafWidth - 10, ry, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Small reinforced porthole window with glass sheen & iron crossbar
      const pcx = x + leafWidth / 2;
      const pcy = y + 108;
      ctx.fillStyle = '#b88635';
      ctx.beginPath();
      ctx.arc(pcx, pcy, 29, 0, Math.PI * 2);
      ctx.fill();
      const portGrad = ctx.createRadialGradient(pcx - 6, pcy - 6, 3, pcx, pcy, 22);
      portGrad.addColorStop(0, '#275078');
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
      ctx.fillStyle = '#2d1c08';
      for (let i = 0; i < 6; i += 1) {
        const a = (i * Math.PI) / 3;
        ctx.beginPath();
        ctx.arc(pcx + Math.cos(a) * 25, pcy + Math.sin(a) * 25, 2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Central submarine-style brass locking wheel
      const wcy = y + 292;
      ctx.save();
      ctx.translate(pcx, wcy);
      ctx.rotate(open * Math.PI * 1.4);
      ctx.strokeStyle = state.doorUnlocked ? '#6de0a8' : '#ecc46a';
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
      ctx.fillStyle = '#ecc46a';
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Stencil plate
      ctx.fillStyle = '#f8f0dc';
      ctx.font = `bold 12px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('EXIT · 出口', pcx, y + 214);
    }
    ctx.restore();
  }
  ctx.restore();
}

function drawHotspotHighlights(ctx, state) {
  const activeId = state.hoveredId || (state.focusIndex >= 0 ? HOTSPOTS[state.focusIndex]?.id : null);
  if (!activeId || state.modal !== 'none' || state.screen === SCREEN_ENDING) return;
  const spot = HOTSPOTS.find((h) => h.id === activeId);
  if (!spot) return;

  ctx.save();
  ctx.strokeStyle = '#ffd875';
  ctx.lineWidth = 3.2;
  ctx.shadowColor = '#ffd875';
  ctx.shadowBlur = 14;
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

  // Crisp floating tooltip pill
  const label = `${spot.label} · ${spot.en}`;
  ctx.save();
  ctx.font = `bold 14px ${FONT}`;
  const tw = ctx.measureText(label).width + 24;
  const tx = Math.max(16, Math.min(STAGE.width - tw - 16, spot.x + spot.w / 2 - tw / 2));
  const ty = Math.max(STAGE.hudHeight + 10, spot.y - 36);
  ctx.fillStyle = 'rgba(7, 18, 32, 0.94)';
  ctx.strokeStyle = '#ffd875';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(tx, ty, tw, 28, 14);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f8f0dc';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, tx + tw / 2, ty + 14.5);
  ctx.restore();
}

export function drawRoom(ctx, state) {
  drawTowerBackground(ctx, state);
  drawStormWindow(ctx, state);
  drawBookshelf(ctx, state);
  drawWallClock(ctx);
  drawStarChartPoster(ctx, state);
  drawWallSafe(ctx, state);
  drawDeskAndDrawer(ctx, state);
  drawGearMechanismAndDial(ctx, state);
  drawHeavyIronDoor(ctx, state);
  drawHotspotHighlights(ctx, state);
}
