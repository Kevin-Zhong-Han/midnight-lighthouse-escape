// Central mutable game state, inventory helpers, stall hint timer, flying-item animations,
// toast messages, and screen status constants.

import { HINT_DELAY_SECONDS, INVENTORY_SLOTS, ITEMS, PUZZLE } from './config.js';

export const SCREEN_PLAY = 'play';
export const SCREEN_ENDING = 'ending';

export const MODAL_NONE = 'none';
export const MODAL_KEYPAD = 'keypad';
export const MODAL_NOTE = 'note';
export const MODAL_CHART = 'chart';
export const MODAL_DIAL = 'dial';

export function createGameState() {
  const state = {
    screen: SCREEN_PLAY,
    modal: MODAL_NONE,
    time: 0,
    elapsed: 0,
    stalledSeconds: 0,
    hintAvailable: false,
    hintOpen: false,

    // Atmospheric timers
    beamAngle: -0.32,
    lightningTimer: 3.4,
    lightningFlash: 0,
    lightningSeed: 1,
    doorOpenProgress: 0,
    shipProgress: 0.28,

    // Lock 1: Bookshelf -> Brass Key -> Desk Drawer -> Note & Screwdriver
    bookPulled: false,
    hasKey: false,
    keyUsed: false,
    drawerOpen: false,
    hasNote: false,
    hasScrewdriver: false,

    // Lock 2: Screwdriver unscrews safe plate -> Keypad (1107) -> Large Gear
    safeCoverRemoved: false,
    safeUnlocked: false,
    hasGear: false,
    keypadInput: '',
    keypadErrorTimer: 0,
    keypadShakeTimer: 0,

    // Lock 3: Install Large Gear -> Constellation Dial -> Iron Door opens
    gearInstalled: false,
    gearRotation: 0,
    gearSpinSpeed: 0,
    dialIndices: [3, 4, 5], // Start deliberately wrong: wave, crown, beacon
    dialSolved: false,
    dialErrorTimer: 0,
    doorUnlocked: false,

    // Inventory & interactions
    inventory: [],
    selectedItem: null,
    hoveredId: null,
    focusIndex: -1,
    muted: false,

    // Feedback juice
    toastText: '暴風雨逼近！檢查書架暗格，重新點亮燈塔吧。',
    toastKind: 'info', // 'info' | 'good' | 'warn'
    toastTimer: 6.5,
    flyingItems: [],
    sparkles: [],
    lastAnnounced: '',
  };

  return state;
}

export function resetGameState(state) {
  const fresh = createGameState();
  const keepMuted = state.muted;
  Object.assign(state, fresh);
  state.muted = keepMuted;
}

export function slotCenter(index) {
  return {
    x: INVENTORY_SLOTS.startX + index * (INVENTORY_SLOTS.w + INVENTORY_SLOTS.gap) + INVENTORY_SLOTS.w / 2,
    y: INVENTORY_SLOTS.y + INVENTORY_SLOTS.h / 2,
  };
}

export function showToast(state, text, kind = 'info', duration = 3.8) {
  state.toastText = text;
  state.toastKind = kind;
  state.toastTimer = duration;
}

export function markProgress(state) {
  state.stalledSeconds = 0;
  state.hintAvailable = false;
  state.hintOpen = false;
}

export function grantItem(state, itemId, fromX, fromY) {
  if (state.inventory.includes(itemId)) return false;
  const slotIndex = state.inventory.length;
  state.inventory.push(itemId);
  const dest = slotCenter(slotIndex);
  state.flyingItems.push({
    itemId,
    startX: fromX,
    startY: fromY,
    endX: dest.x,
    endY: dest.y,
    progress: 0,
  });
  spawnSparkles(state, fromX, fromY, 14, '#ffd875');
  if (itemId === 'key') state.hasKey = true;
  if (itemId === 'note') state.hasNote = true;
  if (itemId === 'screwdriver') state.hasScrewdriver = true;
  if (itemId === 'gear') state.hasGear = true;
  return true;
}

