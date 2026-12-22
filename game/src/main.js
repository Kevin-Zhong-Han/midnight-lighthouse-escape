// Boot module and main fixed-step game loop for Midnight Lighthouse — The Keeper's Last Watch.
// Supports ?shot=cover|keypad|inventory|ending for deterministic real-browser screenshots.

import { createAudioEngine } from './audio.js';
import { PALETTE, STAGE, STEP } from './config.js';
import { drawEndingOverlay, drawEffects, drawInventoryBar, drawTopHud } from './hud.js';
import { attachInput } from './input.js';
import { drawActiveModal } from './modals.js';
import { drawRoom } from './room.js';
import { stageShot } from './shots.js';
import { createGameState, stepStateTimers } from './state.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const ctx = canvas.getContext('2d');
const state = createGameState();
const audio = createAudioEngine();

const view = { scale: 1, x: 0, y: 0 };

function resize() {
  const ratio = window.devicePixelRatio || 1;
  const width = Math.round(window.innerWidth * ratio);
  const height = Math.round(window.innerHeight * ratio);
  canvas.width = width;
  canvas.height = height;
  view.scale = Math.min(width / STAGE.width, height / STAGE.height);
  view.x = (width - STAGE.width * view.scale) / 2;
  view.y = (height - STAGE.height * view.scale) / 2;
}

function announce(message) {
  state.lastAnnounced = message;
  statusEl.textContent = message;
}

function render() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = PALETTE.backdrop;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);

  drawRoom(ctx, state);
  drawEffects(ctx, state);
  drawActiveModal(ctx, state);
  drawEndingOverlay(ctx, state);
  drawTopHud(ctx, state);
  drawInventoryBar(ctx, state);
}

resize();
window.addEventListener('resize', resize);

if (shot) {
  stageShot(shot, state);
  let painted = 0;
  function paintShot() {
    render();
    painted += 1;
    if (painted < 2) requestAnimationFrame(paintShot);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paintShot);
} else {
  attachInput(canvas, state, view, audio, announce);
  let accumulator = 0;
  let last = performance.now();
  let lastFlash = 0;

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    while (accumulator >= STEP) {
      stepStateTimers(state, STEP);
      if (state.lightningFlash > 0.9 && lastFlash <= 0.5) {
        audio.playThunder();
      }
      lastFlash = state.lightningFlash;
      accumulator -= STEP;
    }
    render();
  }

  announce('Midnight Lighthouse — The Keeper\'s Last Watch. Inspect the tilted logbook on the left bookshelf.');
  requestAnimationFrame(frame);
}
