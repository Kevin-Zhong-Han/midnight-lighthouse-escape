// Core layout, palette, item catalog, puzzle answers, and hotspot bounds for
// Midnight Lighthouse — The Keeper's Last Watch.

export const STAGE = {
  width: 1280,
  height: 720,
  hudHeight: 52,
  floorY: 572,
  inventoryY: 608,
  inventoryHeight: 112,
};

export const STEP = 1 / 60;
export const HINT_DELAY_SECONDS = 45;
export const FONT = '"Segoe UI", "Microsoft JhengHei", "PingFang TC", system-ui, sans-serif';

export const PALETTE = {
  backdrop: '#060f1c',
  wallDark: '#0b1b2f',
  wallMid: '#132a45',
  wallLight: '#1c3b5e',
  steelDark: '#1b2b3b',
  steelMid: '#2a3f54',
  steelLight: '#405a73',
  brassDark: '#6b4719',
  brassMid: '#b88635',
  brassBright: '#ecc46a',
  amberGlow: '#ffd875',
  amberSoft: 'rgba(255, 212, 102, 0.25)',
  woodDark: '#2c1c12',
  woodMid: '#4a2f1d',
  woodLight: '#6b452c',
  skyTop: '#050d1a',
  skyMid: '#0b223d',
  seaDark: '#071a2f',
  seaFoam: '#d9eeff',
  lightning: '#c7e8ff',
  text: '#f8f0dc',
  textMuted: '#b7c7d9',
  danger: '#f06458',
  success: '#6de0a8',
  panelBg: 'rgba(9, 21, 38, 0.94)',
};

// Puzzle solutions derived directly from in-room clues:
// - Clock is stopped at 11:00 -> "11"
// - Star chart displays 7 prominent golden stars (2 + 2 + 3) -> "07"
// - Combined safe code -> "1107"
// - Star chart marks the 3 constellation symbols in order I -> II -> III
export const PUZZLE = {
  clockHour: 11,
  clockMinute: 0,
  starCount: 7,
  safeCode: '1107',
  dialSymbols: ['compass', 'crescent', 'anchor', 'wave', 'crown', 'beacon'],
  dialSolution: ['compass', 'crescent', 'anchor'],
};

export const SYMBOL_META = {
  compass: { label: '羅盤', en: 'Compass' },
  crescent: { label: '新月', en: 'Crescent' },
  anchor: { label: '錨星', en: 'Anchor' },
  wave: { label: '浪紋', en: 'Wave' },
  crown: { label: '王冠', en: 'Crown' },
  beacon: { label: '燈塔', en: 'Beacon' },
};

export const ITEMS = {
  key: { id: 'key', name: '黃銅鑰匙', en: 'Brass Key', desc: '刻著燈塔徽記的古老鑰匙' },
  note: { id: 'note', name: '守夜人紙條', en: 'Clue Note', desc: '記載保險箱密碼組成規則' },
  screwdriver: { id: 'screwdriver', name: '螺絲起子', en: 'Screwdriver', desc: '木柄黃銅起子，可拆蓋板' },
  gear: { id: 'gear', name: '大齒輪', en: 'Large Gear', desc: '重型黃銅主齒輪' },
};

export const ITEM_ORDER = ['key', 'note', 'screwdriver', 'gear'];

// Interactive hotspots in logical 1280x720 coordinates (no overlaps).
export const HOTSPOTS = [
  { id: 'bookshelf', label: '書架暗格', en: 'Bookshelf', x: 30, y: 112, w: 198, h: 454 },
  { id: 'clock', label: '牆上時鐘', en: 'Wall Clock', x: 278, y: 116, w: 120, h: 120 },
  { id: 'chart', label: '星圖海報', en: 'Star Chart', x: 422, y: 90, w: 174, h: 200 },
  { id: 'safe', label: '牆上保險箱', en: 'Wall Safe', x: 308, y: 314, w: 162, h: 114 },
  { id: 'drawer', label: '書桌抽屜', en: 'Desk Drawer', x: 326, y: 472, w: 208, h: 74 },
  { id: 'window', label: '圓形燈窗', en: 'Storm Window', x: 604, y: 106, w: 324, h: 324 },
  { id: 'gearbox', label: '齒輪機關', en: 'Gear Box', x: 948, y: 282, w: 122, h: 114 },
  { id: 'dial', label: '星座轉盤', en: 'Star Dial', x: 948, y: 406, w: 122, h: 118 },
  { id: 'door', label: '厚重鐵門', en: 'Iron Door', x: 1084, y: 126, w: 168, h: 446 },
];

export const WINDOW_CIRCLE = { cx: 766, cy: 268, r: 160 };
export const CLOCK_CIRCLE = { cx: 338, cy: 176, r: 58 };

export const INVENTORY_SLOTS = {
  count: 5,
  startX: 256,
  y: 622,
  w: 146,
  h: 82,
  gap: 14,
};

export const MODAL_BOUNDS = {
  keypad: { x: 660, y: 128, w: 356, h: 432 },
  note: { x: 400, y: 158, w: 480, h: 368 },
  chart: { x: 350, y: 84, w: 580, h: 496 },
  dial: { x: 400, y: 152, w: 480, h: 382 },
};

export const HINTS = {
  findKey: '提示 1/6：點選左側書架上傾斜發亮的暗格航海日誌，找出黃銅鑰匙。',
  openDrawer: '提示 2/6：在物品欄選取「黃銅鑰匙」，再點選書桌抽屜開啟。',
  unscrewSafe: '提示 3/6：先點「螺絲起子」卸下牆上保險箱的金屬蓋板。',
  solveSafe: '提示 4/6：看牆上停擺的時鐘 (11:00) 與星圖海報的大金星數量 (7顆)，輸入 1107。',
  installGear: '提示 5/6：在物品欄選取「大齒輪」，裝上鐵門左邊的齒輪機關。',
  solveDial: '提示 6/6：對照星圖海報標示的 I → II → III 順序，轉動星座轉盤：羅盤 · 新月 · 錨星。',
};
