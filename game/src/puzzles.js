// V2 three-lock chained puzzle rules:
// 1. Oil Lamp Screwdriver -> Bookshelf Brass Plaque -> Brass Key -> Desk Drawer -> Clue Note
// 2. Two-stage Safe code: Clock (11) + Star Chart (7) + Logbook #4 (4) = 1174 -> Large Gear
// 3. Install Large Gear -> Window Beacon Flash Rhythm -> Constellation Dial -> Iron Door opens

import { HINTS, HOTSPOTS, ITEMS, JOURNAL_PAGES, PUZZLE } from './config.js';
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
  if (!state.screwdriverPicked) return HINTS.findScrewdriver;
  if (!state.plaqueRemoved) return HINTS.removePlaque;
  if (!state.hasKey) return HINTS.takeKey;
  if (!state.drawerOpen) return HINTS.openDrawer;
  if (!state.safeUnlocked) return HINTS.solveSafe;
  if (!state.gearInstalled) return HINTS.installGear;
  return HINTS.solveDial;
}

function wrongItemMessage(itemId, hotspotId) {
  const item = ITEMS[itemId];
  if (!item) return null;
  if (itemId === 'screwdriver' && hotspotId === 'drawer') {
    return '抽屜是黃銅鎖芯，硬撬會卡住；試試用起子拆開左側書架的「暗格銅牌」！';
  }
  if (itemId === 'screwdriver' && hotspotId === 'safe') {
    return '保險箱是數字密碼鎖，不用螺絲起子。先看書架銅牌吧。';
  }
  if (itemId === 'key' && hotspotId === 'safe') {
    return '這把黃銅鑰匙不合保險箱，試試書桌的鎖孔抽屜。';
  }
  if (itemId === 'key' && hotspotId === 'door') {
    return '厚重鐵門沒有鑰匙孔，需要裝上齒輪並對齊星座轉盤。';
  }
  if (itemId === 'gear' && hotspotId !== 'gearbox' && hotspotId !== 'dial') {
    return '這顆重型大齒輪只契合鐵門左側的齒輪機關。';
  }
  if (itemId === 'note') {
    return '守夜人紙條記載了兩段推理規則，點擊下方紙條即可展開閱讀。';
  }
  return `「${item.name}」似乎不適合用在這裡，換個物件試試看。`;
}

