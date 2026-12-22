// All three-lock puzzle rules, item-use checks, keypad validation, dial solution, and hints.

import { HINTS, HOTSPOTS, ITEMS, PUZZLE } from './config.js';
import {
  getDialSymbolNames,
  grantItem,
  markProgress,
  MODAL_CHART,
  MODAL_DIAL,
  MODAL_KEYPAD,
  MODAL_NONE,
  MODAL_NOTE,
  SCREEN_ENDING,
  showToast,
  spawnSparkles,
} from './state.js';

function hotspotCenter(id) {
  const spot = HOTSPOTS.find((h) => h.id === id);
  return spot ? { x: spot.x + spot.w / 2, y: spot.y + spot.h / 2 } : { x: 640, y: 360 };
}

export function getCurrentHint(state) {
  if (!state.hasKey) return HINTS.findKey;
  if (!state.drawerOpen) return HINTS.openDrawer;
  if (!state.safeCoverRemoved) return HINTS.unscrewSafe;
  if (!state.safeUnlocked) return HINTS.solveSafe;
  if (!state.gearInstalled) return HINTS.installGear;
  return HINTS.solveDial;
}

function wrongItemMessage(itemId, hotspotId) {
  const item = ITEMS[itemId];
  if (!item) return null;
  if (itemId === 'key' && hotspotId === 'safe') {
    return '這把黃銅鑰匙不合保險箱，試試書桌下方的鎖孔抽屜。';
  }
  if (itemId === 'key' && hotspotId === 'door') {
    return '厚重鐵門沒有鑰匙孔，需要齒輪與星座轉盤連動開啟。';
  }
  if (itemId === 'screwdriver' && hotspotId === 'drawer') {
    return '抽屜是黃銅鎖芯，硬撬會卡住，找把鑰匙吧。';
  }
  if (itemId === 'screwdriver' && hotspotId === 'door') {
    return '起子打不開鐵門門栓，先看看牆上保險箱的黃銅螺絲蓋板。';
  }
  if (itemId === 'gear' && hotspotId !== 'gearbox') {
    return '這顆重型大齒輪只契合鐵門左側的齒輪機關。';
  }
  if (itemId === 'note') {
    return '守夜人紙條是閱讀用的線索，點擊下方紙條可再次檢視。';
  }
  return `「${item.name}」似乎不適合用在這裡，換個物件試試看。`;
}

