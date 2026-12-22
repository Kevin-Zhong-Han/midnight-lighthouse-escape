// Core layout, palette, item catalog, two-stage puzzle answers, signal rhythm specs,
// and hotspot bounds for Midnight Lighthouse — The Keeper's Last Watch (v2).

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
  backdrop: '#050c17',
  wallDark: '#091729',
  wallMid: '#122740',
  wallLight: '#1e3e61',
  steelDark: '#1a2938',
  steelMid: '#2a3f54',
  steelLight: '#476582',
  brassDark: '#694416',
  brassMid: '#be8a34',
  brassBright: '#f2cb6e',
  amberGlow: '#ffd875',
  amberWarm: '#ffaa44',
  woodDark: '#26170e',
  woodMid: '#482d1a',
  woodLight: '#6e4528',
  rugDeep: '#5c1f24',
  rugGold: '#d9a94c',
  text: '#fbf4e2',
  textMuted: '#c2d1e0',
  danger: '#f26557',
  success: '#6de6ad',
  panelBg: 'rgba(8, 19, 34, 0.95)',
};

// V2 three-lock deduction chain (every digit & symbol traces to an in-room clue):
// - Lock 1: Pick up Screwdriver beside the Oil Lamp -> unscrew Bookshelf brass plaque ->
//           reveal & collect Brass Key -> unlock Desk Drawer -> obtain Keeper's Clue Note.
// - Lock 2: Two-stage 4-digit safe code:
//             Digits 1-2: Wall Clock stopped at 11:00 -> "11"
//             Digit 3:    Star Chart bright golden stars (2+2+3=7) -> "7"
//             Digit 4:    Keeper's Note cites Logbook page 4 -> Bookshelf volume #4 -> "4"
//           Combined code -> "1174"
// - Lock 3: Install Large Gear -> window beacon pulses a 3-step rhythm log ->
//           align Star Dial to compass -> crescent -> anchor -> Iron Door opens!
export const PUZZLE = {
  clockHour: 11,
  clockMinute: 0,
  starCount: 7,
  logbookNumber: 4,
  logbookDigit: 4,
  safeCode: '1174',
  dialSymbols: ['compass', 'crescent', 'anchor', 'wave', 'crown', 'beacon'],
  dialSolution: ['compass', 'crescent', 'anchor'],
  signalSteps: [
    { order: 'I', flashes: 1, symbol: 'compass', label: '1閃 ✦ 羅盤' },
    { order: 'II', flashes: 2, symbol: 'crescent', label: '2閃 ☾ 新月' },
    { order: 'III', flashes: 3, symbol: 'anchor', label: '3閃 ⚓ 錨星' },
  ],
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
  screwdriver: { id: 'screwdriver', name: '螺絲起子', en: 'Screwdriver', desc: '油燈旁的木柄起子，可拆銅牌' },
  key: { id: 'key', name: '黃銅鑰匙', en: 'Brass Key', desc: '銅牌暗格中的古老鑰匙' },
  note: { id: 'note', name: '守夜人紙條', en: 'Clue Note', desc: '兩段推理密碼規則' },
  gear: { id: 'gear', name: '大齒輪', en: 'Large Gear', desc: '重型黃銅主齒輪' },
};

export const ITEM_ORDER = ['screwdriver', 'key', 'note', 'gear'];

// Three hidden Keeper's Journal collectible pages (do not consume inventory slots).
export const JOURNAL_PAGES = [
  {
    id: 'page1',
    label: '日誌第1頁',
    x: 158,
    y: 136,
    w: 38,
    h: 34,
    hint: '書架上層海圖旁藏著泛黃的守夜人日誌第 1 頁。',
    quote: '「暴風夜最難熬的不是浪聲，而是確認每顆螺絲都還在位。」',
  },
  {
    id: 'page2',
    label: '日誌第2頁',
    x: 244,
    y: 422,
    w: 38,
    h: 34,
    hint: '油燈底座旁的暖影裡壓著日誌第 2 頁。',
    quote: '「那隻橘貓總是先聽見雷聲，再跟著光束守住整座塔。」',
  },
  {
    id: 'page3',
    label: '日誌第3頁',
    x: 1030,
    y: 190,
    w: 38,
    h: 34,
    hint: '救生圈後方露出一角紙頁——是日誌第 3 頁！',
    quote: '「只要光束不滅，迷途的船終會避開暗礁回家。」',
  },
];

