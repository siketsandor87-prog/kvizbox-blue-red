// ============================================================================
// AZ EZÜST-TÓ KINCSE — KLASSZIKUS NOVOPLAST (1988) NEW ORLEANS KIADÁS
// ============================================================================

function soundEv(events, sound, delayMs = 0) {
  events.push({ name: 'sound_event', data: delayMs ? { sound, delayMs } : { sound } });
}

const PAWN_COLORS = [
  { name: 'Piros', hex: '#dc2626', hat: '#ef4444' },
  { name: 'Sárga', hex: '#eab308', hat: '#facc15' },
  { name: 'Zöld', hex: '#16a34a', hat: '#22c55e' },
  { name: 'Fekete', hex: '#1e293b', hat: '#334155' },
  { name: 'Fehér', hex: '#f8fafc', hat: '#e2e8f0' },
  { name: 'Kék', hex: '#2563eb', hat: '#3b82f6' }
];

const LICENSES = {
  // 8 Vadászati engedély
  hunt_1: { id: 'hunt_1', kind: 'hunt', num: 1, name: 'Mókus völgy', price: 200, rent: 300, mortgage: 100 },
  hunt_2: { id: 'hunt_2', kind: 'hunt', num: 2, name: 'Bölény préri', price: 240, rent: 350, mortgage: 120 },
  hunt_3: { id: 'hunt_3', kind: 'hunt', num: 3, name: 'Farkas szurdok', price: 260, rent: 390, mortgage: 130 },
  hunt_4: { id: 'hunt_4', kind: 'hunt', num: 4, name: 'Sas szirt', price: 280, rent: 420, mortgage: 140 },
  hunt_5: { id: 'hunt_5', kind: 'hunt', num: 5, name: 'Medve barlang', price: 300, rent: 450, mortgage: 150 },
  hunt_6: { id: 'hunt_6', kind: 'hunt', num: 6, name: 'Ezüst-parti erdő', price: 320, rent: 480, mortgage: 160 },
  hunt_7: { id: 'hunt_7', kind: 'hunt', num: 7, name: 'Kanyon vadon', price: 340, rent: 510, mortgage: 170 },
  hunt_8: { id: 'hunt_8', kind: 'hunt', num: 8, name: 'Apacs tisztás', price: 360, rent: 540, mortgage: 180 },

  // 8 Halászati engedély
  fish_1: { id: 'fish_1', kind: 'fish', num: 1, name: 'Mississippi torkolat', price: 180, rent: 270, mortgage: 90 },
  fish_2: { id: 'fish_2', kind: 'fish', num: 2, name: 'Memphis öböl', price: 200, rent: 300, mortgage: 100 },
  fish_3: { id: 'fish_3', kind: 'fish', num: 3, name: 'Missouri folyó', price: 220, rent: 330, mortgage: 110 },
  fish_4: { id: 'fish_4', kind: 'fish', num: 4, name: 'Hód gát', price: 240, rent: 360, mortgage: 120 },
  fish_5: { id: 'fish_5', kind: 'fish', num: 5, name: 'Pueblo mocsár', price: 200, rent: 300, mortgage: 100 },
  fish_6: { id: 'fish_6', kind: 'fish', num: 6, name: 'Kristály zuhatag', price: 280, rent: 420, mortgage: 140 },
  fish_7: { id: 'fish_7', kind: 'fish', num: 7, name: 'Ezüst-tó sziget', price: 320, rent: 480, mortgage: 160 },
  fish_8: { id: 'fish_8', kind: 'fish', num: 8, name: 'Rio Grande gázló', price: 300, rent: 450, mortgage: 150 },

  // 8 Bányászati engedély
  mine_1: { id: 'mine_1', kind: 'mine', num: 1, name: 'Arany patak', price: 260, rent: 390, mortgage: 130 },
  mine_2: { id: 'mine_2', kind: 'mine', num: 2, name: 'Nuget völgy', price: 300, rent: 450, mortgage: 150 },
  mine_3: { id: 'mine_3', kind: 'mine', num: 3, name: 'Vörös szikla', price: 320, rent: 480, mortgage: 160 },
  mine_4: { id: 'mine_4', kind: 'mine', num: 4, name: 'Fekete tárna', price: 340, rent: 510, mortgage: 170 },
  mine_5: { id: 'mine_5', kind: 'mine', num: 5, name: 'Denver bánya', price: 360, rent: 540, mortgage: 180 },
  mine_6: { id: 'mine_6', kind: 'mine', num: 6, name: 'Ezüst-tó tárna', price: 400, rent: 600, mortgage: 200 },
  mine_7: { id: 'mine_7', kind: 'mine', num: 7, name: 'Santa Fe aranyér', price: 380, rent: 570, mortgage: 190 },
  mine_8: { id: 'mine_8', kind: 'mine', num: 8, name: 'Kísértet bánya', price: 420, rent: 630, mortgage: 210 }
};

