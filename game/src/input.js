// Unified mouse and keyboard input handling for room hotspots, inventory slots, top bar, and modals.

import { HOTSPOTS, INVENTORY_SLOTS, STAGE } from './config.js';
import { ENDING_BUTTON, TOP_BUTTONS } from './hud.js';
import { getDialButtons, getKeypadButtons, getModalCloseButton } from './modals.js';
import {
  confirmDial,
  interactHotspot,
  pressKeypadKey,
  rotateDialSlot,
  selectInventoryItem,
  toggleHint,
} from './puzzles.js';
import { MODAL_DIAL, MODAL_KEYPAD, MODAL_NONE, resetGameState, SCREEN_ENDING } from './state.js';

function inRect(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

export function attachInput(canvas, state, view, audio, announce) {
  function toStagePoint(event) {
    const rect = canvas.getBoundingClientRect();
    const ratio = window.devicePixelRatio || 1;
    const cx = (event.clientX - rect.left) * ratio;
    const cy = (event.clientY - rect.top) * ratio;
    return {
      x: (cx - view.x) / view.scale,
      y: (cy - view.y) / view.scale,
    };
  }

  function findHotspot(x, y) {
    for (let i = HOTSPOTS.length - 1; i >= 0; i -= 1) {
      if (inRect(x, y, HOTSPOTS[i])) return HOTSPOTS[i];
    }
    return null;
  }

  function findInventorySlot(x, y) {
    const { count, startX, y: sy, w, h, gap } = INVENTORY_SLOTS;
    for (let i = 0; i < count; i += 1) {
      const rect = { x: startX + i * (w + gap), y: sy, w, h };
      if (inRect(x, y, rect)) return i;
    }
    return -1;
  }

  function handlePointerMove(event) {
    const pt = toStagePoint(event);
    if (state.modal !== MODAL_NONE || state.screen === SCREEN_ENDING) {
      state.hoveredId = null;
      canvas.style.cursor = 'pointer';
      return;
    }
    const spot = findHotspot(pt.x, pt.y);
    state.hoveredId = spot ? spot.id : null;
    const overSlot = findInventorySlot(pt.x, pt.y) >= 0;
    const overTop = inRect(pt.x, pt.y, TOP_BUTTONS.mute)
      || inRect(pt.x, pt.y, TOP_BUTTONS.reset)
      || (state.hintAvailable && inRect(pt.x, pt.y, TOP_BUTTONS.hint));
    canvas.style.cursor = spot || overSlot || overTop ? 'pointer' : 'default';
  }

  function handlePointerDown(event) {
    audio.unlock();
    const pt = toStagePoint(event);

    // Top bar controls
    if (inRect(pt.x, pt.y, TOP_BUTTONS.mute)) {
      state.muted = !state.muted;
      audio.setMuted(state.muted);
      return;
    }
    if (inRect(pt.x, pt.y, TOP_BUTTONS.reset)) {
      resetGameState(state);
      audio.playDialTurn();
      announce('Game restarted.');
      return;
    }
    if ((state.hintAvailable || state.hintOpen) && inRect(pt.x, pt.y, TOP_BUTTONS.hint)) {
      toggleHint(state, audio, announce);
      return;
    }

    // Ending replay button
    if (state.screen === SCREEN_ENDING) {
      const replayRect = { x: ENDING_BUTTON.x - 90, y: ENDING_BUTTON.y, w: ENDING_BUTTON.w, h: ENDING_BUTTON.h };
      if (inRect(pt.x, pt.y, replayRect)) {
        resetGameState(state);
        audio.playDialTurn();
        announce('Game restarted.');
      }
      return;
    }

    // Inventory bar clicks
    const slotIdx = findInventorySlot(pt.x, pt.y);
    if (slotIdx >= 0) {
      const itemId = state.inventory[slotIdx];
      if (itemId) selectInventoryItem(state, itemId, audio, announce);
      return;
    }

    // Active modal clicks
    if (state.modal !== MODAL_NONE) {
      const closeBtn = getModalCloseButton(state.modal);
      if (closeBtn && inRect(pt.x, pt.y, closeBtn)) {
        state.modal = MODAL_NONE;
        audio.playDialTurn();
        return;
      }
      if (state.modal === MODAL_KEYPAD) {
        for (const btn of getKeypadButtons()) {
          if (inRect(pt.x, pt.y, btn)) {
            pressKeypadKey(state, btn.key, audio, announce);
            return;
          }
        }
        return;
      }
      if (state.modal === MODAL_DIAL) {
        const dialUI = getDialButtons();
        for (const btn of dialUI.arrows) {
          if (inRect(pt.x, pt.y, btn)) {
            rotateDialSlot(state, btn.slot, btn.delta, audio);
            return;
          }
        }
        if (inRect(pt.x, pt.y, dialUI.confirm)) {
          confirmDial(state, audio, announce);
          return;
        }
        return;
      }
      // Clicking outside Note/Chart closes it smoothly
      if (pt.y > STAGE.hudHeight && pt.y < STAGE.inventoryY) {
        state.modal = MODAL_NONE;
      }
      return;
    }

    // Room hotspot interaction
    const spot = findHotspot(pt.x, pt.y);
    if (spot) {
      interactHotspot(state, spot.id, audio, announce);
    }
  }

  function handleKeyDown(event) {
    audio.unlock();
    const key = event.key;

    if (key === 'Escape') {
      if (state.modal !== MODAL_NONE) {
        state.modal = MODAL_NONE;
        audio.playDialTurn();
      } else if (state.hintOpen) {
        state.hintOpen = false;
      } else if (state.selectedItem) {
        state.selectedItem = null;
      }
      event.preventDefault();
      return;
    }

    if (key === 'm' || key === 'M') {
      state.muted = !state.muted;
      audio.setMuted(state.muted);
      return;
    }

    if ((key === 'h' || key === 'H') && (state.hintAvailable || state.hintOpen)) {
      toggleHint(state, audio, announce);
      return;
    }

    if (state.screen === SCREEN_ENDING) {
      if (key === 'Enter' || key === ' ') {
        resetGameState(state);
        audio.playDialTurn();
        event.preventDefault();
      }
      return;
    }

    // Numeric keypad modal keyboard support
    if (state.modal === MODAL_KEYPAD) {
      if (/^\d$/.test(key)) {
        pressKeypadKey(state, key, audio, announce);
        event.preventDefault();
      } else if (key === 'Backspace') {
        pressKeypadKey(state, 'back', audio, announce);
        event.preventDefault();
      } else if (key === 'Enter') {
        pressKeypadKey(state, 'enter', audio, announce);
        event.preventDefault();
      } else if (key === 'c' || key === 'C') {
        pressKeypadKey(state, 'clear', audio, announce);
        event.preventDefault();
      }
      return;
    }

    // Constellation dial keyboard support
    if (state.modal === MODAL_DIAL) {
      if (key === 'Enter') {
        confirmDial(state, audio, announce);
        event.preventDefault();
      } else if (key === '1' || key === 'q' || key === 'Q') {
        rotateDialSlot(state, 0, 1, audio);
      } else if (key === '2' || key === 'w' || key === 'W') {
        rotateDialSlot(state, 1, 1, audio);
      } else if (key === '3' || key === 'e' || key === 'E') {
        rotateDialSlot(state, 2, 1, audio);
      }
      return;
    }

    // Inventory quick-select keys 1-4
    if (/^[1-5]$/.test(key) && state.modal === MODAL_NONE) {
      const idx = Number.parseInt(key, 10) - 1;
      const itemId = state.inventory[idx];
      if (itemId) selectInventoryItem(state, itemId, audio, announce);
      event.preventDefault();
      return;
    }

    // Keyboard room navigation (Tab / ArrowLeft / ArrowRight / Enter / Space)
    if (key === 'Tab' || key === 'ArrowRight' || key === 'ArrowDown') {
      state.focusIndex = (state.focusIndex + 1) % HOTSPOTS.length;
      state.hoveredId = null;
      event.preventDefault();
    } else if (key === 'ArrowLeft' || key === 'ArrowUp') {
      state.focusIndex = (state.focusIndex - 1 + HOTSPOTS.length) % HOTSPOTS.length;
      state.hoveredId = null;
      event.preventDefault();
    } else if ((key === 'Enter' || key === ' ') && state.focusIndex >= 0 && state.modal === MODAL_NONE) {
      interactHotspot(state, HOTSPOTS[state.focusIndex].id, audio, announce);
      event.preventDefault();
    }
  }

  canvas.addEventListener('pointermove', handlePointerMove);
  canvas.addEventListener('pointerdown', handlePointerDown);
  window.addEventListener('keydown', handleKeyDown);

  return () => {
    canvas.removeEventListener('pointermove', handlePointerMove);
    canvas.removeEventListener('pointerdown', handlePointerDown);
    window.removeEventListener('keydown', handleKeyDown);
  };
}