export function interactHotspot(state, hotspotId, audio, announce) {
  if (state.screen === SCREEN_ENDING || state.modal !== MODAL_NONE) return;
  const item = state.selectedItem;
  const center = hotspotCenter(hotspotId);

  // Collectible Keeper's Journal pages (independent of inventory slots)
  if (hotspotId === 'page1' || hotspotId === 'page2' || hotspotId === 'page3') {
    if (!state.journalPages.includes(hotspotId)) {
      const page = JOURNAL_PAGES.find((p) => p.id === hotspotId);
      state.journalPages.push(hotspotId);
      spawnSparkles(state, center.x, center.y, 16, '#ffd875');
      audio.playPagePickup();
      showToast(state, `收進${page.label}（${state.journalPages.length}/3）：${page.quote}`, 'good', 5.2);
      announce(`Collected Keeper's Journal page (${state.journalPages.length} of 3).`);
    }
    return;
  }

  // Interactive Keeper's Cat companion!
  if (hotspotId === 'cat') {
    state.catMeowTimer = 1.6;
    audio.playMeow();
    spawnSparkles(state, state.catX, state.catY - 26, 8, '#ffd875');
    if (state.catMode === 'rug') {
      state.catMode = 'walking';
      state.catTargetX = 772;
      showToast(state, '「咪嗚～♪」守夜貓伸懶腰，噠噠噠走到窗邊跟著光束看！', 'good', 4.5);
      announce('The lighthouse cat meows and trots over to the window.');
    } else {
      showToast(state, '「咪嗚～呼嚕呼嚕…」牠歪著頭跟著光束轉動。', 'good', 3.6);
      announce('The lighthouse cat purrs and watches the sweeping beam.');
    }
    return;
  }

  if (hotspotId === 'lamp') {
    if (!state.screwdriverPicked) {
      interactHotspot(state, 'screwdriver', audio, announce);
      return;
    }
    showToast(state, '溫熱的黃銅油燈照亮書桌與書架，火光穩定跳動。', 'info');
    return;
  }

  if (hotspotId === 'screwdriver') {
    if (!state.screwdriverPicked) {
      grantItem(state, 'screwdriver', center.x, center.y);
      markProgress(state);
      audio.playPickup();
      showToast(state, '在油燈旁撿到「螺絲起子」！試著拆下書架的暗格銅牌。', 'good', 4.8);
      announce('Picked up Screwdriver beside the oil lamp.');
      return;
    }
    showToast(state, '油燈旁的工具已經收進物品欄。', 'info');
    return;
  }

  if (hotspotId === 'plaque') {
    if (!state.plaqueRemoved) {
      if (item === 'screwdriver') {
        state.plaqueRemoved = true;
        state.keyRevealed = true;
        state.selectedItem = null;
        spawnSparkles(state, center.x, center.y, 18, '#f2cb6e');
        markProgress(state);
        audio.playScrewdriver();
        showToast(state, '銅牌卸下！暗格裡露出閃亮的「黃銅鑰匙」，點一下取出！', 'good', 5.0);
        announce('Unscrewed bookshelf brass plaque, revealing the Brass Key.');
        return;
      }
      if (item) {
        audio.playGentleFail();
        showToast(state, wrongItemMessage(item, hotspotId), 'warn');
        return;
      }
      audio.playGentleFail();
      showToast(state, '書架暗格銅牌被黃銅螺絲鎖死，先去油燈旁找「螺絲起子」。', 'warn');
      return;
    }
    if (!state.hasKey) {
      grantItem(state, 'key', center.x, center.y);
      markProgress(state);
      audio.playKey();
      audio.playPickup();
      showToast(state, '取得「黃銅鑰匙」！用來解鎖書桌抽屜。', 'good', 4.6);
      announce('Collected Brass Key from behind the bookshelf plaque.');
      return;
    }
    showToast(state, '暗格已經空了。', 'info');
    return;
  }

  if (hotspotId === 'bookshelf') {
    if (state.keyRevealed && !state.hasKey) {
      interactHotspot(state, 'plaque', audio, announce);
      return;
    }
    if (!state.plaqueRemoved && item === 'screwdriver') {
      interactHotspot(state, 'plaque', audio, announce);
      return;
    }
    if (item && item !== 'note') {
      audio.playGentleFail();
      showToast(state, wrongItemMessage(item, hotspotId), 'warn');
      return;
    }
    state.logbookInspected = true;
    audio.playDialTurn();
    showToast(state, '書架日誌編號 #1–#6：第 4 號紅皮日誌「守夜人日誌 #4」燙金突出（尾碼 = 4）！', 'good', 5.2);
    announce('Inspected bookshelf logbooks. Volume 4 is the crimson Keeper Logbook.');
    return;
  }

  if (hotspotId === 'drawer') {
    if (!state.drawerOpen) {
      if (item === 'key') {
        state.drawerOpen = true;
        state.drawerProgress = 1;
        state.keyUsed = true;
        state.selectedItem = null;
        grantItem(state, 'note', center.x, center.y);
        markProgress(state);
        audio.playKey();
        audio.playDrawer();
        audio.playPickup();
        showToast(state, '抽屜滑開！獲得「守夜人紙條」，點擊檢視兩段密碼推理規則。', 'good', 5.2);
        announce('Desk drawer unlocked! Obtained Keeper Clue Note.');
        return;
      }
      if (item) {
        audio.playGentleFail();
        showToast(state, wrongItemMessage(item, hotspotId), 'warn');
        return;
      }
      audio.playGentleFail();
      showToast(state, '書桌抽屜上鎖了，需要先取得書架暗格的「黃銅鑰匙」。', 'warn');
      return;
    }
    if (state.hasNote) {
      state.modal = MODAL_NOTE;
      audio.playDialTurn();
    } else {
      showToast(state, '抽屜裡已無其他物品。', 'info');
    }
    return;
  }

  if (hotspotId === 'clock') {
    if (item) {
      audio.playGentleFail();
      showToast(state, wrongItemMessage(item, hotspotId), 'warn');
      return;
    }
    showToast(state, '銅鐘停在 11:00 —— 密碼前兩碼 = 11。', 'info', 4.5);
    announce('Wall clock stopped at 11:00. First two digits are 11.');
    return;
  }

  if (hotspotId === 'chart') {
    if (item) {
      audio.playGentleFail();
      showToast(state, wrongItemMessage(item, hotspotId), 'warn');
      return;
    }
    state.modal = MODAL_CHART;
    showToast(state, '星圖特寫：共 7 顆發亮大金星（密碼第 3 碼 = 7）。', 'info', 4.5);
    announce('Opened Star Chart poster closeup showing 7 bright gold stars.');
    return;
  }

  if (hotspotId === 'safe') {
    if (!state.safeUnlocked) {
      if (item && item !== 'note') {
        audio.playGentleFail();
        showToast(state, wrongItemMessage(item, hotspotId), 'warn');
        return;
      }
      state.selectedItem = null;
      state.modal = MODAL_KEYPAD;
      showToast(state, '兩段推理：①時鐘 11:00 → 11  ②金星 7 顆 → 7  ③日誌 #4 → 4', 'info', 4.8);
      announce('Opened safe numeric keypad.');
      return;
    }
    showToast(state, '保險箱已開啟，大齒輪已在你的物品欄中。', 'info');
    return;
  }

  if (hotspotId === 'gearbox') {
    if (!state.gearInstalled) {
      if (item === 'gear') {
        state.gearInstalled = true;
        state.selectedItem = null;
        state.signalTimer = 0.2;
        state.signalPulseFlash = 1;
        spawnSparkles(state, center.x, center.y, 20, '#ffd875');
        markProgress(state);
        audio.playGearTurn();
        audio.playBeaconPulse(1);
        showToast(state, '大齒輪裝好！注意窗外燈塔光束閃爍節奏紀錄，再去轉星座轉盤！', 'good', 5.2);
        announce('Large gear installed! Window beacon signal rhythm is now flashing.');
        return;
      }
      if (item) {
        audio.playGentleFail();
        showToast(state, wrongItemMessage(item, hotspotId), 'warn');
        return;
      }
      audio.playGentleFail();
      showToast(state, '齒輪箱少了一顆大型主齒輪，先解開牆上保險箱！', 'warn');
      return;
    }
    if (!state.dialSolved) {
      state.selectedItem = null;
      state.modal = MODAL_DIAL;
      audio.playGearTurn();
      showToast(state, '已打開星座轉盤特寫！用滑鼠或方向鍵對齊三個星座符號。', 'info', 4.2);
      announce('Opened Constellation Dial closeup from gear box.');
      return;
    }
    audio.playGearTurn();
    showToast(state, '齒輪運作順利，鐵門已經解鎖！', 'info');
    return;
  }

  if (hotspotId === 'dial') {
    if (!state.gearInstalled) {
      if (item === 'gear') {
        interactHotspot(state, 'gearbox', audio, announce);
        return;
      }
      audio.playGentleFail();
      showToast(state, '轉盤空轉沒有阻力——請先將「大齒輪」裝上齒輪機關。', 'warn');
      return;
    }
    if (state.dialSolved) {
      showToast(state, '星座轉盤已鎖定正確順序！', 'info');
      return;
    }
    state.selectedItem = null;
    state.modal = MODAL_DIAL;
    showToast(state, '依光束閃爍紀錄：1閃 羅盤 → 2閃 新月 → 3閃 錨星。', 'info', 4.5);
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
      showToast(state, '鐵門緊鎖，裝上齒輪並對齊星座轉盤即可開啟。', 'warn');
      return;
    }
    state.screen = SCREEN_ENDING;
    announce('Iron door opens. The storm clears and the ship sails safely past the reef.');
    return;
  }

  if (hotspotId === 'window') {
    if (state.gearInstalled) {
      showToast(state, '光束節奏：1閃 ✦ 羅盤 → 2閃 ☾ 新月 → 3閃 ⚓ 錨星！', 'good', 4.8);
    } else {
      showToast(state, '暴風雨中遠船正逼近暗礁，裝上大齒輪即可啟動光束引導節奏！', 'info', 4.5);
    }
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
      showToast(state, '密碼 1174 正確！保險箱彈開，獲得「大齒輪」！', 'good', 5.2);
      announce('Safe unlocked with code 1174! Found Large Gear.');
    } else {
      state.keypadErrorTimer = 0.72;
      state.keypadShakeTimer = 0.45;
      audio.playKeypadError();
      showToast(state, '密碼錯誤！核對：時鐘(11) + 金星(7) + 書架日誌(#4)。', 'warn', 3.8);
      state.keypadInput = '';
      announce('Wrong safe code.');
    }
    return;
  }
  if (/^\d$/.test(key) && state.keypadInput.length < 4) {
    state.keypadInput += key;
    audio.playKeypadBeep(key);
    if (state.keypadInput.length === 4) {
      pressKeypadKey(state, 'enter', audio, announce);
    }
  }
}

export function rotateDialSlot(state, slotIndex, delta, audio) {
  if (state.modal !== MODAL_DIAL || state.dialSolved) return;
  const count = PUZZLE.dialSymbols.length;
  state.dialIndices[slotIndex] = (state.dialIndices[slotIndex] + delta + count) % count;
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
    spawnSparkles(state, 1010, 460, 22, '#6de6ad');
    spawnSparkles(state, 1168, 340, 28, '#ffd875');
    audio.playGearTurn();
    audio.playDoorOpen();
    showToast(state, '暴風雨已歇！鐵門開啟，船隻順著晨光與光束平安歸航！', 'good', 6.5);
    announce('All three locks solved! The storm clears and the ship passes safely home.');
  } else {
    state.dialErrorTimer = 0.65;
    audio.playKeypadError();
    showToast(state, '順序不符！請對照窗外光束閃爍紀錄：1閃羅盤 → 2閃新月 → 3閃錨星。', 'warn', 4.0);
    announce('Dial alignment incorrect.');
  }
}

export function toggleHint(state, audio, announce) {
  if (!state.hintAvailable && !state.hintOpen) return;
  state.hintOpen = !state.hintOpen;
  audio.playDialTurn();
  if (state.hintOpen) announce(getCurrentHint(state));
}