// 86 directed tiles mapped densely onto the real 1600 x 760 Novoplast (1988) board image
const BOARD_TILES = [
  { id: 0, x: 1555, y: 700, next: [1], prev: 85, type: 'START', name: 'NEW ORLEANS', label: 'START • BANK' },
  { id: 1, x: 1505, y: 620, next: [2], prev: 0, type: 'ROAD', name: 'New Orleans kikötő' },
  { id: 2, x: 1445, y: 550, next: [3], prev: 1, type: 'EVENT', name: 'Préri elágazás', bubble: 'Eltévedt: 2 mezőt vissza!', effect: { kind: 'back', steps: 2 } },
  { id: 3, x: 1355, y: 490, next: [4], prev: 2, type: 'EVENT', name: 'Gőzhajó kikötő', bubble: 'Hajólapáttörés: 2 dobásig kimarad', effect: { kind: 'skip', turns: 2 } },
  { id: 4, x: 1280, y: 445, next: [5], prev: 3, type: 'LICENSE', name: 'Mississippi torkolat', licenseId: 'fish_1' },
  { id: 5, x: 1245, y: 385, next: [6], prev: 4, type: 'ROAD', name: 'Folyópart' },
  { id: 6, x: 1240, y: 325, next: [7], prev: 5, type: 'CITY', name: 'MEMPHIS', cityBonus: 100 },
  { id: 7, x: 1295, y: 290, next: [8], prev: 6, type: 'ROAD', name: 'Memphis út' },
  { id: 8, x: 1355, y: 275, next: [9], prev: 7, type: 'LUCK', name: 'Szerencsekártya' },
  { id: 9, x: 1425, y: 265, next: [10], prev: 8, type: 'ROAD', name: 'Gátőrház' },
  { id: 10, x: 1490, y: 240, next: [11], prev: 9, type: 'EVENT', name: 'Hajóállomás', bubble: 'Útrövidítés: előre a következő hajóállomásra', effect: { kind: 'forward', steps: 4 } },
  { id: 11, x: 1545, y: 200, next: [12], prev: 10, type: 'ROAD', name: 'Öbölpart' },
  { id: 12, x: 1555, y: 155, next: [13], prev: 11, type: 'LICENSE', name: 'Memphis öböl', licenseId: 'fish_2' },
  { id: 13, x: 1515, y: 105, next: [14], prev: 12, type: 'ROAD', name: 'Északi kanyar' },
  { id: 14, x: 1455, y: 70, next: [15], prev: 13, type: 'LICENSE', name: 'Mókus völgy', licenseId: 'hunt_1' },
  { id: 15, x: 1385, y: 68, next: [16], prev: 14, type: 'ROAD', name: 'Fenyő-szoros' },
  { id: 16, x: 1315, y: 70, next: [17], prev: 15, type: 'LICENSE', name: 'Arany patak', licenseId: 'mine_1' },
  { id: 17, x: 1245, y: 110, next: [18], prev: 16, type: 'ROAD', name: 'Kompátkelő' },
  { id: 18, x: 1185, y: 150, next: [19], prev: 17, type: 'CITY', name: 'ST. LOUIS', cityBonus: 100 },

  { id: 19, x: 1120, y: 175, next: [20], prev: 18, type: 'ROAD', name: 'St. Louis határ' },
  { id: 20, x: 1060, y: 175, next: [21], prev: 19, type: 'LUCK', name: 'Szerencsekártya' },
  { id: 21, x: 1015, y: 125, next: [22], prev: 20, type: 'ROAD', name: 'Dombság' },
  { id: 22, x: 955, y: 75, next: [23], prev: 21, type: 'LICENSE', name: 'Nuget völgy', licenseId: 'mine_2' },
  { id: 23, x: 900, y: 62, next: [24], prev: 22, type: 'ROAD', name: 'Magaslat' },
  { id: 24, x: 845, y: 65, next: [25], prev: 23, type: 'LICENSE', name: 'Bölény préri', licenseId: 'hunt_2' },
  { id: 25, x: 785, y: 110, next: [26], prev: 24, type: 'LUCK', name: 'Szerencsekártya' },
  { id: 26, x: 740, y: 160, next: [27], prev: 25, type: 'ROAD', name: 'Missouri part' },
  { id: 27, x: 695, y: 210, next: [28], prev: 26, type: 'LICENSE', name: 'Missouri folyó', licenseId: 'fish_3' },
  { id: 28, x: 635, y: 225, next: [29], prev: 27, type: 'ROAD', name: 'Vasúti híd' },
  { id: 29, x: 575, y: 225, next: [30], prev: 28, type: 'CITY', name: 'KANSAS CITY', cityBonus: 150 },
  { id: 30, x: 515, y: 200, next: [31], prev: 29, type: 'ROAD', name: 'Kansas határ' },
  { id: 31, x: 505, y: 155, next: [32], prev: 30, type: 'LICENSE', name: 'Vörös szikla', licenseId: 'mine_3' },
  { id: 32, x: 545, y: 95, next: [33], prev: 31, type: 'ROAD', name: 'Hegyláb' },
  { id: 33, x: 575, y: 45, next: [34], prev: 32, type: 'LUCK', name: 'Szerencsekártya' },
  { id: 34, x: 520, y: 65, next: [35], prev: 33, type: 'ROAD', name: 'Szirtfok' },
  { id: 35, x: 475, y: 95, next: [36], prev: 34, type: 'LICENSE', name: 'Farkas szurdok', licenseId: 'hunt_3' },
  { id: 36, x: 430, y: 108, next: [37], prev: 35, type: 'LICENSE', name: 'Hód gát', licenseId: 'fish_4' },
  { id: 37, x: 385, y: 125, next: [38], prev: 36, type: 'CITY', name: 'DENVER', cityBonus: 200 },
  { id: 38, x: 340, y: 115, next: [39], prev: 37, type: 'LICENSE', name: 'Fekete tárna', licenseId: 'mine_4' },
  { id: 39, x: 295, y: 85, next: [40], prev: 38, type: 'LICENSE', name: 'Denver bánya', licenseId: 'mine_5' },
  { id: 40, x: 255, y: 60, next: [41], prev: 39, type: 'ROAD', name: 'Hegyi hágó' },
  { id: 41, x: 215, y: 50, next: [42], prev: 40, type: 'LICENSE', name: 'Sas szirt', licenseId: 'hunt_4' },
  { id: 42, x: 170, y: 82, next: [43], prev: 41, type: 'ROAD', name: 'Sziklás lejtő' },
  { id: 43, x: 130, y: 120, next: [44], prev: 42, type: 'LUCK', name: 'Szerencsekártya' },
  { id: 44, x: 95, y: 148, next: [45], prev: 43, type: 'ROAD', name: 'Eagle kapu' },
  { id: 45, x: 65, y: 180, next: [46], prev: 44, type: 'CITY', name: 'EAGLE', cityBonus: 200 },
  { id: 46, x: 115, y: 240, next: [47], prev: 45, type: 'ROAD', name: 'Eagle-ösvény' },
  { id: 47, x: 185, y: 275, next: [48, 59], prev: 46, type: 'ROAD', name: 'Válaszút', isFork: true },

  // Branch A: Az Ezüst-tó hídjai (48..58 -> 66)
  { id: 48, x: 115, y: 295, next: [49], prev: 47, type: 'ROAD', name: 'Tóparti ösvény' },
  { id: 49, x: 55, y: 330, next: [50], prev: 48, type: 'LUCK', name: 'Szerencsekártya' },
  { id: 50, x: 35, y: 385, next: [51], prev: 49, type: 'ROAD', name: 'Meredek szirt' },
  { id: 51, x: 75, y: 445, next: [52], prev: 50, type: 'EVENT', name: 'Sziklás ösvény', bubble: 'Menjen vissza Eagle-be!', effect: { kind: 'goto', target: 45 } },
  { id: 52, x: 120, y: 468, next: [53], prev: 51, type: 'ROAD', name: 'Nyugati fahíd' },
  { id: 53, x: 165, y: 485, next: [54], prev: 52, type: 'LICENSE', name: 'Ezüst-tó sziget', licenseId: 'fish_7' },
  { id: 54, x: 230, y: 505, next: [55], prev: 53, type: 'ROAD', name: 'Középső híd' },
  { id: 55, x: 295, y: 505, next: [56], prev: 54, type: 'ROAD', name: 'Ezüst-part' },
  { id: 56, x: 350, y: 485, next: [57], prev: 55, type: 'TREASURE', name: 'EZÜST-TÓ KINCSE', bubble: 'Az Ezüst-tó kincsének értékes darabjára lel. A bank 500 $-t fizet érte New Orleansban!' },
  { id: 57, x: 345, y: 545, next: [58], prev: 56, type: 'LICENSE', name: 'Ezüst-tó tárna', licenseId: 'mine_6' },
  { id: 58, x: 380, y: 590, next: [66], prev: 57, type: 'LICENSE', name: 'Ezüst-parti erdő', licenseId: 'hunt_6' },

  // Branch B: Felső Kanyon-út (59..65 -> 70)
  { id: 59, x: 270, y: 275, next: [60], prev: 47, type: 'LICENSE', name: 'Medve barlang', licenseId: 'hunt_5' },
  { id: 60, x: 345, y: 305, next: [61], prev: 59, type: 'LUCK', name: 'Szerencsekártya' },
  { id: 61, x: 425, y: 330, next: [62], prev: 60, type: 'LICENSE', name: 'Pueblo mocsár', licenseId: 'fish_5' },
  { id: 62, x: 510, y: 355, next: [63], prev: 61, type: 'ROAD', name: 'Kanyon átjáró' },
  { id: 63, x: 595, y: 375, next: [64], prev: 62, type: 'LICENSE', name: 'Santa Fe aranyér', licenseId: 'mine_7' },
  { id: 64, x: 625, y: 455, next: [65], prev: 63, type: 'LUCK', name: 'Szerencsekártya' },
  { id: 65, x: 650, y: 560, next: [70], prev: 64, type: 'ROAD', name: 'Vörös kanyon' },

  // Bottom / Santa Fe Canyon leg (66..85 -> 0)
  { id: 66, x: 425, y: 625, next: [67], prev: 58, type: 'LUCK', name: 'Szerencsekártya' },
  { id: 67, x: 485, y: 665, next: [68], prev: 66, type: 'ROAD', name: 'Déli völgy' },
  { id: 68, x: 555, y: 685, next: [69], prev: 67, type: 'LICENSE', name: 'Kristály zuhatag', licenseId: 'fish_6' },
  { id: 69, x: 615, y: 680, next: [70], prev: 68, type: 'ROAD', name: 'Sziklakapu' },
  { id: 70, x: 665, y: 665, next: [71], prev: 69, type: 'LUCK', name: 'Szerencsekártya' },
  { id: 71, x: 710, y: 615, next: [72], prev: 70, type: 'ROAD', name: 'Kaktuszos' },
  { id: 72, x: 750, y: 565, next: [73], prev: 71, type: 'LICENSE', name: 'Kanyon vadon', licenseId: 'hunt_7' },
  { id: 73, x: 820, y: 530, next: [74], prev: 72, type: 'ROAD', name: 'Santa Fe bejárat' },
  { id: 74, x: 895, y: 505, next: [75], prev: 73, type: 'CITY', name: 'SANTA FE', cityBonus: 200 },
  { id: 75, x: 970, y: 508, next: [76], prev: 74, type: 'ROAD', name: 'Santa Fe kelet' },
  { id: 76, x: 1035, y: 525, next: [77], prev: 75, type: 'LICENSE', name: 'Kísértet bánya', licenseId: 'mine_8' },
  { id: 77, x: 1030, y: 580, next: [78], prev: 76, type: 'ROAD', name: 'Poros szurdok' },
  { id: 78, x: 1025, y: 635, next: [79], prev: 77, type: 'EVENT', name: 'Vörös szurdok', bubble: 'Kígyómarás: 1 dobásig kimarad', effect: { kind: 'skip', turns: 1 } },
  { id: 79, x: 1075, y: 665, next: [80], prev: 78, type: 'ROAD', name: 'Sivatagi út' },
  { id: 80, x: 1135, y: 685, next: [81], prev: 79, type: 'LUCK', name: 'Szerencsekártya' },
  { id: 81, x: 1200, y: 695, next: [82], prev: 80, type: 'ROAD', name: 'Mocsárpart' },
  { id: 82, x: 1265, y: 700, next: [83], prev: 81, type: 'LICENSE', name: 'Apacs tisztás', licenseId: 'hunt_8' },
  { id: 83, x: 1355, y: 698, next: [84], prev: 82, type: 'ROAD', name: 'Gázló előtt' },
  { id: 84, x: 1445, y: 690, next: [85], prev: 83, type: 'LICENSE', name: 'Rio Grande gázló', licenseId: 'fish_8' },
  { id: 85, x: 1505, y: 695, next: [0], prev: 84, type: 'ROAD', name: 'New Orleans kapu' }
];