export function spawnSparkles(state, x, y, count = 12, color = '#ffd875') {
  for (let i = 0; i < count; i += 1) {
    const angle = (Math.PI * 2 * i) / count + (Math.sin(state.time * 17 + i) * 0.25);
    const speed = 45 + ((i * 29) % 75);
    state.sparkles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 20,
      life: 0,
      maxLife: 0.45 + ((i * 13) % 30) / 100,
      size: 2.5 + (i % 3) * 1.4,
      color,
    });
  }
}

export function lockProgressCount(state) {
  let count = 0;
  if (state.drawerOpen) count += 1;
  if (state.safeUnlocked) count += 1;
  if (state.dialSolved) count += 1;
  return count;
}

export function getDialSymbolNames(state) {
  return state.dialIndices.map((idx) => PUZZLE.dialSymbols[idx]);
}

export function getSelectedItemMeta(state) {
  return state.selectedItem ? ITEMS[state.selectedItem] : null;
}

export function stepStateTimers(state, dt) {
  state.time += dt;
  if (state.screen === SCREEN_PLAY) {
    state.elapsed += dt;
    state.stalledSeconds += dt;
    if (state.stalledSeconds >= HINT_DELAY_SECONDS) {
      state.hintAvailable = true;
    }
  }

  // Sweeping Fresnel lighthouse beam
  const beamSpeed = state.screen === SCREEN_ENDING ? 0.55 : 0.36;
  state.beamAngle = Math.sin(state.time * beamSpeed) * 0.62;

  // Ship glides smoothly across horizon (closer & safer during ending)
  if (state.screen === SCREEN_ENDING) {
    state.shipProgress = Math.min(0.68, state.shipProgress + dt * 0.045);
    state.doorOpenProgress = Math.min(1, state.doorOpenProgress + dt * 0.85);
  } else {
    state.shipProgress = 0.28 + Math.sin(state.time * 0.14) * 0.04;
  }

  // Occasional storm lightning
  if (state.screen === SCREEN_PLAY) {
    state.lightningTimer -= dt;
    if (state.lightningTimer <= 0) {
      state.lightningFlash = 1;
      state.lightningSeed = (state.lightningSeed * 1664525 + 1013904223) >>> 0;
      state.lightningTimer = 7.5 + (state.lightningSeed % 60) / 10;
    }
  }
  if (state.lightningFlash > 0) {
    state.lightningFlash = Math.max(0, state.lightningFlash - dt * 2.8);
  }

  // Gear rotation
  if (state.gearInstalled) {
    const targetSpeed = state.dialSolved ? 1.8 : 0.25;
    state.gearSpinSpeed += (targetSpeed - state.gearSpinSpeed) * Math.min(1, dt * 4);
    state.gearRotation += state.gearSpinSpeed * dt;
  }

  // Keypad error shake decay
  if (state.keypadErrorTimer > 0) state.keypadErrorTimer = Math.max(0, state.keypadErrorTimer - dt);
  if (state.keypadShakeTimer > 0) state.keypadShakeTimer = Math.max(0, state.keypadShakeTimer - dt);
  if (state.dialErrorTimer > 0) state.dialErrorTimer = Math.max(0, state.dialErrorTimer - dt);

  // Toast fade timer
  if (state.toastTimer > 0) {
    state.toastTimer = Math.max(0, state.toastTimer - dt);
  }

  // Flying pickup animations
  for (let i = state.flyingItems.length - 1; i >= 0; i -= 1) {
    const fly = state.flyingItems[i];
    fly.progress += dt * 1.9;
    if (fly.progress >= 1) {
      spawnSparkles(state, fly.endX, fly.endY, 10, '#ffd875');
      state.flyingItems.splice(i, 1);
    }
  }

  // Sparkle particles
  for (let i = state.sparkles.length - 1; i >= 0; i -= 1) {
    const p = state.sparkles[i];
    p.life += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 90 * dt;
    if (p.life >= p.maxLife) state.sparkles.splice(i, 1);
  }
}
