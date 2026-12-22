// Central mutable game state for v2: multi-stage drawer & plaque progress,
// logbook clue inspection, live window beacon flash rhythm, rain fade, and animations.

import { HINT_DELAY_SECONDS, INVENTORY_SLOTS, ITEMS, PUZZLE } from './config.js';

export const SCREEN_PLAY = 'play';
export const SCREEN_ENDING = 'ending';

export const MODAL_NONE = 'none';
export const MODAL_KEYPAD = 'keypad';
export const MODAL_NOTE = 'note';
export const MODAL_CHART = 'chart';
export const MODAL_DIAL = 'dial';

export function createGameState() {
  return {
    screen: SCREEN_PLAY,
    modal: MODAL_NONE,
    time: 0,
    elapsed: 0,
    stalledSeconds: 0,
    hintAvailable: false,
    hintOpen: false,

    // Atmospheric & lighting timers
    beamAngle: -0.25,
    lightningTimer: 3.6,
    lightningFlash: 0,
    lightningSeed: 7,
    rainIntensity: 1,
    doorOpenProgress: 0,
    shipProgress: 0.28,

    // Live beacon signal rhythm (active once gear is installed!)
    signalActiveIndex: 0,
    signalTimer: 0,
    signalPulseFlash: 0,

    // Lock 1: Screwdriver beside oil lamp -> Unscrew bookshelf plaque -> Key -> Drawer -> Note
    screwdriverPicked: false,
    hasScrewdriver: false,
    plaqueRemoved: false,
    keyRevealed: false,
    hasKey: false,
    keyUsed: false,
    drawerOpen: false,
    drawerProgress: 0, // 0 = closed, 0.52 = half-open preview, 1 = fully open
    hasNote: false,

    // Lock 2: Two-stage safe deduction (11:00 -> 11, 7 stars -> 7, Logbook #4 -> 4 => 1174)
    logbookInspected: false,
    safeUnlocked: false,
    hasGear: false,
    keypadInput: '',
    keypadErrorTimer: 0,
    keypadShakeTimer: 0,

    // Lock 3: Install Large Gear -> Beacon Flash Rhythm -> Constellation Dial -> Door opens
    gearInstalled: false,
    gearRotation: 0,
    gearSpinSpeed: 0,
    dialIndices: [3, 4, 5],
    dialCursor: 0,
    dialSolved: false,
    dialErrorTimer: 0,
    doorUnlocked: false,

    // Collectibles: 3 Keeper's Journal pages (independent of inventory slots)
    journalPages: [],

    // Keeper's Cat companion: rests on rug, walks to window on click, tracks beam, sits at open door!
    catMode: 'rug', // 'rug' | 'walking' | 'window' | 'door'
    catX: 668,
    catY: 572,
    catTargetX: 668,
    catHeadAngle: 0,
    catMeowTimer: 0,

    // Inventory & interaction
    inventory: [],
    selectedItem: null,
    hoveredId: null,
    focusIndex: -1,
    muted: false,

    // Feedback juice
    toastText: '暴風雨逼近！先撿起油燈旁的「螺絲起子」吧。',
    toastKind: 'info',
    toastTimer: 6.5,
    flyingItems: [],
    sparkles: [],
    lastAnnounced: '',
  };
}

export function resetGameState(state) {
  const keepMuted = state.muted;
  Object.assign(state, createGameState());
  state.muted = keepMuted;
}

export function slotCenter(index) {
  return {
    x: INVENTORY_SLOTS.startX + index * (INVENTORY_SLOTS.w + INVENTORY_SLOTS.gap) + INVENTORY_SLOTS.w / 2,
    y: INVENTORY_SLOTS.y + INVENTORY_SLOTS.h / 2,
  };
}

export function showToast(state, text, kind = 'info', duration = 4.2) {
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
  if (itemId === 'screwdriver') {
    state.screwdriverPicked = true;
    state.hasScrewdriver = true;
  }
  if (itemId === 'key') state.hasKey = true;
  if (itemId === 'note') state.hasNote = true;
  if (itemId === 'gear') state.hasGear = true;
  return true;
}

