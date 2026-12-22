// Deterministic screenshot stager for ?shot=cover|keypad|inventory|ending.
// Every shot executes the real puzzle actions so each image is a genuine render of the game.

import {
  confirmDial,
  interactHotspot,
  pressKeypadKey,
  rotateDialSlot,
  selectInventoryItem,
} from './puzzles.js';
import { MODAL_KEYPAD, MODAL_NONE, showToast, stepStateTimers } from './state.js';

const silentAudio = {
  unlock() {},
  setMuted() {},
  isMuted() { return true; },
  playKey() {},
  playPickup() {},
  playDrawer() {},
  playScrewdriver() {},
  playKeypadBeep() {},
  playKeypadError() {},
  playSafeOpen() {},
  playGearTurn() {},
  playDialTurn() {},
  playDoorOpen() {},
  playThunder() {},
  playGentleFail() {},
};

const noop = () => {};

function flushVisuals(state, seconds = 1.6) {
  const steps = Math.round(seconds * 60);
  for (let i = 0; i < steps; i += 1) {
    stepStateTimers(state, 1 / 60);
  }
}

export function stageShot(name, state) {
  if (name === 'cover' || name === 'start') {
    state.time = 2.2;
    state.elapsed = 12;
    state.beamAngle = -0.18;
    state.lightningFlash = 0.25;
    showToast(state, '暴風雨逼近！檢查書架暗格，解開三道鎖點亮燈塔。', 'info', 99);
    return;
  }

  // Advance Lock 1: Find Brass Key -> Unlock Desk Drawer -> Receive Note & Screwdriver
  interactHotspot(state, 'bookshelf', silentAudio, noop);
  selectInventoryItem(state, 'key', silentAudio, noop);
  interactHotspot(state, 'drawer', silentAudio, noop);
  // Unscrew safe cover plate with Screwdriver
  selectInventoryItem(state, 'screwdriver', silentAudio, noop);
  interactHotspot(state, 'safe', silentAudio, noop);

  if (name === 'keypad' || name === 'play') {
    interactHotspot(state, 'safe', silentAudio, noop);
    state.modal = MODAL_KEYPAD;
    state.keypadInput = '11';
    state.elapsed = 64;
    state.hintAvailable = true;
    showToast(state, '觀察左側時鐘 (11:00) 與星圖 (7 顆金星) 輸入密碼！', 'info', 99);
    flushVisuals(state, 1.2);
    return;
  }

  // Solve Lock 2: Enter code 1107 -> Obtain Large Gear!
  interactHotspot(state, 'safe', silentAudio, noop);
  for (const d of '1107') pressKeypadKey(state, d, silentAudio, noop);

  if (name === 'inventory') {
    state.modal = MODAL_NONE;
    state.selectedItem = 'gear';
    state.elapsed = 112;
    showToast(state, '已取得黃銅鑰匙、守夜人紙條、螺絲起子與大齒輪！', 'good', 99);
    flushVisuals(state, 1.2);
    return;
  }

  // Solve Lock 3: Install Large Gear -> Set Constellation Dial to Compass, Crescent, Anchor -> Door Opens!
  selectInventoryItem(state, 'gear', silentAudio, noop);
  interactHotspot(state, 'gearbox', silentAudio, noop);
  interactHotspot(state, 'dial', silentAudio, noop);
  // Starting indices are [3, 4, 5] -> target [0, 1, 2]
  rotateDialSlot(state, 0, 3, silentAudio);
  rotateDialSlot(state, 1, 3, silentAudio);
  rotateDialSlot(state, 2, 3, silentAudio);
  confirmDial(state, silentAudio, noop);
  state.elapsed = 186;
  flushVisuals(state, 1.8);
}