export function interactHotspot(state, hotspotId, audio, announce) {
  if (state.screen === SCREEN_ENDING || state.modal !== MODAL_NONE) return;
  const item = state.selectedItem;
  const center = hotspotCenter(hotspotId);

  if (hotspotId === 'bookshelf') {
    if (!state.bookPulled) {
      state.bookPulled = true;
      grantItem(state, 'key', 132, 314);
      markProgress(state);
      audio.playKey();
      audio.playPickup();
      showToast(state, '暗格開啟！獲得「黃銅鑰匙」。', 'good', 4.5);
      announce('Found Brass Key in the hidden bookshelf compartment.');
      return;
    }
    if (item) {
      audio.playGentleFail();
      showToast(state, wrongItemMessage(item, hotspotId), 'warn');
    } else {
      showToast(state, '暗格已經空了，這本舊航海日誌記載了無數個暴風夜。', 'info');
    }
    return;
  }

  if (hotspotId === 'drawer') {
    if (!state.drawerOpen) {
      if (item === 'key') {
        state.drawerOpen = true;
        state.keyUsed = true;
        state.selectedItem = null;
        grantItem(state, 'note', center.x - 28, center.y);
        grantItem(state, 'screwdriver', center.x + 36, center.y);
        markProgress(state);
        audio.playKey();
        audio.playDrawer();
        audio.playPickup();
        showToast(state, '抽屜打開！獲得「守夜人紙條」與「螺絲起子」。', 'good', 4.8);
        announce('Desk drawer unlocked. Found Clue Note and Screwdriver.');
        return;
      }
      if (item) {
        audio.playGentleFail();
        showToast(state, wrongItemMessage(item, hotspotId), 'warn');
        return;
      }
      audio.playGentleFail();
      showToast(state, '書桌抽屜上鎖了，需要一把黃銅鑰匙。', 'warn');
      return;
    }
    if (item) {
      audio.playGentleFail();
      showToast(state, wrongItemMessage(item, hotspotId), 'warn');
    } else {
      showToast(state, '抽屜裡已無其他物品，紙條與螺絲起子都在物品欄。', 'info');
    }
    return;
  }

  if (hotspotId === 'clock') {
    if (item) {
      audio.playGentleFail();
      showToast(state, wrongItemMessage(item, hotspotId), 'warn');
      return;
    }
    showToast(state, '銅鐘停在 11:00 —— 刻著「LAST WATCH · 最後一班」。', 'info', 4.5);
    announce('The brass wall clock is stopped at 11:00.');
    return;
  }

  if (hotspotId === 'chart') {
    if (item) {
      audio.playGentleFail();
      showToast(state, wrongItemMessage(item, hotspotId), 'warn');
      return;
    }
    state.modal = MODAL_CHART;
    showToast(state, '檢視星圖海報：數數發亮的大金星，並記下 I → II → III 順序。', 'info', 4.2);
    announce('Opened Star Chart poster closeup.');
    return;
  }

  if (hotspotId === 'safe') {
    if (!state.safeCoverRemoved) {
      if (item === 'screwdriver') {
        state.safeCoverRemoved = true;
        state.selectedItem = null;
        spawnSparkles(state, center.x, center.y, 16, '#ecc46a');
        markProgress(state);
        audio.playScrewdriver();
        showToast(state, '蓋板拆開了！露出數字鍵盤，再點一次即可輸入密碼。', 'good', 4.5);
        announce('Unscrewed the safe cover plate, revealing the numeric keypad.');
        return;
      }
      if (item) {
        audio.playGentleFail();
        showToast(state, wrongItemMessage(item, hotspotId), 'warn');
        return;
      }
      audio.playGentleFail();
      showToast(state, '保險箱蓋板被四顆黃銅螺絲鎖住，需要「螺絲起子」。', 'warn');
      return;
    }
    if (!state.safeUnlocked) {
      if (item && item !== 'note') {
        audio.playGentleFail();
        showToast(state, '蓋板已拆下，不用工具，直接點選保險箱輸入 4 位數密碼。', 'info');
        return;
      }
      state.selectedItem = null;
      state.modal = MODAL_KEYPAD;
      showToast(state, '數字鍵盤：由停擺時鐘 (HH) + 大金星數量組成 4 位密碼。', 'info', 4.4);
      announce('Opened safe numeric keypad.');
      return;
    }
    showToast(state, '保險箱已經開啟，大齒輪已在你的物品欄中。', 'info');
    return;
  }

  if (hotspotId === 'gearbox') {
    if (!state.gearInstalled) {
      if (item === 'gear') {
        state.gearInstalled = true;
        state.selectedItem = null;
        spawnSparkles(state, center.x, center.y, 18, '#ffd875');
        markProgress(state);
        audio.playGearTurn();
        showToast(state, '大齒輪完美卡入！現在轉動下方的「星座轉盤」。', 'good', 4.5);
        announce('Large gear installed in the door mechanism.');
        return;
      }
      if (item) {
        audio.playGentleFail();
        showToast(state, wrongItemMessage(item, hotspotId), 'warn');
        return;
      }
      audio.playGentleFail();
      showToast(state, '齒輪箱中央少了一顆大型主齒輪，先開啟牆上保險箱找找。', 'warn');
      return;
    }
    audio.playGearTurn();
    showToast(state, '齒輪正在咬合運轉，把下方星座轉盤對齊 I → II → III 順序。', 'info');
    return;
  }

  if (hotspotId === 'dial') {
    if (!state.gearInstalled) {
      if (item === 'gear') {
        // Friendly UX: allow installing gear directly from the dial side too
        interactHotspot(state, 'gearbox', audio, announce);
        return;
      }
      audio.playGentleFail();
      showToast(state, '轉盤空轉沒有阻力——必須先將「大齒輪」裝上方的齒輪機關。', 'warn');
      return;
    }
    if (state.dialSolved) {
      showToast(state, '星座轉盤已鎖定正確順序！', 'info');
      return;
    }
    state.selectedItem = null;
    state.modal = MODAL_DIAL;
    showToast(state, '對照星圖海報的 I → II → III 星座順序旋轉轉盤。', 'info', 4.2);
    announce('Opened Constellation Dial.');
    return;
  }

  if (hotspotId === 'door') {
    if (!state.doorUnlocked) {
      if (item) {
        audio.playGentleFail();
        showToast(state, wrongItemMessage(item, hotspotId), 'warn');
        return;
      }
      audio.playGentleFail();
      showToast(state, '鐵門緊鎖。先裝上大齒輪並解開門邊的星座轉盤。', 'warn');
      return;
    }
    state.screen = SCREEN_ENDING;
    announce('The heavy iron door opens. The ship passes safely through the storm.');
    return;
  }

  if (hotspotId === 'window') {
    if (item) {
      audio.playGentleFail();
      showToast(state, wrongItemMessage(item, hotspotId), 'warn');
      return;
    }
    showToast(state, '暴風雨中有一艘遠船正朝礁石駛來，快打開鐵門並穩住燈塔光束！', 'info', 4.2);
  }
}