const LUCK_CARDS = [
  { id: 'c1', art: 'mine', text: 'Bányaberendezéseket vásárol 250 dollárért.', effect: 'cash', amount: -250 },
  { id: 'c2', art: 'horse', text: 'Elvesztette értékes kalumetjét. 5 kockát menjen vissza érte!', effect: 'move', steps: -5 },
  { id: 'c3', art: 'gold', text: 'Elhagyott aranyrögöt talált a folyóparton! (+1 Aranyrög)', effect: 'nugget', amount: 1 },
  { id: 'c4', art: 'bandit', text: 'Vörös Cornel banditái megtámadták! Fizessen 200 dollárt.', effect: 'cash', amount: -200 },
  { id: 'c5', art: 'bank', text: 'New Orleans-i banki kamat! Kap 300 dollárt.', effect: 'cash', amount: 300 },
  { id: 'c6', art: 'boat', text: 'Gyors gőzhajóra szállt! Lépjen előre 4 mezőt.', effect: 'move', steps: 4 },
  { id: 'c7', art: 'indian', text: 'Winnetou megmutatta a rövidebb ösvényt! Lépjen előre 5 mezőt.', effect: 'move', steps: 5 },
  { id: 'c8', art: 'camp', text: 'Viharba keveredett a prérin. 1 dobásig kimarad.', effect: 'skip', turns: 1 },
  { id: 'c9', art: 'mine', text: 'Gazdag ezüstérre bukkant! Kap 350 dollárt.', effect: 'cash', amount: 350 },
  { id: 'c10', art: 'horse', text: 'Megbokrosodott a lova! 3 mezőt menjen vissza.', effect: 'move', steps: -3 },
  { id: 'c11', art: 'bandit', text: 'Útonállók fosztogatták a karavánt! Ha van aranyröge, 1-et elveszíti (különben -150 $).', effect: 'steal_nugget', amount: 150 },
  { id: 'c12', art: 'bank', text: 'Bölényvadászati jutalom a kormányzótól: +250 dollár.', effect: 'cash', amount: 250 },
  { id: 'c13', art: 'boat', text: 'Mississippi gőzhajó-bónusz! Kap 200 dollárt.', effect: 'cash', amount: 200 },
  { id: 'c14', art: 'camp', text: 'Postakocsi-javítás: fizessen 150 dollárt.', effect: 'cash', amount: -150 },
  { id: 'c15', art: 'indian', text: 'Apacs vendégszeretet: kap 200 dollárt és +2 mezőt léphet!', effect: 'cash_and_move', amount: 200, steps: 2 },
  { id: 'c16', art: 'gold', text: 'Aranymosó szerencse a patakban! +1 Aranyrög.', effect: 'nugget', amount: 1 },
  { id: 'c17', art: 'mine', text: 'Bányaengedély-adó: fizessen 180 dollárt a Banknak.', effect: 'cash', amount: -180 },
  { id: 'c18', art: 'horse', text: 'Old Shatterhand segít átkelni a gázlón! Lépjen előre 3 mezőt.', effect: 'move', steps: 3 },
  { id: 'c19', art: 'bank', text: 'Sürgős küldemény! Utazzon egyenesen New Orleansba (Start-pénz jár).', effect: 'goto_start' },
  { id: 'c20', art: 'camp', text: 'Tábori pókeren nyert! Minden játékostól kap 50 dollárt.', effect: 'collect_all', amount: 50 },
  { id: 'c21', art: 'bandit', text: 'Seriff-bírság gyorshajtásért: fizessen 120 dollárt.', effect: 'cash', amount: -120 },
  { id: 'c22', art: 'boat', text: 'Halászati rekord! Kap 220 dollárt a piacon.', effect: 'cash', amount: 220 },
  { id: 'c23', art: 'indian', text: 'Elveszett a térképe a kanyonban! Menjen vissza 4 mezőt.', effect: 'move', steps: -4 },
  { id: 'c24', art: 'gold', text: 'Régi bányász térképe: azonnal kap 400 dollárt!', effect: 'cash', amount: 400 }
];

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const ezust_to = {
  init(room, options = {}) {
    const targetLaps = Math.max(2, Math.min(8, Number(options.targetLaps) || 5));
    const startCash = Math.max(500, Number(options.startCash) || 1000);

    const units = room.teams.slice(0, 6).map((t, i) => {
      const pColor = PAWN_COLORS[i % PAWN_COLORS.length];
      return {
        id: t.id,
        name: t.name,
        color: pColor.hex,
        hatColor: pColor.hat,
        colorName: pColor.name,
        pos: 0,
        cash: startCash,
        nuggets: 0,
        laps: 0,
        skipTurns: 0,
        doublesCount: 0,
        bankrupt: false
      };
    });

    const licenses = {};
    for (const [k, v] of Object.entries(LICENSES)) {
      licenses[k] = { ...v, ownerId: null, mortgaged: false };
    }

    return {
      gameId: 'ezust_to',
      phase: 'ROLL', // ROLL | CHOOSE_BRANCH | LICENSE_OFFER | EXPLOIT_OFFER | CARD_REVEAL | GAME_OVER
      targetLaps,
      round: 1,
      turnIdx: 0,
      units,
      tiles: BOARD_TILES,
      licenses,
      luckDeck: shuffle(LUCK_CARDS.map(c => c.id)),
      pendingCard: null,
      pendingOffer: null,
      pendingSteps: 0,
      branchOptions: [],
      lastDice: [0, 0],
      lastPath: [0],
      lastMoveUnitId: null,
      moveSeq: 0,
      nextBotAt: 0,
      log: [`🤠 Indul a vadnyugati kaland New Orleansból! Kezdőtőke: ${startCash} $, Cél: ${targetLaps} kör.`],
      message: `${units[0]?.name || 'Játékos'} dob két kockával!`
    };
  },

  addLog(st, txt) {
    st.log.unshift(txt);
    if (st.log.length > 14) st.log.length = 14;
  },

  calcNetWorth(st, unit) {
    if (unit.bankrupt) return -1;
    let val = unit.cash + unit.nuggets * 500;
    for (const lic of Object.values(st.licenses)) {
      if (lic.ownerId === unit.id) {
        val += lic.mortgaged ? lic.mortgage : lic.price;
      }
    }
    return val;
  },

  enforceSolvent(room, st, events, unit) {
    if (unit.cash >= 0 || unit.bankrupt) return false;
    // Auto-mortgage unmortgaged licenses to cover debt
    const owned = Object.values(st.licenses).filter(l => l.ownerId === unit.id && !l.mortgaged);
    for (const lic of owned) {
      if (unit.cash >= 0) break;
      lic.mortgaged = true;
      unit.cash += lic.mortgage;
      this.addLog(st, `🏦 ${unit.name} adósság miatt elzálogosította: ${lic.name} (+${lic.mortgage} $).`);
    }
    if (unit.cash < 0) {
      unit.bankrupt = true;
      for (const lic of Object.values(st.licenses)) {
        if (lic.ownerId === unit.id) {
          lic.ownerId = null;
          lic.mortgaged = false;
        }
      }
      this.addLog(st, `💀 ${unit.name} csődbe ment! Engedélyei visszakerültek a Bankhoz.`);
      soundEv(events, 'bad');
      const alive = st.units.filter(u => !u.bankrupt);
      if (alive.length <= 1) {
        this.finishGame(room, st, events, 'Csak egy utazó maradt talpon!');
        return true;
      }
    }
    return false;
  },

  finishGame(room, st, events, reason) {
    st.phase = 'GAME_OVER';
    const ranked = st.units
      .map(u => ({ ...u, score: this.calcNetWorth(st, u) }))
      .sort((a, b) => b.score - a.score);

    ranked.forEach((u, idx) => {
      const team = room.teams.find(t => t.id === u.id);
      if (team) {
        team.score += Math.max(50, 350 - idx * 70);
      }
    });

    st.message = `🏆 ${ranked[0]?.name} nyerte Az Ezüst-tó kincsét (${Math.max(0, ranked[0]?.score || 0)} $ vagyonnal)!`;
    this.addLog(st, `${reason} ${st.message}`);
    soundEv(events, 'victory');
  },

  advanceTurn(room, st, events) {
    if (st.phase === 'GAME_OVER') return;
    st.pendingOffer = null;
    st.pendingCard = null;
    st.pendingSteps = 0;
    st.branchOptions = [];

    const alive = st.units.filter(u => !u.bankrupt);
    if (alive.length === 0 || (st.units.length > 1 && alive.length === 1)) {
      this.finishGame(room, st, events, 'A játék véget ért.');
      return;
    }

    let nextIdx = st.turnIdx;
    for (let guard = 0; guard < st.units.length * 3; guard++) {
      nextIdx = (nextIdx + 1) % st.units.length;
      if (nextIdx === 0) st.round += 1;
      const cand = st.units[nextIdx];
      if (cand.bankrupt) continue;
      if (cand.skipTurns > 0) {
        cand.skipTurns -= 1;
        this.addLog(st, `⏳ ${cand.name} kimarad ebből a körből (hátralévő pihenő: ${cand.skipTurns}).`);
        continue;
      }
      st.turnIdx = nextIdx;
      cand.doublesCount = 0;
      st.phase = 'ROLL';
      st.message = `${cand.name} következik — dobj 2 kockával!`;
      st.nextBotAt = Date.now() + 950;
      return;
    }

    // Fallback if all alive players were skipped simultaneously
    st.turnIdx = (st.turnIdx + 1) % st.units.length;
    st.units[st.turnIdx].skipTurns = 0;
    st.units[st.turnIdx].doublesCount = 0;
    st.phase = 'ROLL';
    st.message = `${st.units[st.turnIdx].name} következik — dobj 2 kockával!`;
    st.nextBotAt = Date.now() + 950;
  },

  finishTurnOrDouble(room, st, events, unit, rolledDouble) {
    if (st.phase === 'GAME_OVER') return;
    if (this.enforceSolvent(room, st, events, unit)) return;
    if (unit.bankrupt) {
      this.advanceTurn(room, st, events);
      return;
    }
    if (rolledDouble && unit.skipTurns === 0 && unit.doublesCount < 3) {
      st.phase = 'ROLL';
      st.message = `🎲 Dupla dobás! ${unit.name} újra dobhat!`;
      st.nextBotAt = Date.now() + 950;
      return;
    }
    this.advanceTurn(room, st, events);
  },

  recordMove(st, unit, path) {
    st.lastPath = path;
    st.lastMoveUnitId = unit.id;
    st.moveSeq += 1;
  },

  stepForward(room, st, events, unit, steps, rolledDouble) {
    const path = [unit.pos];
    let remaining = steps;
    while (remaining > 0) {
      const curTile = st.tiles[unit.pos];
      if (curTile.next.length > 1) {
        this.recordMove(st, unit, path);
        st.pendingSteps = remaining;
        st.branchOptions = curTile.next.map(id => ({
          nodeId: id,
          label: id === 48 ? '💎 Ezüst-tó hídjai (Aranyrög út)' : '🏜️ Felső Kanyon-út (Gyorsabb)'
        }));
        st.phase = 'CHOOSE_BRANCH';
        st.message = `🧭 Válaszút Eagle után! ${unit.name}, merre indulsz (${remaining} lépés maradt)?`;
        st.nextBotAt = Date.now() + 1050;
        return;
      }

      const nxt = curTile.next[0];
      unit.pos = nxt;
      path.push(nxt);
      remaining -= 1;

      const landedTile = st.tiles[nxt];
      if (nxt === 0 && remaining > 0) {
        unit.laps += 1;
        unit.cash += 500;
        let nuggetMsg = '';
        if (unit.nuggets > 0) {
          const val = unit.nuggets * 500;
          unit.cash += val;
          nuggetMsg = ` + ${unit.nuggets} aranyrög beváltva (+${val} $)`;
          unit.nuggets = 0;
        }
        this.addLog(st, `🏛️ ${unit.name} áthaladt New Orleanson (${unit.laps}. kör): +500 $${nuggetMsg}!`);
        soundEv(events, 'cash');
        if (unit.laps >= st.targetLaps) {
          this.recordMove(st, unit, path);
          this.finishGame(room, st, events, `🏁 ${unit.name} teljesítette a ${st.targetLaps}. kört New Orleansban!`);
          return;
        }
      } else if (landedTile.type === 'CITY' && remaining > 0) {
        unit.cash += landedTile.cityBonus;
        this.addLog(st, `🏘️ ${unit.name} áthaladt: ${landedTile.name} (+${landedTile.cityBonus} $).`);
      }
    }

    this.recordMove(st, unit, path);
    this.resolveLanding(room, st, events, unit, rolledDouble);
  },

  stepBackward(st, unit, steps) {
    const path = [unit.pos];
    for (let i = 0; i < steps; i++) {
      const prevId = st.tiles[unit.pos].prev;
      if (prevId === undefined || prevId === null) break;
      unit.pos = prevId;
      path.push(prevId);
    }
    this.recordMove(st, unit, path);
  },

  resolveLanding(room, st, events, unit, rolledDouble) {
    const tile = st.tiles[unit.pos];
    st.pendingCard = null;

    if (tile.type === 'START') {
      unit.laps += 1;
      unit.cash += 1000;
      let nuggetMsg = '';
      if (unit.nuggets > 0) {
        const val = unit.nuggets * 500;
        unit.cash += val;
        nuggetMsg = ` + ${unit.nuggets} aranyrög (+${val} $)`;
        unit.nuggets = 0;
      }
      this.addLog(st, `🏛️ ${unit.name} pontosan New Orleansba érkezett! Dupla +1000 $${nuggetMsg}!`);
      soundEv(events, 'cash');
      if (unit.laps >= st.targetLaps) {
        this.finishGame(room, st, events, `🏁 ${unit.name} elérte a ${st.targetLaps}. kört New Orleansban!`);
        return;
      }
      this.finishTurnOrDouble(room, st, events, unit, rolledDouble);
      return;
    }

    if (tile.type === 'CITY') {
      const bonus = tile.cityBonus * 2;
      unit.cash += bonus;
      this.addLog(st, `🏙️ ${unit.name} pontosan megérkezett: ${tile.name} (Dupla útiköltség: +${bonus} $)!`);
      soundEv(events, 'cash');
      this.finishTurnOrDouble(room, st, events, unit, rolledDouble);
      return;
    }

    if (tile.type === 'TREASURE') {
      st.phase = 'CARD_REVEAL';
      st.pendingCard = {
        kind: 'TREASURE',
        art: 'gold',
        title: 'EZÜST-TÓ KINCSE',
        text: tile.bubble,
        drawnBy: unit.name,
        rolledDouble
      };
      st.message = `💎 ${unit.name} rálépett az Ezüst-tó kincsére!`;
      st.nextBotAt = Date.now() + 1800;
      soundEv(events, 'treasure');
      return;
    }

    if (tile.type === 'EVENT' && tile.effect) {
      st.phase = 'CARD_REVEAL';
      st.pendingCard = {
        kind: 'EVENT',
        art: tile.effect.kind === 'forward' ? 'boat' : 'camp',
        title: tile.name,
        text: tile.bubble,
        effectObj: tile.effect,
        drawnBy: unit.name,
        rolledDouble
      };
      st.message = `⚠️ ${unit.name}: ${tile.bubble}`;
      st.nextBotAt = Date.now() + 1800;
      soundEv(events, tile.effect.kind === 'forward' ? 'move' : 'bad');
      return;
    }

    if (tile.type === 'LUCK') {
      if (st.luckDeck.length === 0) {
        st.luckDeck = shuffle(LUCK_CARDS.map(c => c.id));
      }
      const cardId = st.luckDeck.shift();
      st.luckDeck.push(cardId);
      const card = LUCK_CARDS.find(c => c.id === cardId) || LUCK_CARDS[0];
      st.phase = 'CARD_REVEAL';
      st.pendingCard = {
        kind: 'LUCK',
        ...card,
        title: 'SZERENCSEKÁRTYA',
        drawnBy: unit.name,
        rolledDouble
      };
      st.message = `🃏 ${unit.name} szerencsekártyát húzott!`;
      st.nextBotAt = Date.now() + 2000;
      soundEv(events, 'click');
      return;
    }

    if (tile.type === 'LICENSE') {
      const lic = st.licenses[tile.licenseId];
      if (!lic.ownerId) {
        if (unit.cash >= lic.price) {
          st.phase = 'LICENSE_OFFER';
          st.pendingOffer = { licenseId: lic.id, rolledDouble };
          st.message = `📜 ${unit.name} megvásárolhatod: ${lic.name} (${lic.price} $)?`;
          st.nextBotAt = Date.now() + 1050;
          return;
        }
        this.addLog(st, `📜 ${unit.name} rálépett: ${lic.name}, de nincs elég pénze (${lic.price} $).`);
        this.finishTurnOrDouble(room, st, events, unit, rolledDouble);
        return;
      }

      if (lic.ownerId === unit.id) {
        if (!lic.mortgaged) {
          st.phase = 'EXPLOIT_OFFER';
          st.pendingOffer = { licenseId: lic.id, rolledDouble };
          st.message = `⛏️ Saját területed (${lic.name})! Kiaknázod (2 kocka × 10 $)?`;
          st.nextBotAt = Date.now() + 1050;
          return;
        }
        this.addLog(st, `📜 ${unit.name} saját, elzálogosított területén áll (${lic.name}).`);
        this.finishTurnOrDouble(room, st, events, unit, rolledDouble);
        return;
      }

      const owner = st.units.find(u => u.id === lic.ownerId);
      if (lic.mortgaged || !owner || owner.bankrupt) {
        this.addLog(st, `📜 ${unit.name} elzálogosított területre lépett (${lic.name}) — nincs használati díj.`);
      } else {
        const pay = Math.max(0, Math.min(unit.cash, lic.rent));
        unit.cash -= lic.rent;
        owner.cash += pay;
        this.addLog(st, `💸 ${unit.name} ${lic.rent} $ használati díjat fizetett ${owner.name} részére (${lic.name})!`);
        soundEv(events, 'cash');
      }
      this.finishTurnOrDouble(room, st, events, unit, rolledDouble);
      return;
    }

    this.finishTurnOrDouble(room, st, events, unit, rolledDouble);
  },

  applyPendingCard(room, st, events, unit) {
    const card = st.pendingCard;
    if (!card) return;
    st.pendingCard = null;
    const rolledDouble = Boolean(card.rolledDouble);

    if (card.kind === 'TREASURE') {
      unit.nuggets += 1;
      this.addLog(st, `💎 ${unit.name} aranyrögre lelt az Ezüst-tónál! Vidd el New Orleansba (+500 $)!`);
      this.finishTurnOrDouble(room, st, events, unit, rolledDouble);
      return;
    }

    if (card.kind === 'EVENT' && card.effectObj) {
      const ef = card.effectObj;
      if (ef.kind === 'skip') {
        unit.skipTurns += ef.turns;
        this.addLog(st, `⚠️ ${unit.name}: ${card.text}`);
        this.advanceTurn(room, st, events);
        return;
      }
      if (ef.kind === 'forward') {
        this.addLog(st, `🚢 ${unit.name}: ${card.text}`);
        this.stepForward(room, st, events, unit, ef.steps, rolledDouble);
        return;
      }
      if (ef.kind === 'back') {
        this.addLog(st, `🧭 ${unit.name}: ${card.text}`);
        this.stepBackward(st, unit, ef.steps);
        this.finishTurnOrDouble(room, st, events, unit, rolledDouble);
        return;
      }
      if (ef.kind === 'goto') {
        const fromId = unit.pos;
        unit.pos = ef.target;
        this.recordMove(st, unit, [fromId, ef.target]);
        this.addLog(st, `🦅 ${unit.name}: ${card.text}`);
        this.finishTurnOrDouble(room, st, events, unit, rolledDouble);
        return;
      }
    }

    // LUCK card
    this.addLog(st, `🃏 ${unit.name} kártyája: „${card.text}”`);

    if (card.effect === 'cash') {
      unit.cash += card.amount;
      soundEv(events, card.amount >= 0 ? 'cash' : 'bad');
      this.finishTurnOrDouble(room, st, events, unit, rolledDouble);
      return;
    }
    if (card.effect === 'nugget') {
      unit.nuggets += card.amount;
      soundEv(events, 'treasure');
      this.finishTurnOrDouble(room, st, events, unit, rolledDouble);
      return;
    }
    if (card.effect === 'skip') {
      unit.skipTurns += card.turns;
      soundEv(events, 'bad');
      this.advanceTurn(room, st, events);
      return;
    }
    if (card.effect === 'steal_nugget') {
      if (unit.nuggets > 0) unit.nuggets -= 1;
      else unit.cash -= card.amount;
      soundEv(events, 'bad');
      this.finishTurnOrDouble(room, st, events, unit, rolledDouble);
      return;
    }
    if (card.effect === 'collect_all') {
      let gained = 0;
      for (const other of st.units) {
        if (other.id !== unit.id && !other.bankrupt) {
          other.cash -= card.amount;
          gained += card.amount;
        }
      }
      unit.cash += gained;
      soundEv(events, 'cash');
      this.finishTurnOrDouble(room, st, events, unit, rolledDouble);
      return;
    }
    if (card.effect === 'cash_and_move') {
      unit.cash += card.amount;
      soundEv(events, 'cash');
      this.stepForward(room, st, events, unit, card.steps, rolledDouble);
      return;
    }
    if (card.effect === 'move') {
      if (card.steps > 0) {
        soundEv(events, 'move');
        this.stepForward(room, st, events, unit, card.steps, rolledDouble);
      } else {
        soundEv(events, 'bad');
        this.stepBackward(st, unit, Math.abs(card.steps));
        this.finishTurnOrDouble(room, st, events, unit, rolledDouble);
      }
      return;
    }
    if (card.effect === 'goto_start') {
      const fromId = unit.pos;
      unit.pos = 0;
      this.recordMove(st, unit, [fromId, 0]);
      this.resolveLanding(room, st, events, unit, rolledDouble);
      return;
    }

    this.finishTurnOrDouble(room, st, events, unit, rolledDouble);
  },

  onAction(room, player, action, events) {
    const st = room.gameState;
    if (st.phase === 'GAME_OVER') return;
    const unit = st.units[st.turnIdx];
    if (!unit || unit.id !== player.teamId) return;

    if (action.type === 'toggle_mortgage') {
      const lic = st.licenses[action.licenseId];
      if (!lic || lic.ownerId !== unit.id) return;
      if (!lic.mortgaged) {
        lic.mortgaged = true;
        unit.cash += lic.mortgage;
        this.addLog(st, `🏦 ${unit.name} elzálogosította: ${lic.name} (+${lic.mortgage} $).`);
        soundEv(events, 'cash');
      } else {
        const cost = Math.round(lic.mortgage * 1.1);
        if (unit.cash < cost) return;
        lic.mortgaged = false;
        unit.cash -= cost;
        this.addLog(st, `📜 ${unit.name} kiváltotta a zálogból: ${lic.name} (-${cost} $).`);
        soundEv(events, 'click');
      }
      return;
    }

    if (action.type === 'ack_card' && st.phase === 'CARD_REVEAL') {
      this.applyPendingCard(room, st, events, unit);
      return;
    }

    if (action.type === 'roll_dice' && st.phase === 'ROLL') {
      const d1 = 1 + Math.floor(Math.random() * 6);
      const d2 = 1 + Math.floor(Math.random() * 6);
      const rolledDouble = d1 === d2;
      if (rolledDouble) unit.doublesCount += 1;
      else unit.doublesCount = 0;

      st.lastDice = [d1, d2];
      st.pendingCard = null;
      soundEv(events, 'dice');

      if (rolledDouble && unit.doublesCount >= 3) {
        unit.skipTurns += 1;
        this.addLog(st, `🎲 ${unit.name} 3. egymást követő duplát dobott (${d1}+${d2}) — 1 kör pihenő!`);
        this.advanceTurn(room, st, events);
        return;
      }

      this.addLog(st, `🎲 ${unit.name} dobása: ${d1} + ${d2} = ${d1 + d2}${rolledDouble ? ' (Dupla!)' : ''}.`);
      this.stepForward(room, st, events, unit, d1 + d2, rolledDouble);
      return;
    }

    if (action.type === 'choose_branch' && st.phase === 'CHOOSE_BRANCH') {
      const chosen = Number(action.nodeId);
      if (!st.branchOptions.some(o => o.nodeId === chosen)) return;
      const stepsLeft = st.pendingSteps;
      const rolledDouble = st.lastDice[0] === st.lastDice[1] && unit.doublesCount > 0;
      st.branchOptions = [];
      st.pendingSteps = 0;

      const prevPos = unit.pos;
      unit.pos = chosen;
      this.recordMove(st, unit, [prevPos, chosen]);
      const rem = stepsLeft - 1;
      this.addLog(st, `🧭 ${unit.name} választása: ${chosen === 48 ? 'Ezüst-tó hídjai' : 'Felső Kanyon-út'}.`);
      soundEv(events, 'move');
      if (rem > 0) {
        this.stepForward(room, st, events, unit, rem, rolledDouble);
      } else {
        this.resolveLanding(room, st, events, unit, rolledDouble);
      }
      return;
    }

    if (st.phase === 'LICENSE_OFFER' && st.pendingOffer) {
      const { licenseId, rolledDouble } = st.pendingOffer;
      const lic = st.licenses[licenseId];
      if (action.type === 'buy_license' && lic && !lic.ownerId && unit.cash >= lic.price) {
        unit.cash -= lic.price;
        lic.ownerId = unit.id;
        this.addLog(st, `📜 ${unit.name} megvásárolta az engedélyt: ${lic.name} (${lic.price} $)!`);
        soundEv(events, 'cash');
        this.finishTurnOrDouble(room, st, events, unit, rolledDouble);
        return;
      }
      if (action.type === 'pass_license') {
        this.addLog(st, `⏭️ ${unit.name} nem vette meg: ${lic?.name}.`);
        this.finishTurnOrDouble(room, st, events, unit, rolledDouble);
        return;
      }
    }

    if (st.phase === 'EXPLOIT_OFFER' && st.pendingOffer) {
      const { licenseId, rolledDouble } = st.pendingOffer;
      const lic = st.licenses[licenseId];
      if (action.type === 'exploit_license' && lic && lic.ownerId === unit.id && !lic.mortgaged) {
        const d1 = 1 + Math.floor(Math.random() * 6);
        const d2 = 1 + Math.floor(Math.random() * 6);
        const gain = (d1 + d2) * 10;
        unit.cash += gain;
        st.lastDice = [d1, d2];
        this.addLog(st, `⛏️ ${unit.name} kiaknázta (${lic.name}): ${d1}+${d2} → +${gain} $ a Banktól!`);
        soundEv(events, 'cash');
        this.finishTurnOrDouble(room, st, events, unit, rolledDouble);
        return;
      }
      if (action.type === 'pass_license') {
        this.finishTurnOrDouble(room, st, events, unit, rolledDouble);
      }
    }
  },

  onTick(room, _dt, events) {
    const st = room.gameState;
    const now = Date.now();
    if (st.phase === 'GAME_OVER' || now < st.nextBotAt) return false;

    const unit = st.units[st.turnIdx];
    if (!unit) return false;
    const bot = (room.players ? Array.from(room.players.values()).find(p => p.isBot && p.teamId === unit.id) : null) ||
      (() => {
        const t = room.teams?.find(tm => tm.id === unit.id && tm.isBot);
        return t ? { teamId: t.id, isBot: true } : null;
      })();
    if (!bot) return false;

    st.nextBotAt = now + 950;

    if (st.phase === 'CARD_REVEAL') {
      this.onAction(room, bot, { type: 'ack_card' }, events);
      return true;
    }

    if (st.phase === 'ROLL') {
      this.onAction(room, bot, { type: 'roll_dice' }, events);
      return true;
    }

    if (st.phase === 'CHOOSE_BRANCH' && st.branchOptions.length > 0) {
      const preferLake = unit.nuggets === 0 && unit.laps < st.targetLaps - 1;
      const nodeId = preferLake ? 48 : 59;
      this.onAction(room, bot, { type: 'choose_branch', nodeId }, events);
      return true;
    }

    if (st.phase === 'LICENSE_OFFER' && st.pendingOffer) {
      const lic = st.licenses[st.pendingOffer.licenseId];
      const shouldBuy = lic && unit.cash >= lic.price + 150;
      this.onAction(room, bot, { type: shouldBuy ? 'buy_license' : 'pass_license' }, events);
      return true;
    }

    if (st.phase === 'EXPLOIT_OFFER') {
      this.onAction(room, bot, { type: 'exploit_license' }, events);
      return true;
    }

    return false;
  },

  onForceNext(room, events) {
    const st = room.gameState;
    if (st.phase !== 'GAME_OVER') {
      this.advanceTurn(room, st, events);
    }
  },

  getPublicState(room) {
    const st = room.gameState;
    return {
      gameId: 'ezust_to',
      phase: st.phase,
      targetLaps: st.targetLaps,
      round: st.round,
      turnUnitId: st.units[st.turnIdx]?.id || null,
      units: st.units.map(u => ({ ...u, score: this.calcNetWorth(st, u) })),
      tiles: st.tiles,
      licenses: st.licenses,
      pendingCard: st.pendingCard,
      pendingOffer: st.pendingOffer,
      pendingSteps: st.pendingSteps,
      branchOptions: st.branchOptions,
      lastDice: st.lastDice,
      lastPath: st.lastPath,
      lastMoveUnitId: st.lastMoveUnitId,
      moveSeq: st.moveSeq,
      log: st.log,
      message: st.message
    };
  },

  getPrivateState(room, player) {
    const st = room.gameState;
    const myUnit = st.units.find(u => u.id === player.teamId);
    const isMyTurn = st.units[st.turnIdx]?.id === player.teamId;
    return {
      isMyTurn,
      myUnitId: player.teamId,
      myUnit: myUnit || null
    };
  }
};

module.exports = { ezust_to };
