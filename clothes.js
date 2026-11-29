/* E2 World 2D — Wardrobe
   Original 24 tailored outfits (12 boys / 12 girls) from the clothes add-on,
   shown in the light arrow-pages Wardrobe UI, plus accessories and closets.
*/
window.E2Clothes = (() => {
  'use strict';

  const LOOK_KEY = 'e2w2d-look';
  const PAGE = 5;

  let AC = null;
  function getAudioContext() {
    if (window.E2Audio) return window.E2Audio.ctx();
    try { if (window.E2Game && window.E2Game.S && !window.E2Game.S.sound) return null; } catch (e) {}
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) { return null; }
    return AC || null;
  }

  function playSound(type) {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      if (ctx.state === 'suspended') ctx.resume();
      const t = ctx.currentTime;
      if (type === 'equip') {
        [523.25, 659.25, 783.99, 1046.50].forEach((f, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f, t + i * 0.05);
          gain.gain.setValueAtTime(0.09, t + i * 0.05);
          gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.05 + 0.26);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(t + i * 0.05);
          osc.stop(t + i * 0.05 + 0.26);
        });
      } else if (type === 'unequip') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(440, t);
        osc.frequency.exponentialRampToValueAtTime(220, t + 0.15);
        gain.gain.setValueAtTime(0.07, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.15);
      } else if (type === 'click') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, t);
        osc.frequency.exponentialRampToValueAtTime(400, t + 0.04);
        gain.gain.setValueAtTime(0.03, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.04);
      }
    } catch (e) {}
  }

  // -------------------------------------------------------------
  // THE 24 TAILORED PIXEL-PERFECT OUTFITS (12 BOYS + 12 GIRLS)
  // Perfectly blended with each character's anatomy, skin tone,
  // and natural fabric folds using normalized value-transfer.
  // -------------------------------------------------------------
  const OUTFITS = {
    // ======== BOYS COLLECTION (12 Outfits) ========
    boy_hawaiian: {
      id: 'boy_hawaiian', gender: 'boy', name: 'Island Aloha Camp', tag: 'Tropical Beach',
      desc: 'Teal floral camp shirt with open collar, bare forearms, sand khaki shorts & leather sandals.',
      sheet: 'outfits-boys.jpg', col: 0, row: 0,
      shirtHi: [56, 178, 180], shirtSh: [22, 108, 110],
      pantsHi: [236, 218, 185], pantsSh: [180, 160, 124],
      shoesHi: [120, 85, 55], shoesSh: [60, 40, 25],
      isShortSleeve: true, openNeck: true, isShorts: true, isSandals: true,
      hasFloral: true, floralRgb: [255, 140, 140]
    },
    boy_linen: {
      id: 'boy_linen', gender: 'boy', name: 'Resort White Linen', tag: 'Smart Resort',
      desc: 'Crisp white linen button-down with placket & buttons, rolled sleeves, beige chinos & leather belt.',
      sheet: 'outfits-boys.jpg', col: 1, row: 0,
      shirtHi: [255, 255, 255], shirtSh: [215, 222, 232],
      pantsHi: [242, 232, 210], pantsSh: [185, 172, 145],
      shoesHi: [105, 65, 40], shoesSh: [48, 28, 16],
      isShortSleeve: true, openNeck: true, hasPlacket: true, hasBelt: true, beltRgb: [74, 44, 27]
    },
    boy_tank: {
      id: 'boy_tank', gender: 'boy', name: 'Sunset Surf Tank', tag: 'Boardwalk Surf',
      desc: 'Sunset orange muscle tank with wave logo crest, bare shoulders, royal blue boardshorts & bare feet.',
      sheet: 'outfits-boys.jpg', col: 2, row: 0,
      shirtHi: [255, 146, 60], shirtSh: [194, 65, 12],
      pantsHi: [59, 130, 246], pantsSh: [29, 78, 216],
      shoesHi: [240, 196, 160], shoesSh: [215, 168, 132],
      isSleeveless: true, isTank: true, isShorts: true, isBarefoot: true,
      isFloralShorts: true, floralRgb: [255, 255, 255]
    },
    boy_sailor: {
      id: 'boy_sailor', gender: 'boy', name: 'Nautical Breton Striped', tag: 'Marina Chic',
      desc: 'Marine blue & white horizontal striped crew tee with dark navy shorts & deck sneakers.',
      sheet: 'outfits-boys.jpg', col: 3, row: 0,
      shirtHi: [255, 255, 255], shirtSh: [215, 222, 232],
      pantsHi: [51, 65, 85], pantsSh: [15, 23, 42],
      shoesHi: [59, 130, 246], shoesSh: [30, 58, 138],
      isShortSleeve: true, isStriped: true, stripeRgb: [29, 78, 216], isShorts: true, isSneakers: true
    },
    boy_overalls: {
      id: 'boy_overalls', gender: 'boy', name: 'Denim Dungarees', tag: 'Classic Workwear',
      desc: 'Indigo denim bib overalls with brass buckles & front pocket over bright orange tee & work boots.',
      sheet: 'outfits-boys.jpg', col: 0, row: 2,
      shirtHi: [255, 146, 60], shirtSh: [194, 65, 12],
      pantsHi: [59, 130, 246], pantsSh: [29, 78, 216],
      shoesHi: [155, 75, 25], shoesSh: [80, 35, 10],
      isShortSleeve: true, isOveralls: true
    },
    boy_blazer: {
      id: 'boy_blazer', gender: 'boy', name: 'Velvet Evening Blazer', tag: 'Gala Chic',
      desc: 'Burgundy velvet dinner jacket with peaked lapels, midnight black shirt, belt & charcoal slacks.',
      sheet: 'outfits-boys.jpg', col: 3, row: 3,
      shirtHi: [168, 30, 75], shirtSh: [88, 10, 35],
      pantsHi: [63, 63, 70], pantsSh: [24, 24, 27],
      shoesHi: [50, 50, 55], shoesSh: [10, 10, 12],
      isBlazer: true, hasBelt: true, beltRgb: [24, 24, 28]
    },
    boy_swimtrunks: {
      id: 'boy_swimtrunks', gender: 'boy', name: 'Royal Blue Boardshorts', tag: 'Shirtless Surf',
      desc: 'Sun-kissed bare chest with royal blue boardshorts, white drawstrings, bare legs & bare feet.',
      sheet: 'outfits-boys.jpg', col: 0, row: 1,
      shirtHi: [255, 225, 200], shirtSh: [215, 168, 132],
      pantsHi: [59, 130, 246], pantsSh: [29, 78, 216],
      shoesHi: [240, 196, 160], shoesSh: [215, 168, 132],
      isBareChest: true, isShorts: true, isBarefoot: true
    },
    boy_racer: {
      id: 'boy_racer', gender: 'boy', name: 'Grand Prix Racer', tag: 'Motorsport Speed',
      desc: 'High-octane scarlet red & black racing jumpsuit with dynamic chest stripe & racing boots.',
      sheet: 'outfits-boys.jpg', col: 3, row: 2,
      shirtHi: [245, 60, 60], shirtSh: [160, 20, 20],
      pantsHi: [245, 60, 60], pantsSh: [160, 20, 20],
      shoesHi: [50, 50, 55], shoesSh: [15, 15, 18],
      isRacer: true
    },
    boy_slicker: {
      id: 'boy_slicker', gender: 'boy', name: 'Yellow Rain Slicker', tag: 'Island Storm',
      desc: 'Waterproof canary yellow fisherman raincoat with navy storm trousers & yellow puddle boots.',
      sheet: 'outfits-boys.jpg', col: 1, row: 3,
      shirtHi: [255, 225, 50], shirtSh: [200, 150, 10],
      pantsHi: [51, 65, 85], pantsSh: [15, 23, 42],
      shoesHi: [255, 225, 50], shoesSh: [200, 150, 10],
      isSlicker: true, slickerLong: true
    },
    boy_winter: {
      id: 'boy_winter', gender: 'boy', name: 'Navy Cable-Knit', tag: 'Nordic Warmth',
      desc: 'Chunky deep navy ribbed cable-knit fisherman sweater with dark storm jeans & muck boots.',
      sheet: 'outfits-boys.jpg', col: 0, row: 3,
      shirtHi: [45, 80, 175], shirtSh: [18, 35, 90],
      pantsHi: [51, 65, 85], pantsSh: [15, 23, 42],
      shoesHi: [90, 95, 105], shoesSh: [45, 50, 60]
    },
    boy_safari: {
      id: 'boy_safari', gender: 'boy', name: 'Safari Outback Explorer', tag: 'Scout Expedition',
      desc: 'Olive-tan safari shirt with chest pockets, bare forearms, utility belt, cargo shorts & hiking boots.',
      sheet: 'outfits-boys.jpg', col: 2, row: 3,
      shirtHi: [195, 175, 130], shirtSh: [135, 115, 75],
      pantsHi: [170, 150, 105], pantsSh: [115, 95, 60],
      shoesHi: [115, 75, 40], shoesSh: [65, 40, 20],
      isShortSleeve: true, openNeck: true, hasBelt: true, beltRgb: [60, 40, 20], isShorts: true
    },
    boy_hoodie: {
      id: 'boy_hoodie', gender: 'boy', name: 'Cloud Fleece Hoodie', tag: 'Cozy Loungewear',
      desc: 'Ultra-soft relaxed warm ivory fleece pullover hoodie with front kangaroo pocket & tennis sneakers.',
      sheet: 'outfits-boys.jpg', col: 4, row: 3,
      shirtHi: [255, 252, 245], shirtSh: [225, 218, 205],
      pantsHi: [250, 245, 238], pantsSh: [215, 208, 195],
      shoesHi: [255, 255, 255], shoesSh: [215, 218, 225],
      isSneakers: true
    },

    // ======== GIRLS COLLECTION (12 Outfits) ========
    girl_floral: {
      id: 'girl_floral', gender: 'girl', name: 'Tropical Floral Camp', tag: 'Island Casual',
      desc: 'Coral pink camp blouse with delicate cream floral print, open neckline, safari shorts & sandals.',
      sheet: 'outfits-girls.png', col: 0, row: 0,
      shirtHi: [245, 130, 110], shirtSh: [175, 70, 55],
      pantsHi: [160, 142, 98], pantsSh: [105, 90, 58],
      shoesHi: [125, 85, 55], shoesSh: [60, 40, 25],
      isShortSleeve: true, openNeck: true, isShorts: true, isSandals: true,
      hasFloral: true, floralRgb: [254, 215, 170]
    },
    girl_linen: {
      id: 'girl_linen', gender: 'girl', name: 'Resort Linen Jumpsuit', tag: 'Smart Resort',
      desc: 'Tailored crisp white linen jumpsuit, open collar, rolled short sleeves, belt & white slacks.',
      sheet: 'outfits-girls.png', col: 1, row: 0,
      shirtHi: [255, 255, 255], shirtSh: [215, 222, 232],
      pantsHi: [255, 255, 255], pantsSh: [215, 218, 225],
      shoesHi: [125, 85, 55], shoesSh: [60, 40, 25],
      isShortSleeve: true, openNeck: true, hasBelt: true, beltRgb: [210, 215, 222]
    },
    girl_sundress: {
      id: 'girl_sundress', gender: 'girl', name: 'Floral Midi Sundress', tag: 'Summer Elegance',
      desc: 'Crimson red sundress with sweetheart neckline, bare shoulders, flared A-line skirt & honey flats.',
      sheet: 'outfits-girls.png', col: 2, row: 0,
      shirtHi: [245, 70, 70], shirtSh: [180, 25, 25],
      pantsHi: [245, 70, 70], pantsSh: [180, 25, 25],
      shoesHi: [245, 158, 11], shoesSh: [180, 83, 9],
      isSleeveless: true, openNeck: true, isSundress: true,
      hasFloral: true, floralRgb: [254, 240, 138]
    },
    girl_sailor: {
      id: 'girl_sailor', gender: 'girl', name: 'Marina Striped Tee', tag: 'Marina Chic',
      desc: 'Classic nautical royal blue & white striped tee, rolled cuffs, denim shorts & white sneakers.',
      sheet: 'outfits-girls.png', col: 3, row: 0,
      shirtHi: [255, 255, 255], shirtSh: [215, 222, 232],
      pantsHi: [59, 130, 246], pantsSh: [29, 78, 216],
      shoesHi: [255, 255, 255], shoesSh: [210, 215, 220],
      isShortSleeve: true, isStriped: true, stripeRgb: [29, 78, 216], isShorts: true, isSneakers: true
    },
    girl_overalls: {
      id: 'girl_overalls', gender: 'girl', name: 'Vintage Denim Dungarees', tag: 'Classic Workwear',
      desc: 'Retro blue denim overalls with front bib pocket over warm sunset orange tee & work boots.',
      sheet: 'outfits-girls.png', col: 0, row: 2,
      shirtHi: [255, 146, 60], shirtSh: [194, 65, 12],
      pantsHi: [59, 130, 246], pantsSh: [29, 78, 216],
      shoesHi: [155, 75, 25], shoesSh: [80, 35, 10],
      isShortSleeve: true, isOveralls: true
    },
    girl_blazer: {
      id: 'girl_blazer', gender: 'girl', name: 'Velvet Gala Chic', tag: 'Gala Chic',
      desc: 'Tailored burgundy velvet blazer with midnight top, dark trousers & formal dress shoes.',
      sheet: 'outfits-girls.png', col: 3, row: 3,
      shirtHi: [168, 30, 75], shirtSh: [88, 10, 35],
      pantsHi: [63, 63, 70], pantsSh: [24, 24, 27],
      shoesHi: [50, 50, 55], shoesSh: [10, 10, 12],
      isBlazer: true, hasBelt: true, beltRgb: [24, 24, 28]
    },
    girl_bikini: {
      id: 'girl_bikini', gender: 'girl', name: 'Coastal Surf Bikini', tag: 'Beachwear',
      desc: 'Coral halter bikini top, turquoise floral surf boardshorts, bare midriff, bare legs & bare feet.',
      sheet: 'outfits-girls.png', col: 1, row: 1,
      shirtHi: [255, 130, 110], shirtSh: [185, 65, 50],
      pantsHi: [45, 212, 191], pantsSh: [15, 118, 110],
      shoesHi: [240, 196, 160], shoesSh: [215, 168, 132],
      isBikini: true, isShorts: true, isBarefoot: true
    },
    girl_track: {
      id: 'girl_track', gender: 'girl', name: 'Retro Track & Field', tag: 'Athletic Chic',
      desc: 'Emerald green track jacket with white racing stripes, matching athletic shorts & running sneakers.',
      sheet: 'outfits-girls.png', col: 2, row: 2,
      shirtHi: [34, 197, 94], shirtSh: [20, 83, 45],
      pantsHi: [34, 197, 94], pantsSh: [20, 83, 45],
      shoesHi: [255, 255, 255], shoesSh: [210, 215, 220],
      isShorts: true, isSneakers: true
    },
    girl_rain: {
      id: 'girl_rain', gender: 'girl', name: 'Canary Yellow Slicker', tag: 'Island Storm',
      desc: 'Waterproof canary yellow raincoat, navy storm trousers & yellow puddle boots.',
      sheet: 'outfits-girls.png', col: 1, row: 3,
      shirtHi: [255, 225, 50], shirtSh: [200, 150, 10],
      pantsHi: [51, 65, 85], pantsSh: [15, 23, 42],
      shoesHi: [255, 225, 50], shoesSh: [200, 150, 10],
      isSlicker: true
    },
    girl_sweater: {
      id: 'girl_sweater', gender: 'girl', name: 'Cream Cable-Knit', tag: 'Nordic Warmth',
      desc: 'Oversized cream wool fisherman sweater, relaxed fit, warm beige leggings & boots.',
      sheet: 'outfits-girls.png', col: 0, row: 3,
      shirtHi: [255, 252, 245], shirtSh: [225, 218, 205],
      pantsHi: [225, 212, 185], pantsSh: [175, 160, 130],
      shoesHi: [115, 75, 40], shoesSh: [65, 40, 20]
    },
    girl_safari: {
      id: 'girl_safari', gender: 'girl', name: 'Scout Outback Explorer', tag: 'Scout Expedition',
      desc: 'Olive-tan safari shirt, rolled sleeves, utility belt, cargo shorts & trail boots.',
      sheet: 'outfits-girls.png', col: 2, row: 3,
      shirtHi: [195, 175, 130], shirtSh: [135, 115, 75],
      pantsHi: [170, 150, 105], pantsSh: [115, 95, 60],
      shoesHi: [115, 75, 40], shoesSh: [65, 40, 20],
      isShortSleeve: true, openNeck: true, hasBelt: true, beltRgb: [60, 40, 20], isShorts: true
    },
    girl_hoodie: {
      id: 'girl_hoodie', gender: 'girl', name: 'Lilac Fleece Hoodie', tag: 'Cozy Loungewear',
      desc: 'Pastel lilac relaxed fleece hoodie with kangaroo pocket, dark leggings & white sneakers.',
      sheet: 'outfits-girls.png', col: 4, row: 3,
      shirtHi: [233, 213, 255], shirtSh: [192, 132, 252],
      pantsHi: [63, 63, 70], pantsSh: [24, 24, 27],
      shoesHi: [255, 255, 255], shoesSh: [215, 218, 225],
      isSneakers: true
    },
    boy_ski: {
      id: 'boy_ski', gender: 'boy', name: 'Ski Jacket',
      desc: 'Bright alpine ski jacket, dark snow pants and sturdy boots.',
      sheet: 'outfits-euro-boys.jpg?v=1', col: 0, row: 0, sheetCols: 5, sheetRows: 1,
      shirtHi: [220, 48, 58], shirtSh: [150, 22, 32],
      pantsHi: [36, 42, 58], pantsSh: [18, 22, 34],
      shoesHi: [28, 30, 38], shoesSh: [16, 16, 22],
      isSlicker: true, slickerLong: false
    },
    girl_ski: {
      id: 'girl_ski', gender: 'girl', name: 'Ski Jacket',
      desc: 'Teal alpine ski jacket, dark snow pants and sturdy boots.',
      sheet: 'outfits-euro-girls.png?v=1', col: 0, row: 0, sheetCols: 5, sheetRows: 1,
      shirtHi: [48, 186, 210], shirtSh: [24, 122, 150],
      pantsHi: [42, 48, 72], pantsSh: [22, 26, 44],
      shoesHi: [28, 30, 38], shoesSh: [16, 16, 22],
      isSlicker: true, slickerLong: false
    },
    boy_bavarian: {
      id: 'boy_bavarian', gender: 'boy', name: 'Lederhosen',
      desc: 'White short-sleeve shirt, tan lederhosen with suspenders and a belt.',
      sheet: 'outfits-euro-boys.jpg?v=1', col: 1, row: 0, sheetCols: 5, sheetRows: 1,
      shirtHi: [248, 246, 236], shirtSh: [210, 204, 188],
      pantsHi: [168, 116, 58], pantsSh: [118, 76, 34],
      shoesHi: [92, 58, 32], shoesSh: [62, 38, 20],
      beltRgb: [92, 48, 24],
      isShortSleeve: true, isOveralls: true, isShorts: true, hasBelt: true
    },
    girl_bavarian: {
      id: 'girl_bavarian', gender: 'girl', name: 'Dirndl',
      desc: 'White blouse, crimson dirndl skirt with a gold sash and a pale apron.',
      sheet: 'outfits-euro-girls.png?v=1', col: 1, row: 0, sheetCols: 5, sheetRows: 1,
      shirtHi: [248, 246, 238], shirtSh: [214, 206, 192],
      pantsHi: [176, 42, 58], pantsSh: [124, 24, 38],
      shoesHi: [92, 58, 32], shoesSh: [62, 38, 20],
      beltRgb: [212, 176, 64],
      isDirndl: true, isShortSleeve: true, isSandals: true
    },
    boy_breton: {
      id: 'boy_breton', gender: 'boy', name: 'Breton Shirt',
      desc: 'Long-sleeve navy-and-white Breton shirt, navy trousers, red neckerchief.',
      sheet: 'outfits-euro-boys.jpg?v=1', col: 2, row: 0, sheetCols: 5, sheetRows: 1,
      shirtHi: [244, 246, 250], shirtSh: [200, 206, 218],
      pantsHi: [28, 48, 96], pantsSh: [16, 28, 64],
      shoesHi: [28, 32, 48], shoesSh: [16, 18, 30],
      stripeRgb: [22, 48, 112],
      isStriped: true, isBreton: true
    },
    girl_breton: {
      id: 'girl_breton', gender: 'girl', name: 'Breton Shirt',
      desc: 'Long-sleeve navy-and-white Breton shirt, navy trousers, red neckerchief.',
      sheet: 'outfits-euro-girls.png?v=1', col: 2, row: 0, sheetCols: 5, sheetRows: 1,
      shirtHi: [244, 246, 250], shirtSh: [200, 206, 218],
      pantsHi: [28, 48, 96], pantsSh: [16, 28, 64],
      shoesHi: [28, 32, 48], shoesSh: [16, 18, 30],
      stripeRgb: [22, 48, 112],
      isStriped: true, isBreton: true
    }
  };

  const CAST_ROW = { dave: 0, harsh: 1, sam: 2, sally: 3, dinesh: 4, chadwick: 5, marty: 6, jen: 7, jah: 8, ray: 9, mike: 10, henri: 11, glove: 12, jishal: 13 };

  function getCharHairRgb(id) {
    if (window.E2Chars && window.E2Chars.CAST && window.E2Chars.CAST[id] && window.E2Chars.CAST[id].hair) {
      const h = window.E2Chars.CAST[id].hair;
      return [parseInt(h.slice(1,3), 16), parseInt(h.slice(3,5), 16), parseInt(h.slice(5,7), 16)];
    }
    const FALLBACK = { dave: [196, 198, 208], harsh: [23, 17, 15], sam: [27, 21, 18], sally: [138, 60, 26], chadwick: [106, 60, 28], marty: [90, 58, 40], jen: [122, 66, 34], jah: [26, 20, 16], ray: [217, 214, 207], mike: [106, 66, 38], henri: [42, 36, 36], glove: [38, 32, 32], jishal: [23, 19, 15] };
    return FALLBACK[id] || [25, 20, 20];
  }

  function getCharSkinRgb(id) {
    if (window.E2Chars && window.E2Chars.CAST && window.E2Chars.CAST[id] && window.E2Chars.CAST[id].skin) {
      const h = window.E2Chars.CAST[id].skin;
      return [parseInt(h.slice(1,3), 16), parseInt(h.slice(3,5), 16), parseInt(h.slice(5,7), 16)];
    }
    const FALLBACK = { dave: [240, 196, 160], harsh: [219, 166, 124], sam: [232, 166, 118], sally: [248, 188, 148] };
    return FALLBACK[id] || [230, 180, 140];
  }

  /* Gender lock, per Harsh: only these characters have a collection.
     Anyone else can still use Original + accessories. */
  const BOY_CHARS = new Set(['dave', 'harsh', 'dinesh', 'chadwick']);
  const GIRL_CHARS = new Set(['sam', 'sally']);
  function getPlayerCharId() {
    if (window.E2Game && window.E2Game.S && window.E2Game.S.id) {
      return window.E2Game.S.id;
    }
    return 'harsh';
  }
  function getCharGender(charId) {
    const id = charId || getPlayerCharId();
    if (GIRL_CHARS.has(id)) return 'girl';
    if (BOY_CHARS.has(id)) return 'boy';
    return null;
  }
  function sanitizeOutfit(outfitId, charId) {
    if (!outfitId || !OUTFITS[outfitId]) return null;
    const gender = getCharGender(charId);
    if (!gender || OUTFITS[outfitId].gender !== gender) return null;
    return outfitId;
  }

  // Dress Sheet Cache: Map<id_outfitId, HTMLCanvasElement>
  const sheetCache = new Map();

  function getOutfitSheet(id, outfitId) {
    if (!outfitId || !OUTFITS[outfitId]) return null;
    // PG Gender Lock: boys see boys' outfits, girls see girls'
    if (!getCharGender(id) || OUTFITS[outfitId].gender !== getCharGender(id)) return null;
    const atlas = window.E2Atlas;
    if (!atlas || !atlas.complete || !atlas.naturalWidth) return null;

    const cacheKey = id + '_' + outfitId;
    if (sheetCache.has(cacheKey)) return sheetCache.get(cacheKey);

    const castRow = CAST_ROW[id];
    if (castRow === undefined) return null;

    const cv = document.createElement('canvas');
    cv.width = 576;
    cv.height = 196;
    const ctx = cv.getContext('2d');

    // 1. Draw character's original base sprite row from cast.webp (576 x 196)
    ctx.drawImage(atlas, 0, castRow * 196, 576, 196, 0, 0, 576, 196);

    // 2. Perform pixel-perfect tailored clothing rendering with seamless skin blending
    const imgData = ctx.getImageData(0, 0, 576, 196);
    const d = imgData.data;
    const outfit = OUTFITS[outfitId];
    const skin = getCharSkinRgb(id);
    const hair = getCharHairRgb(id);

    const skinHi = [Math.min(255, skin[0] + 16), Math.min(255, skin[1] + 14), Math.min(255, skin[2] + 12)];
    const skinSh = [Math.max(0, skin[0] - 28), Math.max(0, skin[1] - 30), Math.max(0, skin[2] - 30)];

    const lerp = (a, b, t) => [
      Math.round(a[0] + (b[0] - a[0]) * t),
      Math.round(a[1] + (b[1] - a[1]) * t),
      Math.round(a[2] + (b[2] - a[2]) * t)
    ];

    for (let y = 0; y < 196; y++) {
      // STRICT RULE 1: Never touch pixels above y: 109
      // 100% sacred guarantee for head, hair, sunglasses, straw hat, red band, eyes, mouth, cheeks & chin!
      if (y < 109) continue;

      for (let x = 0; x < 576; x++) {
        const idx = (y * 576 + x) * 4;
        const a = d[idx + 3];
        if (a < 35) continue; // transparent pixel

        const r = d[idx], g = d[idx + 1], b = d[idx + 2];

        const cellX = x % 144;
        const col = Math.floor(x / 144); // 0 = Front, 1 = Side, 2 = Back, 3 = Back 3/4

        // STRICT RULE 2: Dark pixel-art outlines stay crisp and untouched.
        // Slicker exception: the original shirt-hem / shorts seams would
        // cut the long raincoat in two, so interior dark pixels in the
        // coat-over-legs band are left for the isSlicker painter to fill.
        if (r < 45 && g < 45 && b < 45) {
          const slickerHem = outfit.isSlicker ? (outfit.slickerLong ? 171 : 166) : 0;
          const dirndlHem = outfit.isDirndl ? 171 : 0;
          const hem = slickerHem || dirndlHem;
          const interior = (col === 1) ? (cellX > 40 && cellX < 104) : (cellX > 38 && cellX < 106);
          if (!((outfit.isSlicker || outfit.isDirndl) && y >= 150 && y <= hem && interior)) continue;
        }

        // STRICT RULE 3: Ponytail / hair protection (only where hair actually falls)
        const canBeHair = (col !== 0) || (cellX < 42 || cellX > 102);
        if (canBeHair) {
          const distHair = Math.abs(r - hair[0]) + Math.abs(g - hair[1]) + Math.abs(b - hair[2]);
          if (distHair < 75) continue;
        }

        // Anatomical zones
        let isArm = false;
        if (col === 0) isArm = (cellX <= 38 || cellX >= 106);
        else if (col === 1) isArm = (cellX <= 48 || cellX >= 92);
        else isArm = (cellX <= 34 || cellX >= 110);

        // Relative pixel fold luminance for smooth 3D fabric folds
        const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        let t = Math.max(0, Math.min(1, (lum - 0.15) / 0.65));
        t = Math.pow(t, 0.9);

        const setPixel = (rgb) => {
          d[idx] = rgb[0];
          d[idx + 1] = rgb[1];
          d[idx + 2] = rgb[2];
        };

        /* Grand Prix Racer: black/red jumpsuit with white stripes, chest
           checkers, collar, belt and racing boots — matching the catalog card.
           isRacer is the only outfit that uses this path. */
        if (outfit.isRacer) {
          const red = lerp([148, 16, 20], [236, 44, 48], t);
          const blk = lerp([14, 14, 18], [62, 64, 72], t);
          const wht = lerp([198, 202, 210], [252, 252, 255], t);
          const boot = lerp(outfit.shoesSh || [15, 15, 18], outfit.shoesHi || [50, 50, 55], t);
          const mid = (col === 1) ? 64 : (col === 3 ? 70 : 72);

          if (isArm && y >= 149 && (cellX <= 26 || cellX >= 118)) {
            setPixel(lerp(skinSh, skinHi, t));
            continue;
          }

          if (y >= 174) {
            if (y === 174) setPixel(lerp([20, 20, 24], [80, 82, 88], t));
            else setPixel(boot);
            continue;
          }

          if (y >= 156 && y <= 160) {
            if (col === 0 && y >= 157 && y <= 159 && cellX >= 68 && cellX <= 76) {
              if (cellX >= 70 && cellX <= 74 && y === 158) setPixel([70, 74, 82]);
              else setPixel([214, 220, 228]);
            } else {
              setPixel(lerp([10, 10, 14], [34, 34, 40], t));
            }
            continue;
          }

          if (y >= 161) {
            if (col === 1) {
              if (cellX <= 52) setPixel(red);
              else if (cellX <= 55) setPixel(wht);
              else setPixel(blk);
            } else {
              const dx = Math.abs(cellX - mid);
              if (dx <= 12) setPixel(blk);
              else if (dx <= 15) setPixel(wht);
              else setPixel(red);
            }
            continue;
          }

          /* torso + collar (y 109-155) */
          if (col === 0) {
            const dx = cellX - mid;
            const isCollar = (y <= 115);
            const inCheck = (y >= 124 && y <= 139 && cellX >= 62 && cellX <= 82);
            if (cellX >= 71 && cellX <= 72 && y >= 111 && y <= 155) {
              setPixel((y % 2 === 0) ? [200, 206, 214] : [36, 38, 44]);
            } else if (isCollar && (cellX === 70 || cellX === 73)) {
              setPixel(wht);
            } else if (isCollar && !isArm) {
              setPixel(red);
            } else if (inCheck) {
              const chk = (((Math.floor((cellX - 62) / 4) + Math.floor((y - 124) / 4)) & 1) === 0);
              setPixel(chk ? [16, 16, 20] : [242, 244, 248]);
            } else if (isArm) {
              const stripe = (cellX >= 28 && cellX <= 30) || (cellX >= 113 && cellX <= 115);
              setPixel(stripe ? wht : red);
            } else if (Math.abs(dx) >= 20 && Math.abs(dx) <= 23) {
              setPixel(wht);
            } else if (Math.abs(dx) > 23) {
              setPixel(red);
            } else {
              setPixel(blk);
            }
            continue;
          }

          if (col === 1) {
            if (y <= 115 && cellX >= 50 && cellX <= 85) { setPixel(red); continue; }
            /* Front of the chest/sleeve is red; the rear of the body is the back of the suit, not a second sleeve. */
            if (cellX <= 54) setPixel(red);
            else if (cellX <= 57) setPixel(wht);
            else setPixel(blk);
            continue;
          }

          /* back and 3/4 back */
          if (isArm) {
            const stripe = (cellX >= 28 && cellX <= 30) || (cellX >= 113 && cellX <= 115);
            setPixel(stripe ? wht : red);
            continue;
          }
          if (y <= 115) { setPixel(red); continue; }
          const dxb = cellX - mid;
          if (Math.abs(dxb) >= 20 && Math.abs(dxb) <= 23) setPixel(wht);
          else if (Math.abs(dxb) > 23) setPixel(red);
          else setPixel(blk);
          continue;
        }


        /* Yellow Rain / Canary Yellow Slicker: canary raincoat with a
           hooded collar, navy inner, snap buttons, flap pockets, a
           longer coat hem and yellow puddle boots — matching the card.
           isSlicker is set on rain slickers and Euroville ski jackets. */
        if (outfit.isSlicker) {
          const yel = lerp(outfit.shirtSh || [200, 150, 10], outfit.shirtHi || [255, 225, 50], t);
          const yelDk = lerp([155, 108, 6], [214, 168, 28], t);
          const navy = lerp(outfit.pantsSh || [15, 23, 42], outfit.pantsHi || [51, 65, 85], t);
          const boot = lerp(outfit.shoesSh || [200, 150, 10], outfit.shoesHi || [255, 225, 50], t);
          const mid = (col === 1) ? 64 : (col === 3 ? 70 : 72);
          const longCoat = !!outfit.slickerLong;
          const hem = longCoat ? 171 : 166;
          const snap = [24, 30, 44];

          if (isArm && y >= 149 && (cellX <= 26 || cellX >= 118)) {
            setPixel(lerp(skinSh, skinHi, t));
            continue;
          }

          if (y >= 174) {
            if (y <= 176) setPixel(yelDk);
            else if (y >= 191) setPixel(lerp([120, 85, 6], [170, 125, 18], t));
            else setPixel(boot);
            continue;
          }

          if (y > hem) {
            setPixel(navy);
            continue;
          }

          if (isArm && y >= 145 && y <= 148) {
            setPixel(yelDk);
            continue;
          }

          if (col === 0) {
            const dx = cellX - mid;
            const neckW = (y <= 111) ? 8 : (y <= 114) ? 6 : (y <= 117 ? 4 : 0);
            if (!isArm && y <= 117 && Math.abs(dx) <= neckW) {
              setPixel(navy);
              continue;
            }
            if (!isArm && y >= 118 && cellX >= mid && cellX <= mid + 1) {
              setPixel(lerp([16, 14, 12], [42, 34, 24], t));
              continue;
            }
            let isBtn = false;
            if (!isArm && cellX >= mid - 3 && cellX <= mid - 2) {
              const step = longCoat ? 7 : 8;
              const nBtn = longCoat ? 5 : 3;
              for (let i = 0; i < nBtn; i++) {
                const by = 122 + i * step;
                if (y >= by && y <= by + 1) { isBtn = true; break; }
              }
            }
            if (isBtn) { setPixel(snap); continue; }
            const pTop = longCoat ? 136 : 150;
            const pBot = pTop + 9;
            const inL = (cellX >= mid - 22 && cellX <= mid - 10 && y >= pTop && y <= pBot);
            const inR = (cellX >= mid + 10 && cellX <= mid + 22 && y >= pTop && y <= pBot);
            if (!isArm && (inL || inR)) {
              if (y <= pTop + 2 || y === pBot || cellX === mid - 22 || cellX === mid - 10 || cellX === mid + 10 || cellX === mid + 22) setPixel(yelDk);
              else setPixel(yel);
              continue;
            }
            setPixel(yel);
            continue;
          }

          if (col === 1) {
            if (y <= 117 && cellX >= 50 && cellX <= 68) { setPixel(navy); continue; }
            const pTop = longCoat ? 136 : 150;
            if (cellX >= 56 && cellX <= 74 && y >= pTop && y <= pTop + 9) {
              if (y <= pTop + 2 || y === pTop + 9 || cellX === 56 || cellX === 74) setPixel(yelDk);
              else setPixel(yel);
              continue;
            }
            setPixel(yel);
            continue;
          }

          /* back and 3/4 back: hooded yellow coat, no buttons */
          setPixel(yel);
          continue;
        }

        // --- NECK & COLLAR (y: 109 to 113) ---
        if (y >= 109 && y <= 113) {
          if (outfit.openNeck && col === 0 && cellX >= 69 && cellX <= 75) {
            setPixel(lerp(skinSh, skinHi, t));
            continue;
          }
          if (outfit.isBreton && col === 0 && cellX >= 64 && cellX <= 80) {
            setPixel(cellX >= 70 && cellX <= 74 ? [168, 22, 30] : [220, 48, 54]);
            continue;
          }
        }

        // --- TORSO & ARMS REGION (y: 109 to 155) ---
        if (y >= 109 && y <= 155) {
          // Bare chest (boardshorts / shirtless surf)
          if (outfit.isBareChest) {
            setPixel(lerp(skinSh, skinHi, t));
            continue;
          }

          // Bikini / Swimsuit: bare midriff & shoulders
          if (outfit.isBikini) {
            if (isArm || y >= 134 || (col === 0 && (cellX <= 54 || cellX >= 90))) {
              setPixel(lerp(skinSh, skinHi, t));
              continue;
            }
          }

          // Sleeveless / Tank / Sundress: bare arms and shoulders
          if (outfit.isSleeveless) {
            if (isArm || (col === 0 && (cellX <= 50 || cellX >= 94))) {
              setPixel(lerp(skinSh, skinHi, t));
              continue;
            }
          }

          // Short Sleeves: forearms below elbow are bare skin seamlessly blended
          if (outfit.isShortSleeve && isArm && y >= 129) {
            setPixel(lerp(skinSh, skinHi, t));
            continue;
          }

          // Bare hands at wrists
          if (isArm && y >= 149 && (cellX <= 26 || cellX >= 118)) {
            setPixel(lerp(skinSh, skinHi, t));
            continue;
          }

          // Button placket down linen shirt with pearlescent buttons
          if (outfit.hasPlacket && col === 0 && cellX >= 71 && cellX <= 73) {
            if (y % 8 === 0 && cellX === 72) {
              setPixel([255, 255, 255]); // Pearl button
            } else {
              setPixel(lerp(outfit.shirtSh, outfit.shirtHi, t * 0.8));
            }
            continue;
          }

          // Breton Nautical Stripes
          if (outfit.isStriped) {
            const isStripe = (y % 6 < 3);
            const color = isStripe ? outfit.stripeRgb : lerp(outfit.shirtSh, outfit.shirtHi, t);
            setPixel(color);
            continue;
          }

          // Floral Pattern
          if (outfit.hasFloral) {
            const fx = cellX % 14, fy = y % 14;
            const isFlower = (fx >= 3 && fx <= 5 && fy >= 3 && fy <= 5) || (fx >= 9 && fx <= 11 && fy >= 9 && fy <= 11);
            if (isFlower) {
              setPixel(outfit.floralRgb);
              continue;
            }
          }

          // Wave Crest on Tank
          if (outfit.isTank && col === 0 && cellX >= 67 && cellX <= 77 && y >= 122 && y <= 126) {
            if ((y === 122 && (cellX === 68 || cellX === 74)) || (y === 123 && cellX >= 68 && cellX <= 76) || (y === 124 && cellX >= 69 && cellX <= 75)) {
              setPixel([255, 255, 255]);
              continue;
            }
          }

          // Overalls Bib & Straps with Brass Buckles
          if (outfit.isOveralls) {
            const isStrap = (cellX >= 58 && cellX <= 63) || (cellX >= 81 && cellX <= 86);
            const isBib = (cellX >= 62 && cellX <= 82 && y >= 122);
            if (isStrap || isBib) {
              if ((cellX >= 59 && cellX <= 62 || cellX >= 82 && cellX <= 85) && (y >= 122 && y <= 124)) {
                setPixel([234, 179, 8]); // Brass buckle
              } else if (isBib && y === 134 && cellX >= 68 && cellX <= 76) {
                setPixel([29, 78, 216]); // Bib pocket stitch line
              } else {
                setPixel(lerp(outfit.pantsSh, outfit.pantsHi, t));
              }
              continue;
            }
          }

          // Velvet Blazer Lapels
          if (outfit.isBlazer && col === 0) {
            if (cellX >= 68 && cellX <= 76 && y >= 118) {
              setPixel([24, 24, 28]); // Midnight inner shirt
              continue;
            }
            if ((cellX === 67 || cellX === 77) && y >= 118 && y <= 140) {
              setPixel([168, 30, 75]); // Peak lapel highlight
              continue;
            }
          }

          // Breton red neckerchief tail, front view
          if (outfit.isBreton && col === 0 && y >= 114 && y <= 132) {
            const mid = cellX - 72;
            if (mid >= -4 && mid <= 12 && mid >= (y - 120) - 2 && mid <= (y - 114) + 6) {
              setPixel((mid > 5 || y > 126) ? [168, 22, 30] : [220, 52, 58]);
              continue;
            }
          }

          // Dirndl bodice over the lower blouse
          if (outfit.isDirndl && y >= 138 && y <= 155) {
            setPixel(lerp(outfit.pantsSh, outfit.pantsHi, t));
            continue;
          }

          // Torso Fabric with natural fold blending
          setPixel(lerp(outfit.shirtSh, outfit.shirtHi, t));
          continue;
        }

        // --- WAISTBAND & BELT (y: 156 to 160) ---
        if (y >= 156 && y <= 160) {
          if (outfit.isSundress) {
            setPixel(lerp(outfit.shirtSh, outfit.shirtHi, t));
            continue;
          }
          if (outfit.isDirndl) {
            setPixel(lerp(outfit.beltRgb || outfit.pantsSh, outfit.pantsHi, t));
            continue;
          }

          if (outfit.hasBelt) {
            if (col === 0 && y >= 157 && y <= 159 && cellX >= 69 && cellX <= 75) {
              if (cellX >= 70 && cellX <= 74 && y === 158) {
                setPixel([161, 98, 7]); // Buckle center prong
              } else {
                setPixel([234, 179, 8]); // Golden brass buckle
              }
            } else {
              setPixel(outfit.beltRgb);
            }
            continue;
          }

          setPixel(lerp(outfit.pantsSh, outfit.pantsHi, t));
          continue;
        }

        // --- PANTS, SHORTS & SKIRT (y: 161 to 173) ---
        if (y >= 161 && y <= 173) {
          // Sundress flared A-line skirt
          if (outfit.isSundress) {
            if (y <= 166) {
              const fx = cellX % 14, fy = y % 14;
              const isFlower = (fx >= 3 && fx <= 5 && fy >= 3 && fy <= 5) || (fx >= 9 && fx <= 11 && fy >= 9 && fy <= 11);
              if (isFlower) setPixel(outfit.floralRgb);
              else setPixel(lerp(outfit.shirtSh, outfit.shirtHi, t));
            } else {
              setPixel(lerp(skinSh, skinHi, t)); // Bare legs under skirt
            }
            continue;
          }

          // Dirndl skirt (ends before the legs split so the skirt stays solid)
          if (outfit.isDirndl) {
            if (y <= 171) {
              const apron = (col === 0 && cellX >= 60 && cellX <= 84 && y >= 161 && y <= 171);
              if (apron) setPixel(lerp([246, 244, 236], [220, 214, 200], t));
              else setPixel(lerp(outfit.pantsSh, outfit.pantsHi, t));
            } else {
              setPixel(lerp(skinSh, skinHi, t));
            }
            continue;
          }

          // Shorts:
          if (outfit.isShorts) {
            if (y <= 164) {
              if (outfit.isFloralShorts) {
                const fx = cellX % 12, fy = y % 12;
                const isFlower = (fx >= 2 && fx <= 4 && fy >= 2 && fy <= 4);
                if (isFlower) {
                  setPixel(outfit.floralRgb);
                  continue;
                }
              }
              setPixel(lerp(outfit.pantsSh, outfit.pantsHi, t));
            } else {
              setPixel(lerp(skinSh, skinHi, t)); // Bare legs and knees
            }
            continue;
          }

          // Long Trousers
          setPixel(lerp(outfit.pantsSh, outfit.pantsHi, t));
          continue;
        }

        // --- SHOES & FEET (y: 174 to 195) ---
        if (y >= 174 && y <= 195) {
          if (outfit.isBarefoot) {
            setPixel(lerp(skinSh, skinHi, t));
            continue;
          }

          if (outfit.isSandals) {
            const isStrap = (y === 177 || y === 178 || y === 183 || y === 184);
            if (isStrap) {
              setPixel(outfit.shoesSh);
            } else if (y >= 191) {
              setPixel(outfit.shoesSh); // Leather sole
            } else {
              setPixel(lerp(skinSh, skinHi, t)); // Bare foot skin
            }
            continue;
          }

          if (outfit.isSneakers && y >= 190) {
            setPixel([245, 245, 248]); // Clean white rubber sole
            continue;
          }

          setPixel(lerp(outfit.shoesSh, outfit.shoesHi, t));
        }
      }
    }

    ctx.putImageData(imgData, 0, 0);
    sheetCache.set(cacheKey, cv);
    return cv;
  }



  // -------------------------------------------------------------
  // UI & Live Fitting Room Mirror
  // -------------------------------------------------------------

  /* ---------- look packing (outfit id + accessories) ---------- */
  const ACCESSORIES = [
    { id: 'straw',  slot: 'hat', name: 'Straw Hat',     girlOnly: false },
    { id: 'cap',    slot: 'hat', name: 'Blue Cap',      girlOnly: false },
    { id: 'beanie', slot: 'hat', name: 'Green Beanie',  girlOnly: false },
    { id: 'cowboy', slot: 'hat', name: 'Cowboy Hat',    girlOnly: false },
    { id: 'bow',    slot: 'hat', name: 'Bow',           girlOnly: true },
    { id: 'keeper', slot: 'hat', name: "Keeper's Cap",  girlOnly: false },
    { id: 'beret',  slot: 'hat', name: 'French Beret',  girlOnly: false },
    { id: 'dutch',  slot: 'hat', name: 'Dutch Hat',     girlOnly: false },
    { id: 'bowler', slot: 'hat', name: 'Bowler Hat',    girlOnly: false },
    { id: 'alpine', slot: 'hat', name: 'Alpine Hat',    girlOnly: false },
    { id: 'greekcap', slot: 'hat', name: 'Fisherman Cap', girlOnly: false },
    { id: 'sun',    slot: 'eye', name: 'Sunglasses',    girlOnly: false },
    { id: 'round',  slot: 'eye', name: 'Round Glasses', girlOnly: false },
    { id: 'mask',   slot: 'eye', name: 'Venetian Mask', girlOnly: false },
    { id: 'bag',    slot: 'bag', name: 'Handbag',       girlOnly: true }
  ];
  const SLOT_LABEL = { hat: 'Hats', eye: 'Shades', bag: 'Bags' };
  const SLOT_ORDER = ['hat', 'eye']; /* Bags stay in ACCESSORIES for look-sync; hidden from the picker */

  function accVisible(item, charId) {
    const id = charId || getPlayerCharId();
    /* Harsh already has a baked-in straw hat and sunglasses. */
    if (id === 'harsh') {
      if (item.slot === 'hat' && item.id === 'straw') return false;
      if (item.slot === 'eye' && item.id === 'sun') return false;
    }
    if (item.id === 'keeper') {
      try { if (localStorage.getItem('e2w2d-delivery-unlock') !== '1') return false; } catch (e) { return false; }
    }
    if (!item.girlOnly) return true;
    return getCharGender(id) === 'girl';
  }
  function accList(charId) {
    return ACCESSORIES.filter(a => accVisible(a, charId));
  }
  function sanitizeAcc(look, charId) {
    const l = { outfit: look.outfit || '', hat: look.hat || '', eye: look.eye || '', bag: look.bag || '' };
    const id = charId || getPlayerCharId();
    if (id === 'harsh') {
      if (l.hat === 'straw') l.hat = '';
      if (l.eye === 'sun') l.eye = '';
    }
    if (getCharGender(id) !== 'girl') {
      if (l.hat === 'bow') l.hat = '';
      if (l.bag === 'bag') l.bag = '';
    }
    return l;
  }

  const emptyLook = () => ({ outfit: '', hat: '', eye: '', bag: '' });

  function packLook(l) {
    if (!l) return '';
    const o = l.outfit || '', h = l.hat || '', e = l.eye || '', b = l.bag || '';
    if (!o && !h && !e && !b) return '';
    return o + '|' + h + '|' + e + '|' + b;
  }

  function unpackLook(s, charId) {
    const look = emptyLook();
    if (!s || typeof s !== 'string') return look;
    const p = s.indexOf('|') < 0 ? [s] : s.split('|');
    if (p[0] && OUTFITS[p[0]]) {
      look.outfit = (charId !== undefined) ? (sanitizeOutfit(p[0], charId) || '') : p[0];
    }
    const knownHat = ACCESSORIES.filter(a => a.slot === 'hat').map(a => a.id);
    const knownEye = ACCESSORIES.filter(a => a.slot === 'eye').map(a => a.id);
    if (knownHat.indexOf(p[1]) >= 0) look.hat = p[1];
    if (knownEye.indexOf(p[2]) >= 0) look.eye = p[2];
    if (p[3] === 'bag') look.bag = p[3];
    if (charId !== undefined) return sanitizeAcc(look, charId);
    return look;
  }

  let equipped = emptyLook();
  try {
    const packed = localStorage.getItem(LOOK_KEY);
    const legacy = localStorage.getItem('e2w2d-outfit');
    if (packed) equipped = unpackLook(packed);
    else if (legacy) equipped = unpackLook(legacy);
    if (equipped && equipped.hat === 'keeper') {
      try { localStorage.setItem('e2w2d-delivery-unlock', '1'); } catch (e2) {}
    }
  } catch (e) {}

  let preview = null;
  let isOpen = false;
  let activeTab = 'outfits';
  let outfitPage = 0;
  let accPage = 0;

  function outfitList() {
    const g = getCharGender();
    const list = [{ id: '', name: 'Original', tag: 'Classic Look' }];
    const rest = [];
    if (g) {
      for (const k in OUTFITS) {
        if (OUTFITS[k].gender !== g) continue;
        rest.push(OUTFITS[k]);
      }
    }
    return list.concat(rest);
  }

  /* Per-character accessory fit: keyed by id then facing col
     (0 = front, 1 = side facing left, 2 = back). */
  const ACC_FIT = {
    dave: {
      0: { cx:71, top:17, brimY:38, capY:26, hatS:1.00, lx:51, ly:78, lw:9,  lh:14, rx:84, ry:78, rw:8,  rh:13, bowX:24, bowY:38, bagX:112, bagY:150 },
      1: { cx:58, top:23, brimY:42, capY:30, hatS:0.96, sx:45, sy:80, sw:6,  sh:15, earX:68, bowX:30, bowY:42, bagX:102, bagY:150 },
      2: { cx:72, top:11, brimY:34, capY:22, hatS:1.00, bowX:20, bowY:34, bagX:64, bagY:148, bagBehind:1 }
    },
    harsh: {
      0: { cx:71, top:24, brimY:54, capY:34, hatS:1.00, lx:46, ly:73, lw:17, lh:6,  rx:80, ry:73, rw:17, rh:6,  bowX:24, bowY:42, bagX:112, bagY:150 },
      1: { cx:68, top:26, brimY:54, capY:36, hatS:1.00, sx:37, sy:73, sw:16, sh:10, earX:80, bowX:28, bowY:44, bagX:104, bagY:150 },
      2: { cx:70, top:22, brimY:52, capY:32, hatS:1.00, bowX:18, bowY:36, bagX:62, bagY:148, bagBehind:1 }
    },
    sam: {
      0: { cx:74, top:20, brimY:40, capY:28, hatS:0.96, lx:49, ly:79, lw:10, lh:14, rx:86, ry:79, rw:11, rh:14, bowX:38, bowY:42, bagX:107, bagY:148 },
      1: { cx:62, top:27, brimY:46, capY:34, hatS:0.94, sx:41, sy:81, sw:7,  sh:15, earX:64, bowX:36, bowY:58, bagX:88, bagY:148 },
      2: { cx:70, top:15, brimY:36, capY:24, hatS:0.96, bowX:0,  bowY:86, bagX:62, bagY:146, bagBehind:1 }
    },
    sally: {
      0: { cx:71, top:21, brimY:40, capY:28, hatS:0.96, lx:46, ly:79, lw:12, lh:13, rx:84, ry:79, rw:12, rh:13, bowX:36, bowY:42, bagX:104, bagY:148 },
      1: { cx:62, top:29, brimY:46, capY:36, hatS:0.94, sx:41, sy:80, sw:8,  sh:16, earX:64, bowX:36, bowY:58, bagX:86, bagY:148 },
      2: { cx:70, top:17, brimY:36, capY:26, hatS:0.96, bowX:0,  bowY:86, bagX:62, bagY:146, bagBehind:1 }
    },
    dinesh: {
      0: { cx:71, top:15, brimY:36, capY:24, hatS:1.00, lx:47, ly:79, lw:11, lh:12, rx:83, ry:79, rw:11, rh:12, bowX:24, bowY:36, bagX:110, bagY:150 },
      1: { cx:58, top:20, brimY:40, capY:28, hatS:0.96, sx:40, sy:80, sw:7,  sh:14, earX:62, bowX:30, bowY:40, bagX:102, bagY:150 },
      2: { cx:72, top:13, brimY:34, capY:22, hatS:1.00, bowX:20, bowY:32, bagX:62, bagY:150, bagBehind:1 }
    },
    chadwick: {
      0: { cx:72, top:20, brimY:40, capY:28, hatS:0.98, lx:50, ly:82, lw:11, lh:14, rx:84, ry:83, rw:9,  rh:13, bowX:24, bowY:38, bagX:112, bagY:150 },
      1: { cx:58, top:30, brimY:46, capY:36, hatS:0.94, sx:44, sy:82, sw:7,  sh:15, earX:64, bowX:26, bowY:44, bagX:100, bagY:150 },
      2: { cx:72, top:15, brimY:36, capY:24, hatS:0.98, bowX:20, bowY:34, bagX:62, bagY:150, bagBehind:1 }
    },
    marty: {
      0: { cx:71, top:21, brimY:40, capY:28, hatS:0.96, lx:46, ly:79, lw:12, lh:13, rx:83, ry:78, rw:14, rh:15, bowX:24, bowY:40, bagX:110, bagY:150 },
      1: { cx:62, top:29, brimY:46, capY:36, hatS:0.94, sx:41, sy:80, sw:8,  sh:16, earX:64, bowX:30, bowY:44, bagX:108, bagY:150 },
      2: { cx:70, top:17, brimY:36, capY:26, hatS:0.96, bowX:18, bowY:34, bagX:62, bagY:150, bagBehind:1 }
    },
    jen: {
      0: { cx:72, top:23, brimY:42, capY:30, hatS:0.96, lx:49, ly:80, lw:11, lh:15, rx:85, ry:80, rw:12, rh:15, bowX:26, bowY:44, bagX:112, bagY:148 },
      1: { cx:58, top:30, brimY:48, capY:36, hatS:0.92, sx:38, sy:82, sw:7,  sh:16, earX:58, bowX:28, bowY:46, bagX:106, bagY:148 },
      2: { cx:70, top:15, brimY:36, capY:24, hatS:0.96, bowX:0,  bowY:84, bagX:62, bagY:148, bagBehind:1 }
    },
    jah: {
      0: { cx:70, top:23, brimY:42, capY:30, hatS:0.98, lx:48, ly:80, lw:10, lh:14, rx:85, ry:80, rw:10, rh:15, bowX:24, bowY:40, bagX:112, bagY:150 },
      1: { cx:58, top:31, brimY:48, capY:38, hatS:0.94, sx:35, sy:83, sw:8,  sh:15, earX:58, bowX:28, bowY:46, bagX:104, bagY:150 },
      2: { cx:72, top:16, brimY:36, capY:26, hatS:0.98, bowX:20, bowY:34, bagX:62, bagY:150, bagBehind:1 }
    },
    ray: {
      0: { cx:71, top:24, brimY:50, capY:32, hatS:1.00, lx:51, ly:76, lw:9,  lh:13, rx:83, ry:76, rw:9,  rh:13, bowX:24, bowY:40, bagX:112, bagY:150 },
      1: { cx:66, top:26, brimY:50, capY:34, hatS:1.00, sx:43, sy:80, sw:8,  sh:12, earX:70, bowX:28, bowY:42, bagX:104, bagY:150 },
      2: { cx:70, top:20, brimY:46, capY:28, hatS:1.00, bowX:18, bowY:34, bagX:62, bagY:150, bagBehind:1 }
    },
    mike: {
      0: { cx:72, top:23, brimY:42, capY:30, hatS:0.96, lx:49, ly:80, lw:11, lh:15, rx:85, ry:80, rw:12, rh:15, bowX:26, bowY:44, bagX:112, bagY:150 },
      1: { cx:58, top:30, brimY:48, capY:36, hatS:0.92, sx:38, sy:82, sw:7,  sh:16, earX:58, bowX:28, bowY:46, bagX:106, bagY:150 },
      2: { cx:70, top:15, brimY:36, capY:24, hatS:0.96, bowX:18, bowY:34, bagX:62, bagY:150, bagBehind:1 }
    },
    henri: {
      0: { cx:71, top:24, brimY:42, capY:30, hatS:0.96, lx:49, ly:84, lw:11, lh:14, rx:82, ry:84, rw:12, rh:14, bowX:22, bowY:40, bagX:110, bagY:150 },
      1: { cx:60, top:30, brimY:46, capY:36, hatS:0.94, sx:46, sy:83, sw:7,  sh:15, earX:64, bowX:26, bowY:44, bagX:100, bagY:150 },
      2: { cx:71, top:16, brimY:36, capY:24, hatS:0.96, bowX:18, bowY:32, bagX:62, bagY:150, bagBehind:1 }
    },
    glove: {
      0: { cx:72, top:20, brimY:40, capY:28, hatS:0.98, lx:49, ly:80, lw:11, lh:15, rx:85, ry:80, rw:12, rh:16, bowX:24, bowY:38, bagX:112, bagY:150 },
      1: { cx:58, top:30, brimY:46, capY:36, hatS:0.94, sx:44, sy:82, sw:7,  sh:15, earX:58, bowX:26, bowY:44, bagX:100, bagY:150 },
      2: { cx:72, top:15, brimY:36, capY:24, hatS:0.98, bowX:20, bowY:34, bagX:62, bagY:150, bagBehind:1 }
    },
    jishal: {
      0: { cx:72, top:18, brimY:38, capY:26, hatS:1.00, lx:44, ly:84, lw:18, lh:14, rx:84, ry:84, rw:17, rh:14, bowX:24, bowY:36, bagX:108, bagY:150 },
      1: { cx:62, top:17, brimY:38, capY:26, hatS:0.96, sx:35, sy:81, sw:17, sh:15, earX:64, bowX:28, bowY:38, bagX:96, bagY:150 },
      2: { cx:70, top:17, brimY:36, capY:26, hatS:1.00, bowX:20, bowY:34, bagX:62, bagY:150, bagBehind:1 }
    }
  };
  const BUILTIN_HAT = { harsh: 1, ray: 1 };
  const BUILTIN_EYE = { harsh: 1 };
  const HAIR_FILL = {
    harsh: [23, 17, 15], henri: [42, 36, 36], ray: [217, 214, 207]
  };

  function accFit(id, col) {
    const c = (col === 0 || col === 1 || col === 2) ? col : 0;
    const base = { cx:71, top:20, brimY:40, capY:30, hatS:1, lx:50, ly:80, lw:10, lh:13, rx:84, ry:80, rw:10, rh:13, sx:44, sy:82, sw:7, sh:15, earX:64, bowX:22, bowY:40, bagX:110, bagY:150, bagBehind: c === 2 ? 1 : 0 };
    const row = ACC_FIT[id];
    return Object.assign({}, base, row && row[c] ? row[c] : {});
  }

  function isSkinPx(r, g, b) {
    return r > 180 && g > 110 && b > 100 && (g - b) < 55 && (r - g) < 80 && (r - b) < 110;
  }
  function isDarkHairPx(r, g, b) {
    return r < 55 && g < 50 && b < 50;
  }
  function isHarshHatPx(r, g, b, y) {
    if (isDarkHairPx(r, g, b) || isSkinPx(r, g, b)) return false;
    if (r > 150 && g > 90 && (g - b) > 50 && (r - b) > 70 && r >= g - 10) return true;
    if (r > 120 && g < 120 && b < 120 && (r - g) > 50) return true;
    if (y <= 60 && r > 80 && g > 50 && (g - b) > 35 && (r - b) > 40 && r >= g - 15) return true;
    return false;
  }
  function isRayHairPx(r, g, b) {
    return r > 180 && g > 175 && b > 150 && Math.abs(r - g) < 45 && (r - b) < 75;
  }
  function isRayHatPx(r, g, b, y) {
    if (isRayHairPx(r, g, b)) return false;
    if (isSkinPx(r, g, b) && y > 58) return false;
    /* yellow hat band */
    if (r > 170 && g > 130 && b < 130 && (r - b) > 50 && (g - b) > 25) return true;
    /* tan / brown brim and crown, including mid tones down the brim */
    if (y <= 74 && r > 55 && g > 25 && b < 160 && r >= g - 10 && (r - b) > 12 && !(r > 180 && g > 110 && b > 100 && (g - b) < 55)) return true;
    if (isHarshHatPx(r, g, b, y)) return true;
    return false;
  }

  function hideBuiltInHat(d, w, h, id, col, fit) {
    const yMax = 74;
    const cx = fit.cx | 0;
    const isHat = id === 'harsh' ? isHarshHatPx : (id === 'ray' ? isRayHatPx : null);
    if (!isHat) return;
    for (let y = 0; y < yMax && y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        if (d[i + 3] < 80) continue;
        const r = d[i], g = d[i + 1], b = d[i + 2];
        if (isHat(r, g, b, y)) { d[i + 3] = 0; continue; }
        /* Dark brim outline sits outside the skull — not hair. */
        if (y <= 70 && isDarkHairPx(r, g, b) && Math.abs(x - cx) > 24) { d[i + 3] = 0; continue; }
        /* Harsh's baked straw hat is wider and taller than his hair, and the
           crown is painted in hair-like darks. Wipe the whole hat band except
           face skin; the tight hair fill rebuilds the skull under the new hat. */
        if (id === 'harsh' && y <= 74) {
          const hatTan = (g - b) > 30 && (r - b) > 50 && r > 130;
          if (!(isSkinPx(r, g, b) && y > 54 && !hatTan)) { d[i + 3] = 0; continue; }
        }
        /* Crown/brim band above the face: anything that isn't hair is hat. */
        if (y <= 52 && !isDarkHairPx(r, g, b) && id !== 'ray') { d[i + 3] = 0; }
        if (y <= 62 && id === 'ray' && !isRayHairPx(r, g, b) && !(isSkinPx(r, g, b) && y > 58)) { d[i + 3] = 0; }
      }
    }
    const hair = HAIR_FILL[id] || [30, 24, 20];
    const hi = [Math.min(255, hair[0] + 16), Math.min(255, hair[1] + 14), Math.min(255, hair[2] + 12)];
    const sh = [Math.max(0, hair[0] - 10), Math.max(0, hair[1] - 10), Math.max(0, hair[2] - 8)];
    /* Tight skull so a smaller cap is not ringed by a dark hair halo. */
    const rx = Math.round(24 * (fit.hatS || 1)), ry = Math.round(22 * (fit.hatS || 1));
    const cy = (fit.top | 0) + ry + 2;
    for (let y = -ry; y <= ry; y++) {
      for (let x = -rx; x <= rx; x++) {
        if ((x * x) * ry * ry + (y * y) * rx * rx > rx * rx * ry * ry) continue;
        const px = cx + x, py = cy + y;
        if (px < 0 || py < 0 || px >= w || py >= h) continue;
        const i = (py * w + px) * 4;
        if (d[i + 3] > 80) continue;
        const t = (y + ry) / (ry * 2);
        const colr = t < 0.28 ? hi : (t > 0.82 ? sh : hair);
        d[i] = colr[0]; d[i + 1] = colr[1]; d[i + 2] = colr[2]; d[i + 3] = 255;
      }
    }
    /* Close 1px holes inside the skull, and drop leftover hat crumbs outside it. */
    for (let y = 0; y < yMax && y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        const dx = x - cx, dy = y - cy;
        const inside = (dx * dx) * ry * ry + (dy * dy) * rx * rx <= rx * rx * ry * ry;
        if (d[i + 3] < 80 && inside) {
          let n = 0;
          if (x > 0 && d[i - 4 + 3] > 80) n++;
          if (x + 1 < w && d[i + 4 + 3] > 80) n++;
          if (y > 0 && d[i - w * 4 + 3] > 80) n++;
          if (y + 1 < h && d[i + w * 4 + 3] > 80) n++;
          if (n >= 3) { d[i] = hair[0]; d[i + 1] = hair[1]; d[i + 2] = hair[2]; d[i + 3] = 255; }
        } else if (d[i + 3] > 80 && !inside && isHat(d[i], d[i + 1], d[i + 2], y)) {
          d[i + 3] = 0;
        }
      }
    }
  }


  /* Harsh's baked-in shades: front lenses ~22x21 at (55,83)/(90,83),
     bridge x=66-77 y=73-84; side lens ~20x23 at (46,84). */
  const SUN_STAMP = [null, null, null];
  const ROUND_STAMP = [null, null, null];
  const SUN_ANCHOR = {
    0: { lcx: 55, lcy: 83, rcx: 90, rcy: 83, split: 71 },
    1: { cx: 46, cy: 84 }
  };
  function isGlassStampPx(r, g, b, a) {
    if (a < 80) return false;
    if (isSkinPx(r, g, b)) return false;
    if (r > 120 && g > 90 && (g - b) > 40) return false;
    if (r > 140 && g < 130 && (r - g) > 40) return false;
    return r < 160 && g < 150 && b < 150;
  }
  function getSunStamp(col) {
    const c = (col === 1) ? 1 : 0;
    if (SUN_STAMP[c]) return SUN_STAMP[c];
    const atlas = window.E2Atlas;
    if (!atlas || !atlas.complete || !atlas.naturalWidth) return null;
    const sw = 144, sh = 196;
    const cv = document.createElement('canvas');
    cv.width = sw; cv.height = sh;
    const ctx = cv.getContext('2d');
    ctx.drawImage(atlas, c * 144, CAST_ROW.harsh * 196, sw, sh, 0, 0, sw, sh);
    const src = ctx.getImageData(0, 0, sw, sh).data;
    const out = ctx.createImageData(sw, sh);
    const od = out.data;
    const at = (x, y) => (y * sw + x) * 4;
    if (c === 0) {
      for (let y = 73; y <= 93; y++) {
        for (let x = 43; x <= 103; x++) {
          if (x <= 44 && y >= 86) continue;
          if (x >= 102 && y >= 86) continue;
          const i = at(x, y);
          if (isGlassStampPx(src[i], src[i + 1], src[i + 2], src[i + 3])) {
            od[i] = src[i]; od[i + 1] = src[i + 1]; od[i + 2] = src[i + 2]; od[i + 3] = 255;
          }
        }
      }
    } else {
      for (let y = 73; y <= 95; y++) {
        for (let x = 36; x <= 55; x++) {
          if (x >= 55 && y <= 76) continue;
          const i = at(x, y);
          if (isGlassStampPx(src[i], src[i + 1], src[i + 2], src[i + 3])) {
            od[i] = src[i]; od[i + 1] = src[i + 1]; od[i + 2] = src[i + 2]; od[i + 3] = 255;
          }
        }
      }
    }
    SUN_STAMP[c] = out;
    return out;
  }
  function getRoundStamp(col) {
    const c = (col === 1) ? 1 : 0;
    if (ROUND_STAMP[c]) return ROUND_STAMP[c];
    const sun = getSunStamp(c);
    if (!sun) return null;
    const sw = sun.width, sh = sun.height, sd = sun.data;
    const cv = document.createElement('canvas');
    cv.width = sw; cv.height = sh;
    const out = cv.getContext('2d').createImageData(sw, sh);
    const od = out.data;
    const FRAME = [28, 18, 16], HI = [248, 248, 250];
    const at = (x, y) => (y * sw + x) * 4;
    const isSt = (x, y) => x >= 0 && y >= 0 && x < sw && y < sh && sd[at(x, y) + 3] >= 80;
    const put = (x, y, rgb) => {
      if (x < 0 || y < 0 || x >= sw || y >= sh) return;
      const i = at(x, y);
      od[i] = rgb[0]; od[i + 1] = rgb[1]; od[i + 2] = rgb[2]; od[i + 3] = 255;
    };
    for (let y = 0; y < sh; y++) {
      for (let x = 0; x < sw; x++) {
        if (!isSt(x, y)) continue;
        if (c === 0 && y >= 82 && x >= 66 && x <= 77) continue;
        if (!isSt(x - 1, y) || !isSt(x + 1, y) || !isSt(x, y - 1) || !isSt(x, y + 1)) put(x, y, FRAME);
      }
    }
    if (c === 0) {
      for (let y = 76; y <= 78; y++) for (let x = 65; x <= 78; x++) put(x, y, FRAME);
      [[45, 76], [80, 76]].forEach((s) => {
        const sx = s[0], sy = s[1];
        for (let y = sy; y < sy + 8; y++) {
          let done = false;
          for (let x = sx; x < sx + 12; x++) {
            if (isSt(x, y) && od[at(x, y) + 3] < 80) {
              put(x, y, HI);
              if (isSt(x + 1, y) && od[at(x + 1, y) + 3] < 80) put(x + 1, y, HI);
              done = true; break;
            }
          }
          if (done) break;
        }
      });
    } else {
      for (let y = 78; y < 88; y++) {
        let done = false;
        for (let x = 38; x < 50; x++) {
          if (isSt(x, y) && od[at(x, y) + 3] < 80) {
            put(x, y, HI);
            if (isSt(x + 1, y) && od[at(x + 1, y) + 3] < 80) put(x + 1, y, HI);
            done = true; break;
          }
        }
        if (done) break;
      }
    }
    ROUND_STAMP[c] = out;
    return out;
  }

  function hideBuiltInEye(d, w, h, id, fit, col) {
    if (id !== 'harsh') return;
    if (col === 2) return;
    const skin = getCharSkinRgb(id);
    const stamp = getSunStamp(col);
    if (stamp) {
      const sd = stamp.data, sw = stamp.width, sh = stamp.height;
      let sr = 0, sg = 0, sb = 0, n = 0;
      const samples = col === 1
        ? [[40, 98], [42, 100], [48, 102], [36, 96]]
        : [[70, 98], [60, 100], [84, 100], [72, 102], [56, 96], [88, 96]];
      for (let s = 0; s < samples.length; s++) {
        const x = samples[s][0], y = samples[s][1];
        if (x < 0 || y < 0 || x >= w || y >= h) continue;
        const j = (y * w + x) * 4;
        if (d[j + 3] < 80) continue;
        if (!isSkinPx(d[j], d[j + 1], d[j + 2])) continue;
        sr += d[j]; sg += d[j + 1]; sb += d[j + 2]; n++;
      }
      const fill = n ? [(sr / n) | 0, (sg / n) | 0, (sb / n) | 0] : skin;
      for (let y = 0; y < sh && y < h; y++) {
        for (let x = 0; x < sw && x < w; x++) {
          if (sd[(y * sw + x) * 4 + 3] < 80) continue;
          const i = (y * w + x) * 4;
          if (d[i + 3] < 80) continue;
          if (isSkinPx(d[i], d[i + 1], d[i + 2])) continue;
          d[i] = fill[0]; d[i + 1] = fill[1]; d[i + 2] = fill[2]; d[i + 3] = 255;
        }
      }
      return;
    }
    const regions = col === 1 ? [[32, 72, 28, 24]] : [[42, 73, 62, 22]];
    const isShade = (r, g, b) => (r < 160 && g < 150 && b < 150);
    for (let b = 0; b < regions.length; b++) {
      const bx = regions[b][0], by = regions[b][1], bw = regions[b][2], bh = regions[b][3];
      for (let y = by; y < by + bh; y++) {
        for (let x = bx; x < bx + bw; x++) {
          if (x < 0 || y < 0 || x >= w || y >= h) continue;
          if (col !== 1 && x >= 66 && x <= 77 && y >= 84) continue;
          const i = (y * w + x) * 4;
          if (d[i + 3] < 80) continue;
          const r = d[i], g = d[i + 1], bl = d[i + 2];
          if (isSkinPx(r, g, bl)) continue;
          if (isShade(r, g, bl)) {
            d[i] = skin[0]; d[i + 1] = skin[1]; d[i + 2] = skin[2]; d[i + 3] = 255;
          }
        }
      }
    }
  }


  const STRAW_STAMP = [null, null, null];
  function isStrawStampPx(r, g, b, a) {
    if (a < 80) return false;
    if (isSkinPx(r, g, b)) return false;
    if (r > 150 && g > 90 && (g - b) > 40 && r >= g - 15) return true;
    if (r > 120 && g > 70 && (g - b) > 35 && (r - b) > 40 && r >= g - 15) return true;
    return false;
  }
  function isBandStampPx(r, g, b, a) {
    if (a < 80) return false;
    if (isSkinPx(r, g, b)) return false;
    return r > 120 && g < 140 && b < 140 && (r - g) > 40 && (r - b) > 40;
  }
  function getStrawStamp(col) {
    const c = (col === 0 || col === 1 || col === 2) ? col : 0;
    if (STRAW_STAMP[c]) return STRAW_STAMP[c];
    const atlas = window.E2Atlas;
    if (!atlas || !atlas.complete || !atlas.naturalWidth) return null;
    const sh = 72, sw = 144;
    const cv = document.createElement('canvas');
    cv.width = sw; cv.height = sh;
    const ctx = cv.getContext('2d');
    const row = CAST_ROW.harsh;
    ctx.drawImage(atlas, c * 144, row * 196, sw, sh, 0, 0, sw, sh);
    const img = ctx.getImageData(0, 0, sw, sh);
    const src = img.data;
    const mark = new Uint8Array(sw * sh);
    const colr = new Uint8ClampedArray(sw * sh * 4);
    const at = (x, y) => (y * sw + x) * 4;
    for (let y = 0; y < sh; y++) {
      for (let x = 0; x < sw; x++) {
        const i = at(x, y);
        const r = src[i], g = src[i + 1], b = src[i + 2], a = src[i + 3];
        if (isStrawStampPx(r, g, b, a) || isBandStampPx(r, g, b, a)) {
          mark[y * sw + x] = 1;
          colr[i] = r; colr[i + 1] = g; colr[i + 2] = b; colr[i + 3] = 255;
        }
      }
    }
    for (let y = 0; y < sh; y++) {
      for (let x = 0; x < sw; x++) {
        if (mark[y * sw + x]) continue;
        const i = at(x, y);
        const r = src[i], g = src[i + 1], b = src[i + 2], a = src[i + 3];
        if (a < 80 || isSkinPx(r, g, b)) continue;
        if (r < 130 && g < 110 && b < 100) {
          let adj = false;
          const offs = [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,-1],[-1,1],[1,1]];
          for (let k = 0; k < 8; k++) {
            const xx = x + offs[k][0], yy = y + offs[k][1];
            if (xx < 0 || yy < 0 || xx >= sw || yy >= sh) continue;
            if (mark[yy * sw + xx]) { adj = true; break; }
          }
          if (adj) {
            mark[y * sw + x] = 2;
            colr[i] = r; colr[i + 1] = g; colr[i + 2] = b; colr[i + 3] = 255;
          }
        }
      }
    }
    for (let pass = 0; pass < 3; pass++) {
      const add = [];
      for (let y = 0; y < sh; y++) {
        for (let x = 0; x < sw; x++) {
          if (mark[y * sw + x]) continue;
          let n = 0, sr = 0, sg = 0, sb = 0;
          const offs = [[-1,0],[1,0],[0,-1],[0,1]];
          for (let k = 0; k < 4; k++) {
            const xx = x + offs[k][0], yy = y + offs[k][1];
            if (xx < 0 || yy < 0 || xx >= sw || yy >= sh) continue;
            if (!mark[yy * sw + xx]) continue;
            const ni = at(xx, yy);
            if (colr[ni + 3] < 80) continue;
            n++; sr += colr[ni]; sg += colr[ni + 1]; sb += colr[ni + 2];
          }
          if (n >= 3) add.push([x, y, (sr / n) | 0, (sg / n) | 0, (sb / n) | 0]);
        }
      }
      for (let i = 0; i < add.length; i++) {
        const x = add[i][0], y = add[i][1], pi = at(x, y);
        mark[y * sw + x] = 3;
        colr[pi] = add[i][2]; colr[pi + 1] = add[i][3]; colr[pi + 2] = add[i][4]; colr[pi + 3] = 255;
      }
    }
    const out = ctx.createImageData(sw, sh);
    out.data.set(colr);
    STRAW_STAMP[c] = out;
    return out;
  }

  function paintAccessories(cv, id, col, lookId) {
    let look = typeof lookId === 'string' ? unpackLook(lookId) : (lookId || emptyLook());
    look = sanitizeAcc(look, id);
    if (!look.hat && !look.eye && !look.bag) return;
    const ctx = cv.getContext('2d');
    const w = cv.width, h = cv.height;
    const img = ctx.getImageData(0, 0, w, h);
    const d = img.data;
    const fit = accFit(id, col);

    if (look.hat && BUILTIN_HAT[id]) hideBuiltInHat(d, w, h, id, col, fit);
    if (look.eye && look.eye !== 'sun' && BUILTIN_EYE[id]) hideBuiltInEye(d, w, h, id, fit, col);

    const ov = new Uint8ClampedArray(w * h * 4);
    const oset = (x, y, rgb) => {
      x = x | 0; y = y | 0;
      if (x < 0 || y < 0 || x >= w || y >= h) return;
      const i = (y * w + x) * 4;
      ov[i] = rgb[0]; ov[i + 1] = rgb[1]; ov[i + 2] = rgb[2]; ov[i + 3] = 255;
    };
    const oval = (cx, cy, rx, ry, rgb) => {
      cx = cx | 0; cy = cy | 0; rx = Math.max(1, rx | 0); ry = Math.max(1, ry | 0);
      for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++)
        if ((x * x) * ry * ry + (y * y) * rx * rx <= rx * rx * ry * ry) oset(cx + x, cy + y, rgb);
    };
    const circ = (cx, cy, r, rgb) => oval(cx, cy, r, r, rgb);
    const rect = (x, y, rw, rh, rgb) => {
      x = x | 0; y = y | 0; rw = rw | 0; rh = rh | 0;
      for (let j = 0; j < rh; j++) for (let i = 0; i < rw; i++) oset(x + i, y + j, rgb);
    };
    const inRRect = (px, py, x, y, bw, bh, rad) => {
      if (px < x || py < y || px >= x + bw || py >= y + bh) return false;
      const r = Math.max(0, Math.min(rad, (Math.min(bw, bh) / 2) | 0));
      const lx = px - x, ly = py - y;
      if (lx < r && ly < r) return (lx - r) * (lx - r) + (ly - r) * (ly - r) <= r * r;
      if (lx >= bw - r && ly < r) return (lx - (bw - 1 - r)) * (lx - (bw - 1 - r)) + (ly - r) * (ly - r) <= r * r;
      if (lx < r && ly >= bh - r) return (lx - r) * (lx - r) + (ly - (bh - 1 - r)) * (ly - (bh - 1 - r)) <= r * r;
      if (lx >= bw - r && ly >= bh - r) return (lx - (bw - 1 - r)) * (lx - (bw - 1 - r)) + (ly - (bh - 1 - r)) * (ly - (bh - 1 - r)) <= r * r;
      return true;
    };
    const rrect = (x, y, bw, bh, rad, rgb) => {
      x = x | 0; y = y | 0; bw = bw | 0; bh = bh | 0;
      for (let py = y; py < y + bh; py++) for (let px = x; px < x + bw; px++)
        if (inRRect(px, py, x, y, bw, bh, rad)) oset(px, py, rgb);
    };
    const rring = (x, y, bw, bh, rad, rgb) => {
      x = x | 0; y = y | 0; bw = bw | 0; bh = bh | 0;
      const ix = x + 1, iy = y + 1, iw = bw - 2, ih = bh - 2, ir = Math.max(0, rad - 1);
      for (let py = y; py < y + bh; py++) for (let px = x; px < x + bw; px++) {
        if (!inRRect(px, py, x, y, bw, bh, rad)) continue;
        if (iw > 1 && ih > 1 && inRRect(px, py, ix, iy, iw, ih, ir)) continue;
        oset(px, py, rgb);
      }
    };
    const clearOv = () => ov.fill(0);
    const inkEdges = (rgb) => {
      const mark = new Uint8Array(w * h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        if (ov[(y * w + x) * 4 + 3] < 80) continue;
        const edge = (x === 0 || ov[(y * w + (x - 1)) * 4 + 3] < 80)
          || (x === w - 1 || ov[(y * w + (x + 1)) * 4 + 3] < 80)
          || (y === 0 || ov[((y - 1) * w + x) * 4 + 3] < 80)
          || (y === h - 1 || ov[((y + 1) * w + x) * 4 + 3] < 80);
        if (edge) mark[y * w + x] = 1;
      }
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        if (!mark[y * w + x]) continue;
        const i = (y * w + x) * 4;
        ov[i] = rgb[0]; ov[i + 1] = rgb[1]; ov[i + 2] = rgb[2]; ov[i + 3] = 255;
      }
    };
    const blit = (behind) => {
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        if (ov[i + 3] < 80) continue;
        if (behind && d[i + 3] > 80) continue;
        d[i] = ov[i]; d[i + 1] = ov[i + 1]; d[i + 2] = ov[i + 2]; d[i + 3] = 255;
      }
      clearOv();
    };

    const S = fit.hatS || 1;
    const sc = (n) => Math.max(1, Math.round(n * S));
    const cx = fit.cx | 0;

    const SUN_LENS = [20, 6, 4];
    const SUN_HI = [92, 84, 84];
    const SUN_MID = [40, 30, 28];
    const SUN_EDGE = [16, 4, 2];
    const ROUND_FRAME = [42, 30, 26];
    const ROUND_HI = [248, 248, 250];

    function sunLens(x, y, bw, bh) {
      const rad = Math.max(2, Math.min(4, (Math.min(bw, bh) / 3) | 0));
      rrect(x, y, bw, bh, rad, SUN_LENS);
      /* top and side rim — 1px of the shape itself, not an expanded outline */
      for (let px = x; px < x + bw; px++) for (let py = y; py < y + bh; py++) {
        if (!inRRect(px, py, x, y, bw, bh, rad)) continue;
        const top = py <= y + 0;
        const bot = py >= y + bh - 2;
        const side = px === x || px === x + bw - 1;
        if (top || side) oset(px, py, SUN_EDGE);
        else if (bot) oset(px, py, (px <= x + (bw / 3) | 0) || (px >= x + bw - 1 - ((bw / 3) | 0)) ? SUN_HI : SUN_MID);
      }
    }
    function temple(fromX, fromY, toX, toY, rgb) {
      const n = Math.max(Math.abs(toX - fromX), Math.abs(toY - fromY), 1);
      for (let i = 0; i <= n; i++) {
        const x = Math.round(fromX + (toX - fromX) * i / n);
        const y = Math.round(fromY + (toY - fromY) * i / n);
        oset(x, y, rgb);
        oset(x, y + 1, rgb);
      }
    }

    function frontEyeBoxes(padX, padY) {
      const lcx = (fit.lx | 0) + (fit.lw | 0) / 2, lcy = (fit.ly | 0) + (fit.lh | 0) / 2;
      const rcx = (fit.rx | 0) + (fit.rw | 0) / 2, rcy = (fit.ry | 0) + (fit.rh | 0) / 2;
      const ew = Math.max(fit.lw | 0, fit.rw | 0) + padX * 2;
      const eh = Math.max(fit.lh | 0, fit.rh | 0) + padY * 2;
      return {
        lx: Math.round(lcx - ew / 2), ly: Math.round(lcy - eh / 2), lw: ew, lh: eh,
        rx: Math.round(rcx - ew / 2), ry: Math.round(rcy - eh / 2), rw: ew, rh: eh
      };
    }
    function sunOffsets() {
      const a = SUN_ANCHOR[col === 1 ? 1 : 0];
      if (id === 'harsh' || col === 2) return { dxL: 0, dyL: 0, dxR: 0, dyR: 0, dx: 0, dy: 0 };
      if (col === 1) {
        const cx = (fit.sx | 0) + (fit.sw | 0) / 2;
        const cy = (fit.sy | 0) + (fit.sh | 0) / 2;
        return { dx: Math.round(cx - a.cx), dy: Math.round(cy - a.cy) };
      }
      const lcx = (fit.lx | 0) + (fit.lw | 0) / 2, lcy = (fit.ly | 0) + (fit.lh | 0) / 2;
      const rcx = (fit.rx | 0) + (fit.rw | 0) / 2, rcy = (fit.ry | 0) + (fit.rh | 0) / 2;
      return {
        dxL: Math.round(lcx - a.lcx), dyL: Math.round(lcy - a.lcy),
        dxR: Math.round(rcx - a.rcx), dyR: Math.round(rcy - a.rcy)
      };
    }
    function blitSunStamp(stamp, off) {
      if (!stamp) return;
      const sd = stamp.data, sw = stamp.width, sh = stamp.height, split = 71;
      for (let y = 0; y < sh; y++) {
        for (let x = 0; x < sw; x++) {
          const i = (y * sw + x) * 4;
          if (sd[i + 3] < 80) continue;
          const xx = col === 0 ? x + (x < split ? off.dxL : off.dxR) : x + off.dx;
          const yy = col === 0 ? y + (x < split ? off.dyL : off.dyR) : y + off.dy;
          oset(xx, yy, [sd[i], sd[i + 1], sd[i + 2]]);
        }
      }
    }
    function drawTempleArm(off, rgb) {
      if (col !== 1) return;
      const ear = (fit.earX | 0) || 70;
      const y = 80 + (off.dy | 0);
      const x0 = 54 + (off.dx | 0);
      if (ear <= x0) return;
      for (let x = x0; x <= ear; x++) {
        oset(x, y, rgb);
        oset(x, y + 1, rgb);
        if (x <= x0 + 6) oset(x, y + 2, rgb);
      }
    }
    function fillBridgeGap(stamp, off, rgb, y0, y1) {
      if (col !== 0 || !stamp) return;
      const sd = stamp.data, sw = stamp.width, split = 71;
      for (let y = y0; y <= y1; y++) {
        let maxL = -1, minR = 999, colr = rgb;
        for (let x = 0; x < split; x++) {
          const i = (y * sw + x) * 4;
          if (sd[i + 3] >= 80) { maxL = x; if (!rgb) colr = [sd[i], sd[i + 1], sd[i + 2]]; }
        }
        for (let x = split; x < sw; x++) {
          const i = (y * sw + x) * 4;
          if (sd[i + 3] >= 80) { minR = x; if (!colr) colr = [sd[i], sd[i + 1], sd[i + 2]]; break; }
        }
        if (maxL < 0 || minR > 900 || !colr) continue;
        const xL = maxL + off.dxL, xR = minR + off.dxR, yy = y + off.dyL;
        for (let x = xL + 1; x < xR; x++) {
          oset(x, yy, colr);
          if (!rgb) oset(x, yy + 1, colr);
        }
      }
    }
    function drawSun() {
      if (col === 2) return;
      if (id === 'harsh') return;
      const stamp = getSunStamp(col);
      if (!stamp) return;
      const off = sunOffsets();
      blitSunStamp(stamp, off);
      if (col === 0) fillBridgeGap(stamp, off, null, 73, 84);
      else {
        const sd = stamp.data, sw = stamp.width;
        let colr = [20, 8, 6];
        for (let y = 78; y <= 84; y++) for (let x = 50; x <= 55; x++) {
          const i = (y * sw + x) * 4;
          if (sd[i + 3] >= 80) colr = [sd[i], sd[i + 1], sd[i + 2]];
        }
        drawTempleArm(off, colr);
      }
    }

    function drawRound() {
      if (col === 2) return;
      const stamp = getRoundStamp(col);
      if (!stamp) return;
      const off = (id === 'harsh') ? { dxL: 0, dyL: 0, dxR: 0, dyR: 0, dx: 0, dy: 0 } : sunOffsets();
      blitSunStamp(stamp, off);
      const fr = [28, 18, 16];
      if (col === 0) fillBridgeGap(stamp, off, fr, 76, 78);
      else drawTempleArm(off, fr);
    }
    function paintHarshEyes() {
      const ink = [28, 18, 16], hi = [245, 245, 247];
      const put = (x, y, rgb) => {
        x = x | 0; y = y | 0;
        if (x < 0 || y < 0 || x >= w || y >= h) return;
        const i = (y * w + x) * 4;
        d[i] = rgb[0]; d[i + 1] = rgb[1]; d[i + 2] = rgb[2]; d[i + 3] = 255;
      };
      const eye = (cx, cy, rx, ry) => {
        for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++)
          if ((x * x) * ry * ry + (y * y) * rx * rx <= rx * rx * ry * ry) put(cx + x, cy + y, ink);
        put(cx - 1, cy - 1, hi);
        put(cx - 2, cy - 1, hi);
      };
      if (col === 1) eye(46, 84, 5, 6);
      else { eye(55, 83, 5, 5); eye(90, 83, 5, 5); }
    }

    function drawStraw() {
      /* Harsh keeps his original baked-in hat (straw is a no-op for him). */
      if (id === 'harsh') return;
      const stamp = getStrawStamp(col);
      if (!stamp) return;
      const harshCx = col === 1 ? 68 : (col === 2 ? 70 : 71);
      const dx = (fit.cx | 0) - harshCx;
      const dy = (fit.strawDy | 0);
      const sw = stamp.width, sh = stamp.height, sd = stamp.data;
      const hatAt = (hx, hy) => {
        if (hx < 0 || hy < 0 || hx >= sw || hy >= sh) return null;
        const i = (hy * sw + hx) * 4;
        if (sd[i + 3] < 80) return null;
        return [sd[i], sd[i + 1], sd[i + 2]];
      };
      for (let y = 0; y < sh; y++) {
        for (let x = 0; x < sw; x++) {
          const rgb = hatAt(x, y);
          if (rgb) oset(x + dx, y + dy, rgb);
        }
      }
      /* Tuck hair that pokes next to the crown / band under the hat. */
      const tuckY = col === 1 ? 62 : 58;
      const dil = col === 1 ? 2 : 1;
      for (let pass = 0; pass < dil; pass++) {
        const extra = [];
        for (let y = 0; y <= tuckY; y++) {
          for (let x = 0; x < w; x++) {
            const oi = (y * w + x) * 4;
            if (ov[oi + 3] >= 80) continue;
            if (x < 0 || y < 0 || y >= h) continue;
            const di = (y * w + x) * 4;
            if (d[di + 3] < 80) continue;
            const r = d[di], g = d[di + 1], b = d[di + 2];
            if (isSkinPx(r, g, b) && (r - g) > 8 && (r - b) > 15) continue; /* warm skin, not gray hair */
            if (r > 150 && g > 90 && (g - b) > 40 && r >= g - 15) continue; /* already straw-like */
            let nb = null;
            const offs = [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,-1],[-1,1],[1,1]];
            for (let k = 0; k < 8; k++) {
              const nx = x + offs[k][0], ny = y + offs[k][1];
              if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
              const ni = (ny * w + nx) * 4;
              if (ov[ni + 3] >= 80) { nb = [ov[ni], ov[ni + 1], ov[ni + 2]]; break; }
            }
            if (nb) extra.push([x, y, nb]);
          }
        }
        for (let i = 0; i < extra.length; i++) oset(extra[i][0], extra[i][1], extra[i][2]);
      }
      /* Side view: cover a rear hair puff that sits at crown/band height just
         behind the hat (Dave's white sweep, Dinesh curls). Do not extend past
         the brim rows, so Sam/Sally ponytails stay visible. */
      if (col === 1) {
        for (let y = 0; y <= 47; y++) {
          let minX = w, maxX = -1;
          for (let x = 0; x < w; x++) {
            if (ov[(y * w + x) * 4 + 3] >= 80) { if (x < minX) minX = x; if (x > maxX) maxX = x; }
          }
          if (maxX < 0 || (maxX - minX + 1) >= 100) continue;
          const x1 = Math.min(w - 1, maxX + 16);
          for (let x = minX; x <= x1; x++) {
            const di = (y * w + x) * 4;
            if (d[di + 3] < 80) continue;
            if (ov[(y * w + x) * 4 + 3] >= 80) continue;
            const r = d[di], g = d[di + 1], b = d[di + 2];
            if (isSkinPx(r, g, b) && (r - g) > 8 && (r - b) > 15) continue;
            let nb = null;
            for (let t = 1; t <= 16 && !nb; t++) {
              const hx = x - t;
              if (hx < 0) break;
              const ni = (y * w + hx) * 4;
              if (ov[ni + 3] >= 80) nb = [ov[ni], ov[ni + 1], ov[ni + 2]];
            }
            if (nb) oset(x, y, nb);
          }
        }
      }
    }
    function drawCap() {
      const y = fit.capY | 0;
      const cw = sc(23), ch = sc(13);
      const blue = [46, 92, 172], blueH = [74, 128, 204], blueS = [28, 58, 118], edge = [16, 36, 80], bill = [32, 68, 148];
      oval(cx, y, cw, ch, blue);
      oval(cx, y - 3, cw - 5, ch - 4, blueH);
      oval(cx, y + 2, cw - 3, ch - 5, blueS);
      if (col === 1) {
        oval(cx - cw + 1, y + sc(5), sc(15), sc(4), bill);
      } else if (col !== 2) {
        oval(cx, y + sc(6), sc(15), sc(3), bill);
      }
      inkEdges(edge);
    }
    function drawBeanie() {
      const y = fit.capY | 0;
      const cw = sc(23), ch = sc(14);
      const g = [42, 118, 68], gH = [70, 152, 94], gS = [28, 86, 50], edge = [18, 58, 34], pom = [88, 176, 108];
      oval(cx, y, cw, ch, g);
      oval(cx, y - 3, cw - 5, ch - 5, gH);
      for (let i = -3; i <= 3; i++) {
        const x = cx + i * sc(5);
        for (let yy = y - ch + 4; yy <= y + ch - 5; yy++) oset(x, yy, gS);
      }
      /* ribbed cuff */
      rect(cx - cw + 2, y + ch - 4, (cw - 2) * 2, 4, gS);
      rect(cx - cw + 3, y + ch - 3, (cw - 3) * 2, 2, g);
      circ(cx, y - ch + 1, sc(3), pom);
      circ(cx - 1, y - ch, sc(2), gH);
      inkEdges(edge);
    }
    function drawBow() {
      const bx = cx + (fit.bowX | 0), by = fit.bowY | 0;
      const pink = [232, 86, 140], pinkH = [246, 140, 176], pinkS = [176, 40, 96], edge = [132, 28, 72];
      oval(bx - 6, by, 5, 4, pink);
      oval(bx + 6, by, 5, 4, pink);
      oval(bx - 6, by - 1, 3, 2, pinkH);
      oval(bx + 6, by - 1, 3, 2, pinkH);
      circ(bx, by, 3, pinkS);
      circ(bx, by, 2, pink);
      oset(bx, by, pinkH);
      /* short tails */
      for (let i = 1; i <= 5; i++) {
        oset(bx - 2, by + 2 + i, i < 3 ? pink : pinkS);
        oset(bx + 2, by + 2 + i, i < 3 ? pink : pinkS);
        oset(bx - 1 - (i > 3 ? 1 : 0), by + 2 + i, pinkS);
        oset(bx + 1 + (i > 3 ? 1 : 0), by + 2 + i, pinkS);
      }
      inkEdges(edge);
    }
    function drawBag() {
      const bx = (fit.bagX | 0), by = (fit.bagY | 0);
      const bag = [176, 78, 110], bagH = [214, 124, 146], bagS = [128, 48, 78], gold = [220, 180, 80], edge = [96, 32, 56];
      /* short handbag handle, not a long floating strap */
      const hx = bx + 2, hw = 9;
      for (let i = 0; i < hw; i++) oset(hx + i, by - 6, bagS);
      for (let i = 1; i <= 5; i++) { oset(hx, by - 6 + i, bagS); oset(hx + hw - 1, by - 6 + i, bagS); }
      rrect(bx, by, 13, 15, 2, bag);
      rect(bx + 1, by + 1, 11, 5, bagH);
      rect(bx + 5, by + 6, 3, 3, gold);
      rect(bx + 6, by + 7, 1, 1, [240, 210, 120]);
      rect(bx + 2, by + 13, 9, 2, bagS);
      inkEdges(edge);
    }

    function drawBeret() {
      const y = (fit.capY | 0) + 3;
      const cw = sc(28), ch = sc(13);
      const navy = [30, 38, 88], hi = [64, 78, 142], sh = [16, 20, 52], stem = [18, 18, 24], edge = [10, 12, 34];
      const ox = col === 1 ? sc(7) : (col === 2 ? -sc(3) : sc(9));
      oval(cx + ox, y, cw, ch, navy);
      oval(cx + ox - 2, y - 4, cw - 6, ch - 4, hi);
      oval(cx + ox + 1, y + 4, cw - 2, sc(6), sh);
      oval(cx, y + sc(7), sc(24), sc(4), sh);
      circ(cx + ox + (col === 1 ? sc(11) : sc(9)), y - ch + 1, sc(2), stem);
      inkEdges(edge);
    }
    function drawDutch() {
      const y = (fit.capY | 0) + 2;
      const cw = sc(23), ch = sc(14);
      const blk = [24, 24, 28], hi = [54, 54, 60], brim = [16, 16, 20], band = [220, 92, 28], edge = [8, 8, 12];
      if (col !== 2) {
        oval(cx, y + sc(8), sc(32), sc(5), brim);
        oval(cx, y + sc(7), sc(30), sc(3), [34, 34, 38]);
      }
      oval(cx, y - 1, cw, ch, blk);
      oval(cx, y - 4, cw - 6, ch - 5, hi);
      rect(cx - cw + 3, y + ch - 5, (cw - 3) * 2, 4, band);
      if (col === 0) {
        circ(cx, y + ch - 3, sc(3), [246, 214, 48]);
        oset(cx, y + ch - 3, [220, 92, 28]);
      }
      inkEdges(edge);
    }
    function drawBowler() {
      const y = (fit.capY | 0) + 2;
      const cw = sc(22), ch = sc(17);
      const blk = [22, 22, 26], hi = [56, 56, 62], brim = [14, 14, 18], edge = [6, 6, 8];
      if (col !== 2) {
        oval(cx, y + sc(9), sc(34), sc(5), brim);
        oval(cx, y + sc(8), sc(30), sc(3), [36, 36, 40]);
        oval(cx, y + sc(7), sc(26), sc(2), [48, 48, 52]);
      }
      oval(cx, y - 2, cw, ch, blk);
      oval(cx, y - 7, cw - 7, ch - 7, hi);
      inkEdges(edge);
    }
    function drawAlpine() {
      const y = (fit.capY | 0) + 1;
      const cw = sc(23), ch = sc(15);
      const green = [42, 96, 50], hi = [82, 140, 78], sh = [28, 64, 34], band = [176, 42, 42], brim = [34, 74, 40], edge = [16, 40, 20];
      if (col !== 2) {
        oval(cx, y + sc(8), sc(30), sc(5), brim);
        oval(cx, y + sc(7), sc(27), sc(3), [52, 102, 56]);
      }
      oval(cx, y, cw, ch, green);
      oval(cx, y - 4, cw - 6, ch - 5, hi);
      oval(cx - (col === 1 ? 0 : 2), y - 1, sc(8), sc(5), sh);
      rect(cx - cw + 3, y + ch - 5, (cw - 3) * 2, 4, band);
      const dir = col === 1 ? -1 : 1;
      const fx = cx + dir * (cw - 1);
      const fy = y + 2;
      const feather = [240, 232, 204], vane = [220, 210, 176], tip = [196, 40, 48];
      for (let i = 0; i < sc(20); i++) {
        const x = fx + dir * Math.floor(i / 4);
        const yf = fy - i;
        const w = i < 3 ? 1 : (i < 16 ? 2 : 1);
        const rgb = i < 3 ? tip : feather;
        for (let k = -w; k <= w; k++) oset(x + k, yf, k === 0 ? rgb : vane);
      }
      circ(fx, y + ch - 4, sc(3), [212, 176, 64]);
      inkEdges(edge);
    }
    function drawGreekCap() {
      const y = (fit.capY | 0) + 1;
      const cw = sc(24), ch = sc(13);
      const navy = [20, 34, 82], hi = [48, 72, 136], sh = [12, 22, 52], bill = [16, 26, 64], band = [236, 236, 240], edge = [8, 14, 38];
      oval(cx, y, cw, ch, navy);
      oval(cx, y - 3, cw - 5, ch - 4, hi);
      oval(cx, y + 2, cw - 3, ch - 5, sh);
      rect(cx - cw + 3, y + ch - 3, (cw - 3) * 2, 2, band);
      if (col === 0) circ(cx, y + 1, sc(2), [212, 176, 64]);
      if (col === 1) oval(cx - cw, y + sc(6), sc(16), sc(4), bill);
      else if (col !== 2) oval(cx, y + sc(7), sc(16), sc(4), bill);
      inkEdges(edge);
    }
    function drawMask() {
      if (col === 2) return;
      const gold = [212, 176, 64], goldH = [236, 214, 130], ink = [22, 16, 24], cream = [250, 244, 230], wine = [160, 28, 48], jewel = [48, 110, 186];
      const ox = (id === 'harsh') ? 0 : ((fit.lx | 0) - 55);
      const oy = (id === 'harsh') ? 0 : ((fit.ly | 0) - 83);
      const put = (x, y, rgb) => oset(x + ox, y + oy, rgb);
      const inOval = (x, y, cx0, cy0, rx, ry) => {
        const dx = (x - cx0) / rx, dy = (y - cy0) / ry;
        return dx * dx + dy * dy <= 1;
      };
      if (col === 1) {
        for (let y = 66; y <= 102; y++) for (let x = 34; x <= 86; x++) {
          if (!inOval(x, y, 56, 84, 22, 16)) continue;
          const edgeish = !inOval(x, y, 56, 84, 20, 14);
          put(x, y, edgeish ? gold : (y < 74 ? goldH : cream));
        }
        for (let y = 76; y <= 92; y++) for (let x = 46; x <= 66; x++) {
          if (inOval(x, y, 55, 84, 7, 6)) put(x, y, ink);
        }
        for (let i = 0; i < 14; i++) {
          put(74 + (i >> 1), 70 - i, i < 3 ? wine : gold);
          put(75 + (i >> 1), 70 - i, goldH);
          put(73 + (i >> 1), 70 - i, cream);
        }
        circ(74, 70, 2, jewel);
        inkEdges([120, 80, 24]);
        return;
      }
      /* front: pointed columbina, gold rim, cream, dark eye holes, side scrolls */
      for (let y = 68; y <= 100; y++) {
        for (let x = 36; x <= 108; x++) {
          const mid = Math.abs(x - 72);
          const dy = y - 84;
          const rx = 34 - Math.abs(dy) * 0.15 - (dy > 4 ? (dy - 4) * 1.1 : 0);
          if (mid <= rx + 2 && dy >= -16 && dy <= 14) {
            const edgeish = mid > rx || dy < -13 || dy > 11;
            put(x, y, edgeish ? gold : ((y + x) % 6 === 0 ? goldH : cream));
          }
        }
      }
      const eyes = [[54, 83, 7, 6], [90, 83, 7, 6]];
      for (const [hx, hy, rx, ry] of eyes) {
        for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++)
          if ((x * x) * ry * ry + (y * y) * rx * rx <= rx * rx * ry * ry) put(hx + x, hy + y, ink);
      }
      /* temple scrolls + jewels */
      for (let i = 0; i < 12; i++) {
        put(38 - i, 72 - (i >> 1), gold);
        put(37 - i, 73 - (i >> 1), goldH);
        put(106 + i, 72 - (i >> 1), gold);
        put(107 + i, 73 - (i >> 1), goldH);
        put(38 - i, 94 + (i >> 1), wine);
        put(106 + i, 94 + (i >> 1), wine);
      }
      circ(72, 72, 2, jewel);
      circ(44, 76, 2, wine);
      circ(100, 76, 2, wine);
      inkEdges([120, 80, 24]);
    }

    if (look.bag === 'bag' && fit.bagBehind) { drawBag(); blit(true); }
    if (look.eye === 'sun') { if (id !== 'harsh') { drawSun(); blit(false); } }
    else if (look.eye === 'round') {
      if (id === 'harsh') paintHarshEyes();
      drawRound(); blit(false);
    }
    else if (look.eye === 'mask') { drawMask(); blit(false); }
    function drawKeeperCap() {
      /* Straw-hat scale: the crown covers the whole skull and the band
         sits on the brow, so the cap does not float as a small lid. */
      const top = fit.top | 0;
      /* Sit the band on the brow (just above the eyes) so the crown
         covers the whole skull — not a flat lid floating on the hair. */
      const eyeY = col === 1 ? (fit.sy | 0) : (fit.ly | 0);
      const brow = eyeY ? eyeY - 10 : (top + (id === 'harsh' ? 42 : 54));
      const bandY = id === 'harsh' ? Math.min(brow, 64) : brow;
      const capTop = Math.max(2, top - sc(4));
      const y = (capTop + bandY) >> 1;
      const ch = Math.max(sc(16), ((bandY - capTop) / 2) | 0);
      const cw = sc(col === 1 ? 34 : 38);
      const navy = [26, 48, 94], navyH = [62, 94, 158], navyM = [36, 64, 118], navyS = [14, 28, 58];
      const vis = [16, 32, 66], visH = [28, 50, 92], gold = [232, 196, 74], goldH = [248, 224, 120];
      const band = [200, 164, 58], bandS = [150, 112, 32], edge = [8, 16, 36];
      /* crown + shading */
      oval(cx, y, cw, ch, navy);
      oval(cx, y - 3, cw - 4, ch - 3, navyM);
      oval(cx, y - sc(6), cw - 8, ch - 7, navyH);
      oval(cx, y + sc(4), cw - 3, ch - 6, navyS);
      /* gold band around the brow */
      const bw = (cw - 2) * 2, bh = Math.max(3, sc(3));
      rect(cx - cw + 2, bandY - 2, bw, bh, band);
      rect(cx - cw + 3, bandY - 2, bw - 2, 1, goldH);
      rect(cx - cw + 2, bandY - 2 + bh - 1, bw, 1, bandS);
      /* visor */
      if (col === 1) {
        oval(cx - cw + sc(2), bandY + sc(5), sc(26), sc(8), vis);
        oval(cx - cw + sc(3), bandY + sc(3), sc(22), sc(4), visH);
      } else if (col !== 2) {
        oval(cx, bandY + sc(6), sc(26), sc(7), vis);
        oval(cx, bandY + sc(4), sc(22), sc(3), visH);
      }
      /* gold anchor on the front of the crown */
      if (col !== 2) {
        const ax = cx + (col === 1 ? -sc(4) : 0);
        const ay = y - sc(1);
        const s = Math.max(1, sc(1));
        const put = (x, yy) => { for (let dy = 0; dy < s; dy++) for (let dx = 0; dx < s; dx++) oset(x + dx, yy + dy, gold); };
        /* stem + ring */
        put(ax, ay - 4 * s); put(ax, ay - 3 * s); put(ax, ay - 2 * s); put(ax, ay - s); put(ax, ay);
        put(ax, ay + s); put(ax, ay + 2 * s);
        put(ax - 2 * s, ay - 3 * s); put(ax + 2 * s, ay - 3 * s);
        put(ax - s, ay - 4 * s); put(ax + s, ay - 4 * s);
        /* flukes */
        put(ax - 3 * s, ay + s); put(ax + 3 * s, ay + s);
        put(ax - 4 * s, ay + 2 * s); put(ax + 4 * s, ay + 2 * s);
        put(ax - 3 * s, ay + 3 * s); put(ax + 3 * s, ay + 3 * s);
        put(ax - 2 * s, ay + 3 * s); put(ax + 2 * s, ay + 3 * s);
        put(ax - s, ay + 2 * s); put(ax + s, ay + 2 * s);
        oset(ax, ay - 4 * s, goldH);
      }
      inkEdges(edge);
    }

    function drawCowboyFallback() {
      /* Procedural stand-in used only if the reference stamp has not loaded. */
      const top = fit.top | 0;
      const eyeY = col === 1 ? (fit.sy | 0) : (fit.ly | 0);
      const brow = eyeY ? eyeY - 14 : (top + (id === 'harsh' ? 38 : 46));
      const capTop = Math.max(1, top - sc(5));
      const bandY = Math.max(capTop + sc(16), brow);
      const crownH = Math.max(sc(16), bandY - capTop);
      const cw = sc(col === 1 ? 22 : 26);
      const brimW = sc(col === 1 ? 46 : 56);
      const tan = [168, 112, 54], tanH = [216, 168, 98], tanM = [150, 98, 46];
      const tanS = [108, 68, 30], dark = [72, 42, 18], band = [58, 32, 14];
      const bandH = [108, 66, 30], buckle = [220, 180, 80], buckleH = [246, 220, 130];
      const edge = [48, 26, 10];
      if (col === 1) {
        oval(cx - sc(4), bandY + sc(3), brimW, sc(8), tanS);
        oval(cx - sc(4), bandY + sc(1), brimW, sc(6), tanM);
        oval(cx - sc(4), bandY, brimW - 2, sc(5), tan);
        oval(cx - brimW + sc(8), bandY + sc(1), sc(16), sc(6), tanH);
      } else {
        oval(cx, bandY + sc(4), brimW, sc(8), tanS);
        oval(cx, bandY + sc(2), brimW, sc(6), tanM);
        oval(cx, bandY, brimW - 2, sc(5), tan);
        oval(cx - brimW + sc(9), bandY - sc(2), sc(13), sc(6), tan);
        oval(cx + brimW - sc(9), bandY - sc(2), sc(13), sc(6), tan);
        oval(cx - brimW + sc(9), bandY - sc(4), sc(9), sc(4), tanH);
        oval(cx + brimW - sc(9), bandY - sc(4), sc(9), sc(4), tanH);
        oval(cx, bandY + sc(5), sc(18), sc(3), tanS);
      }
      const crownY = bandY - crownH;
      rrect(cx - cw, crownY, cw * 2, crownH + 3, sc(7), tanM);
      rrect(cx - cw + 2, crownY + 1, cw * 2 - 4, sc(9), sc(6), tan);
      rrect(cx - cw + 4, crownY, cw * 2 - 8, sc(6), sc(5), tanH);
      oval(cx, crownY + sc(6), cw - 2, sc(7), tan);
      oval(cx, crownY + sc(4), cw - 6, sc(5), tanH);
      if (col !== 1) {
        const mid = crownY + sc(3);
        const span = sc(7);
        for (let i = -span; i <= span; i++) {
          const dip = Math.round(sc(3) * (1 - Math.abs(i) / (span || 1)));
          oset(cx + i, mid + dip, tanS);
          oset(cx + i, mid + dip + 1, dark);
        }
      } else {
        for (let i = 0; i < sc(7); i++) oset(cx, crownY + sc(3) + i, tanS);
      }
      const bw = (cw - 1) * 2, bh = Math.max(3, sc(3));
      rect(cx - cw + 1, bandY - 3, bw, bh, band);
      rect(cx - cw + 2, bandY - 3, bw - 2, 1, bandH);
      rect(cx - cw + 1, bandY - 3 + bh - 1, bw, 1, dark);
      if (col !== 2) {
        const bx = cx + (col === 1 ? -sc(5) : 0);
        rect(bx - 3, bandY - 4, 6, 5, buckle);
        rect(bx - 2, bandY - 3, 4, 3, buckleH);
        oset(bx, bandY - 2, band);
      }
      inkEdges(edge);
    }

    function drawCowboy() {
      /* Reference-sheet stamps: pinched cattleman crown, wide curled brim,
         dark band and gold buckle, seated at the brows. */
      const stamp = cowboyStampImgData();
      if (!stamp) { drawCowboyFallback(); return; }
      const view = (col === 0 || col === 1 || col === 2) ? col : 0;
      const idx = COWBOY_COL[id];
      let sx = 0, sy = view * 196, ox = 0, oy = 0;
      if (idx != null) sx = idx * 144;
      else {
        const dave = accFit('dave', view);
        ox = (fit.cx | 0) - (dave.cx | 0);
        const daveEye = view === 1 ? (dave.sy | 0) : (dave.ly | 0);
        const myEye = view === 1 ? (fit.sy | 0) : (fit.ly | 0);
        oy = myEye - daveEye;
      }
      const sd = stamp.data, sw = stamp.width;
      let bot = 0;
      for (let y = 0; y < 196; y++) {
        for (let x = 0; x < 144; x++) {
          const i = ((sy + y) * sw + (sx + x)) * 4;
          if (sd[i + 3] < 80) continue;
          oset(x + ox, y + oy, [sd[i], sd[i + 1], sd[i + 2]]);
          if (y + oy > bot) bot = y + oy;
        }
      }
      /* Tuck hair / leftover built-in hat / flowers under the crown and
         band. Stay at or above the brim so temple hair, napes and
         ponytails below the brim stay visible. */
      const tuckY = bot - 1;
      for (let pass = 0; pass < 3; pass++) {
        const extra = [];
        for (let y = 0; y <= tuckY; y++) {
          for (let x = 0; x < w; x++) {
            const oi = (y * w + x) * 4;
            if (ov[oi + 3] >= 80) continue;
            const di = (y * w + x) * 4;
            if (d[di + 3] < 80) continue;
            const r = d[di], g = d[di + 1], b = d[di + 2];
            if (isSkinPx(r, g, b) && (r - g) > 8 && (r - b) > 15) continue;
            let nb = null;
            const offs = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]];
            for (let k = 0; k < 8; k++) {
              const nx = x + offs[k][0], ny = y + offs[k][1];
              if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
              const ni = (ny * w + nx) * 4;
              if (ov[ni + 3] >= 80) { nb = [ov[ni], ov[ni + 1], ov[ni + 2]]; break; }
            }
            if (nb) extra.push([x, y, nb]);
          }
        }
        for (let i = 0; i < extra.length; i++) oset(extra[i][0], extra[i][1], extra[i][2]);
      }
      /* Leftover baked-hat crumbs still on the sprite (not already cleared
         to transparent) get painted over with nearby hat color. */
      if (BUILTIN_HAT[id]) {
        const isLeftover = (r, g, b, y) => {
          if (isSkinPx(r, g, b) && y > 54) return false;
          if (id === 'harsh' && isHarshHatPx(r, g, b, y)) return true;
          if (id === 'ray' && isRayHatPx(r, g, b, y)) return true;
          if (r > 160 && g > 120 && b > 70 && (r - b) > 40 && (g - b) > 20 && r >= g - 20) return true;
          return false;
        };
        const extra = [];
        for (let y = 0; y <= bot + 4; y++) {
          for (let x = 0; x < w; x++) {
            if (ov[(y * w + x) * 4 + 3] >= 80) continue;
            const di = (y * w + x) * 4;
            if (d[di + 3] < 80) continue;
            if (!isLeftover(d[di], d[di + 1], d[di + 2], y)) continue;
            let nb = null;
            for (let t = 1; t <= 6 && !nb; t++) {
              const dirs = [[-t, 0], [t, 0], [0, -t], [0, t], [-t, -t], [t, -t], [-t, t], [t, t]];
              for (let k = 0; k < dirs.length; k++) {
                const nx = x + dirs[k][0], ny = y + dirs[k][1];
                if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
                const ni = (ny * w + nx) * 4;
                if (ov[ni + 3] >= 80) { nb = [ov[ni], ov[ni + 1], ov[ni + 2]]; break; }
              }
            }
            if (nb) extra.push([x, y, nb]);
          }
        }
        for (let i = 0; i < extra.length; i++) oset(extra[i][0], extra[i][1], extra[i][2]);
      }

      /* Sam's pink flower (and similar clips) can sit a few pixels off the crown. */
      const isFlower = (r, g, b) => (r > 180 && b > 120 && g < 160 && (r - g) > 30) || (r > 200 && g < 120 && b > 140);
      for (let y = 0; y <= tuckY; y++) {
        for (let x = 0; x < w; x++) {
          if (ov[(y * w + x) * 4 + 3] >= 80) continue;
          const di = (y * w + x) * 4;
          if (d[di + 3] < 80) continue;
          if (!isFlower(d[di], d[di + 1], d[di + 2])) continue;
          let nb = null;
          for (let t = 1; t <= 6 && !nb; t++) {
            const dirs = [[-t, 0], [t, 0], [0, -t], [0, t], [-t, -t], [t, -t], [-t, t], [t, t]];
            for (let k = 0; k < dirs.length; k++) {
              const nx = x + dirs[k][0], ny = y + dirs[k][1];
              if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
              const ni = (ny * w + nx) * 4;
              if (ov[ni + 3] >= 80) { nb = [ov[ni], ov[ni + 1], ov[ni + 2]]; break; }
            }
          }
          if (nb) oset(x, y, nb);
        }
      }
    }

    if (look.hat === 'straw') drawStraw();
    else if (look.hat === 'cap') drawCap();
    else if (look.hat === 'beanie') drawBeanie();
    else if (look.hat === 'bow') drawBow();
    else if (look.hat === 'keeper') drawKeeperCap();
    else if (look.hat === 'cowboy') drawCowboy();
    else if (look.hat === 'beret') drawBeret();
    else if (look.hat === 'dutch') drawDutch();
    else if (look.hat === 'bowler') drawBowler();
    else if (look.hat === 'alpine') drawAlpine();
    else if (look.hat === 'greekcap') drawGreekCap();
    if (look.hat) blit(false);
    if (look.bag === 'bag' && !fit.bagBehind) { drawBag(); blit(false); }

    ctx.putImageData(img, 0, 0);
  }

  function paintFrame(cv, id, col, lookId) {
    paintAccessories(cv, id, col, lookId);
  }

  const catalogImgs = {};
  function catalogImg(src) {
    if (catalogImgs[src]) return catalogImgs[src];
    const im = new Image();
    im.src = src;
    return catalogImgs[src] = im;
  }
  catalogImg('outfits-boys.jpg');
  catalogImg('outfits-girls.png');
  catalogImg('outfits-euro-boys.jpg?v=1');
  catalogImg('outfits-euro-girls.png?v=1');

  const COWBOY_COL = { dave: 0, harsh: 1, sam: 2, sally: 3, dinesh: 4, chadwick: 5 };
  const COWBOY_SRC = 'cowboy-stamp.png?v=1';
  let cowboyStampData = null;
  function cowboyStampImgData() {
    const im = catalogImg(COWBOY_SRC);
    if (!im.complete || !im.naturalWidth) {
      if (!im._cowboyHook) {
        im._cowboyHook = 1;
        im.addEventListener('load', () => {
          cowboyStampData = null;
          try { sheetCache.clear(); } catch (e) {}
          if (window.E2Game && window.E2Game.clearFrames) window.E2Game.clearFrames();
        }, { once: true });
      }
      return null;
    }
    if (cowboyStampData && cowboyStampData.width === im.naturalWidth) return cowboyStampData;
    const cv = document.createElement('canvas');
    cv.width = im.naturalWidth;
    cv.height = im.naturalHeight;
    const c = cv.getContext('2d');
    c.drawImage(im, 0, 0);
    cowboyStampData = c.getImageData(0, 0, cv.width, cv.height);
    return cowboyStampData;
  }
  catalogImg(COWBOY_SRC);

  function punchCatalogBg(ctx, w, h) {
    /* Flood-fill near-black (and fully transparent) backdrop from the edges
       so catalog photos sit on a clean white card like the Original look. */
    const img = ctx.getImageData(0, 0, w, h);
    const d = img.data;
    const isBg = (i) => d[i + 3] < 40 || (d[i] < 12 && d[i + 1] < 12 && d[i + 2] < 12);
    const seen = new Uint8Array(w * h);
    const q = [];
    const push = (x, y) => {
      if (x < 0 || y < 0 || x >= w || y >= h) return;
      const p = y * w + x;
      if (seen[p] || !isBg(p * 4)) return;
      seen[p] = 1;
      q.push(p);
    };
    for (let x = 0; x < w; x++) { push(x, 0); push(x, h - 1); }
    for (let y = 0; y < h; y++) { push(0, y); push(w - 1, y); }
    for (let i = 0; i < q.length; i++) {
      const p = q[i], x = p % w, y = (p / w) | 0;
      const j = p * 4;
      d[j] = d[j + 1] = d[j + 2] = 255; d[j + 3] = 255;
      push(x - 1, y); push(x + 1, y); push(x, y - 1); push(x, y + 1);
    }
    ctx.putImageData(img, 0, 0);
  }
  function drawCatalogThumb(ctx, outfit, w, h) {
    if (!outfit || !outfit.sheet) return false;
    const im = catalogImg(outfit.sheet);
    if (!im.complete || !im.naturalWidth) return false;
    const cols = outfit.sheetCols || 5, rows = outfit.sheetRows || 4;
    const cw = im.naturalWidth / cols, ch = im.naturalHeight / rows;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(im, outfit.col * cw, outfit.row * ch, cw, ch, 0, 0, w, h);
    punchCatalogBg(ctx, w, h);
    return true;
  }

  function renderLookCanvas(id, look, col) {
    const cv = document.createElement('canvas');
    cv.width = 144; cv.height = 196;
    const ctx = cv.getContext('2d');
    const atlas = window.E2Atlas;
    const row = CAST_ROW[id];
    if (look && look.outfit && OUTFITS[look.outfit]) {
      const sheet = getOutfitSheet(id, look.outfit);
      if (sheet) ctx.drawImage(sheet, (col || 0) * 144, 0, 144, 196, 0, 0, 144, 196);
      else if (atlas && row !== undefined) ctx.drawImage(atlas, (col || 0) * 144, row * 196, 144, 196, 0, 0, 144, 196);
    } else if (atlas && atlas.complete && row !== undefined) {
      ctx.drawImage(atlas, (col || 0) * 144, row * 196, 144, 196, 0, 0, 144, 196);
    }
    paintAccessories(cv, id, col || 0, packLook(look));
    return cv;
  }

  function persist(look) {
    try {
      const s = packLook(look);
      if (s) localStorage.setItem(LOOK_KEY, s);
      else localStorage.removeItem(LOOK_KEY);
      try { localStorage.removeItem('e2w2d-outfit'); } catch (e2) {}
    } catch (e) {}
  }

  function wear(look) {
    const next = sanitizeAcc({ outfit: sanitizeOutfit(look.outfit) || '', hat: look.hat || '', eye: look.eye || '', bag: look.bag || '' }, getPlayerCharId());
    equipped = next;
    persist(equipped);
    sheetCache.clear();
    if (window.E2Game && window.E2Game.clearFrames) window.E2Game.clearFrames();
    if (window.E2Net && window.E2Net.syncOutfit) window.E2Net.syncOutfit(packLook(equipped));
    ensureHUDPill();
    const o = equipped.outfit && OUTFITS[equipped.outfit];
    if (window.E2Game && window.E2Game.banner) {
      if (o) window.E2Game.banner(o.name, 'Worn!');
      else if (equipped.hat || equipped.eye || equipped.bag) window.E2Game.banner('Look updated', 'Worn!');
      else window.E2Game.banner('Classic Island Attire', 'Original look');
    }
  }

  let panelGuardUntil = 0;
  function armPanelGuard(ms) {
    const now = (typeof performance !== 'undefined' ? performance.now() : Date.now());
    panelGuardUntil = now + (ms || 400);
    const modal = document.getElementById('wardrobe-modal');
    if (modal) {
      modal.classList.add('just-opened');
      clearTimeout(armPanelGuard._t);
      armPanelGuard._t = setTimeout(() => {
        modal.classList.remove('just-opened');
      }, ms || 400);
    }
  }
  function panelGuarded() {
    const now = (typeof performance !== 'undefined' ? performance.now() : Date.now());
    return now < panelGuardUntil;
  }

  function ensureUI() {
    if (document.getElementById('wardrobe-modal')) return;
    const css = document.createElement('style');
    css.textContent = `
      #wardrobe-modal{position:fixed;inset:0;z-index:80;display:none;align-items:center;justify-content:center;background:rgba(15,23,42,.45);padding:64px 16px 96px;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
      #wardrobe-modal.open{display:flex}
      #wd-card{width:min(440px,96vw);max-height:100%;overflow:auto;background:#f6f7fb;color:#1e293b;border-radius:22px;box-shadow:0 18px 50px rgba(15,23,42,.28);padding:16px 20px 18px;box-sizing:border-box}
      #wd-top{display:flex;align-items:center;justify-content:space-between;margin-bottom:6px}
      #wd-top h2{margin:0;font-size:22px;font-weight:800;letter-spacing:-.02em}
      #wd-x{width:40px;height:40px;border:0;border-radius:50%;background:#e8eaf0;color:#334155;font-size:24px;cursor:pointer;line-height:1}
      #wd-tabs{display:flex;gap:22px;border-bottom:2px solid #e2e8f0;margin:4px 0 12px;padding:0 4px}
      #wd-tabs button{background:none;border:0;padding:10px 2px 8px;font-size:16px;font-weight:700;color:#94a3b8;cursor:pointer}
      #wd-tabs button.on{color:#2563eb;box-shadow:inset 0 -3px 0 #2563eb}
      #wd-preview{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;min-height:210px;margin:4px 0 8px}
      #wd-preview canvas{width:150px;height:204px;image-rendering:pixelated}
      #wd-name{margin:6px 0 0;font-size:15px;font-weight:800;color:#0f172a;text-align:center}
      #wd-tag{display:none;margin:2px 0 0;font-size:12px;font-weight:700;color:#64748b;text-align:center}
      #wd-row{display:flex;align-items:center;gap:10px;margin:8px 0 6px;width:100%;box-sizing:border-box;padding:0 4px}
      #wd-row .arrow{flex:0 0 40px;width:40px;height:40px;margin:0;border:0;border-radius:50%;background:#fff;box-shadow:0 1px 4px rgba(15,23,42,.12);font-size:22px;cursor:pointer;color:#334155}
      #wd-row .arrow:disabled{opacity:.35;cursor:default}
      #wd-thumbs{flex:1;min-width:0;display:flex;gap:6px;justify-content:center}
      .wd-th{width:52px;height:72px;flex:0 0 52px;border:2px solid transparent;border-radius:14px;background:#fff;padding:3px 2px 2px;cursor:pointer;position:relative;box-shadow:0 1px 3px rgba(15,23,42,.08);overflow:hidden;box-sizing:border-box}
      .wd-th.on{border-color:#2563eb;box-shadow:0 0 0 2px rgba(37,99,235,.2)}
      .wd-th canvas{width:100%;height:100%;image-rendering:auto;display:block;background:#fff}
      .wd-th .ck{display:none;position:absolute;top:3px;right:3px;width:16px;height:16px;border-radius:50%;background:#2563eb;color:#fff;font-size:11px;line-height:1;align-items:center;justify-content:center;font-weight:800;pointer-events:none;z-index:2;box-shadow:0 0 0 2px #fff}
      .wd-th.on .ck{display:flex}
      .wd-euro-tag{position:absolute;left:2px;bottom:2px;font-size:7px;font-weight:800;letter-spacing:.02em;color:#fff;background:#1d4ed8;border-radius:4px;padding:1px 3px;pointer-events:none;z-index:2;line-height:1.2}
      #wd-slots{display:none;flex-direction:column;gap:12px;margin:8px 0 10px}
      #wd-slots.on{display:flex}
      .wd-slot-lab{font-size:11px;font-weight:800;color:#64748b;letter-spacing:.08em;text-transform:uppercase;margin:0 2px 0;text-align:left}
      .wd-slot-row{display:flex;flex-wrap:wrap;gap:6px;justify-content:flex-start}
      #wd-page{text-align:center;color:#64748b;font-size:13px;font-weight:700;margin:2px 0 10px}
      #wd-wear{display:block;width:100%;border:0;background:#2563eb;color:#fff;font-size:18px;font-weight:800;padding:14px 16px;border-radius:14px;cursor:pointer;min-height:48px}
      #wd-wear:active{transform:scale(.98)}
      @media (max-width:420px){
        #wd-preview{min-height:180px}
        #wd-preview canvas{width:128px;height:174px}
        .wd-th{width:48px;height:66px;flex-basis:48px}
      }
    `;
    document.head.appendChild(css);
    const wrap = document.createElement('div');
    wrap.id = 'wardrobe-modal';
    wrap.innerHTML = `
      <div id="wd-card" role="dialog" aria-label="Wardrobe">
        <div id="wd-top"><h2>Wardrobe</h2><button id="wd-x" type="button" aria-label="Close">&times;</button></div>
        <div id="wd-tabs">
          <button type="button" data-tab="outfits" class="on">Outfits</button>
          <button type="button" data-tab="accessories">Accessories</button>
        </div>
        <div id="wd-preview">
          <canvas id="wd-hero" width="144" height="196"></canvas>
          <div id="wd-name"></div>
          <div id="wd-tag"></div>
        </div>
        <div id="wd-row">
          <button class="arrow" id="wd-prev" type="button" aria-label="Previous">‹</button>
          <div id="wd-thumbs"></div>
          <button class="arrow" id="wd-next" type="button" aria-label="Next">›</button>
        </div>
        <div id="wd-slots"></div>
        <div id="wd-page"></div>
        <button id="wd-wear" type="button">Wear</button>
      </div>`;
    document.body.appendChild(wrap);
    const swallowIfGuarded = (e) => {
      if (!panelGuarded()) return;
      e.preventDefault();
      e.stopPropagation();
    };
    ['pointerdown','pointerup','mousedown','mouseup','click','touchstart','touchend'].forEach(ev => {
      wrap.addEventListener(ev, swallowIfGuarded, true);
    });
    wrap.addEventListener('click', e => { if (panelGuarded()) return; if (e.target === wrap) close(); });
    wrap.querySelector('#wd-x').onclick = (e) => { if (e) { e.preventDefault(); e.stopPropagation(); } if (panelGuarded()) return; close(); };
    wrap.querySelector('#wd-wear').onclick = (e) => { if (e) { e.preventDefault(); e.stopPropagation(); } if (panelGuarded()) return; playSound('equip'); wear(preview || equipped); close(); };
    wrap.querySelectorAll('#wd-tabs button').forEach(b => {
      b.onclick = (e) => { if (e) e.stopPropagation(); if (panelGuarded()) return; activeTab = b.getAttribute('data-tab'); renderUI(); };
    });
    wrap.querySelector('#wd-prev').onclick = (e) => { if (e) e.stopPropagation(); if (panelGuarded()) return; pageBy(-1); };
    wrap.querySelector('#wd-next').onclick = (e) => { if (e) e.stopPropagation(); if (panelGuarded()) return; pageBy(1); };
  }

  function pageBy(dir) {
    if (activeTab === 'outfits') {
      const n = Math.max(1, Math.ceil(outfitList().length / PAGE));
      outfitPage = Math.max(0, Math.min(n - 1, outfitPage + dir));
    } else {
      const n = Math.max(1, Math.ceil(accList().length / PAGE));
      accPage = Math.max(0, Math.min(n - 1, accPage + dir));
    }
    renderUI();
  }

  function drawHero() {
    const cv = document.getElementById('wd-hero');
    if (!cv) return;
    const look = preview || equipped;
    const src = renderLookCanvas(getPlayerCharId(), look, 0);
    const ctx = cv.getContext('2d');
    ctx.clearRect(0, 0, 144, 196);
    ctx.drawImage(src, 0, 0);
    const o = look.outfit && OUTFITS[look.outfit];
    const acc = ACCESSORIES.find(a => a.id && (a.id === look.hat || a.id === look.eye || a.id === look.bag));
    document.getElementById('wd-name').textContent = o ? o.name : (acc ? acc.name : 'Classic Island Attire');
    document.getElementById('wd-tag').textContent = '';
  }

  function isSelected(item, tab, look) {
    if (tab === 'outfits') return (look.outfit || '') === (item.id || '');
    return (look[item.slot] || '') === (item.id || '');
  }

  function makeThumb(item, tab, look, id) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'wd-th' + (isSelected(item, tab, look) ? ' on' : '');
    btn.title = item.name;
    btn.setAttribute('data-slot', item.slot || 'outfit');
    btn.setAttribute('data-id', item.id || '');
    const c = document.createElement('canvas');
    c.width = 144; c.height = 196;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, 144, 196);
    if (tab === 'outfits' && item.sheet) {
      if (!drawCatalogThumb(ctx, item, 144, 196)) {
        const src = renderLookCanvas(id, Object.assign({}, look, { outfit: item.id }), 0);
        ctx.drawImage(src, 0, 0);
      }
    } else if (tab === 'outfits') {
      const src = renderLookCanvas(id, Object.assign({}, look, { outfit: item.id || '' }), 0);
      ctx.drawImage(src, 0, 0);
    } else {
      const l = Object.assign({}, look);
      l[item.slot] = item.id;
      ctx.drawImage(renderLookCanvas(id, l, 0), 0, 0);
    }
    btn.appendChild(c);
    const ck = document.createElement('span'); ck.className = 'ck'; ck.textContent = '✓';
    btn.appendChild(ck);
    btn.onclick = (e) => {
      if (e) e.stopPropagation();
      if (panelGuarded()) return;
      playSound('click');
      preview = Object.assign({}, preview || equipped);
      if (tab === 'outfits') {
        preview.outfit = item.id || '';
      } else {
        /* click once to wear, click again to remove; one selection per slot */
        if ((preview[item.slot] || '') === (item.id || '')) preview[item.slot] = '';
        else preview[item.slot] = item.id;
      }
      renderUI();
    };
    return btn;
  }

  function renderUI() {
    ensureUI();
    const modal = document.getElementById('wardrobe-modal');
    modal.querySelectorAll('#wd-tabs button').forEach(b => b.classList.toggle('on', b.getAttribute('data-tab') === activeTab));
    const look = preview || equipped;
    const tab = activeTab;
    const id = getPlayerCharId();
    const row = document.getElementById('wd-row');
    const pageEl = document.getElementById('wd-page');
    const slotsEl = document.getElementById('wd-slots');
    const thumbs = document.getElementById('wd-thumbs');
    if (tab === 'outfits') {
      row.style.display = 'flex';
      pageEl.style.display = '';
      slotsEl.classList.remove('on');
      slotsEl.innerHTML = '';
      const list = outfitList();
      const page = outfitPage;
      const pages = Math.max(1, Math.ceil(list.length / PAGE));
      const slice = list.slice(page * PAGE, page * PAGE + PAGE);
      thumbs.innerHTML = '';
      slice.forEach(item => thumbs.appendChild(makeThumb(item, tab, look, id)));
      pageEl.textContent = 'Page ' + (page + 1) + ' of ' + pages;
      document.getElementById('wd-prev').disabled = page <= 0;
      document.getElementById('wd-next').disabled = page >= pages - 1;
    } else {
      row.style.display = 'none';
      pageEl.style.display = 'none';
      slotsEl.classList.add('on');
      slotsEl.innerHTML = '';
      const list = accList();
      const addSlot = (label, items) => {
        if (!items.length) return;
        const wrap = document.createElement('div');
        wrap.className = 'wd-slot';
        const lab = document.createElement('div');
        lab.className = 'wd-slot-lab';
        lab.textContent = label;
        const rowEl = document.createElement('div');
        rowEl.className = 'wd-slot-row';
        items.forEach(item => rowEl.appendChild(makeThumb(item, tab, look, id)));
        wrap.appendChild(lab);
        wrap.appendChild(rowEl);
        slotsEl.appendChild(wrap);
      };
      SLOT_ORDER.forEach(slot => {
        const items = list.filter(a => a.slot === slot);
        addSlot(SLOT_LABEL[slot] || slot, items);
      });
    }
    drawHero();
    // If catalog images were not ready, redraw thumbs once they load
    ['outfits-boys.jpg', 'outfits-girls.png', 'outfits-euro-boys.jpg?v=1', 'outfits-euro-girls.png?v=1'].forEach(src => {
      const im = catalogImg(src);
      if (!im.complete) im.addEventListener('load', () => { if (isOpen && activeTab === 'outfits') renderUI(); }, { once: true });
    });
  }

  function open(mode) {
    ensureUI();
    const cleaned = sanitizeOutfit(equipped.outfit);
    if (equipped.outfit && !cleaned) equipped.outfit = '';
    preview = Object.assign({}, equipped);
    activeTab = 'outfits';
    if (mode === 'clothes_closet') activeTab = activeTab;
    outfitPage = 0; accPage = 0;
    document.getElementById('wardrobe-modal').classList.add('open');
    isOpen = true;
    renderUI();
    armPanelGuard(400);
  }

  function close() {
    const modal = document.getElementById('wardrobe-modal');
    if (modal) modal.classList.remove('open');
    isOpen = false;
    preview = null;
  }

  function interact(snd, spot) { open(snd); }

  function ensureHUDPill() {
    /* The outfit-name HUD badge (necktie + current look) was removed.
       This hook still sanitizes the equipped look and strips any leftover pill. */
    const leftover = document.getElementById('cl-hud-pill');
    if (leftover && leftover.parentNode) leftover.parentNode.removeChild(leftover);
    const cleanedLook = sanitizeAcc({ outfit: sanitizeOutfit(equipped.outfit) || '', hat: equipped.hat, eye: equipped.eye, bag: equipped.bag }, getPlayerCharId());
    if (cleanedLook.outfit !== (equipped.outfit || '') || cleanedLook.hat !== (equipped.hat || '') || cleanedLook.bag !== (equipped.bag || '')) {
      equipped = cleanedLook;
      persist(equipped);
      sheetCache.clear();
      if (window.E2Game && window.E2Game.clearFrames) window.E2Game.clearFrames();
    }
  }

  window.addEventListener('DOMContentLoaded', () => { setTimeout(ensureHUDPill, 1000); });

  return {
    open,
    close,
    wear,
    interact,
    paintFrame,
    paintAccessories,
    parseLook: unpackLook,
    getOutfit: () => sanitizeOutfit(equipped.outfit, getPlayerCharId()) || '',
    getLook: () => sanitizeAcc({ outfit: sanitizeOutfit(equipped.outfit, getPlayerCharId()) || '', hat: equipped.hat, eye: equipped.eye, bag: equipped.bag }, getPlayerCharId()),
    getLookId: () => packLook(sanitizeAcc({ outfit: sanitizeOutfit(equipped.outfit, getPlayerCharId()) || '', hat: equipped.hat, eye: equipped.eye, bag: equipped.bag }, getPlayerCharId())),
    getOutfitSheet,
    renderLookCanvas,
    updateHUD: ensureHUDPill,
    OUTFITS
  };
})();