export function selectInventoryItem(state, itemId, audio, announce) {
  if (!state.inventory.includes(itemId)) return;
  if (itemId === 'note') {
    state.modal = state.modal === MODAL_NOTE ? MODAL_NONE : MODAL_NOTE;
    audio.playDialTurn();
    announce('Opened Keeper Clue Note.');
    return;
  }
  if (state.selectedItem === itemId) {
    state.selectedItem = null;
    showToast(state, '已取消選取物品。', 'info', 2.0);
  } else {
    state.selectedItem = itemId;
    audio.playDialTurn();
    const meta = ITEMS[itemId];
    showToast(state, `已選取「${meta.name}」— 點擊場景物件使用。`, 'info', 3.0);
    announce(`Selected ${meta.en}.`);
  }
}

export function pressKeypadKey(state, key, audio, announce) {
  if (state.modal !== MODAL_KEYPAD || state.safeUnlocked) return;
  if (key === 'clear') {
    state.keypadInput = '';
    audio.playKeypadBeep('0');
    return;
  }
  if (key === 'back') {
    state.keypadInput = state.keypadInput.slice(0, -1);
    audio.playKeypadBeep('1');
    return;
  }
  if (key === 'enter') {
    if (state.keypadInput === PUZZLE.safeCode) {
      state.safeUnlocked = true;
      state.modal = MODAL_NONE;
      const safePos = hotspotCenter('safe');
      grantItem(state, 'gear', safePos.x, safePos.y);
      markProgress(state);
      audio.playSafeOpen();
      audio.playPickup();
      showToast(state, '密碼正確！保險箱彈開，獲得「大齒輪」。', 'good', 5.0);
      announce('Safe unlocked with code 1107! Found Large Gear.');
    } else {
      state.keypadErrorTimer = 0.7;
      state.keypadShakeTimer = 0.45;
      audio.playKeypadError();
      showToast(state, '密碼錯誤！檢查看看牆上時鐘與星圖海報的大金星數量。', 'warn', 3.5);
      state.keypadInput = '';
      announce('Wrong safe code.');
    }
    return;
  }
  if (/^\d$/.test(key) && state.keypadInput.length < 4) {
    state.keypadInput += key;
    audio.playKeypadBeep(key);
    if (state.keypadInput.length === 4) {
      // Auto-check on 4th digit so both click and keyboard feel crisp
      pressKeypadKey(state, 'enter', audio, announce);
    }
  }
}

export function rotateDialSlot(state, slotIndex, delta, audio) {
  if (state.modal !== MODAL_DIAL || state.dialSolved) return;
  const count = PUZZLE.dialSymbols.length;
  const next = (state.dialIndices[slotIndex] + delta + count) % count;
  state.dialIndices[slotIndex] = next;
  audio.playDialTurn();
}

export function confirmDial(state, audio, announce) {
  if (state.modal !== MODAL_DIAL || state.dialSolved) return;
  const current = getDialSymbolNames(state);
  const solved = current.every((sym, idx) => sym === PUZZLE.dialSolution[idx]);
  if (solved) {
    state.dialSolved = true;
    state.doorUnlocked = true;
    state.modal = MODAL_NONE;
    state.screen = SCREEN_ENDING;
    markProgress(state);
    spawnSparkles(state, 1010, 460, 22, '#6de0a8');
    spawnSparkles(state, 1168, 340, 26, '#ffd875');
    audio.playGearTurn();
    audio.playDoorOpen();
    showToast(state, '三道鎖全數解開！鐵門開啟，船隻平安通過暗礁！', 'good', 6.0);
    announce('All three locks solved! Iron door opens and the lighthouse guides the ship safely home.');
  } else {
    state.dialErrorTimer = 0.65;
    audio.playKeypadError();
    showToast(state, '轉盤順序不對，點擊星圖海報確認 I → II → III 符號。', 'warn', 3.5);
    announce('Dial alignment incorrect.');
  }
}

export function toggleHint(state, audio, announce) {
  if (!state.hintAvailable && !state.hintOpen) return;
  state.hintOpen = !state.hintOpen;
  audio.playDialTurn();
  if (state.hintOpen) announce(getCurrentHint(state));
}