export function spawnSparkles(state, x, y, count = 12, color = '#ffd875') {
  for (let i = 0; i < count; i += 1) {
    const angle = (Math.PI * 2 * i) / count + Math.sin(state.time * 17 + i) * 0.25;
    const speed = 45 + ((i * 29) % 78);
    state.sparkles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 22,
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

export function stepStateTimers(state, dt, audio = null) {
  state.time += dt;

  if (state.screen === SCREEN_PLAY) {
    state.elapsed += dt;
    state.stalledSeconds += dt;
    if (state.stalledSeconds >= HINT_DELAY_SECONDS) state.hintAvailable = true;
    state.rainIntensity = Math.min(1, state.rainIntensity + dt * 0.5);
  } else {
    // Rain clears smoothly at the dawn ending!
    state.rainIntensity = Math.max(0, state.rainIntensity - dt * 0.65);
    state.shipProgress = Math.min(0.72, state.shipProgress + dt * 0.05);
    state.doorOpenProgress = Math.min(1, state.doorOpenProgress + dt * 0.85);
  }

  // Smooth drawer slide
  const targetDrawer = state.drawerOpen ? 1 : state.drawerProgress;
  if (state.drawerOpen && state.drawerProgress < 1) {
    state.drawerProgress = Math.min(1, targetDrawer, state.drawerProgress + dt * 2.2);
  }

  // Sweeping Fresnel lighthouse beam
  const beamSpeed = state.screen === SCREEN_ENDING ? 0.52 : 0.42;
  state.beamAngle = Math.sin(state.time * beamSpeed) * 0.68;

  if (state.screen === SCREEN_PLAY) {
    state.shipProgress = 0.27 + Math.sin(state.time * 0.14) * 0.04;
    state.lightningTimer -= dt;
    if (state.lightningTimer <= 0) {
      state.lightningFlash = 1;
      state.lightningSeed = (state.lightningSeed * 1664525 + 1013904223) >>> 0;
      state.lightningTimer = 7.2 + (state.lightningSeed % 55) / 10;
      if (audio) audio.playThunder();
    }
  }
  if (state.lightningFlash > 0) {
    state.lightningFlash = Math.max(0, state.lightningFlash - dt * 2.5);
  }

  // Gear rotation & live beacon signal rhythm
  if (state.gearInstalled) {
    const targetSpeed = state.dialSolved ? 2.0 : 0.45;
    state.gearSpinSpeed += (targetSpeed - state.gearSpinSpeed) * Math.min(1, dt * 4);
    state.gearRotation += state.gearSpinSpeed * dt;

    if (state.screen === SCREEN_PLAY) {
      state.signalTimer += dt;
      if (state.signalTimer >= 1.9) {
        state.signalTimer = 0;
        state.signalActiveIndex = (state.signalActiveIndex + 1) % PUZZLE.signalSteps.length;
        state.signalPulseFlash = 1;
        if (audio) audio.playBeaconPulse(state.signalActiveIndex + 1);
      }
      if (state.signalPulseFlash > 0) {
        state.signalPulseFlash = Math.max(0, state.signalPulseFlash - dt * 1.9);
      }
    }
  }

  // Rain fades and cat trots happily to the open golden door at ending!
  if (state.screen === SCREEN_ENDING) {
    state.catMode = 'door';
    state.catTargetX = 1094;
    const dx = state.catTargetX - state.catX;
    if (Math.abs(dx) > 2) state.catX += Math.sign(dx) * Math.min(Math.abs(dx), dt * 185);
    state.catY = 562;
  } else if (state.catMode === 'walking') {
    const dx = state.catTargetX - state.catX;
    if (Math.abs(dx) <= 3) {
      state.catX = state.catTargetX;
      state.catMode = 'window';
    } else {
      state.catX += Math.sign(dx) * Math.min(Math.abs(dx), dt * 145);
    }
    state.catY = 566 + Math.sin(state.time * 16) * 2.5;
  } else if (state.catMode === 'window') {
    state.catY = 560;
    // Gently turn head tracking the sweeping Fresnel lighthouse beam
    const targetHead = Math.sin(state.beamAngle) * 0.38;
    state.catHeadAngle += (targetHead - state.catHeadAngle) * Math.min(1, dt * 6);
  }
  if (state.catMeowTimer > 0) state.catMeowTimer = Math.max(0, state.catMeowTimer - dt);

  // Error & shake decays
  if (state.keypadErrorTimer > 0) state.keypadErrorTimer = Math.max(0, state.keypadErrorTimer - dt);
  if (state.keypadShakeTimer > 0) state.keypadShakeTimer = Math.max(0, state.keypadShakeTimer - dt);
  if (state.dialErrorTimer > 0) state.dialErrorTimer = Math.max(0, state.dialErrorTimer - dt);
  if (state.toastTimer > 0) state.toastTimer = Math.max(0, state.toastTimer - dt);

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

export function getItemSummary(itemId) {
  return ITEMS[itemId] || null;
}