export const JOURNAL_COMPLETE_TEXT = [
  '「風暴會散，礁石常在；',
  '只要光束不滅，每一艘船都回得了家。」',
];

// Interactive hotspots in logical 1280x720 coordinates.
export const HOTSPOTS = [
  { id: 'bookshelf', label: '書架日誌', en: 'Logbooks #1-6', x: 26, y: 108, w: 204, h: 458 },
  { id: 'plaque', label: '暗格銅牌', en: 'Brass Plaque', x: 46, y: 342, w: 164, h: 74 },
  { id: 'clock', label: '停擺時鐘', en: 'Clock 11:00', x: 274, y: 112, w: 124, h: 124 },
  { id: 'chart', label: '星圖海報', en: 'Star Chart', x: 418, y: 88, w: 174, h: 198 },
  { id: 'safe', label: '鐵鑄保險箱', en: 'Vault Safe', x: 306, y: 308, w: 166, h: 120 },
  { id: 'lamp', label: '桌邊油燈', en: 'Oil Lamp', x: 262, y: 386, w: 58, h: 74 },
  { id: 'screwdriver', label: '螺絲起子', en: 'Screwdriver', x: 320, y: 422, w: 68, h: 36 },
  { id: 'drawer', label: '書桌抽屜', en: 'Desk Drawer', x: 324, y: 472, w: 210, h: 74 },
  { id: 'window', label: '暴風燈窗', en: 'Storm Window', x: 604, y: 98, w: 324, h: 324 },
  { id: 'gearbox', label: '齒輪機關', en: 'Gear Box', x: 948, y: 280, w: 122, h: 112 },
  { id: 'dial', label: '星座轉盤', en: 'Star Dial', x: 948, y: 404, w: 122, h: 120 },
  { id: 'door', label: '厚重鐵門', en: 'Iron Door', x: 1084, y: 124, w: 168, h: 448 },
  { id: 'cat', label: '守夜人的貓', en: 'Tower Cat', x: 634, y: 526, w: 86, h: 66 },
  { id: 'page1', label: '日誌第1頁', en: 'Journal 1/3', x: 154, y: 130, w: 46, h: 44 },
  { id: 'page2', label: '日誌第2頁', en: 'Journal 2/3', x: 238, y: 416, w: 46, h: 44 },
  { id: 'page3', label: '日誌第3頁', en: 'Journal 3/3', x: 1024, y: 184, w: 46, h: 44 },
];

export const WINDOW_CIRCLE = { cx: 766, cy: 260, r: 158 };
export const CLOCK_CIRCLE = { cx: 336, cy: 174, r: 58 };

export const INVENTORY_SLOTS = {
  count: 5,
  startX: 248,
  y: 622,
  w: 148,
  h: 82,
  gap: 13,
};

export const MODAL_BOUNDS = {
  keypad: { x: 646, y: 116, w: 392, h: 448 },
  note: { x: 356, y: 122, w: 568, h: 416 },
  chart: { x: 344, y: 80, w: 592, h: 500 },
  dial: { x: 384, y: 130, w: 512, h: 422 },
};

export const HINTS = {
  findScrewdriver: '提示 1/7：先在書桌油燈旁撿起「螺絲起子」。',
  removePlaque: '提示 2/7：選取「螺絲起子」，拆下左側書架上的「暗格銅牌」。',
  takeKey: '提示 3/7：暗格已打開，再點一次書架暗格取出「黃銅鑰匙」。',
  openDrawer: '提示 4/7：選取「黃銅鑰匙」，打開書桌抽屜拿「守夜人紙條」。',
  solveSafe: '提示 5/7：時鐘 11:00 (11) ＋ 星圖 7 顆金星 (7) ＋ 紙條日誌第 4 頁書號 (4) → 輸入 1174！',
  installGear: '提示 6/7：在物品欄選取「大齒輪」，裝上鐵門左側的齒輪機關。',
  solveDial: '提示 7/7：依窗外燈塔光束閃爍紀錄轉動轉盤：1閃 羅盤 → 2閃 新月 → 3閃 錨星。',
};
